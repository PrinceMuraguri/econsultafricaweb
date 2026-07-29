import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const PAYSTACK_BASE = "https://api.paystack.co";
const CHUNK_SIZE = 100;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizeMpesaPhone(raw: string): string {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (digits.startsWith("254")) return "+" + digits;
  if (digits.startsWith("0") && digits.length === 10) return "+254" + digits.slice(1);
  if (digits.length === 9) return "+254" + digits;
  throw new Error("Enter a valid Kenyan mobile number.");
}

async function paystack<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const key = (Deno.env.get("PAYSTACK_SECRET_KEY") ?? "").trim();
  if (!key) throw new Error("Payments are not configured yet.");
  const res = await fetch(PAYSTACK_BASE + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const body = (await res.json().catch(() => ({}))) as {
    status?: boolean;
    message?: string;
    data?: T;
  };
  if (!res.ok || body.status === false) {
    throw new Error(body.message || `Paystack error (${res.status})`);
  }
  return body.data as T;
}

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

async function resolveRecipient(userId: string, mpesaPhone: string): Promise<string> {
  const phone = normalizeMpesaPhone(mpesaPhone);
  const { data: profile } = await admin
    .from("pa_profiles")
    .select("paystack_recipient_code")
    .eq("id", userId)
    .maybeSingle();

  if (profile?.paystack_recipient_code) return profile.paystack_recipient_code as string;

  const recipient = await paystack<{ recipient_code: string }>("/transferrecipient", {
    method: "POST",
    body: JSON.stringify({
      type: "mobile_money",
      name: `Forecast Arena user ${userId.slice(0, 8)}`,
      account_number: phone,
      bank_code: "MPESA",
      currency: "KES",
    }),
  });
  await admin
    .from("pa_profiles")
    .update({ paystack_recipient_code: recipient.recipient_code })
    .eq("id", userId);
  return recipient.recipient_code;
}

type Payout = {
  id: string;
  user_id: string;
  amount_kes: number;
  mpesa_phone: string;
  status: string;
};

async function dispatchOne(payout: Payout, batchId?: string) {
  const transferRef = `fa_pay_${payout.id.slice(0, 8)}_${Date.now()}`;
  const phone = normalizeMpesaPhone(payout.mpesa_phone);
  const recipientCode = await resolveRecipient(payout.user_id, phone);

  // Log the intent BEFORE dispatch so nothing is untracked on crash.
  await admin.from("pa_payment_transactions").insert({
    user_id: payout.user_id,
    direction: "payout",
    purpose: "withdrawal",
    amount_kes: payout.amount_kes,
    currency: "KES",
    provider: "paystack",
    provider_reference: transferRef,
    provider_status: "processing",
    channel: "mpesa",
    mpesa_phone: phone,
    recipient_code: recipientCode,
    payout_request_id: payout.id,
    ...(batchId ? { batch_id: batchId } : {}),
  });

  const transfer = await paystack<{ reference: string; status: string }>("/transfer", {
    method: "POST",
    body: JSON.stringify({
      source: "balance",
      amount: Math.round(Number(payout.amount_kes) * 100),
      currency: "KES",
      recipient: recipientCode,
      reference: transferRef,
      reason: "Forecast Arena payout",
    }),
  });

  await admin
    .from("pa_payout_requests")
    .update({ status: "approved" })
    .eq("id", payout.id);

  if (transfer.reference && transfer.reference !== transferRef) {
    await admin
      .from("pa_payment_transactions")
      .update({ provider_reference: transfer.reference })
      .eq("provider_reference", transferRef);
  }

  return { transfer, transferRef };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    // --- Authenticate the caller and require the Polls Hub admin role ---
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "").trim();
    if (!token) return json({ error: "Unauthorized" }, 401);

    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    const userId = userData?.user?.id;
    if (userErr || !userId) return json({ error: "Unauthorized" }, 401);

    const { data: adminRow } = await admin
      .from("pa_user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!adminRow) return json({ error: "Forbidden" }, 403);

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action ?? "");

    // --- Single payout ---
    if (action === "send") {
      const payoutId = String(body?.payoutId ?? "");
      if (!payoutId) return json({ error: "Missing payout id." }, 400);

      const { data: payout, error } = await admin
        .from("pa_payout_requests")
        .select("id, user_id, amount_kes, mpesa_phone, status")
        .eq("id", payoutId)
        .single();
      if (error || !payout) return json({ error: "Payout not found." }, 404);
      if (payout.status !== "pending" && payout.status !== "approved") {
        return json({ error: `Cannot send a payout in status: ${payout.status}` }, 400);
      }

      const { transfer, transferRef } = await dispatchOne(payout as Payout);
      return json({ reference: transfer.reference ?? transferRef, status: transfer.status });
    }

    // --- Batch payouts ---
    if (action === "batch") {
      const ids: string[] | undefined = Array.isArray(body?.payoutRequestIds)
        ? body.payoutRequestIds.map(String)
        : undefined;
      const limit = Math.min(Math.max(Number(body?.limit) || 100, 1), 500);

      let query = admin
        .from("pa_payout_requests")
        .select("id, user_id, amount_kes, mpesa_phone, status");

      if (ids && ids.length) {
        query = query.in("id", ids);
      } else {
        query = query
          .eq("status", "pending")
          .order("created_at", { ascending: true })
          .limit(limit);
      }

      const { data: rows, error } = await query;
      if (error) return json({ error: error.message }, 400);

      const targets = ((rows ?? []) as Payout[]).filter(
        (r) => r.status === "pending" || r.status === "approved",
      );

      const batchId = crypto.randomUUID();
      const errors: Array<{ payoutId: string; message: string }> = [];
      let dispatched = 0;

      for (let i = 0; i < targets.length; i += CHUNK_SIZE) {
        const chunk = targets.slice(i, i + CHUNK_SIZE);

        for (const payout of chunk) {
          try {
            await dispatchOne(payout, batchId);
            dispatched += 1;
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            errors.push({ payoutId: payout.id, message });

            // Refund the reservation so funds return to available_kes.
            try {
              await admin.rpc("pa_set_payout_status", {
                p_payout_id: payout.id,
                p_new_status: "rejected",
                p_admin_notes: `batch dispatch failed: ${message.slice(0, 200)}`,
              });
            } catch (refundErr) {
              console.error("[batch] refund failed", payout.id, refundErr);
            }

            await admin
              .from("pa_payment_transactions")
              .update({
                provider_status: "failed",
                failure_reason: message.slice(0, 500),
              })
              .eq("payout_request_id", payout.id)
              .eq("provider_status", "processing");
          }
        }

        if (i + CHUNK_SIZE < targets.length) await sleep(500);
      }

      return json({ batchId, attempted: targets.length, dispatched, failed: errors.length, errors });
    }

    return json({ error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[pa-paystack-payouts]", message);
    return json({ error: message }, 500);
  }
});
