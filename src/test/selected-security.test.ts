import { describe, expect, it } from "vitest";
import { supabase } from "@/integrations/supabase/client";

describe("selected private-record access controls", () => {
  for (const table of ["platform_fees", "positions", "trades", "transfer_recipients", "voter_profiles", "user_profiles", "pa_profiles", "platform_config_audit", "admin_audit_log", "transactions", "sales_funnel_events", "sample_downloads", "inquiries", "votes"]) {
    it(`does not expose ${table} to signed-out visitors`, async () => {
      const { data, error } = await (supabase as any).from(table).select("*").limit(1);
      expect(error === null || error.code === "42501").toBe(true);
      expect(data ?? []).toEqual([]);
    });
  }

  for (const table of ["pa_feature_flags", "pa_poll_questions", "pa_poll_question_options", "pa_prize_pools", "pa_ranking_entries", "pa_countries", "pa_categories", "pa_daily_questions", "pa_index_points", "listings"]) {
    it(`retains permitted public discovery in ${table}`, async () => {
      const { error } = await (supabase as any).from(table).select("*").limit(1);
      expect(error).toBeNull();
    });
  }

  it("excludes private contact and device fields from community profiles", async () => {
    const { data, error } = await supabase.from("community_profiles").select("*").limit(1);
    expect(error).toBeNull();
    expect(data?.length).toBe(1);
    expect(Object.keys(data?.[0] ?? {}).sort()).toEqual(["id", "user_id", "username", "display_handle", "country", "occupation", "created_at"].sort());
  });

  it("rejects an anonymous forged vote", async () => {
    const { error } = await supabase.from("votes").insert({
      poll_id: "00000000-0000-0000-0000-000000000001",
      option_id: "00000000-0000-0000-0000-000000000002",
      voter_fingerprint: "security-test-no-write",
      user_id: null,
    });
    expect(error?.code).toBe("42501");
  });

  it("keeps the public platform mode readable", async () => {
    const { data, error } = await supabase.from("platform_config").select("id,pro_mode");
    expect(error).toBeNull();
    expect(data?.map(row => row.id)).toEqual([1]);
  });
});