import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Lightbulb, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { calendarIdeaCategoryLabel, calendarIdeaTimingLabel, type CalendarIdeaSubmission } from "@/lib/report-calendar-ideas";
import { deleteCalendarIdea, getCalendarIdeaAdmin, setCalendarIdeaSubmissions } from "@/lib/report-calendar-ideas.functions";

export function ReportCalendarIdeaSettings({ reportId }: { reportId: string }) {
  const [enabled, setEnabled] = useState(false);
  const [ideas, setIdeas] = useState<CalendarIdeaSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const loadAdmin = useServerFn(getCalendarIdeaAdmin);
  const saveSetting = useServerFn(setCalendarIdeaSubmissions);
  const removeIdea = useServerFn(deleteCalendarIdea);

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
            <Badge variant="secondary">{ideas.length}</Badge>
          </div>
          {ideas.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">No ideas submitted yet.</p>
          ) : (
            <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
              {ideas.map((idea) => {
                const timingLabel = calendarIdeaTimingLabel(idea);
                return (
                  <article key={idea.id} className="rounded-md border border-border/60 bg-background p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge className="bg-pink-accent text-pink-ink hover:bg-pink-accent">{calendarIdeaCategoryLabel(idea.category)}</Badge>
                          {timingLabel && <Badge variant="outline">{timingLabel}</Badge>}
                          <span className="text-xs text-muted-foreground">{idea.author_name || "Anonymous"} · {new Date(idea.created_at).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}</span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm">{idea.body}</p>
                      </div>
                      <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" aria-label="Remove submitted idea" disabled={removingId === idea.id} onClick={() => void remove(idea)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Turning the switch off hides the form and submitted ideas from the live calendar. New submissions also appear in Project planner → My tasks.</p>
        </div>
      )}
    </div>
  );
}
