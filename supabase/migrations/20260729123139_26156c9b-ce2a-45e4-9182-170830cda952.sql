-- Survey structure
DO $$ BEGIN
  CREATE TYPE public.pa_poll_question_kind AS ENUM ('single','multi','scale','text');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE public.pa_poll_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES public.pa_polls(id) ON DELETE CASCADE,
  prompt text NOT NULL,
  kind public.pa_poll_question_kind NOT NULL DEFAULT 'single',
  required boolean NOT NULL DEFAULT true,
  scale_min int,
  scale_max int,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pa_poll_questions_poll_idx ON public.pa_poll_questions(poll_id, sort_order);
GRANT SELECT ON public.pa_poll_questions TO anon, authenticated;
GRANT ALL ON public.pa_poll_questions TO service_role;
ALTER TABLE public.pa_poll_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads poll questions" ON public.pa_poll_questions FOR SELECT USING (true);
CREATE POLICY "Admins manage poll questions" ON public.pa_poll_questions FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));
CREATE TRIGGER pa_poll_questions_updated BEFORE UPDATE ON public.pa_poll_questions
  FOR EACH ROW EXECUTE FUNCTION public.pa_tg_set_updated_at();

CREATE TABLE public.pa_poll_question_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES public.pa_poll_questions(id) ON DELETE CASCADE,
  label text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pa_poll_q_options_q_idx ON public.pa_poll_question_options(question_id, sort_order);
GRANT SELECT ON public.pa_poll_question_options TO anon, authenticated;
GRANT ALL ON public.pa_poll_question_options TO service_role;
ALTER TABLE public.pa_poll_question_options ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads poll options" ON public.pa_poll_question_options FOR SELECT USING (true);
CREATE POLICY "Admins manage poll options" ON public.pa_poll_question_options FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));

CREATE TABLE public.pa_poll_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES public.pa_polls(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  reward_kes numeric(10,2) NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (poll_id, user_id)
);
CREATE INDEX pa_poll_responses_user_idx ON public.pa_poll_responses(user_id, created_at DESC);
GRANT SELECT, INSERT ON public.pa_poll_responses TO authenticated;
GRANT ALL ON public.pa_poll_responses TO service_role;
ALTER TABLE public.pa_poll_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own responses" ON public.pa_poll_responses FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users create own responses" ON public.pa_poll_responses FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage responses" ON public.pa_poll_responses FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));

CREATE TABLE public.pa_poll_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  response_id uuid NOT NULL REFERENCES public.pa_poll_responses(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES public.pa_poll_questions(id) ON DELETE CASCADE,
  option_id uuid REFERENCES public.pa_poll_question_options(id) ON DELETE SET NULL,
  value_text text,
  value_numeric numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pa_poll_answers_response_idx ON public.pa_poll_answers(response_id);
CREATE INDEX pa_poll_answers_question_idx ON public.pa_poll_answers(question_id);
GRANT SELECT, INSERT ON public.pa_poll_answers TO authenticated;
GRANT ALL ON public.pa_poll_answers TO service_role;
ALTER TABLE public.pa_poll_answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own answers" ON public.pa_poll_answers FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.pa_poll_responses r WHERE r.id = response_id AND r.user_id = auth.uid()));
CREATE POLICY "Users insert own answers" ON public.pa_poll_answers FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.pa_poll_responses r WHERE r.id = response_id AND r.user_id = auth.uid()));
CREATE POLICY "Admins manage answers" ON public.pa_poll_answers FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));

-- Themes
ALTER TABLE public.pa_categories
  ADD COLUMN IF NOT EXISTS icon text,
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'theme';

INSERT INTO public.pa_categories (slug, name, color, icon, kind, sort_order) VALUES
  ('economy',     'Economy',              'signal-blue',  'TrendingUp', 'theme', 10),
  ('money',       'Money & Fintech',      'forecast-gold','Wallet',     'theme', 20),
  ('markets',     'Markets & Investing',  'arena-coral',  'LineChart',  'theme', 30),
  ('brands',      'Brands & Consumer',    'live-cyan',    'ShoppingBag','theme', 40),
  ('work',        'Work & Talent',        'signal-blue',  'Briefcase',  'theme', 50),
  ('society',     'Society',              'forecast-gold','Users',      'theme', 60),
  ('politics',    'Politics & Policy',    'arena-coral',  'Landmark',   'theme', 70),
  ('technology',  'Technology',           'live-cyan',    'Cpu',        'theme', 80),
  ('agriculture', 'Agriculture',          'signal-blue',  'Sprout',     'theme', 90),
  ('health',      'Health',               'arena-coral',  'HeartPulse', 'theme', 100),
  ('sports',      'Sports',               'forecast-gold','Trophy',     'theme', 110)
ON CONFLICT (slug) DO UPDATE
  SET name = EXCLUDED.name, color = EXCLUDED.color, icon = EXCLUDED.icon,
      kind = EXCLUDED.kind, sort_order = EXCLUDED.sort_order;

-- Countries
CREATE TABLE IF NOT EXISTS public.pa_countries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  flag_emoji text,
  is_live boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pa_countries TO anon, authenticated;
GRANT ALL ON public.pa_countries TO service_role;
ALTER TABLE public.pa_countries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "countries public read" ON public.pa_countries FOR SELECT USING (true);
CREATE POLICY "countries admin write" ON public.pa_countries FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));
INSERT INTO public.pa_countries (code, name, flag_emoji, is_live, sort_order) VALUES
  ('KE','Kenya','🇰🇪',true,1),
  ('NG','Nigeria','🇳🇬',false,2),
  ('GH','Ghana','🇬🇭',false,3),
  ('ZA','South Africa','🇿🇦',false,4),
  ('UG','Uganda','🇺🇬',false,5),
  ('TZ','Tanzania','🇹🇿',false,6)
ON CONFLICT (code) DO NOTHING;

-- Enrich polls
ALTER TABLE public.pa_polls
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS purpose text,
  ADD COLUMN IF NOT EXISTS what_it_measures text,
  ADD COLUMN IF NOT EXISTS methodology_note text,
  ADD COLUMN IF NOT EXISTS country_code text NOT NULL DEFAULT 'KE',
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'survey',
  ADD COLUMN IF NOT EXISTS preview_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS est_minutes int,
  ADD COLUMN IF NOT EXISTS completion_reward_kes int,
  ADD COLUMN IF NOT EXISTS respondent_count int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cross_country jsonb,
  ADD COLUMN IF NOT EXISTS index_slug text;

-- Articles
CREATE TABLE IF NOT EXISTS public.pa_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  dek text,
  hero_image_url text,
  body jsonb NOT NULL DEFAULT '[]'::jsonb,
  author text,
  byline text NOT NULL DEFAULT 'Econsult Africa',
  category_id uuid REFERENCES public.pa_categories(id) ON DELETE SET NULL,
  country_code text DEFAULT 'KE',
  article_type text NOT NULL DEFAULT 'insight',
  status text NOT NULL DEFAULT 'published',
  linked_poll_slug text,
  linked_index_slug text,
  linked_report_slug text,
  sponsor_name text,
  read_minutes int,
  published_at timestamptz NOT NULL DEFAULT now(),
  is_featured boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pa_articles TO anon, authenticated;
GRANT ALL ON public.pa_articles TO service_role;
ALTER TABLE public.pa_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "articles public read published" ON public.pa_articles FOR SELECT USING (status='published');
CREATE POLICY "articles admin write" ON public.pa_articles FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));
CREATE TRIGGER pa_trg_articles_updated BEFORE UPDATE ON public.pa_articles
  FOR EACH ROW EXECUTE FUNCTION public.pa_tg_set_updated_at();

-- Indexes
CREATE TABLE IF NOT EXISTS public.pa_indexes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  methodology_note text,
  source_standard text,
  unit text,
  category_id uuid REFERENCES public.pa_categories(id) ON DELETE SET NULL,
  country_code text DEFAULT 'KE',
  latest_value numeric,
  change_value numeric,
  is_sample boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pa_indexes TO anon, authenticated;
GRANT ALL ON public.pa_indexes TO service_role;
ALTER TABLE public.pa_indexes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "indexes public read" ON public.pa_indexes FOR SELECT USING (is_published);
CREATE POLICY "indexes admin write" ON public.pa_indexes FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));
CREATE TRIGGER pa_trg_indexes_updated BEFORE UPDATE ON public.pa_indexes
  FOR EACH ROW EXECUTE FUNCTION public.pa_tg_set_updated_at();

CREATE TABLE IF NOT EXISTS public.pa_index_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  index_id uuid NOT NULL REFERENCES public.pa_indexes(id) ON DELETE CASCADE,
  period date NOT NULL,
  value numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (index_id, period)
);
GRANT SELECT ON public.pa_index_points TO anon, authenticated;
GRANT ALL ON public.pa_index_points TO service_role;
ALTER TABLE public.pa_index_points ENABLE ROW LEVEL SECURITY;
CREATE POLICY "index_points public read" ON public.pa_index_points FOR SELECT USING (true);
CREATE POLICY "index_points admin write" ON public.pa_index_points FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));

-- Rankings
CREATE TABLE IF NOT EXISTS public.pa_rankings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  methodology_note text,
  category_id uuid REFERENCES public.pa_categories(id) ON DELETE SET NULL,
  country_code text DEFAULT 'KE',
  sample_size int,
  is_sample boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pa_rankings TO anon, authenticated;
GRANT ALL ON public.pa_rankings TO service_role;
ALTER TABLE public.pa_rankings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rankings public read" ON public.pa_rankings FOR SELECT USING (is_published);
CREATE POLICY "rankings admin write" ON public.pa_rankings FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));
CREATE TRIGGER pa_trg_rankings_updated BEFORE UPDATE ON public.pa_rankings
  FOR EACH ROW EXECUTE FUNCTION public.pa_tg_set_updated_at();

CREATE TABLE IF NOT EXISTS public.pa_ranking_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ranking_id uuid NOT NULL REFERENCES public.pa_rankings(id) ON DELETE CASCADE,
  label text NOT NULL,
  logo_url text,
  score numeric,
  rank int NOT NULL,
  change int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pa_ranking_entries TO anon, authenticated;
GRANT ALL ON public.pa_ranking_entries TO service_role;
ALTER TABLE public.pa_ranking_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ranking_entries public read" ON public.pa_ranking_entries FOR SELECT USING (true);
CREATE POLICY "ranking_entries admin write" ON public.pa_ranking_entries FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));

-- Reports
CREATE TABLE IF NOT EXISTS public.pa_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text,
  contents jsonb NOT NULL DEFAULT '[]'::jsonb,
  cover_url text,
  sample_url text,
  file_url text,
  category_id uuid REFERENCES public.pa_categories(id) ON DELETE SET NULL,
  country_code text DEFAULT 'KE',
  price_kes int NOT NULL DEFAULT 0,
  access text NOT NULL DEFAULT 'free',
  is_sample boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pa_reports TO anon, authenticated;
GRANT ALL ON public.pa_reports TO service_role;
ALTER TABLE public.pa_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reports public read" ON public.pa_reports FOR SELECT USING (is_published);
CREATE POLICY "reports admin write" ON public.pa_reports FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));
CREATE TRIGGER pa_trg_reports_updated BEFORE UPDATE ON public.pa_reports
  FOR EACH ROW EXECUTE FUNCTION public.pa_tg_set_updated_at();

-- Podcast episodes
CREATE TABLE IF NOT EXISTS public.pa_podcast_episodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  guest_name text,
  guest_title text,
  guest_org text,
  audio_url text,
  video_url text,
  duration_label text,
  linked_market_slug text,
  published_at timestamptz NOT NULL DEFAULT now(),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pa_podcast_episodes TO anon, authenticated;
GRANT ALL ON public.pa_podcast_episodes TO service_role;
ALTER TABLE public.pa_podcast_episodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "podcast public read" ON public.pa_podcast_episodes FOR SELECT USING (is_published);
CREATE POLICY "podcast admin write" ON public.pa_podcast_episodes FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));
CREATE TRIGGER pa_trg_podcast_updated BEFORE UPDATE ON public.pa_podcast_episodes
  FOR EACH ROW EXECUTE FUNCTION public.pa_tg_set_updated_at();

-- Daily questions
CREATE TABLE IF NOT EXISTS public.pa_daily_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  results jsonb NOT NULL DEFAULT '[]'::jsonb,
  country_code text DEFAULT 'KE',
  active_date date NOT NULL DEFAULT current_date,
  is_sample boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pa_daily_questions TO anon, authenticated;
GRANT ALL ON public.pa_daily_questions TO service_role;
ALTER TABLE public.pa_daily_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "daily_q public read" ON public.pa_daily_questions FOR SELECT USING (true);
CREATE POLICY "daily_q admin write" ON public.pa_daily_questions FOR ALL TO authenticated
  USING (app_private.pa_has_role(auth.uid(),'admin'))
  WITH CHECK (app_private.pa_has_role(auth.uid(),'admin'));