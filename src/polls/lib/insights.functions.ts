import { supabase } from "@/integrations/supabase/client";

const ARTICLE_COLS =
  "id, slug, title, dek, hero_image_url, body, author, byline, country_code, article_type, linked_poll_slug, linked_index_slug, linked_report_slug, sponsor_name, read_minutes, published_at, is_featured, is_sample, category:pa_categories(slug,name,color,icon)";

const INDEX_COLS =
  "id, slug, name, description, methodology_note, source_standard, unit, country_code, latest_value, change_value, is_sample, sort_order, category:pa_categories(slug,name,color,icon)";

const RANKING_COLS =
  "id, slug, title, description, methodology_note, country_code, sample_size, is_sample, published_at, category:pa_categories(slug,name,color,icon)";

const REPORT_COLS =
  "id, slug, title, summary, contents, cover_url, sample_url, category_id, country_code, price_kes, access, is_sample, is_featured, published_at, category:pa_categories(slug,name,color,icon)";

export async function listThemes() {
  const { data, error } = await (supabase as any)
    .from("pa_categories")
    .select("id, slug, name, color, icon, sort_order, kind")
    .order("sort_order");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listCountries() {
  const { data, error } = await (supabase as any)
    .from("pa_countries")
    .select("code, name, flag_emoji, is_live, sort_order")
    .order("sort_order");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listFeaturedArticles(data: { limit?: number } = {}) {
  const { data: rows, error } = await (supabase as any)
    .from("pa_articles")
    .select(ARTICLE_COLS)
    .eq("is_featured", true)
    .order("published_at", { ascending: false })
    .limit(data.limit ?? 6);
  if (error) throw new Error(error.message);
  return rows ?? [];
}

export async function listArticles(
  data: { category?: string; country?: string; limit?: number } = {},
) {
  let q = (supabase as any).from("pa_articles").select(ARTICLE_COLS).order("published_at", { ascending: false });
  if (data.country) q = q.eq("country_code", data.country);
  if (data.limit) q = q.limit(data.limit);
  const { data: rows, error } = await q;
  if (error) throw new Error(error.message);
  let result = rows ?? [];
  if (data.category) {
    result = result.filter((r: any) => r.category?.slug === data.category);
  }
  return result;
}

export async function getArticle(data: { slug: string }) {
  const { data: row, error } = await (supabase as any)
    .from("pa_articles")
    .select(ARTICLE_COLS)
    .eq("slug", data.slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return row;
}

export async function listIndexes() {
  const { data, error } = await (supabase as any)
    .from("pa_indexes")
    .select(INDEX_COLS)
    .order("sort_order");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getIndex(data: { slug: string }) {
  const { data: idx, error } = await (supabase as any)
    .from("pa_indexes")
    .select(INDEX_COLS)
    .eq("slug", data.slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!idx) return null;
  const { data: points, error: pErr } = await (supabase as any)
    .from("pa_index_points")
    .select("period, value")
    .eq("index_id", idx.id)
    .order("period");
  if (pErr) throw new Error(pErr.message);
  return { ...idx, points: points ?? [] };
}

export async function listRankings() {
  const { data, error } = await (supabase as any)
    .from("pa_rankings")
    .select(RANKING_COLS)
    .order("published_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getRanking(data: { slug: string }) {
  const { data: r, error } = await (supabase as any)
    .from("pa_rankings")
    .select(RANKING_COLS)
    .eq("slug", data.slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!r) return null;
  const { data: entries, error: eErr } = await (supabase as any)
    .from("pa_ranking_entries")
    .select("label, logo_url, score, rank, change")
    .eq("ranking_id", r.id)
    .order("rank");
  if (eErr) throw new Error(eErr.message);
  return { ...r, entries: entries ?? [] };
}

export async function listReports() {
  const { data, error } = await (supabase as any)
    .from("pa_reports")
    .select(REPORT_COLS)
    .order("published_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getReport(data: { slug: string }) {
  const { data: r, error } = await (supabase as any)
    .from("pa_reports")
    .select(REPORT_COLS)
    .eq("slug", data.slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return r;
}

export async function listPodcast() {
  const { data, error } = await (supabase as any)
    .from("pa_podcast_episodes")
    .select(
      "id, slug, title, description, guest_name, guest_title, guest_org, audio_url, video_url, duration_label, linked_market_slug, published_at",
    )
    .order("published_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getDailyQuestion() {
  const { data, error } = await (supabase as any)
    .from("pa_daily_questions")
    .select("id, question, options, results, country_code, active_date, is_sample")
    .order("active_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}
