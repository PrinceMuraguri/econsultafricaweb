CREATE TABLE public.pa_survey_submissions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  survey_slug text NOT NULL,
  interview_id text NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  elapsed text,
  rotating_module text,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  responses jsonb NOT NULL DEFAULT '[]'::jsonb,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.pa_survey_submissions TO anon;
GRANT INSERT ON public.pa_survey_submissions TO authenticated;
GRANT ALL ON public.pa_survey_submissions TO service_role;

ALTER TABLE public.pa_survey_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a survey response"
ON public.pa_survey_submissions FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE INDEX pa_survey_submissions_slug_idx ON public.pa_survey_submissions (survey_slug, submitted_at DESC);