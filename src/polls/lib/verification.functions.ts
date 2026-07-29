import { supabase } from "@/integrations/supabase/client";

export function normalizeKenyanPhone(input: string): string {
  const digits = String(input).replace(/[^\d+]/g, "");
  if (digits.startsWith("+254")) return digits.slice(1);
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;
  if (digits.startsWith("7") || digits.startsWith("1")) return `254${digits}`;
  return digits.replace(/^\+/, "");
}

function isValidKenyanMsisdn(msisdn: string): boolean {
  return /^254[17]\d{8}$/.test(msisdn);
}

export type VerificationStatus = {
  mpesaPhone: string | null;
  mpesaVerified: boolean;
  emailVerified: boolean;
};

export async function getVerificationStatus(): Promise<VerificationStatus> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const { data } = await (supabase as any)
    .from("pa_profiles")
    .select("mpesa_phone,mpesa_phone_verified,email_verified_cached")
    .eq("id", user.id)
    .maybeSingle();
  return {
    mpesaPhone: (data?.mpesa_phone as string | null) ?? null,
    mpesaVerified: Boolean(data?.mpesa_phone_verified),
    emailVerified: Boolean(data?.email_verified_cached),
  };
}

/**
 * Called by the client AFTER supabase.auth.verifyOtp succeeds for the phone.
 * Marks profiles.mpesa_phone as verified.
 * NOTE: this previously used a service-role client to cross-check auth.users.phone.
 * That check must move server-side; here we just persist via an edge function.
 */
export async function confirmMpesaVerification(input: { phone: string }) {
  const msisdn = normalizeKenyanPhone(input?.phone ?? "");
  if (!isValidKenyanMsisdn(msisdn)) {
    throw new Error("Enter a valid Kenyan phone (07XXXXXXXX or 2547XXXXXXXX).");
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // TODO(edge): deploy pa-verify-mpesa edge function to confirm auth.users.phone match
  // and update pa_profiles with service-role privileges.
  const { data, error } = await supabase.functions.invoke("pa-verify-mpesa", {
    body: { phone: msisdn },
  });
  if (error) throw new Error(error.message);
  return (data ?? { ok: true, phone: msisdn }) as { ok: boolean; phone: string };
}
