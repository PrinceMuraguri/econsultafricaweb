import { supabase } from "@/integrations/supabase/client";

/**
 * Client-side wrappers for the Polls Hub M-Pesa payout dispatcher.
 * The Paystack secret key never touches the browser — every call is proxied
 * through the `pa-paystack-payouts` edge function, which re-checks that the
 * caller holds the Polls Hub admin role before touching money.
 */
async function invokePayouts<T>(action: string, payload: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("pa-paystack-payouts", {
    body: { action, ...payload },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(String(data.error));
  return data as T;
}

/** Admin-only: send a single queued payout to M-Pesa via Paystack Transfer. */
export async function sendMpesaPayout(data: { payoutId: string }) {
  if (!data?.payoutId) throw new Error("Missing payout id.");
  return invokePayouts<{ reference: string; status: string }>("send", {
    payoutId: String(data.payoutId),
  });
}

/**
 * Admin-only: dispatch a batch of pending payout requests to Paystack.
 * Omit `payoutRequestIds` to drain up to `limit` oldest pending requests.
 */
export async function processPayoutBatch(
  data: { payoutRequestIds?: string[]; limit?: number } = {},
) {
  return invokePayouts<{
    batchId: string;
    attempted: number;
    dispatched: number;
    failed: number;
    errors: Array<{ payoutId: string; message: string }>;
  }>("batch", {
    payoutRequestIds: Array.isArray(data.payoutRequestIds)
      ? data.payoutRequestIds.map(String)
      : undefined,
    limit: Math.min(Math.max(Number(data.limit) || 100, 1), 500),
  });
}
