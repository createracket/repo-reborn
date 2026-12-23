# Project architecture decisions

- Manual metric fetching persists the entered post URL before scraping and with the returned metrics, so refreshes cannot erase an unsaved source link.

- Jungle's two brand creator accounts share one admin creator group via reportCreatorGroups while retaining their saved account ids and post ownership, so combining inputs does not lose handles, metrics or creator connections.

- Brief video sorting uses dnd-kit handles and atomically reorders video/cover/playback field groups in the form or duplicate section content; the normal brief save persists order without a new schema.

- ClipCard uses per-video saved inline choices for official Instagram/TikTok players, preserving seller-stories' existing inline default when unset; Dropbox files keep native playback and folders remain links because they serve archives.

- All eligible light-mode pages use the roster's grey/white palette and `.report-light` variants; reports and rosters share a guest-accessible saved preference while always-dark public pages stay dark, keeping the light experience consistent.
- Data feeds (report metrics.csv/.json, roster creators.csv/.json, key-gated report detailed.csv/.json) share data-feeds.server.ts, read saved data only (never scrape) and never include notes, emails or tokens; public feeds need a published, code-free page; monthly refresh is opt-in per report via auto_refresh_monthly and a cron-called hook, so exports stay cheap and predictable.
- Talent intake forms are token links (/talent/<token>, no login) handled by public server fns using the admin client gated on a pending token; submissions create an unpublished partner_pages draft with links.talent_intake_text pre-filling the builder info dump, so admins review before anything goes live.
- Talent intake has a per-link mode (standard|advanced); advanced links may call the shared runSpotlightDraft core via a token-gated server fn capped by ai_draft_count, and press releases are text-extracted server-side (unpdf/fflate) with only the text stored, keeping public AI use and storage bounded.
- Dashboard-visible and specifically shared partner pages render in Project planner through PlannerTile regardless of legacy placement values; the personal spotlight status uses the same tile and avoids duplicate live pages, keeping one compact dashboard surface.
- Admin Users uses database pagination/search; name-only panels use a lightweight directory to avoid downloading every account.
- Creator stats requests are token links (/stats/<token>, no login) backed by post_stats_requests; screenshots go to a private bucket and are AI-read server-side, and admins must click Apply before any post metrics change, so creator input never overwrites report data unreviewed.
- Ad-code requests use separate token-gated links and an admin-only table; codes are returned only to the creator holding the link and admins, never added to public reports or emails, so post-specific advertising permission remains private.
- Free-member dashboards render a second opportunity feed from the same briefs query, filtered by `campaign_briefs.visible_to_free` plus anything privately shared, so paid feeds stay untouched and free visibility is opt-in per brief.
- `campaign_briefs` is protected by column-level GRANTs, so every new column needs its own explicit GRANT in the same migration or authenticated reads of the whole table fail with 403.
- `brief_form_config` client reads select only `id, config`; guests read only the default public form and signed-in users additionally read dashboard settings, protecting editor metadata and future private configuration rows.

- Campaigns (`campaigns` table) group briefs, brief pages, rosters and reports via nullable `campaign_id` columns layered over the legacy brief→roster/report links; collab brief editing and creation live within the campaign card, so grouping never changes live sharing or access and campaign creation remains the starting point.
- Brand purple *text* uses the `text-purple-soft` token (`--purple-soft`), which lifts to a lighter purple on the dark canvas and stays brand purple in light mode, so purple copy never drops below readable contrast.
- Read-only live pages (dashboard, public roster, public report) re-run their load effects via useRefreshTick (interval while visible + on tab return), never on edit screens, so viewers see fresh data without reloads or losing unsaved input.
- Builder pages show an "updated elsewhere — Refresh" bar (EditConflictBanner polls updated_at, ignores this tab's own saves) and the root shows a "New version available" pill comparing bundled script names; neither reloads automatically, so unsaved input is never lost.
- Report post auto-discovery is opt-in per report (auto_pull_posts + date window), runs from a daily secret-gated cron hook with a per-report lease, inserts posts with auto_added=true, and remembers deletions in campaign_report_dismissed_posts so removed posts never return.
- Creator account connections use admin-issued token links (/creator-connect/<token>) and our own Instagram/TikTok OAuth apps; tokens are AES-encrypted in creator_social_connections (token columns never granted to clients) and syncing is admin-triggered per post, so creator credentials never reach the browser.
- Report ordering falls back to insertion time; dates autosave. Month filters use publication dates; newReportPostPosition prepends without rewrites.
- Protected roster payloads use withVisibleRosterRate to return opted-in rates and strip budget/show_rate, matching public visibility without exposing private pricing.
- Non-video ER uses report-engagement.ts and saves engagement_rate_pct, keeping live reports and exports consistent.
- Listening uses matching selected-report allowlists in listeningEnabled and its public RPCs, with admin-selected scans for published, code-free reports; reads never scrape or expose notes. Top content excludes profile URLs to prevent placeholder cards.
- Shared Listening sections render one selected scan at a time, with a selector only for multiple scans and a first-scan fallback when selection disappears, avoiding stacked reports across every supported report page.
- Calendar brand channels live in each event's JSON, with independent enabled flags and browser-resized thumbnails in the existing report image bucket, avoiding a separate schema and keeping calendar images small.
- Social post co-post channel flags save independently in post JSON and reuse the report calendar's channel thumbnails; their switches autosave without overwriting other unsaved post fields.
- Report calendar options use the shared reportCalendarPlatforms helper; key-event wall-clock times and timezone live in calendar_events JSON, and compareCalendarEvents orders dates then times without viewer-timezone conversion, preserving existing date-only events without a schema change.
- Calendar event Live status persists as a boolean in calendar_events JSON and groups entries only inside ReportCalendarSettings; public renderers and exports ignore it so publishing is unchanged.
- Report draft review uses matching selected-report allowlists in reviewEnabled and get_report_review_drafts: admin-only report_draft_posts/comments, public reads and no-login decisions require a published, code-free report; drafts link to calendar entries by date|time|label. Uploads stay in private report-draft-media and reach Review as 1-hour signed links, so files are never publicly addressable.
- Calendar ideas use matching report allowlists and admin opt-in; a narrow RPC exposes pending submissions. Jungle channel arrays persist into accepted Key events and borrow shared icons; the legacy RPC remains compatible. Each idea creates an admin task and fixed-recipient email; edits stay admin-only.
- Idea ticks use an admin-checked atomic RPC and stable idea_id in calendar JSON; accepted ideas leave the public inbox, while builder merges retain unsaved rows to prevent duplicates and lost edits.

- Report/roster `?theme=light|dark` overrides the saved theme per visit without saving it.
- Draft media over 6 MB uploads through uploadInPieces (tus resumable, 6 MB pieces with retries and a visible percentage); smaller files keep the single request, so large videos survive weak or mobile connections.
