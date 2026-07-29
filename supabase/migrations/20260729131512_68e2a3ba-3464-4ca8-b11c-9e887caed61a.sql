GRANT INSERT ON public.pa_survey_submissions TO anon, authenticated;
GRANT ALL ON public.pa_survey_submissions TO service_role;
CREATE INDEX IF NOT EXISTS pa_survey_submissions_slug_idx ON public.pa_survey_submissions (survey_slug, submitted_at DESC);