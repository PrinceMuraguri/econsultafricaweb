import { supabase } from "@/integrations/supabase/client";

export type FeatureFlag = {
  key: string;
  enabled: boolean;
  description: string | null;
};

export async function listFeatureFlags(): Promise<FeatureFlag[]> {
  const { data, error } = await (supabase as any)
    .from("pa_feature_flags")
    .select("key, enabled, description");
  if (error) throw new Error(error.message);
  return (data ?? []) as FeatureFlag[];
}
