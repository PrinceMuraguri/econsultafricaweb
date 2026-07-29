import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Shield, Lock, Eye, CheckCircle, DollarSign, Download,
  AlertTriangle, Loader2, BarChart3, Users, TrendingUp, RefreshCw
} from "lucide-react";
import PollManager from "@/components/admin/PollManager";
import SalesFunnelTab from "@/components/admin/SalesFunnelTab";
import AdminTradingTab from "@/components/admin/AdminTradingTab";
import RevenueFinanceTab from "@/components/admin/RevenueFinanceTab";
import AdminAICouncilTab from "@/components/admin/AdminAICouncilTab";
import PlatformModeTab from "@/components/admin/PlatformModeTab";
import SurveyResponsesTab from "@/components/admin/SurveyResponsesTab";
import { useAuth } from "@/contexts/AuthContext";
import CurrencyAmount from "@/components/CurrencyAmount";
import { formatCurrency } from "@/lib/currency";

const ADMIN_KEY_STORAGE = "econsult_admin_key";
const ADMIN_EMAILS = ['princemuraguri@gmail.com'];

// ────────────────────────────────────────────────────────────────────────────
// Identity resolver — batch-fetches user_profiles (by user_id) and
// voter_profiles (by voter_fingerprint) and returns a `resolve(uid?, fp?)`
// helper that yields { name, email } for any row.
// ────────────────────────────────────────────────────────────────────────────
export function useIdentityResolver(userIds: (string | null | undefined)[], fingerprints: (string | null | undefined)[]) {
  const distinctUserIds = Array.from(new Set(userIds.filter(Boolean) as string[]));
  const distinctFps = Array.from(new Set(fingerprints.filter(Boolean) as string[]));
  const userIdsKey = distinctUserIds.sort().join(",");
  const fpsKey = distinctFps.sort().join(",");

  const { data: profiles } = useQuery({
    queryKey: ["identity-user-profiles", userIdsKey],
    queryFn: async () => {
      if (distinctUserIds.length === 0) return [];
      const { data, error } = await supabase
        .from("user_profiles")
        .select("user_id, full_name, username")
        .in("user_id", distinctUserIds);
      if (error) throw error;
      return data || [];
    },
    enabled: distinctUserIds.length > 0,
    staleTime: 30000,
  });

  const { data: voters } = useQuery({
    queryKey: ["identity-voter-profiles", fpsKey],
    queryFn: async () => {
      if (distinctFps.length === 0) return [];
      const { data, error } = await supabase
        .from("voter_profiles")
        .select("voter_fingerprint, full_name, email")
        .in("voter_fingerprint", distinctFps);
      if (error) throw error;
      return data || [];
    },
    enabled: distinctFps.length > 0,
    staleTime: 30000,
  });

  const profileMap = new Map<string, { full_name: string; username: string }>();
  (profiles || []).forEach((p: any) => profileMap.set(p.user_id, p));

  const voterMap = new Map<string, { full_name: string; email: string }>();
  (voters || []).forEach((v: any) => voterMap.set(v.voter_fingerprint, v));

  return (userId?: string | null, fingerprint?: string | null) => {
    const profile = userId ? profileMap.get(userId) : undefined;
    const voter = fingerprint ? voterMap.get(fingerprint) : undefined;
    return {
      name: profile?.full_name || voter?.full_name || "Anonymous",
      email: voter?.email || "—",
      username: profile?.username || null,
    };
  };
}

// PollLink — admin-side clickable poll reference. Looks up title from already-loaded polls.
export function PollLink({ pollId, polls }: { pollId?: string | null; polls?: any[] }) {
  if (!pollId) return <span className="text-muted-foreground">—</span>;
  const poll = polls?.find((p: any) => p.id === pollId);
  const slug = poll?.slug;
  const title = poll?.title;
  const short = pollId.slice(0, 8);
  if (!slug) {
    return <span className="font-mono text-xs text-muted-foreground" title={pollId}>{short}…</span>;
  }
  return (
    <a
      href={`/forecast-arena-pro/${slug}`}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary hover:underline text-xs"
      title={title || pollId}
    >
      {title ? (title.length > 40 ? title.slice(0, 40) + "…" : title) : `${short}…`}
    </a>
  );
}

// OptionLabel — looks up the option label from a poll's poll_options
export function OptionLabel({ optionId, pollId, polls }: { optionId?: string | null; pollId?: string | null; polls?: any[] }) {
  if (!optionId) return <span className="text-muted-foreground">—</span>;
  const poll = polls?.find((p: any) => p.id === pollId);
  const opt = poll?.poll_options?.find((o: any) => o.id === optionId);
  const short = optionId.slice(0, 8);
  return (
    <div className="leading-tight">
      <div className="text-xs text-foreground">{opt?.label || `${short}…`}</div>
      {opt?.label && <div className="text-[10px] font-mono text-muted-foreground">{short}…</div>}
    </div>
  );
}

const AdminDashboard = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, proMode } = useAuth();
  const [adminKey, setAdminKey] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [validating, setValidating] = useState(true);
  const [keyInput, setKeyInput] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"entries" | "polls" | "payouts" | "audit" | "downloads" | "users" | "all-transactions" | "manage-polls" | "inquiries" | "archive" | "sales-funnel" | "trading" | "revenue" | "ai-council" | "platform-mode" | "surveys">("polls");
  const [archiving, setArchiving] = useState<string | null>(null);
  const [selectedPollId, setSelectedPollId] = useState<string | null>(null);
  const [selectedWinnerOptionId, setSelectedWinnerOptionId] = useState<string>("");
  const [payoutMode, setPayoutMode] = useState<'wallet' | 'mpesa'>('wallet');
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const isAdminUser = user && ADMIN_EMAILS.includes(user.email || '');

  // Validate stored admin key on mount
  useEffect(() => {
    const storedKey = localStorage.getItem(ADMIN_KEY_STORAGE)?.trim();
    if (!storedKey) {
      setValidating(false);
      return;
    }
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("admin-polls", {
          body: { admin_key: storedKey, action: "validate_admin" },
        });
        if (!error && !data?.error) {
          setAdminKey(storedKey);
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem(ADMIN_KEY_STORAGE);
        }
      } catch {
        localStorage.removeItem(ADMIN_KEY_STORAGE);
      } finally {
        setValidating(false);
      }
    })();
  }, []);

  const handleRefresh = () => {
    queryClient.invalidateQueries();
    setLastRefresh(new Date());
  };

  const handleLogin = async () => {
    const trimmedKey = keyInput.trim();
    if (!trimmedKey) return;
    setLoginLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-polls", {
        body: { admin_key: trimmedKey, action: "validate_admin" },
      });
      if (error) {
        // Try to parse the error context for a message
        const context = (error as any)?.context;
        let msg = "Invalid admin key.";
        if (context && typeof context.json === "function") {
          const parsed = await context.json().catch(() => null);
          if (parsed?.message || parsed?.error) msg = parsed.message || parsed.error;
        }
        toast({ title: "Access Denied", description: msg, variant: "destructive" });
        return;
      }
      if (data?.error) {
        toast({ title: "Access Denied", description: data.message || data.error, variant: "destructive" });
        return;
      }
      localStorage.setItem(ADMIN_KEY_STORAGE, trimmedKey);
      setAdminKey(trimmedKey);
      setIsAuthenticated(true);
      toast({ title: "✅ Authenticated", description: "Welcome back, admin." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Could not validate key.", variant: "destructive" });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_KEY_STORAGE);
    setAdminKey("");
    setIsAuthenticated(false);
    queryClient.clear();
  };

  // Set up realtime subscriptions for live updates
  useEffect(() => {
    if (!isAuthenticated) return;
    const channel = supabase
      .channel('admin-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'votes' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-all-votes"] });
        queryClient.invalidateQueries({ queryKey: ["admin-entries"] });
        queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
        queryClient.invalidateQueries({ queryKey: ["admin-poll-counts"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'demo_positions' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-poll-counts"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ai_agent_votes' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-poll-counts"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-all-transactions"] });
        queryClient.invalidateQueries({ queryKey: ["admin-transactions"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'voter_profiles' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-registered-users"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payouts' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
        queryClient.invalidateQueries({ queryKey: ["admin-payout-winners"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payout_transfers' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inquiries' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'polls' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
        queryClient.invalidateQueries({ queryKey: ["admin-poll-manager"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'positions' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-positions"] });
        queryClient.invalidateQueries({ queryKey: ["admin-trades"] });
        queryClient.invalidateQueries({ queryKey: ["admin-poll-counts"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trades' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-trades"] });
        queryClient.invalidateQueries({ queryKey: ["admin-trading-activity"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-trading-activity"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-trading-activity"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wallet_transactions' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-all-transactions"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_profiles' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-registered-users"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wallets' }, () => {
        queryClient.invalidateQueries({ queryKey: ["admin-all-transactions"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [isAuthenticated, queryClient]);

  // Fetch all polls
  const { data: polls, isLoading: pollsLoading } = useQuery({
    queryKey: ["admin-polls"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("polls")
        .select("*, poll_options!poll_options_poll_id_fkey(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // TODO: replace with admin_poll_participation() RPC when poll count > 100.
  // Current four .select("poll_id") fan-out is acceptable for our scale; a
  // SECURITY DEFINER RPC will pre-aggregate counts on the server.
  const { data: pollCounts } = useQuery({
    queryKey: ["admin-poll-counts"],
    queryFn: async () => {
      const [free, live, demo, ai] = await Promise.all([
        supabase.from("votes").select("poll_id").eq("is_staked", false),
        supabase.from("positions").select("poll_id"),
        (supabase as any).from("demo_positions").select("poll_id"),
        supabase.from("ai_agent_votes").select("poll_id"),
      ]);
      const tally = (rows: any[] | null | undefined) => {
        const m: Record<string, number> = {};
        (rows || []).forEach((r: any) => { m[r.poll_id] = (m[r.poll_id] || 0) + 1; });
        return m;
      };
      return {
        free: tally(free.data as any[]),
        live: tally(live.data as any[]),
        demo: tally(demo.data as any[]),
        ai: tally(ai.data as any[]),
      };
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Fetch all staked entries
  const { data: entries, isLoading: entriesLoading } = useQuery({
    queryKey: ["admin-entries", selectedPollId],
    queryFn: async () => {
      let query = supabase
        .from("votes")
        .select("*")
        .eq("is_staked", true)
        .order("created_at", { ascending: false });
      if (selectedPollId) query = query.eq("poll_id", selectedPollId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Fetch transactions
  const { data: transactions } = useQuery({
    queryKey: ["admin-transactions", selectedPollId],
    queryFn: async () => {
      let query = supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false });
      if (selectedPollId) query = query.eq("poll_id", selectedPollId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Fetch payouts
  const { data: payouts, isLoading: payoutsLoading } = useQuery({
    queryKey: ["admin-payouts", selectedPollId],
    queryFn: async () => {
      let query = supabase
        .from("payouts")
        .select("*")
        .order("created_at", { ascending: false });
      if (selectedPollId) query = query.eq("poll_id", selectedPollId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Fetch payout winners view
  const { data: payoutWinners } = useQuery({
    queryKey: ["admin-payout-winners"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payout_winners")
        .select("*");
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Fetch audit log
  const { data: auditLog } = useQuery({
    queryKey: ["admin-audit-log"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admin_audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

   // Fetch sample downloads
  const { data: sampleDownloads } = useQuery({
    queryKey: ["admin-sample-downloads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sample_downloads")
        .select("*")
        .order("downloaded_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Fetch registered users (user_profiles — not voter_profiles)
  const { data: registeredUsers } = useQuery({
    queryKey: ["admin-registered-users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Fetch inquiries
  const { data: inquiries } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("inquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  const { data: allTransactions } = useQuery({
    queryKey: ["admin-all-transactions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Fetch ALL votes
  const { data: allVotes } = useQuery({
    queryKey: ["admin-all-votes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("votes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  // Identity resolver — combines user_id (registered) + voter_fingerprint (legacy/anon)
  // sources across staked entries, all votes, and all transactions.
  const identityUserIds = [
    ...((entries || []).map((e: any) => e.user_id)),
    ...((allVotes || []).map((v: any) => v.user_id)),
  ];
  const identityFingerprints = [
    ...((entries || []).map((e: any) => e.voter_fingerprint)),
    ...((allVotes || []).map((v: any) => v.voter_fingerprint)),
    ...((allTransactions || []).map((t: any) => t.voter_fingerprint)),
  ];
  const resolveIdentity = useIdentityResolver(identityUserIds, identityFingerprints);


  const settleMutation = useMutation({
    mutationFn: async ({ pollId, winningOptionId }: { pollId: string; winningOptionId: string }) => {
      const { data, error } = await supabase.functions.invoke("settle-market", {
        body: { poll_id: pollId, winning_option_id: winningOptionId, admin_key: adminKey },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      const s = data.summary || {};
      const isDemo = s.mode === 'demo';
      const winners = s.winners ?? s.winners_with_payout ?? 0;
      const total = s.total_payouts ?? 0;
      const emails = s.emails_sent ?? s.emails_queued ?? 0;
      toast({
        title: isDemo ? "✅ Market Settled (demo)" : "✅ Market Settled",
        description: `${winners} winner${winners === 1 ? '' : 's'} · ${formatCurrency(total, proMode)} ${isDemo ? 'credited to demo wallets' : 'in payouts created'} · ${emails} email${emails === 1 ? '' : 's'} sent.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
      queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-audit-log"] });
    },
    onError: (err: any) => {
      toast({ title: "Settlement Failed", description: err.message, variant: "destructive" });
    },
  });

  const resendEmailsMutation = useMutation({
    mutationFn: async (pollId: string) => {
      const { data, error } = await supabase.functions.invoke("resend-settlement-emails", {
        body: { poll_id: pollId, admin_key: adminKey },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      const s = data.summary || {};
      toast({
        title: "📧 Settlement emails resent",
        description: `${s.emails_sent ?? 0} sent · ${s.emails_failed ?? 0} failed · ${s.voters_processed ?? 0} voters processed.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin-audit-log"] });
    },
    onError: (err: any) => {
      toast({ title: "Resend Failed", description: err.message, variant: "destructive" });
    },
  });

  // Run payouts mutation
  const payoutMutation = useMutation({
    mutationFn: async (pollId: string) => {
      const { data, error } = await supabase.functions.invoke("run-payouts", {
        body: { poll_id: pollId, admin_key: adminKey, payout_mode: payoutMode },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      toast({ title: "💰 Wallets Credited", description: `${(data.summary?.completed ?? data.summary?.processing) ?? 0} winners paid, ${data.summary?.failed ?? 0} failed.` });
      queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-audit-log"] });
    },
    onError: (err: any) => {
      toast({ title: "Payout Failed", description: err.message, variant: "destructive" });
    },
  });

  // CSV export
  const exportCSV = (data: any[], filename: string) => {
    if (!data?.length) return;
    const headers = Object.keys(data[0]);
    const csv = [
      headers.join(","),
      ...data.map(row => headers.map(h => JSON.stringify(row[h] ?? "")).join(","))
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (validating) {
    return (
      <Layout>
        <section className="section-padding">
          <div className="container-page max-w-md mx-auto">
            <div className="bg-card border border-border rounded-lg p-8 card-shadow text-center">
              <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
              <h1 className="font-display text-2xl font-bold text-foreground mb-2">Verifying Admin Access</h1>
              <p className="text-sm text-muted-foreground">Validating your credentials...</p>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  if (!isAuthenticated || !isAdminUser) {
    return (
      <Layout>
        <section className="section-padding">
          <div className="container-page max-w-md mx-auto">
            <div className="bg-card border border-border rounded-lg p-8 card-shadow text-center">
              <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h1 className="font-display text-2xl font-bold text-foreground mb-2">Admin Access</h1>
              {!isAdminUser && user ? (
                <p className="text-sm text-destructive mb-6">Your account ({user.email}) is not authorized for admin access.</p>
              ) : !user ? (
                <p className="text-sm text-muted-foreground mb-6">Please sign in with an admin account first, then enter your admin key.</p>
              ) : (
                <p className="text-sm text-muted-foreground mb-6">Enter your admin key to access the Forecast Arena dashboard.</p>
              )}
              {isAdminUser && (
                <div className="space-y-4">
                  <Input
                    type="password"
                    placeholder="Admin key"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  />
                  <Button onClick={handleLogin} className="w-full" disabled={!keyInput.trim() || loginLoading}>
                    {loginLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Shield className="w-4 h-4 mr-2" />}
                    {loginLoading ? "Validating..." : "Access Dashboard"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  const selectedPoll = polls?.find((p: any) => p.id === selectedPollId);

  return (
    <Layout>
      <section className="section-padding">
        <div className="container-page">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Forecast Arena Admin</h1>
              <p className="text-sm text-muted-foreground">Manage polls, settlements, and payouts</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-muted-foreground">Updated: {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              <Button variant="outline" size="sm" onClick={handleRefresh}><RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh</Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: BarChart3, label: "Active Polls", value: polls?.filter((p: any) => p.status === "active").length || 0 },
              { icon: Users, label: "Staked Entries", value: entries?.length || 0 },
              { icon: DollarSign, label: "Total Staked", value: `$${(entries?.reduce((s: number, e: any) => s + (e.stake_amount || 0), 0) || 0).toFixed(2)}` },
              { icon: TrendingUp, label: "Pending Payouts", value: payouts?.filter((p: any) => p.status === "pending").length || 0 },
            ].map((stat) => (
              <div key={stat.label} className="bg-card border border-border rounded-lg p-4">
                <stat.icon className="w-5 h-5 text-primary mb-2" />
                <p className="text-2xl font-bold font-mono text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-border pb-4 flex-wrap">
            {([
              { key: "manage-polls", label: "📋 Manage Questions" },
              { key: "polls", label: "Polls & Settlement" },
              { key: "entries", label: "Staked Entries" },
              { key: "payouts", label: "Payouts & Transfers" },
              { key: "users", label: "Registered Users" },
              { key: "all-transactions", label: "All Transactions" },
              { key: "sales-funnel", label: "📊 Sales Funnel" },
              { key: "trading", label: "📈 Trading" },
              { key: "ai-council", label: "🤖 AI Council" },
              { key: "inquiries", label: "📬 Inquiries" },
              { key: "downloads", label: "Sample Downloads" },
              { key: "audit", label: "Audit Log" },
              { key: "revenue", label: "💰 Revenue & Finance" },
              { key: "platform-mode", label: "⚙️ Platform Mode" },
              { key: "surveys", label: "📋 Survey Responses" },
              { key: "archive", label: "🗄️ Archive Data" },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Poll filter */}
          <div className="mb-6">
            <label className="text-xs font-medium text-muted-foreground block mb-2">Filter by Poll</label>
            <select
              value={selectedPollId || ""}
              onChange={(e) => setSelectedPollId(e.target.value || null)}
              className="w-full max-w-sm border border-border rounded-md px-3 py-2 text-sm bg-background text-foreground"
            >
              <option value="">All Polls</option>
              {polls?.map((p: any) => (
                <option key={p.id} value={p.id}>{p.title} ({p.status})</option>
              ))}
            </select>
          </div>

          {/* Tab: Manage Questions */}
          {activeTab === "manage-polls" && <PollManager adminKey={adminKey} />}

          {/* Tab: Polls & Settlement */}
          {activeTab === "polls" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-foreground">Polls & Settlement</h2>
              </div>

              {pollsLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground py-8">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading...
                </div>
              ) : (
                <div className="space-y-4">
                  {polls?.map((poll: any) => {
                    const totalVotes = poll.poll_options?.reduce((s: number, o: any) => s + o.total_votes_count, 0) || 0;
                    const totalStake = poll.poll_options?.reduce((s: number, o: any) => s + o.total_stake_amount, 0) || 0;
                    const isSettled = !!poll.settled_at;

                    return (
                      <div key={poll.id} className="bg-card border border-border rounded-lg p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-foreground">{poll.title}</h3>
                            <p className="text-xs text-muted-foreground">
                              Status: <span className={`font-semibold ${poll.status === 'active' ? 'text-green-600' : poll.status === 'settled' ? 'text-primary' : 'text-muted-foreground'}`}>{poll.status}</span>
                            </p>
                            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-1">
                              <span>Free: <span className="font-mono font-semibold text-foreground">{pollCounts?.free[poll.id] ?? 0}</span></span>
                              <span>Pro Live: <span className="font-mono font-semibold text-foreground">{pollCounts?.live[poll.id] ?? 0}</span></span>
                              <span>Pro Demo: <span className="font-mono font-semibold text-foreground">{pollCounts?.demo[poll.id] ?? 0}</span></span>
                              <span>AI Council: <span className="font-mono font-semibold text-foreground">{pollCounts?.ai[poll.id] ?? 0}</span></span>
                              <span>· <CurrencyAmount amount={totalStake ?? 0} mode={proMode} /> staked</span>
                            </div>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${isSettled ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {isSettled ? "Settled" : "Open"}
                          </span>
                        </div>

                        {/* Options */}
                        <div className="space-y-2 mb-4">
                          {poll.poll_options?.map((opt: any) => {
                            const pct = totalVotes > 0 ? Math.round((opt.total_votes_count / totalVotes) * 100) : 0;
                            const isWinner = poll.winning_option_id === opt.id;
                            return (
                              <div key={opt.id} className={`flex items-center justify-between px-3 py-2 rounded-md border text-sm ${
                                isWinner ? "border-green-500 bg-green-50" : "border-border"
                              }`}>
                                <span className="font-medium text-foreground">
                                  {isWinner && <CheckCircle className="w-3.5 h-3.5 text-green-600 inline mr-1" />}
                                  {opt.label}
                                </span>
                                <span className="font-mono text-xs text-muted-foreground">
                                  {opt.total_votes_count} votes ({pct}%) · ${opt.total_stake_amount.toFixed(2)}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Settlement controls */}
                        {!isSettled && (
                          <div className="border-t border-border pt-4 space-y-3">
                            <p className="text-xs font-semibold text-foreground">Settle this market</p>
                            <div className="flex gap-2 items-center flex-wrap">
                              <select
                                className="border border-border rounded-md px-3 py-2 text-sm bg-background text-foreground"
                                value={selectedPollId === poll.id ? selectedWinnerOptionId : ""}
                                onChange={(e) => { setSelectedPollId(poll.id); setSelectedWinnerOptionId(e.target.value); }}
                              >
                                <option value="">Select winning outcome</option>
                                {poll.poll_options?.map((opt: any) => (
                                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                                ))}
                              </select>
                              <Button
                                size="sm"
                                disabled={!(selectedPollId === poll.id && selectedWinnerOptionId) || settleMutation.isPending}
                                onClick={() => {
                                  if (confirm(`Are you sure you want to settle "${poll.title}" with winner "${poll.poll_options?.find((o: any) => o.id === selectedWinnerOptionId)?.label}"? This cannot be undone.`)) {
                                    settleMutation.mutate({ pollId: poll.id, winningOptionId: selectedWinnerOptionId });
                                  }
                                }}
                                className="bg-primary"
                              >
                                {settleMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-1" />}
                                Validate & Settle
                              </Button>
                            </div>
                          </div>
                        )}

                        {/* Payout controls for settled polls */}
                        {isSettled && (
                          <div className="border-t border-border pt-4 space-y-3">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">Payout method:</span>
                              <button
                                onClick={() => setPayoutMode('wallet')}
                                className={`text-xs px-2 py-1 rounded ${payoutMode === 'wallet' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
                              >
                                Credit Wallet
                              </button>
                              <button
                                onClick={() => setPayoutMode('mpesa')}
                                className={`text-xs px-2 py-1 rounded ${payoutMode === 'mpesa' ? 'bg-green-600 text-white' : 'bg-muted text-muted-foreground'}`}
                              >
                                Mobile Money Transfer
                              </button>
                            </div>
                            <div className="flex gap-2 flex-wrap">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => { setSelectedPollId(poll.id); setActiveTab("payouts"); }}
                              >
                                <Eye className="w-4 h-4 mr-1" /> Preview Payouts
                              </Button>
                              <Button
                                size="sm"
                                disabled={payoutMutation.isPending}
                                onClick={() => {
                                  const msg = payoutMode === 'wallet'
                                    ? `Credit wallets for "${poll.title}"? Winnings will be added to winners' wallets instantly.`
                                    : `Send Mobile Money payouts for "${poll.title}"? This requires sufficient Paystack balance and will transfer funds directly to winners' phones.`;
                                  if (confirm(msg)) {
                                    payoutMutation.mutate(poll.id);
                                  }
                                }}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                {payoutMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <DollarSign className="w-4 h-4 mr-1" />}
                                {payoutMode === 'wallet' ? 'Credit Winner Wallets' : 'Send Mobile Money Payouts'}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={resendEmailsMutation.isPending}
                                onClick={() => {
                                  if (confirm(`Resend settlement emails to all voters of "${poll.title}"? Idempotent — voters who already received the email will not be re-sent.`)) {
                                    resendEmailsMutation.mutate(poll.id);
                                  }
                                }}
                              >
                                {resendEmailsMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "📧 Resend Emails"}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab: Staked Entries */}
          {activeTab === "entries" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Staked Entries {entries?.length ? `(${entries.length})` : ""}
                </h2>
                <Button variant="outline" size="sm" onClick={() => exportCSV(entries || [], "staked_entries")}>
                  <Download className="w-4 h-4 mr-1" /> Export CSV
                </Button>
              </div>

              {entriesLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground py-8">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading...
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left">
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Date</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Name</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Email</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Poll</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Option</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Stake</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Reference</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries?.map((entry: any) => {
                        const id = resolveIdentity(entry.user_id, entry.voter_fingerprint);
                        return (
                          <tr key={entry.id} className="border-b border-border/50">
                            <td className="py-2 font-mono text-xs">{new Date(entry.created_at).toLocaleDateString()}</td>
                            <td className="py-2 text-xs text-foreground">{id.name}</td>
                            <td className="py-2 text-xs text-muted-foreground">{id.email}</td>
                            <td className="py-2"><PollLink pollId={entry.poll_id} polls={polls} /></td>
                            <td className="py-2"><OptionLabel optionId={entry.option_id} pollId={entry.poll_id} polls={polls} /></td>
                            <td className="py-2 font-mono text-xs font-semibold">${entry.stake_amount?.toFixed(2)}</td>
                            <td className="py-2 font-mono text-xs">{entry.payment_reference || "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {(!entries || entries.length === 0) && (
                    <p className="text-center text-muted-foreground py-8">No staked entries found.</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab: Payouts */}
          {activeTab === "payouts" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Payouts {payouts?.length ? `(${payouts.length})` : ""}
                </h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => exportCSV(payoutWinners || [], "payout_winners")}>
                    <Download className="w-4 h-4 mr-1" /> Export Winners
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportCSV(payouts || [], "payouts")}>
                    <Download className="w-4 h-4 mr-1" /> Export All
                  </Button>
                </div>
              </div>

              {payoutsLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground py-8">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading...
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left">
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Date</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Fingerprint</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Amount</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Status</th>
                        <th className="pb-2 text-xs text-muted-foreground font-medium">Reference</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payouts?.map((payout: any) => (
                        <tr key={payout.id} className="border-b border-border/50">
                          <td className="py-2 font-mono text-xs">{new Date(payout.created_at).toLocaleDateString()}</td>
                          <td className="py-2 font-mono text-xs">{payout.voter_fingerprint?.slice(0, 12)}...</td>
                          <td className="py-2 font-mono text-xs font-semibold">${payout.amount?.toFixed(2)}</td>
                          <td className="py-2">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              payout.status === "success" ? "bg-green-100 text-green-700" :
                              payout.status === "processing" ? "bg-blue-100 text-blue-700" :
                              payout.status === "failed" ? "bg-red-100 text-red-700" :
                              "bg-yellow-100 text-yellow-700"
                            }`}>
                              {payout.status}
                            </span>
                          </td>
                          <td className="py-2 font-mono text-xs">{payout.reference || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {(!payouts || payouts.length === 0) && (
                    <p className="text-center text-muted-foreground py-8">No payouts found.</p>
                  )}
                </div>
              )}

              {/* Payout Winners */}
              {payoutWinners && payoutWinners.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-display text-lg font-bold text-foreground mb-4">Winner Details</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border text-left">
                          <th className="pb-2 text-xs text-muted-foreground font-medium">Name</th>
                          <th className="pb-2 text-xs text-muted-foreground font-medium">Email</th>
                          <th className="pb-2 text-xs text-muted-foreground font-medium">Phone</th>
                          <th className="pb-2 text-xs text-muted-foreground font-medium">Poll</th>
                          <th className="pb-2 text-xs text-muted-foreground font-medium">Stake</th>
                          <th className="pb-2 text-xs text-muted-foreground font-medium">Payout</th>
                          <th className="pb-2 text-xs text-muted-foreground font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payoutWinners.map((w: any, i: number) => (
                          <tr key={i} className="border-b border-border/50">
                            <td className="py-2 text-xs">{w.full_name || "—"}</td>
                            <td className="py-2 text-xs">{w.email || "—"}</td>
                            <td className="py-2 font-mono text-xs">{w.phone_number || "—"}</td>
                            <td className="py-2 text-xs">{w.poll_title}</td>
                            <td className="py-2 font-mono text-xs">${w.stake_amount?.toFixed(2)}</td>
                            <td className="py-2 font-mono text-xs font-semibold">${w.payout_amount?.toFixed(2)}</td>
                            <td className="py-2">
                              <span className={`text-xs px-2 py-0.5 rounded-full ${
                                w.payout_status === "success" ? "bg-green-100 text-green-700" :
                                w.payout_status === "processing" ? "bg-blue-100 text-blue-700" :
                                "bg-yellow-100 text-yellow-700"
                              }`}>
                                {w.payout_status || "pending"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}


          {/* Tab: Sample Downloads */}
          {activeTab === "downloads" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Sample Downloads {sampleDownloads?.length ? `(${sampleDownloads.length})` : ""}
                </h2>
                <Button variant="outline" size="sm" onClick={() => exportCSV(sampleDownloads || [], "sample_downloads")}>
                  <Download className="w-4 h-4 mr-1" /> Export CSV
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-card border border-border rounded-lg p-4">
                  <p className="text-2xl font-bold font-mono text-foreground">{sampleDownloads?.length || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Downloads</p>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <p className="text-2xl font-bold font-mono text-foreground">
                    {sampleDownloads?.filter((d: any) => {
                      const downloadDate = new Date(d.downloaded_at);
                      const now = new Date();
                      return now.getTime() - downloadDate.getTime() < 86400000;
                    }).length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Last 24 Hours</p>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <p className="text-2xl font-bold font-mono text-foreground">
                    {new Set(sampleDownloads?.map((d: any) => d.fingerprint).filter(Boolean)).size || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Unique Users</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="pb-2 text-xs text-muted-foreground font-medium">Timestamp</th>
                      <th className="pb-2 text-xs text-muted-foreground font-medium">Source Page</th>
                      <th className="pb-2 text-xs text-muted-foreground font-medium">Referrer</th>
                      <th className="pb-2 text-xs text-muted-foreground font-medium">Fingerprint</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sampleDownloads?.map((dl: any) => (
                      <tr key={dl.id} className="border-b border-border/50">
                        <td className="py-2 font-mono text-xs">{new Date(dl.downloaded_at).toLocaleString()}</td>
                        <td className="py-2 text-xs">{dl.source_page}</td>
                        <td className="py-2 text-xs truncate max-w-[200px]">{dl.referrer || "—"}</td>
                        <td className="py-2 font-mono text-xs">{dl.fingerprint?.slice(0, 12) || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!sampleDownloads || sampleDownloads.length === 0) && (
                  <p className="text-center text-muted-foreground py-8">No downloads recorded yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Tab: Audit Log */}
          {activeTab === "audit" && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-foreground">Audit Log</h2>
              <div className="space-y-2">
                {auditLog?.map((log: any) => (
                  <div key={log.id} className="bg-card border border-border rounded-md px-4 py-3 flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-foreground uppercase">{log.action}</span>
                        <span className="text-xs text-muted-foreground">· {log.entity_type}</span>
                        <span className="text-xs font-mono text-muted-foreground ml-auto">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                      <pre className="text-xs text-muted-foreground bg-muted/50 rounded p-2 overflow-x-auto">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    </div>
                  </div>
                ))}
                {(!auditLog || auditLog.length === 0) && (
                  <p className="text-center text-muted-foreground py-8">No audit entries yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Tab: Registered Users */}
          {activeTab === "users" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-foreground">Registered Users ({registeredUsers?.length || 0})</h2>
                <Button variant="outline" size="sm" onClick={() => exportCSV(registeredUsers || [], "registered_users")}>
                  <Download className="w-4 h-4 mr-1" /> Export CSV
                </Button>
              </div>
               <div className="overflow-x-auto bg-card border border-border rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">User ID</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Full Name</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Username</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Phone</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Country</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Occupation</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registeredUsers?.map((u: any) => (
                      <tr key={u.id} className="border-t border-border/50">
                        <td className="px-4 py-2 font-mono text-xs text-muted-foreground" title={u.user_id}>
                          <button
                            type="button"
                            onClick={() => { navigator.clipboard?.writeText(u.user_id || ""); toast({ title: "User ID copied" }); }}
                            className="hover:text-foreground transition-colors"
                          >
                            {u.user_id ? `${String(u.user_id).slice(0, 8)}…` : "—"}
                          </button>
                        </td>
                        <td className="px-4 py-2 font-medium text-foreground">{u.full_name}</td>
                        <td className="px-4 py-2 text-foreground">{u.username}</td>
                        <td className="px-4 py-2 font-mono text-foreground">{u.phone || "—"}</td>
                        <td className="px-4 py-2 text-foreground">{u.country || "—"}</td>
                        <td className="px-4 py-2 text-foreground">{u.occupation || "—"}</td>
                        <td className="px-4 py-2 text-xs text-muted-foreground">{new Date(u.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!registeredUsers || registeredUsers.length === 0) && (
                  <p className="text-center text-muted-foreground py-8">No registered users yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Tab: All Transactions */}
          {activeTab === "all-transactions" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-foreground">All Transactions ({allTransactions?.length || 0})</h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => exportCSV(allTransactions || [], "transactions")}>
                    <Download className="w-4 h-4 mr-1" /> Transactions CSV
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportCSV(allVotes || [], "votes")}>
                    <Download className="w-4 h-4 mr-1" /> Votes CSV
                  </Button>
                </div>
              </div>

              {/* Votes table */}
              <h3 className="text-sm font-semibold text-foreground mt-4">All Votes ({allVotes?.length || 0})</h3>
              <div className="overflow-x-auto bg-card border border-border rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Date</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Name</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Email</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Poll</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Option</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Staked</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allVotes?.map((v: any) => {
                      const id = resolveIdentity(v.user_id, v.voter_fingerprint);
                      return (
                        <tr key={v.id} className="border-t border-border/50">
                          <td className="px-3 py-1.5 text-foreground">{new Date(v.created_at).toLocaleString()}</td>
                          <td className="px-3 py-1.5 text-foreground">{id.name}</td>
                          <td className="px-3 py-1.5 text-muted-foreground">{id.email}</td>
                          <td className="px-3 py-1.5"><PollLink pollId={v.poll_id} polls={polls} /></td>
                          <td className="px-3 py-1.5"><OptionLabel optionId={v.option_id} pollId={v.poll_id} polls={polls} /></td>
                          <td className="px-3 py-1.5">{v.is_staked ? "✅" : "—"}</td>
                          <td className="px-3 py-1.5 font-mono">{v.stake_amount ? `$${v.stake_amount.toFixed(2)}` : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {(!allVotes || allVotes.length === 0) && (
                  <p className="text-center text-muted-foreground py-4">No votes yet.</p>
                )}
              </div>

              {/* Transactions table */}
              <h3 className="text-sm font-semibold text-foreground mt-6">Payment Transactions ({allTransactions?.length || 0})</h3>
              <div className="overflow-x-auto bg-card border border-border rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Date</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Name</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Email</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Poll</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Amount</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Currency</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Channel</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Status</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Reference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allTransactions?.map((tx: any) => {
                      const id = resolveIdentity(null, tx.voter_fingerprint);
                      return (
                        <tr key={tx.id} className="border-t border-border/50">
                          <td className="px-3 py-1.5 text-foreground">{new Date(tx.created_at).toLocaleString()}</td>
                          <td className="px-3 py-1.5 text-foreground">{id.name}</td>
                          <td className="px-3 py-1.5 text-muted-foreground">{id.email}</td>
                          <td className="px-3 py-1.5"><PollLink pollId={tx.poll_id} polls={polls} /></td>
                          <td className="px-3 py-1.5 font-mono font-semibold">${tx.amount?.toFixed(2)}</td>
                          <td className="px-3 py-1.5">{tx.currency}</td>
                          <td className="px-3 py-1.5 capitalize">{tx.channel}</td>
                          <td className="px-3 py-1.5">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              tx.status === "completed" ? "bg-green-100 text-green-700" :
                              tx.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                              "bg-red-100 text-red-700"
                            }`}>{tx.status}</span>
                          </td>
                          <td className="px-3 py-1.5 font-mono text-[10px] text-muted-foreground">{tx.reference}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {(!allTransactions || allTransactions.length === 0) && (
                  <p className="text-center text-muted-foreground py-4">No transactions yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Tab: Inquiries */}
          {activeTab === "inquiries" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-foreground">Inquiries ({inquiries?.length || 0})</h2>
                <Button variant="outline" size="sm" onClick={() => exportCSV(inquiries || [], "inquiries")}>
                  <Download className="w-4 h-4 mr-1" /> Export CSV
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                {[
                  { label: "Total", value: inquiries?.length || 0 },
                  { label: "Expert Insights", value: inquiries?.filter((i: any) => i.inquiry_type === "expert_insight").length || 0 },
                  { label: "Report Requests", value: inquiries?.filter((i: any) => i.inquiry_type === "report").length || 0 },
                  { label: "General", value: inquiries?.filter((i: any) => i.inquiry_type === "general").length || 0 },
                ].map(stat => (
                  <div key={stat.label} className="bg-card border border-border rounded-lg p-4">
                    <p className="text-2xl font-bold font-mono text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto bg-card border border-border rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Date</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Type</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Name</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Email</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Phone</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Source</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Related Question</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Message</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries?.map((inq: any) => (
                      <tr key={inq.id} className="border-t border-border/50">
                        <td className="px-3 py-1.5 text-foreground">{new Date(inq.created_at).toLocaleString()}</td>
                        <td className="px-3 py-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            inq.inquiry_type === "expert_insight" ? "bg-amber-100 text-amber-700" :
                            inq.inquiry_type === "report" ? "bg-blue-100 text-blue-700" :
                            "bg-muted text-muted-foreground"
                          }`}>{inq.inquiry_type}</span>
                        </td>
                        <td className="px-3 py-1.5 text-foreground">{inq.name || "—"}</td>
                        <td className="px-3 py-1.5 text-foreground">{inq.email}</td>
                        <td className="px-3 py-1.5 font-mono text-muted-foreground">{inq.phone || "—"}</td>
                        <td className="px-3 py-1.5 text-muted-foreground">{inq.source}</td>
                        <td className="px-3 py-1.5 text-foreground max-w-[200px] truncate">{inq.poll_title || "—"}</td>
                        <td className="px-3 py-1.5 text-muted-foreground max-w-[200px] truncate">{inq.message || "—"}</td>
                        <td className="px-3 py-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            inq.status === "new" ? "bg-green-100 text-green-700" :
                            inq.status === "responded" ? "bg-blue-100 text-blue-700" :
                            "bg-muted text-muted-foreground"
                          }`}>{inq.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!inquiries || inquiries.length === 0) && (
                  <p className="text-center text-muted-foreground py-8">No inquiries yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Tab: Sales Funnel */}
          {activeTab === "sales-funnel" && <SalesFunnelTab />}

          {/* Tab: Trading */}
          {activeTab === "trading" && <AdminTradingTab adminKey={adminKey} polls={polls} />}

          {/* Tab: Revenue & Finance */}
          {activeTab === "revenue" && <RevenueFinanceTab isAuthenticated={isAuthenticated} />}

          {/* Tab: AI Council */}
          {activeTab === "ai-council" && <AdminAICouncilTab adminKey={adminKey} />}

          {/* Tab: Platform Mode */}
          {activeTab === "platform-mode" && <PlatformModeTab />}

          {activeTab === "surveys" && <SurveyResponsesTab />}


          {/* Tab: Archive Data */}
          {activeTab === "archive" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-foreground mb-2">🗄️ Archive / Clear Test Data</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Use this to clear tables for a fresh start during testing. <strong className="text-destructive">This action is irreversible.</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { table: "user_profiles", label: "User Profiles", desc: "All registered user profiles" },
                  { table: "voter_profiles", label: "Voter Profiles (Legacy)", desc: "Legacy fingerprint-based profiles" },
                  { table: "votes", label: "All Votes", desc: "Every vote/prediction cast" },
                  { table: "transactions", label: "All Transactions", desc: "Payment transactions" },
                  { table: "wallets", label: "Wallets", desc: "User wallet balances" },
                  { table: "wallet_transactions", label: "Wallet Transactions", desc: "Wallet activity log" },
                  { table: "payouts", label: "Payouts", desc: "Settlement payouts" },
                  { table: "payout_transfers", label: "Payout Transfers", desc: "Transfer records" },
                  { table: "inquiries", label: "Inquiries", desc: "All user inquiries" },
                  { table: "sample_downloads", label: "Sample Downloads", desc: "Download tracking" },
                  { table: "trading_waitlist", label: "Trading Waitlist", desc: "Waitlist signups" },
                ].map((item) => (
                  <div key={item.table} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground text-sm">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={archiving === item.table}
                      onClick={async () => {
                        if (!confirm(`Are you sure you want to DELETE ALL data in "${item.label}"? This cannot be undone.`)) return;
                        setArchiving(item.table);
                        try {
                          const { data, error } = await supabase.functions.invoke("admin-polls", {
                            body: { admin_key: adminKey, action: "archive_table", table_name: item.table },
                          });
                          if (error) throw error;
                          if (data?.error) throw new Error(data.error);
                          toast({ title: "✅ Archived", description: data.message || `${item.label} data cleared.` });
                          queryClient.invalidateQueries();
                        } catch (err: any) {
                          toast({ title: "Archive Failed", description: err.message, variant: "destructive" });
                        } finally {
                          setArchiving(null);
                        }
                      }}
                    >
                      {archiving === item.table ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <AlertTriangle className="w-3 h-3 mr-1" />}
                      Clear
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AdminDashboard;
