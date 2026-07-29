import { supabase } from "@/integrations/supabase/client";

export type SubmitPredictionInput = {
  marketId: string;
  outcomeId: string;
  confidence: number;
};

export type MyPrediction = {
  id: string;
  market_id: string;
  outcome_id: string;
  confidence: number;
  created_at: string;
  updated_at: string;
};

export async function submitPrediction(input: SubmitPredictionInput): Promise<MyPrediction> {
  if (!input?.marketId || !input?.outcomeId) {
    throw new Error("marketId and outcomeId are required");
  }
  const confidence = Math.round(Number(input.confidence));
  if (!Number.isFinite(confidence) || confidence < 1 || confidence > 100) {
    throw new Error("Confidence must be between 1 and 100");
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error: rpcErr } = await (supabase as any).rpc("pa_place_prediction", {
    p_market_id: input.marketId,
    p_outcome_id: input.outcomeId,
    p_confidence: confidence,
    p_stake_kes: 0,
  });
  if (rpcErr) throw new Error(rpcErr.message);

  const { data: row, error } = await (supabase as any)
    .from("pa_predictions")
    .select("id,market_id,outcome_id,confidence,created_at,updated_at")
    .eq("market_id", input.marketId)
    .eq("user_id", user.id)
    .single();
  if (error) throw new Error(error.message);
  return row as MyPrediction;
}

export async function getMyPredictionForMarket(input: { marketId: string }): Promise<MyPrediction | null> {
  if (!input?.marketId) throw new Error("marketId is required");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: row, error } = await (supabase as any)
    .from("pa_predictions")
    .select("id,market_id,outcome_id,confidence,created_at,updated_at")
    .eq("market_id", input.marketId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (row ?? null) as MyPrediction | null;
}
