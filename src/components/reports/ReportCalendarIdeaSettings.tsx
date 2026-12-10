import { containsOffensiveTerms } from "@/lib/offensive-terms";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, ChevronRight, Lightbulb, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  calendarIdeaCategoryLabel,
  calendarIdeaTimingLabel,
  splitCalendarIdeasByAccepted,
  type CalendarIdeaSubmission,
} from "@/lib/report-calendar-ideas";
import { deleteCalendarIdea, getCalendarIdeaAdmin, setCalendarIdeaSubmissions, setCalendarIdeaAccepted } from "@/lib/report-calendar-ideas.functions";

export function ReportCalendarIdeaSettings({ reportId, onAcceptedChange }: { reportId: string; onAcceptedChange: (ideaId: string, event: { idea_id?: string; date: string; label: string; idea_label?: string } | null) => void | Promise<void> }) {
  const [enabled, setEnabled] = useState(false);
  const [ideas, setIdeas] = useState<CalendarIdeaSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [keptOpen, setKeptOpen] = useState(false);
  const loadAdmin = useServerFn(getCalendarIdeaAdmin);
  const saveSetting = useServerFn(setCalendarIdeaSubmissions);
  const removeIdea = useServerFn(deleteCalendarIdea);
  const acceptIdea = useServerFn(setCalendarIdeaAccepted);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [dates, setDates] = useState<Record<string, string>>({});

  async function accept(idea: CalendarIdeaSubmission, accepted: boolean) {
    const date = dates[idea.id] || idea.target_date || "";
    if (accepted && !date) { toast.error("Choose a specific date first"); return; }
    setAcceptingId(idea.id);
    try {
      const result = await acceptIdea({ data: { reportId, ideaId: idea.id, accepted, date } });
      setIdeas((current) => current.map((item) => item.id === idea.id ? { ...item, accepted } : item));
      await onAcceptedChange(idea.id, result.events.find((event) => event.idea_id === idea.id) ?? null);
      toast.success(accepted ? "Added to Key events" : "Returned to content ideas");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update idea"); }
    finally { setAcceptingId(null); }
  }

  useEffect(() => {
    let cancelled = false;
    loadAdmin({ data: { reportId } }).then(
      (result) => {
        if (cancelled) return;
        setEnabled(result.enabled);
        setIdeas(result.ideas);
        setLoading(false);
      },
      () => {
        if (!cancelled) setLoading(false);
        if (!cancelled) toast.error("Could not load calendar ideas");
      },
    );
    return () => { cancelled = true; };
  }, [reportId]);

  async function toggle(next: boolean) {
    const previous = enabled;
    setEnabled(next);
    setBusy(true);
    try {
      await saveSetting({ data: { reportId, enabled: next } });
      toast.success(next ? "Public idea submissions turned on" : "Public idea submissions turned off");
    } catch (error) {
      setEnabled(previous);
      toast.error(error instanceof Error ? error.message : "Could not save setting");
    } finally {
      setBusy(false);
    }
  }

  async function remove(idea: CalendarIdeaSubmission) {
    if (!window.confirm("Remove this idea from the live calendar? This cannot be undone.")) return;
    setRemovingId(idea.id);
    try {
      await removeIdea({ data: { reportId, ideaId: idea.id } });
      setIdeas((current) => current.filter((item) => item.id !== idea.id));
      toast.success("Idea removed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove idea");
    } finally {
      setRemovingId(null);
    }
  }

  const { pending, kept } = splitCalendarIdeasByAccepted(ideas);

  function ideaCard(idea: CalendarIdeaSubmission, inKeyEvents: boolean) {
    const timingLabel = calendarIdeaTimingLabel(idea);
    return (
      <article key={idea.id} className="rounded-md border border-border/60 bg-background p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-pink-accent text-pink-ink hover:bg-pink-accent">{calendarIdeaCategoryLabel(idea.category)}</Badge>
              {timingLabel && <Badge variant="outline">{timingLabel}</Badge>}
              {(idea.channels ?? []).map((channel) => <Badge key={channel} variant="outline">{channel}</Badge>)}
              {containsOffensiveTerms(idea.body, idea.author_name) && <Badge className="bg-red-600 text-white hover:bg-red-600">Possible offensive language</Badge>}
              <span className="text-xs text-muted-foreground">{idea.author_name ? `${idea.author_name} · ` : ""}{new Date(idea.created_at).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm">{idea.body}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {!inKeyEvents && !idea.target_date && <Input type="date" aria-label={`Calendar date for ${idea.body}`} className="w-40" value={dates[idea.id] ?? ""} onChange={(event) => setDates((current) => ({ ...current, [idea.id]: event.target.value }))} />}
              <label className="flex items-center gap-2 text-xs font-medium">
                <Checkbox
                  aria-label={`${inKeyEvents ? "Return to content ideas" : "Keep in calendar"}: ${idea.body}`}
                  checked={inKeyEvents}
                  disabled={acceptingId !== null || removingId !== null}
                  onCheckedChange={(checked) => void accept(idea, checked === true)}
                />
                {inKeyEvents ? "Return to content ideas" : "Keep in calendar"}
              </label>
            </div>
          </div>
          <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" aria-label="Remove submitted idea" disabled={removingId === idea.id || acceptingId !== null || inKeyEvents} title={inKeyEvents ? "Return this idea to content ideas before removing it" : "Remove idea"} onClick={() => void remove(idea)}>
            <Trash2 className="size-4" />
          </Button>
        </div>
      </article>
    );
  }

  return (
    <div className="rounded-lg border border-border/60 p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-medium"><Lightbulb className="size-4 text-purple-soft" /> Public idea submissions</div>
          <p className="mt-1 text-xs text-muted-foreground">
            Visitors can submit categorized ideas with an optional month or exact date. Exact dates appear on the live calendar; every idea creates an admin planner task and email.
          </p>
        </div>
        <Switch aria-label="Allow public calendar idea submissions" checked={enabled} disabled={loading || busy} onCheckedChange={toggle} />
      </div>

      {!loading && (
        <div className="mt-4 border-t border-border/60 pt-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium">Submitted ideas</h3>
            <Badge variant="secondary">{pending.length}</Badge>
          </div>
          {pending.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {kept.length === 0 ? "No ideas submitted yet." : "Nothing waiting — every submitted idea is in Key events."}
            </p>
          ) : (
            <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
              {pending.map((idea) => ideaCard(idea, false))}
            </div>
          )}

          {kept.length > 0 && (
            <div className="mt-3 rounded-md border border-border/60">
              <button
                type="button"
                onClick={() => setKeptOpen((open) => !open)}
                aria-expanded={keptOpen}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium"
              >
                {keptOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                In Key events
                <Badge variant="secondary">{kept.length}</Badge>
              </button>
              {keptOpen && (
                <div className="max-h-96 space-y-2 overflow-y-auto border-t border-border/60 p-3">
                  {kept.map((idea) => ideaCard(idea, true))}
                </div>
              )}
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Ticking an idea moves it into Key events and out of this list. Turning the switch off hides the form and submitted ideas from the live calendar. New submissions also appear in Project planner → My tasks.</p>
        </div>
      )}
    </div>
  );
}
