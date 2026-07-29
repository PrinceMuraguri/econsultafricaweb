import { supabase } from "@/integrations/supabase/client";

export type DashboardStats = {
  balanceKes: number;
  openForecasts: number;
  resolvedForecasts: number;
  correct: number;
  accuracyPct: number | null;
  brierScore: number | null;
  totalEarnedKes: number;
};

export type DashboardPredictionRow = {
  id: string;
  confidence: number;
  is_resolved: boolean;
  created_at: string;
  market: {
    id: string;
    slug: string;
    title: string;
    status: string;
    closes_at: string | null;
  } | null;
  outcome: { id: string; label: string; is_winning: boolean | null } | null;
};

export async function getDashboard() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const userId = user.id;

  const [{ data: preds }, { data: bal }] = await Promise.all([
    (supabase as any)
      .from("pa_predictions")
      .select(
        "id,confidence,is_resolved,created_at,market:pa_markets(id,slug,title,status,closes_at),outcome:pa_market_outcomes(id,label,is_winning)",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(25),
    (supabase as any)
      .from("pa_wallet_balances")
      .select("available_kes,lifetime_rewards_kes,lifetime_winnings_kes")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  const balance = Number(bal?.available_kes ?? 0);
  const earned = Number(bal?.lifetime_rewards_kes ?? 0) + Number(bal?.lifetime_winnings_kes ?? 0);

  const rows = (preds ?? []) as unknown as DashboardPredictionRow[];
  const resolved = rows.filter((r) => r.is_resolved && r.outcome);
  const correct = resolved.filter((r) => r.outcome?.is_winning === true).length;
  const accuracy = resolved.length ? (correct / resolved.length) * 100 : null;
  const brier = resolved.length
    ? resolved.reduce((acc, r) => {
        const p = (r.confidence ?? 50) / 100;
        const y = r.outcome?.is_winning ? 1 : 0;
        return acc + (p - y) ** 2;
      }, 0) / resolved.length
    : null;

  const open = rows.filter(
    (r) => !r.is_resolved && r.market?.status === "open",
  ).length;

  const stats: DashboardStats = {
    balanceKes: Math.round(balance * 100) / 100,
    openForecasts: open,
    resolvedForecasts: resolved.length,
    correct,
    accuracyPct: accuracy === null ? null : Math.round(accuracy),
    brierScore: brier === null ? null : Math.round(brier * 1000) / 1000,
    totalEarnedKes: Math.round(earned * 100) / 100,
  };

  return { stats, recent: rows };
}
