# Roadmap

- [x] Add optional Suggested Live Date to all report drafts; verified save/reload, signed-out desktop/iPad-sized subtitle display and clearing with a temporary draft (removed).

- [x] Add per-video Redit label alongside Draft/Example and independent YT Shorts platform tags; 17 tests pass, admin choices survive reload and signed-out Review shows both on desktop/mobile. Temporary draft removed.

- [x] Add per-video Draft/Example choice across report Draft Content; 15 tests pass, admin choice survives reload, signed-out desktop/mobile show the selected label, and switching back restores Draft without changing review decisions. Temporary entry and admin access removed.

- [x] Enable Xavier Rudd Draft Content/client Review and admin-selected Insights with matching public access rules; 22 tests pass, signed-in editor offers Add draft and Xavier Rudd scan selection, signed-out report loads without runtime errors. No client content or selections changed.

- [x] Add Jungle-only channel choices to client content ideas; retain selections in saved ideas, calendar entries and admin acceptance, matching existing square icons. Eighteen tests pass; signed-out submission/reload and desktop/mobile icons verified. Temporary idea/task removed.

- [x] Enable Jungle Draft Content and public Review using existing private uploads, calendar links, notes and review decisions; twelve tests pass, admin upload/notes survive reload and signed-out approval persists. Temporary draft/video removed.

- [x] Exclude Repost posts from overall/monthly views, reach, engagement and Live/Month post counts while retaining their cards and individual metrics; ten tests pass and signed-out mixed/repost-only browser checks show exact totals with no runtime errors. Temporary report removed.

- [x] Add an all-report Repost post switch and live-card banner; verified builder save/reload and signed-out detailed/simple/mobile cards. Temporary report, post, creator and admin role removed; no runtime errors.

- [x] Include saved draft uploads and edits in report Last updated; verified real signed-out Chats Review shows 8 Dec 2026, no runtime errors, and sixteen regression tests pass.

- [x] Add per-draft admin notes with independent Save and distinct heading-free live Review display; verified admin save/reload, unchanged caption, signed-out light/dark/mobile display and clearing notes. Temporary draft and role removed; twelve review tests pass.

- [x] Add Hold as an alternative to Approve on draft Review cards; verified signed-out Hold persistence, admin status, approval/hold replacement, Undo hold and mobile layout. Twelve tests pass.
- [ ] Restore full access parameters for two accidentally affected Chats Dropbox drafts (phone-filmefffect-5.MOV and phone-filmefffect-4-30s.mov); rows and known file addresses restored, blocked on original full links from the user. Three empty test rows removed.

- [x] Diagnose Chats draft uploads: reproduced MOV misclassification, corrected detection and save-failure handling; verified real MOV upload, live Review playback, retained Dropbox link, reload and failed-replacement preservation. Nine tests pass. Subsequent cleanup discrepancy is tracked above.

- [x] Add admin-only idea ticks that atomically create/remove linked Key events and hide accepted ideas publicly; verified real admin tick/untick, live calendar/list, visitor rejection, unsaved-row preservation and cleanup. Twelve tests pass.
- [x] Make newly added Key events start folded, matching the confirmed preference; verified at the user's phone-sized viewport.

- [x] Restore six Stand Atlantic URLs from matching retained scraper results; preserve source URLs before/with metric fetches across all report builders; move Save post into each entry's visible top row. Verified saved URL survives Save/reload and desktop/mobile placement.
- [ ] Restore five older Stand Atlantic October URLs (Instores, Blind Ranking, already huge, in the building, choose yer fighter); blocked on original links from the user because their saved scraper results have expired.

- [x] Combine Jungle's B2B/B2C creator inputs into one admin entry while retaining both account records, all 13 posts and independent off-by-default channel switches; verified signed-in desktop/mobile and reload.

- [x] Add optional month or exact-date choices to Jungle content ideas; exact-date ideas appear on the live calendar and exports with short idea-type tags. Verified validation, month picker, real submission, persistence, short labels, and test-data cleanup.

- [x] Add Jungle-only opt-in calendar idea submissions with visitor category/name/text fields, immediate live display, admin-panel notifications, and admin email alerts; verified submission, persistence, email delivery, planner task, mobile layout, and admin removal.

- [x] Add per-social-video admin playback switches, preserve choices during reorder, and verify both saved modes on the signed-out live brief; restored existing on-page playback.

- [x] Add drag-and-drop video ordering to all brief video sections, preserving covers; verified mouse/keyboard dragging, saved order after refresh and live display, then restored the original Tixel order.

- [x] Replace the seller-stories brief's third Inspo folder link with the supplied video file; verified playback of both Instagram players and both Dropbox videos.

- [x] Add and verify Jungle-only per-social-post co-post channel switches and live icons within existing creator inputs; both switches persist after refresh.

- [x] Add Jungle-only calendar brand channels with independent small thumbnails; verified both uploads and selections persist after refresh and fit on phones.

- [x] Enable Jungle Listening with multiple Racket Desk selections and verify saved selections persist after refresh.

- [x] Replace the calendar box "Expand"/"Collapse" words with a small corner arrow; verify on the live Stand Atlantic calendar.
- [x] Add calendar Live status with a collapsed admin section; verify saving, restoring, and unchanged public visibility.

- [x] Add 24-hour AEDT times and FB to report calendar key events; verify saved time-aware ordering on The Chats.

- [x] Exclude the Chats profile placeholder from Listening top content and verify the live tab.

- [x] Add Stand Atlantic Listening with the latest relevant scan and bordered analysis sections; verify live display.

- [x] Add a Listening tab to the Chats report and admin selection of saved Racket Desk listening reports; verify publishing and removal.

- [x] Add and verify per-post likes-and-comments ER across social report builders.

- [x] Merge campaign and collab brief cards so campaign creation and brief editing begin in one campaign card.
- [x] Move dashboard spotlights into Project planner tiles and remove the large spotlight sections.
- [x] Replace the original blush light mode with the roster's grey/white light mode throughout eligible pages, including the dashboard.
- [x] Add multi-select Part 1–4 interest choices to the Tixel submission brief.
- [x] Store selected parts with interest submissions.
- [x] Show selected parts in the admin Contact tab.
- [x] Keep the four opportunity points in one desktop row.
- [x] Restrict anonymous roster reads from private contact fields.
- [x] Verify the public submission form, saved field, and admin Contact display path.
- [x] Add and preview a light grey, white-box mode for the Tixel report while keeping dark mode.
- [x] Make the TikTok icon brand purple in report light mode and offer that light mode across all campaign reports.
- [x] Offer the same saved light-mode option to guests on all roster pages.
- [x] Add title + link buttons to report pages using the same admin controls as rosters.
- [x] Show 18 creators/videos on a report page's first load so the first screen lands on full rows of six.
- [x] Restore report pages that were showing "Report not found" by exposing the link field to visitors, and verify the link buttons render.
- [x] Make the dashboard's "View your brief" badge green, with an outline on hover rather than a colour change.
- [x] CSV export + monthly auto-refresh for campaign reports (Tixel on)
- [x] Switch report metrics auto-refresh from monthly to weekly (Mondays 2am Sydney; cron weekly-report-refresh fires Sundays 15/16 UTC, hook gates on Sydney Monday 2am; builder label "Refresh metrics weekly")
- [x] Talent intake form for spotlights (shareable link, social auto-find, draft spotlight)
- [x] Users tab loads only the first 10 people on open (backend search/filters, Load more button)
- [x] Add a creator stats verification email draft beside Apply to post, with a correction link and copy to community.
- [x] Add separate per-post TikTok/Instagram ad-code requests, private response links, community email copies, and admin review.
- [x] Per-brief "Show to free members" switch: free dashboards see only switched-on briefs plus privately shared ones, with a Free badge and upsell fallback.
- [ ] Enable direct creator account syncing after Instagram and TikTok provider app registration, permissions, and a real-account pilot; no provider credentials or approval are available yet.

- [x] Hide the "Total creators" box on the Stand Atlantic report (per-report "Hide creator total" switch in the builder; Tixel untouched)
- [x] Story toggle on report posts (grey STORY banner on live cards, mirroring Trial) plus a 9:16 Upload photo button beside Upload video in the report builder

- [x] Auto-order Draft content lists so Draft-tagged entries show first, then approved-tagged, then untagged; verified in the Tixel builder and both live Review tabs.
