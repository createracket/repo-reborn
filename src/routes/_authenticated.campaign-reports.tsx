import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ShieldAlert,
  Trash2,
  ArrowLeft,
  ExternalLink,
  Copy,
  Check,
  Globe,
  Plus,
  RefreshCw,
  GripVertical,
  ChevronDown,
  ChevronRight,
  ImagePlus,
  Video as VideoIcon,
} from "lucide-react";
import { resizeImageFile } from "@/lib/image-resize";
import { newReportPostPosition } from "@/lib/report-post-order";
import { useServerFn } from "@tanstack/react-start";
import { StatsRequestPanel } from "@/components/reports/StatsRequestPanel";
import { AdCodeRequestPanel } from "@/components/reports/AdCodeRequestPanel";
import { CreatorConnectPanel } from "@/components/reports/CreatorConnectPanel";
import { ReportCalendarSettings, CreatorPostingDates } from "@/components/reports/ReportCalendarSettings";

import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ReportMetricsUpdate } from "@/components/admin/ReportMetricsUpdate";
import { ReportErSweep } from "@/components/reports/ReportErSweep";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { EditConflictBanner } from "@/components/EditConflictBanner";
import { getAuthUser } from "@/hooks/use-auth";
import { ThumbFrameControls } from "@/components/admin/ThumbFrameControls";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { readThumbFrame, type ThumbFrame } from "@/lib/thumb-frame";
import { normalizeSlug, validateSlug } from "@/lib/slugs";
import { detectPlatform, formatCount } from "@/lib/youtube-utils";
import { scrapePostMetrics, scrapeProfileFollowers } from "@/lib/campaign-scrapers.functions";
import { parseCoPosts, coPostSocialAudience, type CoPost } from "@/lib/co-posts";
import { CoPostEditor } from "@/components/admin/CoPostEditor";
import { erByLikesAndComments } from "@/lib/report-engagement";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ReportAutoPull } from "@/components/reports/ReportAutoPull";
import { ReportDataFeeds } from "@/components/reports/ReportDataFeeds";
import { dismissReportPost } from "@/lib/report-post-discovery.functions";
import { newFollowersEnabled } from "@/lib/report-new-followers";
import { listeningEnabled } from "@/lib/campaign-listening";
import { ReportListeningSettings } from "@/components/reports/ReportListeningSettings";
import { ReportDraftSettings } from "@/components/reports/ReportDraftSettings";
import { reviewEnabled } from "@/lib/report-review";
import { channelThumbnails, type CalendarBrandChannels } from "@/lib/report-calendar-channels";
import { PostBrandChannels } from "@/components/reports/PostBrandChannels";
import { reportCreatorGroups } from "@/lib/report-creator-groups";
import { JungleCreatorAccountFields } from "@/components/reports/JungleCreatorAccountFields";
import { reportPostSource } from "@/lib/report-post-link";
import { reportAgeRestrictionPatch } from "@/lib/report-age-restriction";

const sb = supabase as any;

export const Route = createFileRoute("/_authenticated/campaign-reports")({
  validateSearch: (search: Record<string, unknown>): { edit?: string } =>
    typeof search.edit === "string" ? { edit: search.edit } : {},
  head: () => ({
    meta: [
      { title: "Campaign Reports — Create Racket" },
      { name: "description", content: "Manage Create Racket social reports, posts and campaign engagement metrics." },
      { property: "og:title", content: "Campaign Reports — Create Racket" },
      { property: "og:description", content: "Manage social posts and engagement metrics in your Create Racket reports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CampaignReportsPage,
});

type Report = {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  slug: string;
  published: boolean;
  published_at: string | null;
  header_image_url: string | null;
  profile_image_url: string | null;
  thumb_frame?: any;
  client_email: string | null;
  brand_email: string | null;
  source_roster_id: string | null;
  created_at: string;
  updated_at: string;
  categories: string[] | null;
  hide_categories: boolean | null;
  hide_creator_count?: boolean | null;
  template: string | null;
  access_code: string | null;
  access_code_label: string | null;
};

type Creator = {
  id: string;
  report_id: string;
  name: string;
  handle: string | null;
  avatar_url: string | null;
  position: number;
  location: string | null;
  category: string | null;
};

const CREATOR_LOCATION_CYCLE: Array<"GB" | "US" | "NZ" | "AU" | null> = [null, "GB", "US", "NZ", "AU"];
const CREATOR_LOCATION_FLAG: Record<string, string> = { GB: "🇬🇧", US: "🇺🇸", NZ: "🇳🇿", AU: "🇦🇺" };
const CREATOR_LOCATION_LABEL: Record<string, string> = { GB: "UK", US: "USA", NZ: "New Zealand", AU: "Australia" };
function nextCreatorLocation(current: string | null): "GB" | "US" | "NZ" | "AU" | null {
  const idx = CREATOR_LOCATION_CYCLE.indexOf(current as "GB" | "US" | "NZ" | "AU" | null);
  return CREATOR_LOCATION_CYCLE[(idx + 1) % CREATOR_LOCATION_CYCLE.length];
}

type FeaturedComment = {
  handle?: string;
  avatar_url?: string;
  text?: string;
  meta?: string;
};

type Post = {
  id: string;
  creator_id: string;
  platform: "instagram" | "tiktok" | "youtube" | "facebook";
  post_url: string | null;
  thumbnail_url: string | null;
  caption: string | null;
  posted_at: string | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  followers: number | null;
  reach_pct: number | null;
  engagement_rate_pct: number | null;
  interaction_pct: number | null;
  watch_time_hours: number | null;
  sentiment_score: number | null;
  featured_comments: FeaturedComment[];
  hashtags: string[];
  brand_tag: string | null;
  extra_mention: boolean | null;
  is_trial?: boolean | null;
  is_story?: boolean | null;
  is_repost?: boolean | null;
  brand_channels?: CalendarBrandChannels | null;
  new_followers?: number | null;
  age_restricted?: boolean;
  co_posters?: unknown;
  position: number;
  metrics_updated_at: string | null;
};

type RosterOpt = { id: string; title: string };

function CampaignReportsPage() {
  const navigate = useNavigate();
  const { edit: editReportId } = Route.useSearch();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const [reports, setReports] = useState<Report[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [rosterOpts, setRosterOpts] = useState<RosterOpt[]>([]);

  useEffect(() => {
    (async () => {
      const { data: u } = await getAuthUser();
      if (!u.user) {
        navigate({ to: "/login" });
        return;
      }
      setUserId(u.user.id);
      const { data: role } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", u.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!role) {
        setChecking(false);
        return;
      }
      setIsAdmin(true);
      await loadReports();
      // Deep-link from a public report page's admin "Edit report" button.
      if (editReportId) setSelectedId(editReportId);
      const { data: r } = await supabase
        .from("rosters")
        .select("id, title")
        .order("updated_at", { ascending: false });
      setRosterOpts((r as RosterOpt[]) ?? []);
      setChecking(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadReports = useCallback(async () => {
    const { data, error } = await sb
      .from("campaign_reports")
      .select(
        "id, owner_id, title, description, slug, published, published_at, header_image_url, source_roster_id, created_at, updated_at, categories, hide_categories, hide_creator_count, template, access_code, access_code_label, profile_image_url, thumb_frame, custom_links, auto_refresh_monthly, show_calendar, calendar_events, auto_pull_posts, auto_pull_start, auto_pull_end, auto_pull_last_run, auto_pull_last_result",
      )
      .order("updated_at", { ascending: false });
    if (error) return toast.error(error.message);
    setReports((data as Report[]) ?? []);
  }, []);

  const loadDetail = useCallback(async (reportId: string) => {
    const { data: cr } = await sb
      .from("campaign_report_creators")
      .select("*")
      .eq("report_id", reportId)
      .order("position", { ascending: true });
    const creatorList = (cr as Creator[]) ?? [];
    setCreators(creatorList);
    if (creatorList.length === 0) {
      setPosts([]);
      return;
    }
    const { data: pr } = await sb
      .from("campaign_report_posts")
      .select("*")
      .in(
        "creator_id",
        creatorList.map((c) => c.id),
      )
      .order("position", { ascending: true });
    setPosts((pr as Post[]) ?? []);
  }, []);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
    else {
      setCreators([]);
      setPosts([]);
    }
  }, [selectedId, loadDetail]);

  if (checking) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="container mx-auto px-4 py-16">
          <p className="text-sm text-muted-foreground">Verifying access…</p>
        </main>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="container mx-auto px-4 py-16">
          <Card className="mx-auto max-w-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display text-2xl">
                <ShieldAlert className="size-5 text-destructive" /> Restricted
              </CardTitle>
              <CardDescription>
                Campaign Reports is currently admin-only.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline">
                <Link to="/dashboard">Back to dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const selected = reports.find((r) => r.id === selectedId) ?? null;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container mx-auto px-4 py-12">
        {selected && (
          <EditConflictBanner
            watches={[
              { table: "campaign_reports", column: "id", value: selected.id },
              { table: "campaign_report_creators", column: "report_id", value: selected.id },
            ]}
          />
        )}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-muted-foreground">Admin</p>
            <h1 className="mt-1 font-display text-4xl md:text-5xl">Campaign Reports</h1>
            <p className="mt-2 text-muted-foreground">
              Build live campaign performance reports. Pull metrics automatically from Instagram, TikTok and YouTube, or enter them manually.
            </p>
          </div>
          {selected && (
            <Button variant="outline" onClick={() => setSelectedId(null)}>
              <ArrowLeft className="mr-2 size-4" /> All reports
            </Button>
          )}
        </div>

        {!selected ? (
          <ReportListView
            reports={reports}
            rosterOpts={rosterOpts}
            userId={userId}
            onCreated={async (id) => {
              await loadReports();
              setSelectedId(id);
            }}
            onSelect={setSelectedId}
            onDeleted={loadReports}
          />
        ) : (
          <ReportDetailView
            report={selected}
            creators={creators}
            posts={posts}
            onChanged={async () => {
              await Promise.all([loadReports(), loadDetail(selected.id)]);
            }}
          />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

/* ------------------------------ List ------------------------------ */

function ReportListView({
  reports,
  rosterOpts,
  userId,
  onCreated,
  onSelect,
  onDeleted,
}: {
  reports: Report[];
  rosterOpts: RosterOpt[];
  userId: string | null;
  onCreated: (id: string) => void;
  onSelect: (id: string) => void;
  onDeleted: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [seedRoster, setSeedRoster] = useState<string>("none");
  const [creating, setCreating] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !userId) return;
    setCreating(true);
    const slugBase = normalizeSlug(title) || `report-${Date.now()}`;
    const v = validateSlug(slugBase);
    const slug = (v.ok ? v.normalized : `report-${Date.now()}`) + `-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await sb
      .from("campaign_reports")
      .insert({
        title: title.trim(),
        description: description.trim() || null,
        owner_id: userId,
        slug,
        source_roster_id: seedRoster !== "none" ? seedRoster : null,
      })
      .select("id")
      .single();
    if (error) {
      setCreating(false);
      return toast.error(error.message);
    }
    const newId = (data as { id: string }).id;

    // Seed creators from roster items if requested
    if (seedRoster !== "none") {
      const { data: items } = await supabase
        .from("roster_items")
        .select("name, avatar_url, position, instagram_url")
        .eq("roster_id", seedRoster)
        .order("position", { ascending: true });
      const rows = ((items as any[]) ?? []).map((it, i) => ({
        report_id: newId,
        name: it.name,
        avatar_url: it.avatar_url,
        handle: it.instagram_url ? `@${it.instagram_url.split("/").filter(Boolean).pop() ?? ""}` : null,
        position: it.position ?? i,
      }));
      if (rows.length > 0) {
        await sb.from("campaign_report_creators").insert(rows);
      }
    }

    setCreating(false);
    setTitle("");
    setDescription("");
    setSeedRoster("none");
    toast.success("Report created");
    onCreated(newId);
  }

  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  async function handleDuplicate(r: Report) {
    if (!userId) return;
    setDuplicatingId(r.id);
    try {
      const slug = `${r.slug}-copy`;
      const { data: created, error } = await sb
        .from("campaign_reports")
        .insert({
          owner_id: userId,
          title: `${r.title} (copy)`,
          description: r.description,
          slug,
          published: false,
          published_at: null,
          header_image_url: r.header_image_url,
          profile_image_url: (r as any).profile_image_url ?? null,
          source_roster_id: r.source_roster_id,
          categories: (r as any).categories ?? [],
          hide_categories: (r as any).hide_categories ?? false,
          template: (r as any).template ?? "original",
          access_code: (r as any).access_code ?? null,
          access_code_label: (r as any).access_code_label ?? null,
          thumb_frame: (r as any).thumb_frame ?? null,
        })
        .select("id")
        .single();
      if (error) throw error;
      const newId = (created as { id: string }).id;

      const { data: cr } = await sb
        .from("campaign_report_creators")
        .select("*")
        .eq("report_id", r.id)
        .order("position", { ascending: true });
      const creatorRows = ((cr as any[]) ?? []);

      if (creatorRows.length > 0) {
        const payload = creatorRows.map(({ id, report_id, created_at, updated_at, ...rest }) => ({
          ...rest,
          report_id: newId,
        }));
        const { data: inserted, error: cErr } = await sb
          .from("campaign_report_creators")
          .insert(payload)
          .select("id, name, position");
        if (cErr) throw cErr;
        const newCreators = (inserted as any[]) ?? [];

        // Map old creator id -> new creator id by (position, name)
        const key = (c: any) => `${c.position}::${c.name}`;
        const idMap = new Map<string, string>();
        for (const oldC of creatorRows) {
          const match = newCreators.find((n) => key(n) === key(oldC));
          if (match) idMap.set(oldC.id, match.id);
        }

        const { data: pr } = await sb
          .from("campaign_report_posts")
          .select("*")
          .in("creator_id", creatorRows.map((c) => c.id));
        const postRows = ((pr as any[]) ?? [])
          .map(({ id, creator_id, created_at, updated_at, ...rest }) => {
            const newCreatorId = idMap.get(creator_id);
            return newCreatorId ? { ...rest, creator_id: newCreatorId } : null;
          })
          .filter(Boolean) as any[];
        if (postRows.length > 0) {
          const { error: pErr } = await sb.from("campaign_report_posts").insert(postRows);
          if (pErr) throw pErr;
        }
      }

      toast.success("Report duplicated as a draft");
      onDeleted();
    } catch (err: any) {
      toast.error(err?.message ?? "Could not duplicate report");
    } finally {
      setDuplicatingId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this campaign report? All creators and posts will be removed.")) return;
    const { error } = await sb.from("campaign_reports").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    onDeleted();
  }


  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl">Reports</CardTitle>
          <CardDescription>All campaign reports you've built.</CardDescription>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reports yet. Create one to get started.</p>
          ) : (
            <ul className="space-y-2">
              {reports.map((r) => (
                <li
                  key={r.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-card p-4"
                >
                  <button type="button" onClick={() => onSelect(r.id)} className="flex-1 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{r.title}</span>
                      {r.published ? (
                        <Badge className="border-transparent bg-green-500/20 text-foreground text-[10px] uppercase">
                          Live
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px] uppercase text-muted-foreground">
                          Draft
                        </Badge>
                      )}
                    </div>
                    {r.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.description}</p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      Updated {new Date(r.updated_at).toLocaleDateString()}
                    </p>
                  </button>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Duplicate report"
                      disabled={duplicatingId === r.id}
                      onClick={() => handleDuplicate(r)}
                    >
                      <Copy className="size-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(r.id)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>

                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">New report</CardTitle>
          <CardDescription>Seed creators from an existing roster, or start blank.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={handleCreate}>
            <div className="space-y-2">
              <Label htmlFor="seed-roster">Seed from roster</Label>
              <Select value={seedRoster} onValueChange={setSeedRoster}>
                <SelectTrigger id="seed-roster">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Start blank</SelectItem>
                  {rosterOpts.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-title">Title</Label>
              <Input
                id="report-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Silverchair — Tixel campaign wrap"
                required
                maxLength={120}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-desc">Description</Label>
              <Textarea
                id="report-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short summary shown on the public page"
                rows={3}
                maxLength={500}
              />
            </div>
            <Button type="submit" disabled={creating || !title.trim()} className="w-full">
              {creating ? "Creating…" : "Create report"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------------ Detail ------------------------------ */

function ReportDetailView({
  report,
  creators,
  posts,
  onChanged,
}: {
  report: Report;
  creators: Creator[];
  posts: Post[];
  onChanged: () => Promise<void>;
}) {
  const [savingMeta, setSavingMeta] = useState(false);
  const [title, setTitle] = useState(report.title);
  const [description, setDescription] = useState(report.description ?? "");
  const [slug, setSlug] = useState(report.slug);
  const [header, setHeader] = useState(report.header_image_url ?? "");
  const [thumb, setThumb] = useState(report.profile_image_url ?? "");
  const [thumbFrame, setThumbFrame] = useState<ThumbFrame>(readThumbFrame({ thumb_frame: (report as any).thumb_frame }));
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [clientEmail, setClientEmail] = useState("");
  const [brandEmail, setBrandEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [uploadingHeader, setUploadingHeader] = useState(false);
  const [categories, setCategories] = useState<string[]>(report.categories ?? []);
  const [newCategory, setNewCategory] = useState("");
  const [hideCategories, setHideCategories] = useState<boolean>(!!report.hide_categories);
  const [hideCreatorCount, setHideCreatorCount] = useState<boolean>(!!report.hide_creator_count);
  const [template, setTemplate] = useState<string>(report.template ?? "original");
  const [accessCode, setAccessCode] = useState(report.access_code ?? "");
  const [accessCodeLabel, setAccessCodeLabel] = useState(report.access_code_label ?? "Access code");
  const [savingAccess, setSavingAccess] = useState(false);
  const readLinks = () => {
    const src = ((report as any).custom_links ?? []) as Array<{ label: string; url: string }>;
    const n = Math.max(3, src.length);
    return Array.from({ length: n }, (_, i) => ({ label: src[i]?.label ?? "", url: src[i]?.url ?? "" }));
  };
  const [customLinks, setCustomLinks] = useState(readLinks);

  useEffect(() => {
    setTitle(report.title);
    setDescription(report.description ?? "");
    setSlug(report.slug);
    setHeader(report.header_image_url ?? "");
    setThumb(report.profile_image_url ?? "");
    setThumbFrame(readThumbFrame({ thumb_frame: (report as any).thumb_frame }));
    setCategories(report.categories ?? []);
    setHideCategories(!!report.hide_categories);
    setHideCreatorCount(!!report.hide_creator_count);
    setTemplate(report.template ?? "original");
    setAccessCode(report.access_code ?? "");
    setAccessCodeLabel(report.access_code_label ?? "Access code");
    setCustomLinks(readLinks());
    // brand_email/client_email are hidden from base-table SELECT; fetch via
    // the owner/admin-only RPC.
    setClientEmail("");
    setBrandEmail("");
    (async () => {
      const { data, error } = await (sb as unknown as {
        rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: Array<{ client_email: string | null; brand_email: string | null }> | null; error: unknown }>;
      }).rpc("get_campaign_report_assignment", { _report_id: report.id });
      if (error) return;
      const row = data?.[0];
      if (row) {
        setClientEmail(row.client_email ?? "");
        setBrandEmail(row.brand_email ?? "");
      }
    })();
  }, [report.id]);

  async function saveAccessCode() {
    setSavingAccess(true);
    const code = accessCode.trim();
    const { error } = await sb
      .from("campaign_reports")
      .update({
        access_code: code || null,
        access_code_label: code ? accessCodeLabel.trim() || "Access code" : null,
      } as never)
      .eq("id", report.id);
    setSavingAccess(false);
    if (error) return toast.error(error.message);
    toast.success(code ? "Access code saved" : "Access code removed");
    await onChanged();
  }

  async function saveMeta() {
    setSavingMeta(true);
    const v = validateSlug(slug);
    if (!v.ok) {
      setSavingMeta(false);
      return toast.error(v.reason);
    }
    const { error } = await sb
      .from("campaign_reports")
      .update({
        title: title.trim(),
        description: description.trim() || null,
        slug: v.normalized,
        header_image_url: header.trim() || null,
        profile_image_url: thumb.trim() || null,
        thumb_frame: thumbFrame as any,
        custom_links: customLinks
          .map((l) => ({ label: l.label.trim(), url: l.url.trim() }))
          .filter((l) => l.url) as any,
        client_email: clientEmail.trim().toLowerCase() || null,
        brand_email: brandEmail.trim().toLowerCase() || null,
      })
      .eq("id", report.id);
    setSavingMeta(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    await onChanged();
  }

  async function handleHeaderUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHeader(true);
    try {
      const resized = await resizeImageFile(file, 1080);
      const path = `report-headers/${report.id}/${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage
        .from("spotlight-images")
        .upload(path, resized, {
          cacheControl: "3600",
          upsert: false,
          contentType: resized.type,
        });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("spotlight-images").getPublicUrl(path);
      setHeader(urlData.publicUrl);
      toast.success("Header uploaded");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploadingHeader(false);
      e.target.value = "";
    }
  }

  async function handleThumbUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const resized = await resizeImageFile(file, 720);
      const path = `report-thumbs/${report.id}/${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage
        .from("spotlight-images")
        .upload(path, resized, { cacheControl: "3600", upsert: false, contentType: resized.type });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("spotlight-images").getPublicUrl(path);
      setThumb(urlData.publicUrl);
      toast.success("Thumbnail uploaded");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploadingThumb(false);
      e.target.value = "";
    }
  }

  async function togglePublished(next: boolean) {
    const { error } = await sb
      .from("campaign_reports")
      .update({ published: next, published_at: next ? new Date().toISOString() : null })
      .eq("id", report.id);
    if (error) return toast.error(error.message);
    toast.success(next ? "Published" : "Unpublished");
    await onChanged();
  }

  async function toggleMonthly(next: boolean) {
    const { error } = await sb
      .from("campaign_reports")
      .update({ auto_refresh_monthly: next } as never)
      .eq("id", report.id);
    if (error) return toast.error(error.message);
    toast.success(next ? "Metrics will refresh on the 1st of each month" : "Monthly refresh off");
    await onChanged();
  }

  async function addCreator() {
    const { error } = await sb.from("campaign_report_creators").insert({
      report_id: report.id,
      name: "New creator",
      position: creators.length ? Math.min(...creators.map((creator) => creator.position)) - 1 : 0,
    });
    if (error) return toast.error(error.message);
    await onChanged();
  }

  /** Like the calendar's "Order by date": sorts each creator's posts newest first (undated last) and saves. */
  async function orderByPostDate() {
    try {
      const updates: Promise<unknown>[] = [];
      for (const c of creators) {
        const list = posts
          .filter((p) => p.creator_id === c.id)
          .slice()
          .sort((a, b) => (b.posted_at || "9999").localeCompare(a.posted_at || "9999"));
        list.forEach((p, i) =>
          updates.push(sb.from("campaign_report_posts").update({ position: i }).eq("id", p.id)),
        );
      }
      await Promise.all(updates);
      toast.success("Posts ordered by date");
      await onChanged();
    } catch (e) {
      toast.error((e as Error).message ?? "Order failed");
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function reorderCreators(orderedIds: string[]) {
    try {
      await Promise.all(
        orderedIds.map((id, i) =>
          sb.from("campaign_report_creators").update({ position: i }).eq("id", id),
        ),
      );
      await onChanged();
    } catch (e) {
      toast.error((e as Error).message ?? "Reorder failed");
    }
  }

  function onCreatorDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = creators.findIndex((c) => c.id === active.id);
    const newIndex = creators.findIndex((c) => c.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(creators, oldIndex, newIndex);
    void reorderCreators(next.map((c) => c.id));
  }

  const [mediaOpen, setMediaOpen] = useState(false);

  const publicUrl = typeof window !== "undefined" ? `${window.location.origin}/report/${report.slug}` : `/report/${report.slug}`;


  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <ReportMetricsUpdate reportId={report.id} onFinished={onChanged} />
        <div className="flex justify-end">
          <ReportErSweep reportId={report.id} onFinished={onChanged} />
        </div>
      </div>
      <ReportAutoPull
        report={report as any}
        creatorsWithoutHandle={creators.filter((c) => !c.handle?.trim()).map((c) => c.name)}
        onChanged={onChanged}
      />
      <ReportDataFeeds reportId={report.id} slug={report.slug} />
      {/* Meta card */}

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle className="font-display text-2xl">Report details</CardTitle>
            <CardDescription>Editable metadata and share settings.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {report.published ? "Published" : "Draft"}
            </span>
            <Switch checked={report.published} onCheckedChange={togglePublished} />
            <span className="ml-3 text-xs text-muted-foreground">Refresh metrics weekly</span>
            <Switch
              checked={!!(report as any).auto_refresh_monthly}
              onCheckedChange={toggleMonthly}
            />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Slug</Label>
            <div className="flex gap-2">
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={async () => {
                  await navigator.clipboard.writeText(publicUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Public URL: <a href={publicUrl} target="_blank" rel="noreferrer" className="text-primary underline">/report/{slug}</a>
            </p>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            <div className="space-y-2 pt-2">
              <Label>Custom links</Label>
              <p className="text-xs text-muted-foreground">
                Shown near the top of the public report page, under the description. Leave blank to skip.
              </p>
              {customLinks.map((link, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                  <Input
                    value={link.label}
                    onChange={(e) => setCustomLinks((prev) => prev.map((l, idx) => (idx === i ? { ...l, label: e.target.value } : l)))}
                    placeholder={`Link ${i + 1} title`}
                    maxLength={60}
                  />
                  <Input
                    value={link.url}
                    onChange={(e) => setCustomLinks((prev) => prev.map((l, idx) => (idx === i ? { ...l, url: e.target.value } : l)))}
                    placeholder="https://…"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove link ${i + 1}`}
                    onClick={() =>
                      setCustomLinks((prev) =>
                        prev.length > 3 ? prev.filter((_, idx) => idx !== i) : prev.map((l, idx) => (idx === i ? { label: "", url: "" } : l)),
                      )
                    }
                  >
                    ✕
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCustomLinks((prev) => [...prev, { label: "", url: "" }])}
              >
                + Add link
              </Button>
            </div>
          </div>
          <Collapsible className="md:col-span-2" open={mediaOpen} onOpenChange={setMediaOpen}>
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-between gap-3"
                aria-expanded={mediaOpen}
              >
                <span className="flex items-center gap-2">
                  <ImagePlus className="size-4" />
                  <span className="text-sm font-medium">Images &amp; contact emails</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {header ? "Header ✓" : "No header"} · {thumb ? "Thumbnail ✓" : "No thumbnail"}
                  </span>
                  <ChevronDown className={`size-4 transition-transform ${mediaOpen ? "rotate-180" : ""}`} />
                </span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4">
              <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label>Header image</Label>
            <div className="flex flex-wrap items-start gap-3">
              {header && (
                <div
                  className="overflow-hidden rounded-md border border-border/60 bg-muted/40"
                  style={{ width: 160, aspectRatio: "16 / 9" }}
                >
                  <img
                    src={header}
                    alt="Header preview"
                    className="size-full object-cover"
                  />
                </div>
              )}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    id="header-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleHeaderUpload}
                    disabled={uploadingHeader}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingHeader}
                    onClick={() => document.getElementById("header-upload")?.click()}
                  >
                    <ImagePlus className="mr-2 size-4" />
                    {uploadingHeader ? "Uploading…" : "Upload image"}
                  </Button>
                  {header && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setHeader("")}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Recommended 1200×675 (16:9). Images are resized to a max of 1080px on the longest side.
                </p>
              </div>
            </div>
            <Input
              value={header}
              onChange={(e) => setHeader(e.target.value)}
              placeholder="Or paste an image URL"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Thumbnail image</Label>
            <p className="text-xs text-muted-foreground">
              Square (1:1) image shown next to the report title and on the report's tile in the
              client's Project planner.
            </p>
            <div className="flex flex-wrap items-start gap-3">
              {thumb && (
                <img
                  src={thumb}
                  alt="Thumbnail preview"
                  className="size-20 rounded-md border border-border/60 object-cover"
                />
              )}
              <div className="flex items-center gap-2">
                <input
                  id="thumb-upload"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleThumbUpload}
                  disabled={uploadingThumb}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingThumb}
                  onClick={() => document.getElementById("thumb-upload")?.click()}
                >
                  <ImagePlus className="mr-2 size-4" />
                  {uploadingThumb ? "Uploading…" : "Upload image"}
                </Button>
                {thumb && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setThumb("")}>
                    Remove
                  </Button>
                )}
              </div>
            </div>
            <Input
              value={thumb}
              onChange={(e) => setThumb(e.target.value)}
              placeholder="Or paste an image URL"
            />
            <ThumbFrameControls
              value={thumbFrame}
              onChange={setThumbFrame}
              previewUrl={thumb || null}
            />
          </div>
          <div className="space-y-2">
            <Label>Client email</Label>
            <Input value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} type="email" />
          </div>
          <div className="space-y-2">
            <Label>Brand email</Label>
            <Input value={brandEmail} onChange={(e) => setBrandEmail(e.target.value)} type="email" />
          </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
          <div className="md:col-span-2 flex justify-between gap-2">
            <Button asChild variant="outline">
              <a href={publicUrl} target="_blank" rel="noreferrer">
                <Globe className="mr-2 size-4" /> View public page
              </a>
            </Button>
            <Button onClick={saveMeta} disabled={savingMeta}>
              {savingMeta ? "Saving…" : "Save details"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl">Categories</CardTitle>
          <CardDescription>
            Add your own category tags (e.g. Artist, UGC) to label creators on this report.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-xs"
                >
                  {c}
                  <button
                    type="button"
                    onClick={async () => {
                      const next = categories.filter((v) => v !== c);
                      setCategories(next);
                      const { error } = await sb
                        .from("campaign_reports")
                        .update({ categories: next })
                        .eq("id", report.id);
                      if (error) return toast.error(error.message);
                      await onChanged();
                    }}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label={`Remove ${c}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Add a category…"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void (async () => {
                    const v = newCategory.trim();
                    if (!v || categories.includes(v)) return;
                    const next = [...categories, v];
                    setCategories(next);
                    setNewCategory("");
                    const { error } = await sb
                      .from("campaign_reports")
                      .update({ categories: next })
                      .eq("id", report.id);
                    if (error) return toast.error(error.message);
                    await onChanged();
                  })();
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                const v = newCategory.trim();
                if (!v || categories.includes(v)) return;
                const next = [...categories, v];
                setCategories(next);
                setNewCategory("");
                const { error } = await sb
                  .from("campaign_reports")
                  .update({ categories: next })
                  .eq("id", report.id);
                if (error) return toast.error(error.message);
                await onChanged();
              }}
              disabled={!newCategory.trim()}
            >
              Add
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
            <div>
              <div className="text-sm font-medium">Hide categories</div>
              <div className="text-xs text-muted-foreground">
                Hides the category badge on the public campaign report page.
              </div>
            </div>
            <Switch
              checked={hideCategories}
              onCheckedChange={async (next) => {
                setHideCategories(next);
                const { error } = await sb
                  .from("campaign_reports")
                  .update({ hide_categories: next })
                  .eq("id", report.id);
                if (error) return toast.error(error.message);
                await onChanged();
              }}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
            <div>
              <div className="text-sm font-medium">Hide creator total</div>
              <div className="text-xs text-muted-foreground">
                Hides the "Total creators" box (and the matching month figure) on the public campaign report page.
              </div>
            </div>
            <Switch
              checked={hideCreatorCount}
              onCheckedChange={async (next) => {
                setHideCreatorCount(next);
                const { error } = await sb
                  .from("campaign_reports")
                  .update({ hide_creator_count: next })
                  .eq("id", report.id);
                if (error) return toast.error(error.message);
                await onChanged();
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Private access */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl">Private access code</CardTitle>
          <CardDescription>
            Off = link-only: anyone with the link can view it without an email or passcode. It stays out of
            Google and other search engines either way. On = visitors must enter their email and the code;
            admins and assigned users always see it normally.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
            <div className="text-sm font-medium">Require code</div>
            <Switch
              checked={!!accessCode.trim()}
              onCheckedChange={(on) => setAccessCode(on ? "REPORT" : "")}
            />
          </div>
          {accessCode.trim() ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="report-access-code-label" className="text-xs">Code name</Label>
              <Input
                id="report-access-code-label"
                value={accessCodeLabel}
                onChange={(e) => setAccessCodeLabel(e.target.value)}
                placeholder="Access code"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-access-code" className="text-xs">Code</Label>
              <Input
                id="report-access-code"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="e.g. TIXEL26"
              />
            </div>
          </div>
          ) : null}
          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={saveAccessCode} disabled={savingAccess}>
              {savingAccess ? "Saving…" : "Save access code"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Design template */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl">Design template</CardTitle>
          <CardDescription>
            Choose how the public report page is laid out.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                key: "original",
                name: "Original",
                blurb: "Full detail — one card per post with every metric, caption and comments.",
              },
              {
                key: "simple",
                name: "Simple",
                blurb: "Videos in a row with 4 key metrics under each thumbnail.",
              },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={async () => {
                  if (template === t.key) return;
                  setTemplate(t.key);
                  const { error } = await sb
                    .from("campaign_reports")
                    .update({ template: t.key } as never)
                    .eq("id", report.id);
                  if (error) return toast.error(error.message);
                  await onChanged();
                }}
                className={`rounded-lg border p-4 text-left transition ${
                  template === t.key
                    ? "border-pink-accent bg-pink-accent/10"
                    : "border-border/60 hover:border-border"
                }`}
              >
                <div className="text-sm font-medium">{t.name}</div>
                <div className="mt-1 text-xs text-muted-foreground">{t.blurb}</div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <ReportCalendarSettings
        reportId={report.id}
        reportSlug={report.slug}
        showCalendar={!!(report as any).show_calendar}
        events={(report as any).calendar_events}
        onChanged={onChanged}
      />

      {listeningEnabled(report.slug) && <ReportListeningSettings reportId={report.id} />}

      {reviewEnabled(report.slug) && <ReportDraftSettings reportId={report.id} slug={report.slug} events={(report as any).calendar_events} />}

      {/* Creators */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="font-display text-2xl">Creators & posts</CardTitle>
            <CardDescription>Add creators and their live posts. Metrics can be auto-fetched or entered manually.</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={orderByPostDate} title="Sort every creator's posts newest first (undated last)">
              Order by date
            </Button>
            <Button onClick={addCreator}>
            <Plus className="mr-2 size-4" /> Add creator
          </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {creators.length === 0 ? (
            <p className="text-sm text-muted-foreground">No creators yet.</p>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onCreatorDragEnd}>
              <SortableContext items={reportCreatorGroups(report.slug, creators).map((group) => group.creator.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-4">
                  {reportCreatorGroups(report.slug, creators).map(({ creator: c, accounts }) => (
                    <CreatorRow
                      key={c.id}
                      creator={c}
                      accounts={accounts}
                      posts={posts.filter((p) => accounts.some((account) => account.id === p.creator_id))}
                      onChanged={onChanged}
                      categories={categories}
                      showNewFollowers={newFollowersEnabled(report.slug)}
                      brandThumbnails={report.slug === "jungle" ? channelThumbnails((report as any).calendar_events) : undefined}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------------ Creator row ------------------------------ */

function CreatorRow({
  creator,
  accounts = [creator],
  posts,
  onChanged,
  categories,
  showNewFollowers = false,
  brandThumbnails,
}: {
  creator: Creator;
  accounts?: Creator[];
  posts: Post[];
  onChanged: () => Promise<void>;
  categories: string[];
  showNewFollowers?: boolean;
  brandThumbnails?: CalendarBrandChannels;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(creator.name);
  const [handle, setHandle] = useState(creator.handle ?? "");
  const [avatar, setAvatar] = useState(creator.avatar_url ?? "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const combined = accounts.length > 1;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: creator.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const postSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    setName(creator.name);
    setHandle(creator.handle ?? "");
    setAvatar(creator.avatar_url ?? "");
  }, [creator.id]);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    setUploadingAvatar(true);
    try {
      const { data: u } = await getAuthUser();
      if (!u.user) {
        toast.error("Sign in required");
        return;
      }
      const resized = await resizeImageFile(file, 512, 0.85);
      const path = `${u.user.id}/campaign-creator/${creator.id}/${crypto.randomUUID()}.jpg`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(path, resized, { cacheControl: "3600", upsert: false, contentType: "image/jpeg" });
      if (upErr) {
        toast.error(`Upload failed: ${upErr.message}`);
        return;
      }
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      setAvatar(data.publicUrl);
      const { error } = await sb
        .from("campaign_report_creators")
        .update({ avatar_url: data.publicUrl })
        .eq("id", creator.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Avatar uploaded");
      await onChanged();
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function saveCreator() {
    const { error } = await sb
      .from("campaign_report_creators")
      .update({
        name: name.trim() || "Creator",
        handle: handle.trim() || null,
        avatar_url: avatar.trim() || null,
      })
      .eq("id", creator.id);
    if (error) return toast.error(error.message);
    toast.success("Creator saved");
    await onChanged();
  }

  async function deleteCreator() {
    if (!confirm(combined ? "Delete both Jungle accounts and all their posts?" : "Delete this creator and all their posts?")) return;
    const { error } = await sb.from("campaign_report_creators").delete().in("id", accounts.map((account) => account.id));
    if (error) return toast.error(error.message);
    await onChanged();
  }

  async function addPost() {
    const { error } = await sb.from("campaign_report_posts").insert({
      creator_id: creator.id,
      platform: "instagram",
      position: newReportPostPosition(posts),
      featured_comments: [],
      hashtags: [],
    });
    if (error) return toast.error(error.message);
    await onChanged();
  }

  async function reorderPosts(orderedIds: string[]) {
    try {
      await Promise.all(
        orderedIds.map((id, i) =>
          sb.from("campaign_report_posts").update({ position: i }).eq("id", id),
        ),
      );
      await onChanged();
    } catch (e) {
      toast.error((e as Error).message ?? "Reorder failed");
    }
  }

  function onPostDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = posts.findIndex((p) => p.id === active.id);
    const newIndex = posts.findIndex((p) => p.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(posts, oldIndex, newIndex);
    void reorderPosts(next.map((p) => p.id));
  }

  return (
    <div ref={setNodeRef} style={style} className="rounded-xl border border-border/60 bg-card">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="text-muted-foreground hover:text-foreground"
          aria-label={open ? "Collapse" : "Expand"}
        >
          {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </button>
        <button
          type="button"
          className="cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
          aria-label="Drag to reorder creator"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        {combined && <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="flex shrink-0 gap-1">{accounts.map((account) => account.avatar_url ? <img key={account.id} src={account.avatar_url} alt={account.name} className="size-10 rounded object-cover" /> : null)}</span>
          <span className="font-medium">Jungle Merch &amp; Merch Jungle</span>
        </div>}
        {!combined && <>
        <div className="flex items-center gap-2">
          <div className="size-10 shrink-0 overflow-hidden rounded-full border border-border/60 bg-muted">
            {avatar ? (
              <img src={avatar} alt="" className="size-full object-cover" />
            ) : null}
          </div>
          <input
            id={`creator-avatar-upload-${creator.id}`}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleAvatarUpload}
            disabled={uploadingAvatar}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={uploadingAvatar}
            onClick={() => document.getElementById(`creator-avatar-upload-${creator.id}`)?.click()}
            title="Upload avatar"
          >
            <ImagePlus className="size-4" />
            <span className="sr-only">{uploadingAvatar ? "Uploading…" : "Upload"}</span>
          </Button>
        </div>
        <div className="min-w-0 flex-1 grid gap-2 md:grid-cols-[1fr_1fr_1fr_auto]">
          <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="@handle" value={handle} onChange={(e) => setHandle(e.target.value)} />
          <Input placeholder="Avatar URL" value={avatar} onChange={(e) => setAvatar(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <Select
              value={creator.category ?? "none"}
              onValueChange={async (v) => {
                const next = v === "none" ? null : v;
                const { error } = await sb
                  .from("campaign_report_creators")
                  .update({ category: next })
                  .eq("id", creator.id);
                if (error) return toast.error(error.message);
                await onChanged();
              }}
            >
              <SelectTrigger className="h-9 min-w-[8rem] text-xs">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none" className="text-xs">No category</SelectItem>
                {Array.from(new Set([...categories, ...(creator.category ? [creator.category] : [])])).map((c) => (
                  <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 px-2"
              title={creator.location ? `Location: ${CREATOR_LOCATION_LABEL[creator.location]} (click to cycle)` : "Set location (click to cycle)"}
              onClick={async () => {
                const next = nextCreatorLocation(creator.location);
                const { error } = await sb
                  .from("campaign_report_creators")
                  .update({ location: next })
                  .eq("id", creator.id);
                if (error) return toast.error(error.message);
                await onChanged();
              }}
            >
              {creator.location ? (
                <>
                  <span className="text-base leading-none">{CREATOR_LOCATION_FLAG[creator.location]}</span>
                  <span className="text-[10px] uppercase tracking-wider">{CREATOR_LOCATION_LABEL[creator.location]}</span>
                </>
              ) : (
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">🌐 Location</span>
              )}
            </Button>
            <Button size="sm" onClick={saveCreator}>Save</Button>
            <Button size="icon" variant="ghost" onClick={deleteCreator}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
        </>}
      </div>
      {open && (
        <div className="border-t border-border/60 p-4 space-y-4">
          {combined && accounts.map((account) => <JungleCreatorAccountFields key={account.id} account={account} onChanged={onChanged} />)}
          <CreatorPostingDates
            creatorId={creator.id}
            postingDate={(creator as any).posting_date}
            extraDates={(creator as any).extra_posting_dates}
            onChanged={onChanged}
          />
          <Button variant="outline" size="sm" onClick={addPost}>
            <Plus className="mr-2 size-4" /> Add live post
          </Button>
          {posts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No live posts yet.</p>
          ) : (
            <DndContext sensors={postSensors} collisionDetection={closestCenter} onDragEnd={onPostDragEnd}>
              <SortableContext items={posts.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                  {posts.map((p) => (
                    <PostEditor key={p.id} post={p} onChanged={onChanged} creatorName={accounts.find((account) => account.id === p.creator_id)?.name ?? creator.name} showNewFollowers={showNewFollowers} brandThumbnails={brandThumbnails} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      )}
    </div>
  );
}


/* ------------------------------ Post editor ------------------------------ */

function numOrNull(v: string): number | null {
  const t = v.trim();
  if (!t) return null;
  const n = Number(t);
  return isNaN(n) ? null : n;
}

function PostEditor({ post, onChanged, creatorName, showNewFollowers = false, brandThumbnails }: { post: Post; onChanged: () => Promise<void>; creatorName: string; showNewFollowers?: boolean; brandThumbnails?: CalendarBrandChannels }) {
  const scrape = useServerFn(scrapePostMetrics);
  const dismiss = useServerFn(dismissReportPost);
  const [saving, setSaving] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [ageRestricted, setAgeRestricted] = useState(post.age_restricted === true);
  useEffect(() => setAgeRestricted(post.age_restricted === true), [post.age_restricted]);
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const [failedThumbnail, setFailedThumbnail] = useState<string | null>(null);
  const fetchFollowers = useServerFn(scrapeProfileFollowers);
  const [coPosters, setCoPosters] = useState<CoPost[]>(() => parseCoPosts(post.co_posters));
  useEffect(() => setCoPosters(parseCoPosts(post.co_posters)), [post.co_posters]);
  const coFollowers = coPostSocialAudience(coPosters.filter((c) => c.platform !== "spotify"));
  async function saveCoPosters(next: CoPost[]) {
    setCoPosters(next);
    const { error } = await sb.from("campaign_report_posts").update({ co_posters: next }).eq("id", post.id);
    if (error) toast.error(error.message);
  }

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: post.id,
  });
  const dragStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };


  const [form, setForm] = useState({
    platform: post.platform,
    post_url: post.post_url ?? "",
    thumbnail_url: post.thumbnail_url ?? "",
    caption: post.caption ?? "",
    posted_at: post.posted_at ? post.posted_at.slice(0, 10) : "",
    views: post.views?.toString() ?? "",
    likes: post.likes?.toString() ?? "",
    comments: post.comments?.toString() ?? "",
    shares: post.shares?.toString() ?? "",
    saves: post.saves?.toString() ?? "",
    followers: post.followers?.toString() ?? "",
    new_followers: post.new_followers?.toString() ?? "",
    reach_pct: post.reach_pct?.toString() ?? "",
    engagement_rate_pct: post.engagement_rate_pct?.toString() ?? "",
    interaction_pct: post.interaction_pct?.toString() ?? "",
    watch_time_hours: post.watch_time_hours?.toString() ?? "",
    sentiment_score: post.sentiment_score ?? 50,
    hashtags: (post.hashtags ?? []).join(" "),
    brand_tag: post.brand_tag ?? "",
    extra_mention: !!post.extra_mention,
    is_trial: !!post.is_trial,
    is_story: !!post.is_story,
    is_repost: !!post.is_repost,
    featured_comments: post.featured_comments ?? [],
  });


  useEffect(() => {
    setForm({
      platform: post.platform,
      post_url: post.post_url ?? "",
      thumbnail_url: post.thumbnail_url ?? "",
      caption: post.caption ?? "",
      posted_at: post.posted_at ? post.posted_at.slice(0, 10) : "",
      views: post.views?.toString() ?? "",
      likes: post.likes?.toString() ?? "",
      comments: post.comments?.toString() ?? "",
      shares: post.shares?.toString() ?? "",
      saves: post.saves?.toString() ?? "",
      followers: post.followers?.toString() ?? "",
      new_followers: post.new_followers?.toString() ?? "",
      reach_pct: post.reach_pct?.toString() ?? "",
      engagement_rate_pct: post.engagement_rate_pct?.toString() ?? "",
      interaction_pct: post.interaction_pct?.toString() ?? "",
      watch_time_hours: post.watch_time_hours?.toString() ?? "",
      sentiment_score: post.sentiment_score ?? 50,
      hashtags: (post.hashtags ?? []).join(" "),
      brand_tag: post.brand_tag ?? "",
      extra_mention: !!post.extra_mention,
      is_trial: !!post.is_trial,
      is_story: !!post.is_story,
      is_repost: !!post.is_repost,
      featured_comments: post.featured_comments ?? [],
    });
  }, [post.id]);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  const [uploadingVideo, setUploadingVideo] = useState(false);
  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast.error("Please choose a video file");
      e.target.value = "";
      return;
    }
    if (file.size > 200 * 1024 * 1024) {
      toast.error("Video is over 200MB — please compress it first");
      e.target.value = "";
      return;
    }
    setUploadingVideo(true);
    try {
      const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
      const path = `report-post-videos/${post.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("spotlight-images")
        .upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("spotlight-images").getPublicUrl(path);
      set("post_url", urlData.publicUrl);
      // Save the link straight away so the upload is never lost.
      const { error: saveErr } = await (supabase as any)
        .from("campaign_report_posts")
        .update({ post_url: urlData.publicUrl })
        .eq("id", post.id);
      if (saveErr) throw saveErr;
      toast.success("Video uploaded and linked");
      await onChanged?.();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploadingVideo(false);
      e.target.value = "";
    }
  }

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      e.target.value = "";
      return;
    }
    setUploadingPhoto(true);
    try {
      const resized = await resizeImageFile(file, 1080);
      const path = `report-post-photos/${post.id}/${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage
        .from("spotlight-images")
        .upload(path, resized, { cacheControl: "31536000", upsert: false, contentType: resized.type });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("spotlight-images").getPublicUrl(path);
      set("thumbnail_url", urlData.publicUrl);
      // Save the image straight away so the upload is never lost.
      const { error: saveErr } = await (supabase as any)
        .from("campaign_report_posts")
        .update({ thumbnail_url: urlData.publicUrl })
        .eq("id", post.id);
      if (saveErr) throw saveErr;
      toast.success("Photo uploaded");
      await onChanged?.();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  const [uploadingThumb, setUploadingThumb] = useState(false);
  async function handleThumbUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const resized = await resizeImageFile(file, 1080);
      const path = `report-post-thumbs/${post.id}/${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage
        .from("spotlight-images")
        .upload(path, resized, {
          cacheControl: "3600",
          upsert: false,
          contentType: resized.type,
        });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("spotlight-images").getPublicUrl(path);
      set("thumbnail_url", urlData.publicUrl);
      toast.success("Thumbnail uploaded");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploadingThumb(false);
      e.target.value = "";
    }
  }

  const erByViews = (() => {
    const followers = (numOrNull(form.followers) ?? 0) + coFollowers;
    if (!followers || followers <= 0) return null;
    const total =
      (numOrNull(form.views) ?? 0) + (numOrNull(form.likes) ?? 0) + (numOrNull(form.comments) ?? 0);
    if (total <= 0) return null;
    return (total / followers) * 100;
  })();

  const erByInteractions = (() => {
    const followers = (numOrNull(form.followers) ?? 0) + coFollowers;
    if (!followers || followers <= 0) return null;
    const total =
      (numOrNull(form.likes) ?? 0) +
      (numOrNull(form.comments) ?? 0) +
      (numOrNull(form.shares) ?? 0) +
      (numOrNull(form.saves) ?? 0);
    if (total <= 0) return null;
    return (total / followers) * 100;
  })();

  const erByNonVideo = erByLikesAndComments({
    likes: numOrNull(form.likes),
    comments: numOrNull(form.comments),
    followers: numOrNull(form.followers),
    coFollowers,
  });

  async function applyEr(er: number | null, kind: "views" | "interactions" | "likes-comments") {
    if (er == null) {
      toast.error(
        kind === "views"
          ? "Add followers and at least one of views, likes or comments first"
          : kind === "likes-comments"
            ? "Add followers and likes or comments first"
            : "Add followers and at least one of likes, comments, shares or saves first",
      );
      return;
    }
    const value = Number(er.toFixed(2));
    set("engagement_rate_pct", String(value));
    const { error } = await sb
      .from("campaign_report_posts")
      .update({ engagement_rate_pct: value })
      .eq("id", post.id);
    if (error) return toast.error(error.message);
    toast.success(`ER set to ${value}%`);
    await onChanged();
  }

  async function savePost() {

    setSaving(true);
    const { error } = await sb
      .from("campaign_report_posts")
      .update({
        platform: form.platform,
        post_url: form.post_url.trim() || null,
        thumbnail_url: form.thumbnail_url.trim() || null,
        caption: form.caption.trim() || null,
        posted_at: form.posted_at ? new Date(form.posted_at).toISOString() : null,
        views: numOrNull(form.views),
        likes: numOrNull(form.likes),
        comments: numOrNull(form.comments),
        shares: numOrNull(form.shares),
        saves: numOrNull(form.saves),
        followers: numOrNull(form.followers),
        new_followers: numOrNull(form.new_followers) == null ? null : Math.round(numOrNull(form.new_followers) as number),
        reach_pct: numOrNull(form.reach_pct),
        engagement_rate_pct: numOrNull(form.engagement_rate_pct),
        interaction_pct: numOrNull(form.interaction_pct),
        watch_time_hours: numOrNull(form.watch_time_hours),
        sentiment_score: form.sentiment_score,
        hashtags: form.hashtags
          .split(/\s+/)
          .map((h) => h.replace(/^#/, "").trim())
          .filter(Boolean),
        brand_tag: form.brand_tag.trim() || null,
        extra_mention: form.extra_mention,
        is_trial: form.is_trial,
        is_story: form.is_story,
        is_repost: form.is_repost,
        co_posters: coPosters,
        featured_comments: form.featured_comments,
      })
      .eq("id", post.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Post saved");
    await onChanged();
  }

  async function deletePost() {
    if (!confirm("Delete this post?")) return;
    try {
      await dismiss({ data: { postId: post.id } });
    } catch (e) {
      return toast.error((e as Error).message);
    }
    await onChanged();
  }

  async function handleScrape() {
    if (!form.post_url.trim()) {
      toast.error("Enter a post URL first");
      return;
    }
    setScraping(true);
    try {
      const source = reportPostSource(form.post_url, detectPlatform(form.post_url) ?? form.platform);
      const { error: sourceError } = await sb.from("campaign_report_posts").update(source).eq("id", post.id);
      if (sourceError) throw sourceError;
      const result = await scrape({ data: { url: source.post_url } });
      const restrictionPatch = reportAgeRestrictionPatch(result);
      if (result.ageRestricted) {
        setAgeRestricted(true);
        const { error } = await sb.from("campaign_report_posts").update(restrictionPatch).eq("id", post.id);
        if (error) throw error;
      }
      if (!result.ok) {
        toast.error(result.error);
        setScraping(false);
        return;
      }
      const m = result.metrics;
      const detected = source.platform;
      // Keep a thumbnail we already host (uploaded or mirrored) — refreshing
      // metrics must never swap it for a short-lived platform CDN link.
      const keepExisting = form.thumbnail_url.includes("/storage/v1/object/public/");
      const patch = {
        platform: detected,
        thumbnail_url: keepExisting ? form.thumbnail_url : (m.thumbnail_url ?? form.thumbnail_url),
        caption: m.caption ?? form.caption,
        posted_at: m.posted_at ? m.posted_at.slice(0, 10) : form.posted_at,
        views: m.views != null ? String(m.views) : form.views,
        likes: m.likes != null ? String(m.likes) : form.likes,
        comments: m.comments != null ? String(m.comments) : form.comments,
        shares: m.shares != null ? String(m.shares) : form.shares,
        saves: m.saves != null ? String(m.saves) : form.saves,
        followers: m.followers != null ? String(m.followers) : form.followers,
        hashtags: (m.hashtags ?? []).length > 0 ? (m.hashtags ?? []).join(" ") : form.hashtags,
      };
      setForm((f) => ({ ...f, ...patch }));

      // Persist the scraped metrics + timestamp
      const { error: metricsError } = await sb
        .from("campaign_report_posts")
        .update({
          ...source,
          ...restrictionPatch,
          thumbnail_url: patch.thumbnail_url || null,
          caption: patch.caption || null,
          posted_at: patch.posted_at ? new Date(patch.posted_at).toISOString() : null,
          views: numOrNull(patch.views),
          likes: numOrNull(patch.likes),
          comments: numOrNull(patch.comments),
          shares: numOrNull(patch.shares),
          saves: numOrNull(patch.saves),
          followers: numOrNull(patch.followers),
          hashtags: patch.hashtags
            .split(/\s+/)
            .map((h) => h.replace(/^#/, "").trim())
            .filter(Boolean),
          metrics_updated_at: new Date().toISOString(),
        })
        .eq("id", post.id);
      if (metricsError) throw metricsError;
      setAgeRestricted(result.ageRestricted === true);
      toast.success("Metrics fetched");
      await onChanged();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setScraping(false);
    }
  }

  return (
    <div ref={setNodeRef} style={dragStyle} className="rounded-lg border border-border/60 bg-background/40 p-4 space-y-3">
      {ageRestricted && (
        <p className="text-sm font-medium text-destructive" role="note">age restriction - content limited</p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {form.thumbnail_url && (
          <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted">
            {failedThumbnail === form.thumbnail_url ? (
              <ImagePlus className="size-5 text-muted-foreground" aria-label="Thumbnail unavailable" />
            ) : (
              <img
                src={form.thumbnail_url}
                alt={`${creatorName} ${form.platform} post thumbnail`}
                loading="lazy"
                className="h-full w-full object-cover"
                onError={() => setFailedThumbnail(form.thumbnail_url)}
              />
            )}
          </div>
        )}
        <button
          type="button"
          className="cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
          aria-label="Drag to reorder post"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <Select value={form.platform} onValueChange={(v) => set("platform", v as Post["platform"])}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="instagram">Instagram</SelectItem>
            <SelectItem value="tiktok">TikTok</SelectItem>
            <SelectItem value="youtube">YouTube</SelectItem>
            <SelectItem value="facebook">Facebook</SelectItem>
          </SelectContent>
        </Select>
        <Input
          className="flex-1 min-w-[240px]"
          placeholder="https://…"
          value={form.post_url}
          onChange={(e) => set("post_url", e.target.value)}
        />
        <Button size="sm" onClick={savePost} disabled={saving || scraping}>
          {saving ? "Saving…" : "Save post"}
        </Button>
        <Button size="sm" variant="outline" onClick={handleScrape} disabled={scraping}>
          <RefreshCw className={"mr-2 size-4 " + (scraping ? "animate-spin" : "")} />
          {scraping ? "Fetching…" : "Fetch metrics"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={uploadingVideo}
          title="Upload a video (e.g. a story) instead of a live link — the URL box will link to it"
          onClick={() => document.getElementById(`video-upload-${post.id}`)?.click()}
        >
          <VideoIcon className="mr-2 size-4" />
          {uploadingVideo ? "Uploading…" : "Upload video"}
        </Button>
        <input
          id={`video-upload-${post.id}`}
          type="file"
          accept="video/mp4,video/quicktime,video/webm,video/*"
          className="hidden"
          onChange={handleVideoUpload}
        />
        <Button
          size="sm"
          variant="outline"
          disabled={uploadingPhoto}
          title="Upload a 9:16 photo (e.g. a story screenshot) as this post's image"
          onClick={() => document.getElementById(`photo-upload-${post.id}`)?.click()}
        >
          <ImagePlus className="mr-2 size-4" />
          {uploadingPhoto ? "Uploading…" : "Upload photo"}
        </Button>
        <input
          id={`photo-upload-${post.id}`}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoUpload}
        />
        {(
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            Date posted
            <Input
              type="date"
              className="h-8 w-[150px]"
              value={form.posted_at}
              onChange={async (e) => {
                const v = e.target.value;
                set("posted_at", v);
                if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
                const { error } = await sb
                  .from("campaign_report_posts")
                  .update({ posted_at: v ? new Date(`${v}T12:00:00Z`).toISOString() : null })
                  .eq("id", post.id);
                if (error) return toast.error(error.message);
                toast.success("Date saved");
                await onChanged();
              }}
            />
          </label>
        )}
        {form.post_url && (
          <Button size="icon" variant="ghost" asChild>
            <a href={form.post_url} target="_blank" rel="noreferrer">
              <ExternalLink className="size-4" />
            </a>
          </Button>
        )}
        <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
          <label className="flex items-center gap-1.5" title="Hidden from the report by default">
            <Switch
              checked={form.extra_mention}
              onCheckedChange={(v) => set("extra_mention", v)}
            />
            <span>Extra mention</span>
          </label>
          <label className="flex items-center gap-1.5" title="Shows a TRIAL REEL banner and the Trial reels filter">
            <Switch checked={form.is_trial} onCheckedChange={(v) => set("is_trial", v)} />
            <span>Trial</span>
          </label>
          <label className="flex items-center gap-1.5" title="Shows a STORY banner on the live report">
            <Switch checked={form.is_story} onCheckedChange={(v) => set("is_story", v)} />
            <span>Story</span>
          </label>
          <label className="flex items-center gap-1.5" title="Shows a REPOST banner for a native Instagram or TikTok repost">
            <Switch checked={form.is_repost} onCheckedChange={(v) => set("is_repost", v)} />
            <span>Repost</span>
          </label>
          <span>
            {form.posted_at
              ? `${new Date(form.posted_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })} · `
              : ""}
            {formatCount(numOrNull(form.views) ?? 0)} views · {formatCount(numOrNull(form.likes) ?? 0)} likes
          </span>
          <button
            type="button"
            onClick={() => setOpen((x) => !x)}
            aria-label={open ? "Collapse post" : "Expand post"}
            aria-expanded={open}
            className="rounded-md p-1 text-muted-foreground transition hover:text-foreground"
          >
            {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          </button>
        </div>
      </div>
      {brandThumbnails && <PostBrandChannels postId={post.id} channels={post.brand_channels} thumbnails={brandThumbnails} />}
      <div className="flex flex-wrap items-center gap-2">
        <StatsRequestPanel
          postId={post.id}
          creatorId={post.creator_id}
          creatorName={creatorName}
          followers={post.followers}
          onApplied={onChanged}
        />
        <Button size="sm" variant="outline" title="(views + likes + comments) ÷ followers" onClick={() => applyEr(erByViews, "views")}>
          ER by views
        </Button>
        <Button size="sm" variant="outline" title="(likes + comments + shares + saves) ÷ followers" onClick={() => applyEr(erByInteractions, "interactions")}>
          ER by interactions
        </Button>
        <Button size="sm" variant="outline" title="(likes + comments) ÷ followers" onClick={() => applyEr(erByNonVideo, "likes-comments")}>
          ER by likes &amp; comments
        </Button>
      </div>
      <AdCodeRequestPanel postId={post.id} creatorId={post.creator_id} creatorName={creatorName} platform={post.platform} postUrl={post.post_url} postedAt={post.posted_at} />
      <CreatorConnectPanel postId={post.id} creatorId={post.creator_id} platform={post.platform} postUrl={post.post_url} onSynced={onChanged} />

      {open && (
      <>
      <div className="grid gap-3 md:grid-cols-4">
        <NumField label="Views" v={form.views} on={(x) => set("views", x)} />
        <NumField label="Likes" v={form.likes} on={(x) => set("likes", x)} />
        <NumField label="Comments" v={form.comments} on={(x) => set("comments", x)} />
        <NumField label="Followers" v={form.followers} on={(x) => set("followers", x)} />
        {showNewFollowers && (
          <NumField label="New followers" v={form.new_followers} on={(x) => set("new_followers", x)} />
        )}
      </div>
      <CoPostEditor
        value={coPosters}
        onChange={(next) => {
          setCoPosters(next);
          // Save once a row is complete or removed; typing in progress stays local.
          if (next.length < coPosters.length || next.every((c) => c.url.trim())) void saveCoPosters(next);
        }}
        onFetch={async (url) => {
          const r = await fetchFollowers({ data: { url } });
          if (!r.ok) throw new Error(r.error);
          return r.followers ?? null;
        }}
      />
      {coFollowers > 0 && (
        <p className="text-xs text-muted-foreground">
          ER below uses {(numOrNull(form.followers) ?? 0).toLocaleString()} creator + {coFollowers.toLocaleString()} co-poster followers.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-muted-foreground">
          (views + likes + comments) ÷ followers
          {erByViews != null ? ` = ${erByViews.toFixed(1)}%` : ""}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-muted-foreground">
          (likes + comments + shares + saves) ÷ followers
          {erByInteractions != null ? ` = ${erByInteractions.toFixed(1)}%` : ""}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-muted-foreground">
          (likes + comments) ÷ followers
          {erByNonVideo != null ? ` = ${erByNonVideo.toFixed(1)}%` : ""}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setExpanded((x) => !x)}
        className="text-xs text-muted-foreground underline-offset-2 hover:underline"
      >
        {expanded ? "Hide" : "Show"} advanced fields (shares, saves, sentiment, ER %, watch time, reach)
      </button>


      {expanded && (
        <div className="space-y-3 border-t border-border/60 pt-3">
          <div className="grid gap-3 md:grid-cols-2">
            <NumField label="Shares" v={form.shares} on={(x) => set("shares", x)} />
            <NumField label="Saves" v={form.saves} on={(x) => set("saves", x)} />
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            <NumField label="Reach %" v={form.reach_pct} on={(x) => set("reach_pct", x)} />
            <NumField label="ER %" v={form.engagement_rate_pct} on={(x) => set("engagement_rate_pct", x)} />
            <NumField label="Interaction %" v={form.interaction_pct} on={(x) => set("interaction_pct", x)} />
            <NumField label="Watch time (h)" v={form.watch_time_hours} on={(x) => set("watch_time_hours", x)} />
          </div>


          <div className="space-y-2">
            <Label className="text-xs">Sentiment ({form.sentiment_score}/100)</Label>
            <Slider
              value={[form.sentiment_score]}
              min={0}
              max={100}
              step={1}
              onValueChange={(v) => set("sentiment_score", v[0])}
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-xs">Thumbnail</Label>
              <div className="flex gap-2">
                <Input
                  value={form.thumbnail_url}
                  onChange={(e) => set("thumbnail_url", e.target.value)}
                  placeholder="Paste URL or upload"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingThumb}
                  onClick={() => document.getElementById(`thumb-upload-${post.id}`)?.click()}
                >
                  <ImagePlus className="mr-1 size-4" />
                  {uploadingThumb ? "Uploading…" : "Upload"}
                </Button>
                <input
                  id={`thumb-upload-${post.id}`}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleThumbUpload}
                />
              </div>
            </div>
            <div className="space-y-1 md:col-span-2">
              <Label className="text-xs">Caption</Label>
              <Textarea value={form.caption} onChange={(e) => set("caption", e.target.value)} rows={2} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Hashtags (space-separated)</Label>
              <Input value={form.hashtags} onChange={(e) => set("hashtags", e.target.value)} placeholder="#ad #campaign" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Brand tag</Label>
              <Input value={form.brand_tag} onChange={(e) => set("brand_tag", e.target.value)} placeholder="e.g. Silverchair" />
            </div>
          </div>

          <FeaturedCommentsEditor
            value={form.featured_comments}
            onChange={(v) => set("featured_comments", v)}
          />
        </div>
      )}

      <div className="flex justify-between pt-2 border-t border-border/60">
        {post.metrics_updated_at ? (
          <p className="text-[10px] text-muted-foreground">
            {(post as any).auto_added && <span className="mr-2 rounded bg-primary px-1.5 py-0.5 font-semibold text-primary-foreground">Auto-added</span>}
            Metrics fetched {new Date(post.metrics_updated_at).toLocaleString()}
          </p>
        ) : <span />}
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={deletePost}>
            <Trash2 className="mr-2 size-4" /> Delete
          </Button>
        </div>
      </div>
      </>
      )}
    </div>
  );
}

function NumField({ label, v, on }: { label: string; v: string; on: (x: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input value={v} onChange={(e) => on(e.target.value)} inputMode="decimal" />
    </div>
  );
}

function FeaturedCommentsEditor({
  value,
  onChange,
}: {
  value: FeaturedComment[];
  onChange: (v: FeaturedComment[]) => void;
}) {
  function update(i: number, patch: Partial<FeaturedComment>) {
    onChange(value.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  }
  function remove(i: number) {
    onChange(value.filter((_, idx) => idx !== i));
  }
  function add() {
    if (value.length >= 3) return;
    onChange([...value, { handle: "", text: "" }]);
  }
  return (
    <div className="space-y-2">
      <Label className="text-xs">Featured comments (up to 3)</Label>
      {value.map((c, i) => (
        <div key={i} className="grid gap-2 md:grid-cols-[140px_140px_1fr_120px_auto] rounded-md border border-border/60 p-2">
          <Input placeholder="@handle" value={c.handle ?? ""} onChange={(e) => update(i, { handle: e.target.value })} />
          <Input placeholder="Avatar URL" value={c.avatar_url ?? ""} onChange={(e) => update(i, { avatar_url: e.target.value })} />
          <Input placeholder="Comment text" value={c.text ?? ""} onChange={(e) => update(i, { text: e.target.value })} />
          <Input placeholder="Meta (e.g. 13w · 2 likes)" value={c.meta ?? ""} onChange={(e) => update(i, { meta: e.target.value })} />
          <Button size="icon" variant="ghost" onClick={() => remove(i)}>
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
      {value.length < 3 && (
        <Button size="sm" variant="outline" onClick={add}>
          <Plus className="mr-2 size-4" /> Add comment
        </Button>
      )}
    </div>
  );
}
