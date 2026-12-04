import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ChevronDown, ChevronRight, Link2, Trash2, ImagePlus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { reportCalendarPlatforms } from "@/lib/report-calendar-platforms";
import { compareCalendarEvents, REPORT_CALENDAR_TIMEZONE, validCalendarTime } from "@/lib/report-calendar-time";
import { calendarEntriesByLive } from "@/lib/report-calendar-live";
import { calendarBrandChannels, channelThumbnails, fillChannelThumbnails, selectedCalendarChannels, type CalendarBrandChannels, type JungleChannel } from "@/lib/report-calendar-channels";
import { ReportCalendarIdeaSettings } from "@/components/reports/ReportCalendarIdeaSettings";
import { calendarIdeaFeatureEnabled, mergeAcceptedIdeaEvent } from "@/lib/report-calendar-ideas";

const sb = supabase as any;

type Ev = { date: string; time: string; timezone: string; label: string; url: string; platforms: string[]; brand_channels: CalendarBrandChannels; live: boolean; _open: boolean; idea_id?: string; idea_label?: string };

/** Report builder card: calendar tab switch + key events (mirrors the roster builder). */
export function ReportCalendarSettings({
  reportId,
  reportSlug,
  showCalendar,
  events,
  onChanged,
}: {
  reportId: string;
  reportSlug: string;
  showCalendar: boolean;
  events: Array<{ date?: string | null; time?: string | null; timezone?: string | null; label?: string | null; url?: string | null; platforms?: string[] | null; brand_channels?: CalendarBrandChannels | null; live?: boolean | null; idea_id?: string; idea_label?: string }> | null | undefined;
  onChanged: () => void | Promise<void>;
}) {
  const [on, setOn] = useState(showCalendar);
  const [draft, setDraft] = useState<Ev[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  // Always start folded away; admins open it when they need it.
  const [sectionOpen, setSectionOpen] = useState(false);

  useEffect(() => {
    setOn(showCalendar);
    setDraft(
      (events ?? []).map((e) => ({
        date: (e.date ?? "").slice(0, 10),
        time: e.time ?? "",
        timezone: e.timezone || REPORT_CALENDAR_TIMEZONE,
        label: e.label ?? "",
        url: e.url ?? "",
        platforms: Array.isArray(e.platforms) ? e.platforms : [],
        brand_channels: e.brand_channels ?? {},
         live: e.live === true,
        _open: false,
        ...(e.idea_id ? { idea_id: e.idea_id } : {}),
        ...(e.idea_label ? { idea_label: e.idea_label } : {}),
      })),
    );
  }, [reportId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggle(next: boolean) {
    setOn(next);
    const { error } = await sb.from("campaign_reports").update({ show_calendar: next }).eq("id", reportId);
    if (error) {
      setOn(!next);
      return toast.error(error.message);
    }
    await onChanged();
  }

  const patch = (i: number, p: Partial<Ev>) => setDraft((d) => d.map((x, j) => (j === i ? { ...x, ...p } : x)));

  async function persist(list: Ev[], successMsg: string, keepIncomplete = false) {
    if (list.some((e) => e.time.trim() && !validCalendarTime(e.time.trim()))) {
      toast.error("Enter posting times as HH:mm, from 00:00 to 23:59");
      return false;
    }
    setSaving(true);
    const rows = list.filter((e) => e.date && e.label.trim());
    const cleaned = rows.map((e) => {
      let url = e.url.trim();
      if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
      return { date: e.date, time: e.time.trim() || null, timezone: e.timezone || REPORT_CALENDAR_TIMEZONE, label: e.label.trim(), url: url || null, platforms: e.platforms, live: e.live, ...(reportSlug === "jungle" ? { brand_channels: e.brand_channels } : {}), ...(e.idea_id ? { idea_id: e.idea_id } : {}), ...(e.idea_label ? { idea_label: e.idea_label } : {}) };
    });
    const { error } = await sb.from("campaign_reports").update({ calendar_events: cleaned }).eq("id", reportId);
    setSaving(false);
    if (error) { toast.error(error.message); return false; }
    setDraft(
      (keepIncomplete ? list : rows).map((e) => ({ ...e })),
    );
    toast.success(successMsg);
    await onChanged();
    return true;
  }

  async function uploadChannelThumbnail(i: number, channel: JungleChannel, file: File) {
    const entry = draft[i];
    if (!entry || reportSlug !== "jungle") return;
    if (!entry.date || !entry.label.trim()) { toast.error("Add a date and event label before uploading a thumbnail"); return; }
    if (!file.type.startsWith("image/")) { toast.error("Please choose a photo"); return; }
    setUploading(true);
    let path: string | undefined;
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = 96; canvas.height = 96;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not prepare thumbnail");
      const side = Math.min(bitmap.width, bitmap.height);
      ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 96, 96);
      bitmap.close();
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Could not prepare thumbnail")), "image/jpeg", 0.85));
      path = `report-calendar-channels/${reportId}/${crypto.randomUUID()}.jpg`;
      const { error } = await supabase.storage.from("spotlight-images").upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from("spotlight-images").getPublicUrl(path);
      const next = draft.map((ev, j) => j === i || ev.brand_channels[channel] ? { ...ev, brand_channels: { ...ev.brand_channels, [channel]: { enabled: ev.brand_channels[channel]?.enabled ?? false, thumbnail_url: data.publicUrl } } } : ev);
      if (!await persist(next, "Thumbnail saved", true)) await supabase.storage.from("spotlight-images").remove([path]);
    } catch {
      if (path) await supabase.storage.from("spotlight-images").remove([path]);
      toast.error("Could not upload thumbnail");
    } finally { setUploading(false); }
  }

  async function save() {
    await persist(draft, "Key events saved");
  }

  /** Like the social posts' "Order by date": soonest event first, undated events last, saved in one click. */
  async function autoOrderByDate() {
    const sorted = [...draft].sort(compareCalendarEvents);
    await persist(sorted, "Ordered by date");
  }

  async function toggleLive(i: number, live: boolean) {
    const entry = draft[i];
    if (!entry) return;
    if (!entry.date || !entry.label.trim()) {
      toast.error("Add a date and event label before changing Live status");
      return;
    }
    await persist(draft.map((ev, j) => j === i ? { ...ev, live } : ev), live ? "Moved to Live" : "Restored to key events", true);
  }

  const indexed = draft.map((ev, i) => ({ ev, i, live: ev.live }));
  const grouped = calendarEntriesByLive(indexed);
  const renderEntry = (ev: Ev, i: number) => (

              <div key={i} className="space-y-2 rounded-md border border-border/60 p-2" data-calendar-entry={ev.live ? "live" : "active"}>
                <div className="flex flex-wrap items-center gap-2">
                  <Input type="date" className="w-40" value={ev.date} onChange={(e) => patch(i, { date: e.target.value })} />
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Time (24h)</span>
                    <Input
                      type="text"
                      inputMode="text"
                      aria-label="Posting time (24-hour AEDT)"
                      placeholder="HH:mm"
                      maxLength={5}
                      className="w-24"
                      value={ev.time}
                      onChange={(e) => patch(i, { time: e.target.value })}
                      aria-invalid={!!ev.time && !validCalendarTime(ev.time)}
                    />
                    <span>{ev.timezone} (UTC+11)</span>
                  </label>
                  <Input
                    className="min-w-40 flex-1"
                    placeholder="Event label"
                    value={ev.label}
                    onChange={(e) => patch(i, { label: e.target.value })}
                  />
                  <label className="flex items-center gap-1.5 text-xs font-medium">
                    <Switch
                      aria-label="Live status"
                      checked={ev.live}
                      disabled={saving}
                      onCheckedChange={(live) => void toggleLive(i, live)}
                    />
                    Live
                  </label>
                  <div className="flex items-center">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={ev._open ? "Hide link and platform toggles" : "Show link and platform toggles"}
                      aria-expanded={ev._open}
                      onClick={() => patch(i, { _open: !ev._open })}
                    >
                      {ev._open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove key event"
                      onClick={() => setDraft((d) => d.filter((_, j) => j !== i))}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
                {ev._open ? (
                  <>
                    <Input placeholder="Link (optional)" value={ev.url} onChange={(e) => patch(i, { url: e.target.value })} />
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      {reportCalendarPlatforms(reportSlug).map((p) => (
                        <label key={p} className="flex items-center gap-1.5 text-xs font-medium">
                          <Switch
                            className={p === "TBC" ? "data-[state=checked]:bg-purple" : undefined}
                            checked={ev.platforms.includes(p)}
                            onCheckedChange={(c) =>
                              patch(i, { platforms: c ? [...ev.platforms, p] : ev.platforms.filter((x) => x !== p) })
                            }
                          />
                          {p}
                        </label>
                      ))}
                      {calendarBrandChannels(reportSlug).length > 0 && (
                        <>
                          <span className="text-xs font-medium text-muted-foreground">Brand channel</span>
                          {calendarBrandChannels(reportSlug).map((channel) => {
                            const value = ev.brand_channels[channel];
                            const thumb = value?.thumbnail_url || channelThumbnails(draft)[channel]?.thumbnail_url || null;
                            const inputId = `channel-thumb-${reportId}-${i}-${channel.replaceAll(" ", "-")}`;
                            return <div key={channel} className="flex min-w-0 flex-wrap items-center gap-1.5">
                              <label className="flex items-center gap-1.5 text-xs font-medium"><Switch aria-label={`${channel} brand channel`} checked={value?.enabled ?? false} onCheckedChange={(enabled) => patch(i, { brand_channels: { ...ev.brand_channels, [channel]: { ...value, enabled, thumbnail_url: thumb } } })} />{channel}</label>
                              <input id={inputId} type="file" accept="image/*" className="hidden" aria-label={`Upload ${channel} thumbnail`} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadChannelThumbnail(i, channel, file); event.target.value = ""; }} />
                              <Button type="button" variant="outline" size="icon" className={thumb ? "group relative size-8 overflow-hidden p-0" : "size-7"} title={thumb ? `Change ${channel} thumbnail` : `Upload ${channel} thumbnail`} aria-label={`Choose ${channel} thumbnail`} onClick={() => document.getElementById(inputId)?.click()}>
                                {thumb ? <><img src={thumb} alt={`${channel} thumbnail`} className="size-full object-cover" /><span className="absolute inset-0 flex items-center justify-center bg-background/80 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><ImagePlus className="size-3.5" /></span></> : <ImagePlus className="size-3.5" />}
                              </Button>
                            </div>;
                          })}
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  (ev.url.trim() || ev.platforms.length > 0 || selectedCalendarChannels(ev.brand_channels).length > 0) && (
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {ev.platforms.length > 0 && <span>{ev.platforms.join(" · ")}</span>}
                      <span className="inline-flex items-center gap-1">{selectedCalendarChannels(ev.brand_channels).map((channel) => channel.thumbnail_url ? <img key={channel.name} src={channel.thumbnail_url} alt={channel.name} title={channel.name} className="size-5 rounded object-cover" /> : null)}</span>
                      {ev.url.trim() && (
                        <span className="inline-flex items-center gap-1">
                          <Link2 className="size-3" />
                          Link added
                        </span>
                      )}
                    </div>
                  )
                )}
              </div>
  );

  return (
    <Card>
      <CardHeader
        className="flex-row items-center justify-between gap-3 space-y-0"
        onClick={() => setSectionOpen((o) => !o)}
      >
        <div>
          <CardTitle className="font-display text-2xl">Calendar view</CardTitle>
          <CardDescription>
            Adds a Posts / Calendar toggle to the public report, placing creators on their posting dates. Set dates on
            each creator below.
          </CardDescription>
        </div>
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground"
          aria-label={sectionOpen ? "Collapse section" : "Expand section"}
          aria-expanded={sectionOpen}
        >
          {sectionOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </button>
      </CardHeader>
      {sectionOpen && (
      <CardContent><fieldset disabled={uploading || saving} className="min-w-0 space-y-4">
        <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
          <div className="text-sm font-medium">Show calendar view</div>
          <Switch checked={on} onCheckedChange={toggle} />
        </div>
        {calendarIdeaFeatureEnabled(reportSlug ?? "") && <ReportCalendarIdeaSettings reportId={reportId} onAcceptedChange={async (ideaId, event) => {
          setDraft((current) => mergeAcceptedIdeaEvent(current, ideaId, event ? { ...event, time: "", timezone: REPORT_CALENDAR_TIMEZONE, url: "", platforms: [], brand_channels: {}, live: false, _open: false } : null));
          await onChanged();
        }} />}
        <div className="rounded-lg border border-border/60 p-3">
          <div className="text-sm font-medium">Key events</div>
          <div className="mt-1 text-xs text-muted-foreground">
            Moments you'll cover without a creator attached. They appear on the calendar only.
          </div>
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center gap-2 pb-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDraft((d) => [{ date: "", time: "", timezone: REPORT_CALENDAR_TIMEZONE, label: "", url: "", platforms: [], brand_channels: {}, live: false, _open: false }, ...d])}
              >
                Add key event
              </Button>
              {draft.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                    title="Sort soonest date and posting time first (undated at the end)"
                  onClick={autoOrderByDate}
                >
                  Order by date
                </Button>
              )}
              <Button type="button" size="sm" disabled={saving} onClick={save}>
                {uploading ? "Uploading…" : saving ? "Saving…" : "Save key events"}
              </Button>
            </div>
            {grouped.active.map(({ ev, i }) => renderEntry(ev, i))}
            {grouped.live.length > 0 && (
              <details className="group rounded-md border border-pink-accent/40 bg-pink-accent/5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 text-sm font-medium text-pink-accent hover:text-foreground">
                  <span>Live · {grouped.live.length}</span>
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                </summary>
                <div className="space-y-3 px-2 pb-2">
                  {grouped.live.map(({ ev, i }) => renderEntry(ev, i))}
                </div>
              </details>
            )}
            {draft.length === 0 && <p className="text-xs text-muted-foreground">No key events yet.</p>}
          </div>
        </div>
      </fieldset></CardContent>
      )}
    </Card>
  );
}

/** Per-creator posting dates: one standard date plus extras. Saves on blur/remove. */
export function CreatorPostingDates({
  creatorId,
  postingDate,
  extraDates,
  onChanged,
}: {
  creatorId: string;
  postingDate: string | null | undefined;
  extraDates: string[] | null | undefined;
  onChanged: () => void | Promise<void>;
}) {
  const [main, setMain] = useState((postingDate ?? "").slice(0, 10));
  const [extras, setExtras] = useState<string[]>(extraDates ?? []);

  async function persist(m: string, ex: string[]) {
    const { error } = await sb
      .from("campaign_report_creators")
      .update({ posting_date: m || null, extra_posting_dates: ex.filter(Boolean) })
      .eq("id", creatorId);
    if (error) return toast.error(error.message);
    await onChanged();
  }

  return (
    <div className="space-y-2">
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Posting dates</div>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="date"
          className="w-40"
          value={main}
          onChange={(e) => setMain(e.target.value)}
          onBlur={() => persist(main, extras)}
        />
        {extras.map((d, i) => (
          <div key={i} className="flex items-center gap-1">
            <Input
              type="date"
              className="w-40"
              value={d}
              onChange={(e) => setExtras((x) => x.map((v, j) => (j === i ? e.target.value : v)))}
              onBlur={() => persist(main, extras)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove post date"
              onClick={() => {
                const next = extras.filter((_, j) => j !== i);
                setExtras(next);
                void persist(main, next);
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => setExtras((x) => [...x, ""])}>
          + Add post date
        </Button>
      </div>
    </div>
  );
}
