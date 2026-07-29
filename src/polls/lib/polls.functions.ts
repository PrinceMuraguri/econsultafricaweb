import { supabase } from "@/integrations/supabase/client";

export type PollQuestion = {
  id: string;
  prompt: string;
  kind: "single" | "multi" | "scale" | "text";
  required: boolean;
  scale_min: number | null;
  scale_max: number | null;
  sort_order: number;
  options: { id: string; label: string; sort_order: number }[];
};

export type PollDetail = {
  id: string;
  slug: string;
  title: string;
  question: string;
  summary: string | null;
  status: string;
  closes_at: string | null;
  sponsor_name: string | null;
  reward_kes: number;
  category: { slug: string; name: string; color: string | null } | null;
  questions: PollQuestion[];
};

export async function getPollBySlug(data: { slug: string }): Promise<PollDetail | null> {
  if (!data?.slug) throw new Error("slug required");
  const { data: poll, error } = await (supabase as any)
    .from("pa_polls")
    .select(
      `id, slug, title, question, summary, status, closes_at, sponsor_name, reward_kes,
       category:pa_categories(slug,name,color),
       questions:pa_poll_questions(
         id, prompt, kind, required, scale_min, scale_max, sort_order,
         options:pa_poll_question_options(id,label,sort_order)
       )`,
    )
    .eq("slug", data.slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!poll) return null;
  const questions = ((poll.questions ?? []) as PollQuestion[])
    .map((q) => ({
      ...q,
      options: (q.options ?? []).sort((a, b) => a.sort_order - b.sort_order),
    }))
    .sort((a, b) => a.sort_order - b.sort_order);
  return { ...(poll as unknown as PollDetail), questions };
}

export type PollAnswerInput = {
  questionId: string;
  optionId?: string | null;
  optionIds?: string[];
  text?: string | null;
  value?: number | null;
};

export type SubmitPollResponseInput = {
  pollId: string;
  answers: PollAnswerInput[];
};

export async function getMyPollResponse(data: { pollId: string }) {
  if (!data?.pollId) throw new Error("pollId required");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const { data: row, error } = await (supabase as any)
    .from("pa_poll_responses")
    .select("id, completed_at, reward_kes")
    .eq("user_id", user.id)
    .eq("poll_id", data.pollId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return row;
}

export async function submitPollResponse(data: SubmitPollResponseInput) {
  if (!data?.pollId) throw new Error("pollId required");
  if (!Array.isArray(data.answers)) throw new Error("answers required");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const userId = user.id;

  const { data: poll, error: pErr } = await (supabase as any)
    .from("pa_polls")
    .select("id,status,reward_kes")
    .eq("id", data.pollId)
    .maybeSingle();
  if (pErr) throw new Error(pErr.message);
  if (!poll) throw new Error("Poll not found");
  if (poll.status !== "open") throw new Error("This poll is closed.");

  const { data: questions, error: qErr } = await (supabase as any)
    .from("pa_poll_questions")
    .select("id,kind,required")
    .eq("poll_id", data.pollId);
  if (qErr) throw new Error(qErr.message);

  const qMap = new Map(
    (questions ?? []).map((q: any) => [q.id, q as { id: string; kind: string; required: boolean }]),
  );

  for (const q of questions ?? []) {
    if (!q.required) continue;
    const a = data.answers.find((x) => x.questionId === q.id);
    if (!a) throw new Error("Please answer every required question.");
    if (q.kind === "single" && !a.optionId) throw new Error("Please pick an option for every required question.");
    if (q.kind === "multi" && (!a.optionIds || a.optionIds.length === 0))
      throw new Error("Please pick at least one option.");
    if (q.kind === "scale" && (a.value === null || a.value === undefined))
      throw new Error("Please answer the scale question.");
    if (q.kind === "text" && !a.text?.trim()) throw new Error("Please complete the text response.");
  }

  const { data: existing } = await (supabase as any)
    .from("pa_poll_responses")
    .select("id")
    .eq("user_id", userId)
    .eq("poll_id", data.pollId)
    .maybeSingle();
  if (existing) throw new Error("You've already completed this poll.");

  const reward = Number(poll.reward_kes ?? 0);
  const { data: response, error: rErr } = await (supabase as any)
    .from("pa_poll_responses")
    .insert({ poll_id: data.pollId, user_id: userId, reward_kes: reward })
    .select("id")
    .single();
  if (rErr) throw new Error(rErr.message);

  const rows: {
    response_id: string;
    question_id: string;
    option_id?: string | null;
    value_text?: string | null;
    value_numeric?: number | null;
  }[] = [];
  for (const a of data.answers) {
    const q: any = qMap.get(a.questionId);
    if (!q) continue;
    if (q.kind === "single" && a.optionId) {
      rows.push({ response_id: response.id, question_id: q.id, option_id: a.optionId });
    } else if (q.kind === "multi" && a.optionIds?.length) {
      for (const oid of a.optionIds) {
        rows.push({ response_id: response.id, question_id: q.id, option_id: oid });
      }
    } else if (q.kind === "scale" && a.value !== null && a.value !== undefined) {
      rows.push({ response_id: response.id, question_id: q.id, value_numeric: a.value });
    } else if (q.kind === "text" && a.text) {
      rows.push({ response_id: response.id, question_id: q.id, value_text: a.text.slice(0, 2000) });
    }
  }
  if (rows.length) {
    const { error: aErr } = await (supabase as any).from("pa_poll_answers").insert(rows);
    if (aErr) throw new Error(aErr.message);
  }

  if (reward > 0) {
    const { error: rErr2 } = await (supabase as any).rpc("pa_complete_survey_reward", {
      p_response_id: response.id,
    });
    if (rErr2) throw new Error(rErr2.message);
  }

  return { responseId: response.id, rewardKes: reward };
}
