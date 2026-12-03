import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Lightbulb, Plus, Send, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  CALENDAR_IDEA_CATEGORIES,
  CALENDAR_IDEA_CATEGORY_LABELS,
  MAX_CALENDAR_IDEA_LENGTH,
  calendarIdeaCategoryLabel,
  type CalendarIdeaCategory,
  type CalendarIdeaSubmission,
} from "@/lib/report-calendar-ideas";
import { submitCalendarIdea } from "@/lib/report-calendar-ideas.functions";

export function ReportCalendarIdeas({ slug, enabled, refreshTick }: { slug: string; enabled: boolean; refreshTick: number }) {
  const [ideas, setIdeas] = useState<CalendarIdeaSubmission[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CalendarIdeaCategory>("general_promo");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = useServerFn(submitCalendarIdea);

  useEffect(() => {
    let cancelled = false;
    if (!enabled) {
      setIdeas([]);
      return;
    }
    supabase.rpc("get_calendar_idea_submissions", { _slug: slug }).then(({ data, error }) => {
      if (!cancelled && !error) setIdeas(((data ?? []) as unknown) as CalendarIdeaSubmission[]);
    });
    return () => { cancelled = true; };
  }, [slug, enabled, refreshTick]);

  if (!enabled) return null;

  async function sendIdea(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    try {
      const result = await submit({ data: { slug, body, name, category, website } });
      setIdeas((current) => [result.idea, ...current.filter((idea) => idea.id !== result.idea.id)]);
      setBody("");
      setName("");
      setWebsite("");
      setFormOpen(false);
      toast.success("Idea added to the calendar");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit your idea");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Content and post ideas" className="mb-6 rounded-2xl border border-border/60 bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl"><Lightbulb className="size-5 text-purple-soft" /> Content ideas</h2>
          <p className="mt-1 text-sm text-muted-foreground">Share an event, promotion or collaboration idea for the campaign.</p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => setFormOpen((open) => !open)}
          aria-expanded={formOpen}
          className="bg-lime text-primary-foreground shadow-sm hover:bg-lime/90 report-light:bg-pink-accent report-light:text-pink-ink report-light:hover:bg-pink-accent/90"
        >
          {formOpen ? <X className="size-4" /> : <Plus className="size-4" />}
          {formOpen ? "Close form" : "Submit an idea"}
        </Button>
      </div>

      {formOpen && (
        <form onSubmit={sendIdea} className="mt-5 space-y-4 border-t border-border/60 pt-5">
          <div>
            <label htmlFor="calendar-idea-body" className="text-sm font-medium">Your idea</label>
            <Textarea
              id="calendar-idea-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Write your content or post idea..."
              maxLength={MAX_CALENDAR_IDEA_LENGTH}
              required
              className="mt-1.5 min-h-28"
            />
            <p className="mt-1 text-right text-xs text-muted-foreground">{body.length}/{MAX_CALENDAR_IDEA_LENGTH}</p>
          </div>
          <div>
            <label htmlFor="calendar-idea-name" className="text-sm font-medium">Your name <span className="font-normal text-muted-foreground">(optional)</span></label>
            <Input id="calendar-idea-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name (optional)" maxLength={80} className="mt-1.5" />
          </div>
          <fieldset>
            <legend className="text-sm font-medium">Idea type</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {CALENDAR_IDEA_CATEGORIES.map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                  className={category === value ? "bg-pink-accent text-pink-ink hover:bg-pink-accent hover:text-pink-ink" : "border border-border/60 text-muted-foreground"}
                >
                  {CALENDAR_IDEA_CATEGORY_LABELS[value]}
                </Button>
              ))}
            </div>
          </fieldset>
          <input type="text" name="website" value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <Button type="submit" disabled={busy || !body.trim()}>
            <Send className="size-4" /> {busy ? "Submitting…" : "Submit idea"}
          </Button>
        </form>
      )}

      {ideas.length > 0 && (
        <div className="mt-5 border-t border-border/60 pt-5">
          <h3 className="text-sm font-semibold">Latest ideas <span className="font-normal text-muted-foreground">({ideas.length})</span></h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {ideas.map((idea) => (
              <article key={idea.id} className="min-w-0 rounded-xl border border-border/60 bg-background p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-pink-accent text-pink-ink hover:bg-pink-accent">{calendarIdeaCategoryLabel(idea.category)}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {idea.author_name || "Anonymous"} · {new Date(idea.created_at).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm">{idea.body}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
