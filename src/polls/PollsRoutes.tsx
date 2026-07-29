import { Route, Routes } from "react-router-dom";
import { AuthProvider as PollsAuthProvider } from "@/polls/lib/auth-context";
import Home from "@/polls/pages/Home";
import Explore from "@/polls/pages/Explore";
import Arena from "@/polls/pages/Arena";
import ArenaDetail from "@/polls/pages/ArenaDetail";
import PollDetail from "@/polls/pages/PollDetail";
import TakePoll from "@/polls/pages/TakePoll";
import Search from "@/polls/pages/Search";
import HowItWorks from "@/polls/pages/HowItWorks";
import Rewards from "@/polls/pages/Rewards";
import Insights from "@/polls/pages/Insights";
import InsightDetail from "@/polls/pages/InsightDetail";
import Indexes from "@/polls/pages/Indexes";
import IndexDetail from "@/polls/pages/IndexDetail";
import MwananchiTaxSentimentSurvey from "@/polls/pages/MwananchiTaxSentimentSurvey";
import Rankings from "@/polls/pages/Rankings";
import RankingDetail from "@/polls/pages/RankingDetail";
import Reports from "@/polls/pages/Reports";
import ReportDetail from "@/polls/pages/ReportDetail";
import Podcast from "@/polls/pages/Podcast";
import PodcastDetail from "@/polls/pages/PodcastDetail";
import About from "@/polls/pages/About";
import ForSponsors from "@/polls/pages/ForSponsors";
import NotFound from "@/pages/NotFound";

/**
 * The Polls Hub sub-application. Everything lives under /polls and carries its
 * own auth context so it can read the pa_* profile tables independently of the
 * main Econsult session provider.
 */
export default function PollsRoutes() {
  return (
    <PollsAuthProvider>
      <Routes>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="arena" element={<Arena />} />
        <Route path="arena/:slug" element={<ArenaDetail />} />
        <Route path="poll/:slug" element={<PollDetail />} />
        <Route path="take/:slug" element={<TakePoll />} />
        <Route path="search" element={<Search />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="rewards" element={<Rewards />} />
        <Route path="insights" element={<Insights />} />
        <Route path="insights/:slug" element={<InsightDetail />} />
        <Route path="indexes" element={<Indexes />} />
        <Route
          path="indexes/mwananchi-tax-sentiment-index"
          element={<MwananchiTaxSentimentSurvey />}
        />
        <Route path="indexes/:slug" element={<IndexDetail />} />
        <Route path="rankings" element={<Rankings />} />
        <Route path="rankings/:slug" element={<RankingDetail />} />
        <Route path="reports" element={<Reports />} />
        <Route path="reports/:slug" element={<ReportDetail />} />
        <Route path="podcast" element={<Podcast />} />
        <Route path="podcast/:slug" element={<PodcastDetail />} />
        <Route path="about" element={<About />} />
        <Route path="for-sponsors" element={<ForSponsors />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </PollsAuthProvider>
  );
}
