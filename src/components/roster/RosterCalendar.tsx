import { useEffect, useMemo, useRef, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { storageImage } from "@/lib/storage-image";
import { calendarTimeLabel } from "@/lib/report-calendar-time";
import { calendarGridRange, calendarListDays } from "@/lib/report-calendar-grid";
import { fillChannelThumbnails, selectedCalendarChannels, type CalendarBrandChannels } from "@/lib/report-calendar-channels";

export type CalendarCreator = {
  id: string;
  name: string;
  avatar_url: string | null;
  posting_date?: string | null;
  extra_posting_dates?: string[] | null;
};

export type CalendarEvent = {
  date?: string | null;
  time?: string | null;
  timezone?: string | null;
  label?: string | null;
  url?: string | null;
  platforms?: string[] | null;
  brand_channels?: CalendarBrandChannels | null;
  /** Short visitor-idea type labels keep submissions distinct from confirmed events. */
  idea_label?: string;
};

export function datesOf(c: CalendarCreator): string[] {
  const all = [c.posting_date, ...(c.extra_posting_dates ?? [])]
    .filter((d): d is string => !!d)
    .map((d) => d.slice(0, 10));
  return [...new Set(all)];
}

export function eventDatesOf(e: CalendarEvent): string[] {
  return (e.date ?? "").slice(0, 10) ? [(e.date as string).slice(0, 10)] : [];
}

const MAX_PER_DAY = 3;
// Two-line labels need vertical room in the fixed-height snapshot cells, so show fewer.
const MAX_SNAPSHOT_PER_DAY = 3;

export function initialMonth(creators: CalendarCreator[]): Date {
  const today = format(new Date(), "yyyy-MM-dd");
  const dates = creators
    .flatMap(datesOf)
    .sort();
  const next = dates.find((d) => d >= today);
  return startOfMonth(next ? parseISO(next) : new Date());
}

function Chip({ c, onPick, large, clamp = 2 }: { c: CalendarCreator; onPick: (id: string) => void; large?: boolean; clamp?: 2 | 3 }) {
  const clampClass = clamp === 3 ? "line-clamp-3" : "line-clamp-2";
  return (
    <button
      type="button"
      onClick={() => onPick(c.id)}
      className={`flex w-full items-center rounded-lg bg-lime text-left font-medium text-primary-foreground transition hover:bg-lime/85 report-light:text-foreground ${large ? "gap-2.5 px-2 py-1.5 text-sm" : "gap-1.5 px-1.5 py-0.5 text-[11px]"}`}
      title={c.name}
    >
      <span className={`shrink-0 overflow-hidden rounded-full bg-background/40 ${large ? "size-8" : "size-4"}`}>
        {c.avatar_url ? (
          <img
            src={storageImage(c.avatar_url, { width: 64, height: 64 })}
            alt=""
            className="size-full object-cover"
            loading="lazy"
          />
        ) : null}
      </span>
      <span className={`${clampClass} break-words leading-tight`}>{c.name}</span>
    </button>
  );
}

/** Key event marker — a moment to cover without a creator attached. */
function EventChip({ e, large, clamp = 2 }: { e: CalendarEvent; large?: boolean; clamp?: 2 | 3 }) {
  const label = (e.label ?? "").trim() || "Event";
  const tags = [...(e.idea_label ? [e.idea_label] : []), ...(e.platforms ?? []).filter(Boolean)];
  const clampClass = clamp === 3 ? "line-clamp-3" : "line-clamp-2";
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Measure while still clamped, then open the box so live readers see the whole label.
    const el = labelRef.current;
    setOverflows(!!el && el.scrollHeight > el.clientHeight + 1);
    setExpanded(true);
  }, [label, clamp, large]);

  const showToggle = overflows;
  const cls = `calendar-event-chip flex w-full flex-col rounded-lg border border-pink-accent bg-pink-accent/10 text-left font-medium text-pink-accent ${large ? "px-2.5 py-1.5 text-sm" : "px-2 py-0.5 text-[11px]"}`;
  const body = (
    <>
      <span ref={labelRef} className={`${expanded ? "" : clampClass} break-words leading-tight ${showToggle ? (large ? "pr-4" : "pr-3") : ""}`}>{label}</span>
      {calendarTimeLabel(e) && <span className="mt-0.5 text-[10px]">{calendarTimeLabel(e)}</span>}
      {selectedCalendarChannels(e.brand_channels).some((channel) => channel.thumbnail_url) && <span className="mt-1 flex items-center gap-1">
        {selectedCalendarChannels(e.brand_channels).map((channel) => channel.thumbnail_url ? <img key={channel.name} src={channel.thumbnail_url} alt={channel.name} title={channel.name} className="size-5 shrink-0 rounded object-cover" loading="lazy" /> : null)}
      </span>}
      {(tags.length > 0 || !!e.url) && (
        <span className="mt-0.5 flex flex-wrap items-center gap-1">
          {tags.map((t) => (
            <span
              key={t}
              className={`calendar-event-tag rounded-full px-1.5 py-px text-[9px] font-semibold uppercase tracking-wider ${t === "TBC" ? "bg-purple text-white" : "bg-event-tag text-event-tag-ink"}`}
            >
              {t}
            </span>
          ))}
          {e.url && (
            <span className="calendar-event-preview inline-flex items-center gap-0.5 rounded-full bg-primary px-1.5 py-px text-[9px] font-semibold uppercase tracking-wider text-primary-foreground">
              Content
              <ExternalLink className="size-2" />
            </span>
          )}
        </span>
      )}
    </>
  );
  // Small corner arrow (no words) — sits above the chip so linked events stay valid anchors.
  const toggle = showToggle ? (
    <button
      type="button"
      aria-label={expanded ? "Collapse event details" : "Expand event details"}
      aria-expanded={expanded}
      onClick={() => setExpanded((v) => !v)}
      className={`calendar-event-toggle absolute rounded p-0.5 text-muted-foreground transition hover:bg-muted/60 hover:text-foreground ${large ? "right-1 top-1" : "right-0.5 top-0.5"}`}
    >
      {expanded ? <ChevronUp className={large ? "size-3" : "size-2.5"} /> : <ChevronDown className={large ? "size-3" : "size-2.5"} />}
    </button>
  ) : null;
  return (
    <div className="relative">
      {e.url ? (
        <a href={e.url} target="_blank" rel="noopener noreferrer" className={`${cls} transition hover:bg-pink-accent/20`} title={label}>
          {body}
        </a>
      ) : (
        <div className={cls} title={label}>
          {body}
        </div>
      )}
      {toggle}
    </div>
  );
}

export function RosterCalendar({
  creators,
  events = [],
  onPick,
  month: monthProp,
  onMonthChange,
  skipLoneSundayWeek = false,
}: {
  creators: CalendarCreator[];
  events?: CalendarEvent[];
  onPick: (id: string) => void;
  /** Controlled month (used so the snapshot captures the month being viewed). */
  month?: Date | null;
  onMonthChange?: (m: Date) => void;
  /** Hide a leading week holding only a Sunday 1st (display only). */
  skipLoneSundayWeek?: boolean;
}) {
  const [internalMonth, setInternalMonth] = useState(() => initialMonth(creators));
  const month = monthProp ?? internalMonth;
  const setMonth = (next: Date) => (onMonthChange ? onMonthChange(next) : setInternalMonth(next));
  const [openDay, setOpenDay] = useState<string | null>(null);

  const byDay = useMemo(() => {
    const m = new Map<string, CalendarCreator[]>();
    for (const c of creators) {
      for (const k of datesOf(c)) m.set(k, [...(m.get(k) ?? []), c]);
    }
    return m;
  }, [creators]);

  const eventsByDay = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>();
    for (const e of fillChannelThumbnails(events)) {
      for (const k of eventDatesOf(e)) m.set(k, [...(m.get(k) ?? []), e]);
    }
    return m;
  }, [events]);

  const days = eachDayOfInterval(calendarGridRange(month, { skipLoneSundayWeek }));
  // Phone list covers every day of the month, independent of the trimmed desktop grid,
  // so a hidden lone Sunday 1st still shows under its own month.
  const monthDays = calendarListDays(month).filter(
    (d) => byDay.has(format(d, "yyyy-MM-dd")) || eventsByDay.has(format(d, "yyyy-MM-dd")),
  );

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-3 report-light:border-border/40 report-light:bg-muted/60 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4 sm:justify-center sm:gap-4">
        <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => setMonth(addMonths(month, -1))}>
          <ChevronLeft className="size-4" />
        </Button>
        <div className="min-w-[10rem] text-center font-display text-lg">{format(month, "MMMM yyyy")}</div>
        <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => setMonth(addMonths(month, 1))}>
          <ChevronRight className="size-4" />
        </Button>
      </div>

      {/* Desktop grid */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-7 gap-1 pb-1 text-center text-[11px] uppercase tracking-wider text-muted-foreground">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d) => {
            const key = format(d, "yyyy-MM-dd");
            const list = byDay.get(key) ?? [];
            const dayEvents = eventsByDay.get(key) ?? [];
            const inMonth = isSameMonth(d, month);
            const expanded = openDay === key;
            const shown = expanded ? list : list.slice(0, MAX_PER_DAY);
            const overflow = list.length - shown.length;
            return (
              <div
                key={key}
                className={`min-h-24 rounded-lg border p-1.5 ${inMonth ? "border-border/60 bg-background report-light:border-border/30 report-light:bg-card" : "border-transparent bg-muted/20 opacity-50 report-light:bg-muted/40"} ${isToday(d) ? "ring-2 ring-lime" : ""}`}
              >
                <div className={`mb-1 text-xs ${isToday(d) ? "font-semibold text-lime-soft" : "text-muted-foreground"}`}>{format(d, "d")}</div>
                <div className="space-y-1">
                  {dayEvents.map((e, i) => (
                    <EventChip key={`ev-${i}`} e={e} clamp={3} />
                  ))}
                  {shown.map((c) => (
                    <Chip key={c.id} c={c} onPick={onPick} clamp={3} />
                  ))}
                  {overflow > 0 && (
                    <button
                      type="button"
                      className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
                      onClick={() => setOpenDay(expanded ? null : key)}
                    >
                      {expanded ? "Show less" : `+${overflow} more`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile list */}
      <div className="space-y-2 sm:hidden">
        {monthDays.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No posts or key events scheduled this month.</p>
        ) : (
          monthDays.map((d) => {
            const key = format(d, "yyyy-MM-dd");
            return (
              <div key={key} className="flex gap-3 rounded-xl border border-border/60 bg-background p-2.5 report-light:border-border/30 report-light:bg-card">
                <div className={`flex w-11 shrink-0 flex-col items-center justify-center rounded-lg py-1 ${isToday(d) ? "bg-lime text-primary-foreground" : "bg-muted/50"}`}>
                  <span className={`text-[10px] uppercase tracking-wider ${isToday(d) ? "text-primary-foreground/75" : "text-muted-foreground"}`}>{format(d, "EEE")}</span>
                  <span className="font-display text-lg leading-none">{format(d, "d")}</span>
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  {(eventsByDay.get(key) ?? []).map((e, i) => (
                    <EventChip key={`ev-${i}`} e={e} large />
                  ))}
                  {(byDay.get(key) ?? []).map((c) => (
                    <Chip key={c.id} c={c} onPick={onPick} large />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/**
 * Static, square (1080x1080) render of the month used for the PNG snapshot.
 * Kept text-only so the exported file stays small and renders reliably.
 */
export function CalendarSnapshotContent({
  title,
  month,
  creators,
  events = [],
}: {
  title: string;
  month: Date;
  creators: CalendarCreator[];
  events?: CalendarEvent[];
}) {
  const byDay = useMemo(() => {
    const m = new Map<string, CalendarCreator[]>();
    for (const c of creators) {
      for (const k of datesOf(c)) m.set(k, [...(m.get(k) ?? []), c]);
    }
    return m;
  }, [creators]);

  const eventsByDay = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>();
    for (const e of fillChannelThumbnails(events)) {
      for (const k of eventDatesOf(e)) m.set(k, [...(m.get(k) ?? []), e]);
    }
    return m;
  }, [events]);

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  return (
    <div
      className="flex h-full w-full flex-col bg-background p-12 text-foreground"
      style={{ width: 1080, height: 1080 }}
    >
      <div className="flex items-baseline justify-between gap-6 pb-6">
        <div className="truncate font-display text-4xl font-semibold">{title}</div>
        <div className="shrink-0 text-2xl text-muted-foreground">{format(month, "MMMM yyyy")}</div>
      </div>
      <div className="grid grid-cols-7 gap-2 pb-2 text-center text-xs uppercase tracking-wider text-muted-foreground">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-7 grid-rows-6 gap-2">
        {days.map((d) => {
          const key = format(d, "yyyy-MM-dd");
          const list = byDay.get(key) ?? [];
          const dayEvents = eventsByDay.get(key) ?? [];
          const inMonth = isSameMonth(d, month);
          const shown = list.slice(0, MAX_SNAPSHOT_PER_DAY);
          const overflow = list.length - shown.length;
          return (
            <div
              key={key}
              className={`overflow-hidden rounded-xl border p-2 ${inMonth ? "border-border/60 bg-card" : "border-transparent bg-muted/40 opacity-50"} ${isToday(d) ? "ring-2 ring-lime" : ""}`}
            >
              <div className={`mb-1 text-sm ${isToday(d) ? "font-semibold text-lime-soft" : "text-muted-foreground"}`}>{format(d, "d")}</div>
              <div className="space-y-1">
                {dayEvents.slice(0, 2).map((e, i) => (
                  <div
                    key={`ev-${i}`}
                    className="line-clamp-2 break-words rounded-lg border border-pink-accent px-2 py-0.5 text-[11px] font-medium leading-tight text-pink-accent"
                  >
                    {e.idea_label ? `${e.idea_label} · ` : ""}{(e.label ?? "").trim() || "Event"}
                    {calendarTimeLabel(e) && <span className="block text-[9px]">{calendarTimeLabel(e)}</span>}
                  </div>
                ))}
                {shown.map((c) => (
                  <div
                    key={c.id}
                    className="line-clamp-2 break-words rounded-lg bg-lime px-2 py-0.5 text-[11px] font-medium leading-tight text-primary-foreground"
                    title={c.name}
                  >
                    {c.name}
                  </div>
                ))}
                {overflow > 0 && <div className="text-[11px] text-muted-foreground">+{overflow} more</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
