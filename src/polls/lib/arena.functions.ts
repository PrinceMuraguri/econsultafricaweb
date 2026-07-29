import { supabase } from "@/integrations/supabase/client";

export type ArenaMarketOutcome = {
  id: string;
  label: string;
  implied_probability: number;
  sort_order: number;
};

export type ArenaMarket = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  question: string;
  status: string;
  opens_at: string | null;
  closes_at: string | null;
  resolves_at: string | null;
  sponsor_name: string | null;
  prize_pool_kes: number;
  category: { slug: string; name: string; color: string | null } | null;
  outcomes: ArenaMarketOutcome[];
};

export async function listArenaMarkets(): Promise<ArenaMarket[]> {
  const { data, error } = await (supabase as any)
    .from("pa_markets")
    .select(
      `id, slug, title, summary, question, status, opens_at, closes_at, resolves_at,
       sponsor_name, prize_pool_kes,
       category:pa_categories(slug,name,color),
       outcomes:pa_market_outcomes(id,label,implied_probability,sort_order)`,
    )
    .in("status", ["open", "closed", "resolved"])
    .order("closes_at", { ascending: true, nullsFirst: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []).map((m: any) => ({
    ...m,
    prize_pool_kes: Number(m.prize_pool_kes ?? 0),
    outcomes: (m.outcomes ?? [])
      .map((o: any) => ({
        ...o,
        implied_probability: Number(o.implied_probability ?? 0),
      }))
      .sort((a: any, b: any) => a.sort_order - b.sort_order),
  })) as ArenaMarket[];
}

export type ArenaPoll = {
  id: string;
  slug: string;
  title: string;
  question: string;
  summary: string | null;
  status: string;
  opens_at: string | null;
  closes_at: string | null;
  sponsor_name: string | null;
  category: { slug: string; name: string; color: string | null } | null;
};

export async function listInsightsPolls(): Promise<ArenaPoll[]> {
  const { data, error } = await (supabase as any)
    .from("pa_polls")
    .select(
      `id, slug, title, question, summary, status, opens_at, closes_at, sponsor_name,
       category:pa_categories(slug,name,color)`,
    )
    .in("status", ["open", "closed"])
    .order("closes_at", { ascending: true, nullsFirst: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []) as ArenaPoll[];
}

export type ArenaCategory = {
  id: string;
  slug: string;
  name: string;
  color: string | null;
};

export async function listCategories(): Promise<ArenaCategory[]> {
  const { data, error } = await (supabase as any)
    .from("pa_categories")
    .select("id,slug,name,color")
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as ArenaCategory[];
}

export async function getMarketBySlug(data: { slug: string }): Promise<ArenaMarket | null> {
  if (!data?.slug || typeof data.slug !== "string") {
    throw new Error("slug is required");
  }
  const { data: row, error } = await (supabase as any)
    .from("pa_markets")
    .select(
      `id, slug, title, summary, question, status, opens_at, closes_at, resolves_at,
       sponsor_name, prize_pool_kes,
       category:pa_categories(slug,name,color),
       outcomes:pa_market_outcomes(id,label,implied_probability,sort_order)`,
    )
    .eq("slug", data.slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!row) return null;
  return {
    ...row,
    prize_pool_kes: Number(row.prize_pool_kes ?? 0),
    outcomes: (row.outcomes ?? [])
      .map((o: any) => ({ ...o, implied_probability: Number(o.implied_probability ?? 0) }))
      .sort((a: any, b: any) => a.sort_order - b.sort_order),
  } as ArenaMarket;
}
