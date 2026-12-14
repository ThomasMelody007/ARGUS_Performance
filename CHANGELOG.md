# ARGUS Performance — Changelog

**Engineered for athletic development**

This history follows the development stages and preview milestones rather than implying that each stage was a separately published semantic version.

## Planned development roadmap (not released)
- v1.2.0: Garmin, WHOOP, Strava and Concept2 integrations, subject to provider API approval and free access; retain manual imports.
- v1.3.0: adaptive training plans and recovery-aware recommendations.
- v1.4.0: food diary, macros and meal planning.
- v1.5.0: interactive GPS maps, splits and elevation analysis.
- v2.0.0: installable PWA improvements, desktop and iPhone home-screen testing.
- Keep development separate from main until testing; record implemented features and limitations in each version section.

## v1.6.0 — ARGUS AI Personal Performance Assistant (planned)

Approved design: dark floating bottom-right chat button, expandable chat panel, personalised greeting, capability prompts, message composer and close control. Responsive desktop and mobile layout.

| Stage | Feature | Status |
| --- | --- | --- |
| 1 | Floating chat interface and suggested prompts | Planned |
| 2 | Secure server-side AI model connection and general chat | Planned |
| 3 | Opt-in personal context and privacy controls | Planned |
| 4 | Training readiness and recovery analysis | Planned |
| 5 | Personalised workout and training plan generation | Planned |
| 6 | Supplement review and evidence-aware guidance | Planned |
| 7 | Nutrition and meal analysis | Planned |
| 8 | Confirmed app actions: add workouts and modify plans or entries | Planned |
| 9 | Progress analysis and conversational history | Planned |
| 10 | Safety boundaries, cost controls, testing and release | Planned |

Suggested prompts: Am I ready to train today? Build me a workout. Review my supplements. Analyse my recovery. Review my nutrition. General conversational questions also supported. No automatic medical clearance, prescription changes or unconfirmed app writes. Model provider and costs not selected. No browser-exposed API keys.

## v1.4.1 — Advanced Supplement Tracking (release candidate; not released)

| Stage | Feature | Status |
| --- | --- | --- |
| 1 | Supplement dashboard and daily tracker | Implemented; browser testing pending |
| 2 | Supplement database and barcode scanning | Implemented; provider and browser tests pending |
| 3 | Detailed supplement information pages | Implemented; label mapping and browser tests pending |
| 4 | Custom supplements and saved routines | Implemented; browser testing pending |
| 5 | Scheduling and reminders | Implemented; notification and browser testing pending |
| 6 | Supplement history and analytics | Implemented; browser testing pending |
| 7 | Stock management and restock tracking | Implemented; browser testing pending |
| 8 | Safety, interactions and ingredient duplication | Partial implementation; reference-based review, clinical checks pending |
| 9 | Training and recovery integration | Implemented; CI passed |
| 10 | Cloud synchronisation | Implemented; live cloud validation pending |
| 11 | Final validation and changelog | Automated CI passed; manual release gates pending |

- Stage 1: local daily supplement tracker, manual product information fields, intake logging and archive. All requested product fields are represented; information is user-entered and not independently verified. Barcode lookup, evidence sourcing, image preview, historical analytics and cloud sync remain pending.

- Stage 2: Open Food Facts and NIH DSLD search, exact barcode filtering for DSLD, ZXing camera scanning, editable imported label fields and ODS/NHS/UKAD reference links. Provider connectivity and field mapping need live verification; no inferred dosage or safety claims.

- Stage 3: structured expandable supplement profiles, HTTPS packaging image preview, separate label/evidence/provenance sections, conditional DSLD ingredient quantity and directions extraction, and ODS/NHS/UKAD/Informed Sport reference links. Evidence and safety text remains user-entered; no automatic ratings or verified interaction assessment. Live provider mapping pending.

- Stage 4: personal library, favourites, archived item restoration, reusable stacks, selected-product comparison, user-defined quantities and training/rest-day filters. Stack activation updates routine settings; historical schedule snapshots and cloud sync remain pending.

- Stage 5: recurring weekday schedules, optional local reminder times, upcoming/due/overdue labels and opt-in browser notifications with daily deduplication. Notifications require an open app and browser support; no background push or historical schedule snapshots yet.

- Stage 6: 7/30/90-day intake history, daily chart, estimated schedule adherence, individual totals grouped by unit, completed scheduled-day streaks and CSV export. Historical estimates use current routines and saved day types; archived or edited schedules are not reconstructed. Unlogged is not proof of missed intake. Browser testing pending.

- Stage 7: stock counts, purchase records, matching-unit intake deductions and undo, estimated supply for fixed weekly routines, low-stock and package expiry indicators, GBP purchase costs and monthly spending. Stock is estimated; package-level consumption and background restock notifications are not implemented. Browser testing pending.

- Stage 8: inventory summary redesign with real stock bars, low-stock styling and expandable controls; structured ingredient amounts, exact-name duplicate flags, planned totals and safety reference links. Automated upper-limit and medication interaction checks are not implemented; no safety certification. Browser testing pending.

- Stage 8 follow-up: limited curated ingredient aliases, adult US NIH upper-limit screening for vitamin D, vitamin C, zinc and iron, ingredient-specific physiological roles, adverse effects and medication interaction reference notes. Source review, comprehensive interaction screening and browser validation remain outstanding; not a clinical checker.

- Stage 8 follow-up: expanded ingredient reference library (16 entries), limited exact generic-name medication screening and two supplement interaction rules. Medicine input is transient. References and rules require independent review; no comprehensive clinical screening, formal evidence grading or live validation yet.

- Stage 8 UI follow-up: five responsive Nutrition tabs, keyboard navigation, safety warning shortcut and camera cleanup when switching tabs. Existing storage keys retained. Browser regression testing pending.

- Stage 8 follow-up: vitamin D IU conversion, invalid ingredient row detection, product-ID duplicate detection, recorded ingredient snapshots for new intake logs, selected UK medication aliases and expandable evidence sections. Historical logs without snapshots remain unknown; source verification and browser tests pending.

- Stage 8 follow-up: outcome-specific evidence summaries and safer evidence lookup. Formal evidence grading, independent source verification and browser validation remain pending.

- Stage 8 follow-up: checked NIH ODS magnesium and calcium upper-limit references; added supplemental magnesium and conservative adult calcium screening thresholds with scope notes. Other evidence and interaction rules still require review. No formal evidence grade or clinical validation claimed.

- Stage 8 verification: added Node regression tests for ingredient aliases, vitamin D IU conversion, mass conversion and invalid quantities. Tests are provided but execution and browser validation are not confirmed. Correction: earlier threshold entries cite NIH references but independent source verification was not performed in that commit. Evidence summaries are descriptive, not formal GRADE ratings.

- Stage 8: added GitHub Actions syntax and supplement calculation regression checks on pushes and pull requests, with manual dispatch. Passing CI results, browser tests and independent scientific verification remain pending.

- Stage 8 verification: GitHub Actions run 49373284736 succeeded on commit 89d1f9754454e56333507090203cb0b6fc61d169, including JavaScript syntax and four calculation regression tests. Browser testing, independent reference verification and formal evidence grading remain outstanding.

- Stage 8: independently consulted NIH ODS athletic performance fact sheet (2026-12-14) for creatine, caffeine and beta-alanine outcome summaries. Added automated Chromium desktop/mobile tab switching checks; execution pending. Formal clinical grading and full medication rule verification remain outside verified coverage.

- Stage 8 source audit: NIH ODS vitamin C, calcium, magnesium and general UL FAQ consulted; clarified scope of screening. Prior claims of full source review are not supported; remaining interaction rules and evidence summaries are not clinically validated. Formal GRADE ratings are not provided.

- Stage 8 browser regression fix: explicitly initialise the guest application in the browser test, independent of the external account module, and wait for tab handlers before assertions. Original visibility assertions retained. CI rerun required.

- Stage 9: supplement routines now infer day type from weekly schedule and recorded sessions, with manual override or automatic reset; selected-date training and recovery context displayed. Unknown schedules remain unknown. No automatic dosage or causal performance advice. Browser and integration tests pending.

- Stage 9: pre/post-training routine status, recorded-session context, training/rest/unknown day adherence comparison, and optional-session classification. No automatic dosage or timing advice. Integration tests pending.

- Stage 9: selected-date food diary totals with missing nutrient indicators, daily recovery and supplement adherence history, and automated nutrition aggregation regression test. CI execution pending.

- Stage 10: added five supplement storage keys to existing opt-in account wellness snapshot, manual backup/restore and automatic conflict-aware sync. Basic schema and duplicate checks added; notification permissions and reminder state remain local. Existing shared-browser ownership safeguards apply; live multi-device and account-switch testing pending. Snapshot replacement is not record-level merge.

- Release candidate: version and service worker cache updated to 1.4.1. All automated checks passed on [run 49380716818](https://github.com/ThomasMelody007/ARGUS_Performance/actions/runs/49380716818) before the version bump. Live provider, account isolation and multi-device restore checks remain pending. No production release yet.

## v1.4.0 — Advanced Nutrition (release candidate; not released)

| Stage | Feature | Status |
| --- | --- | --- |
| 1 | Daily food diary | Implemented; browser testing pending |
| 2 | Calorie and macronutrient tracking | Manual totals implemented; browser testing pending |
| 3 | Personal nutritional targets | Implemented; browser testing pending |
| 4 | Searchable food database | Implemented; provider and camera tests pending |
| 5 | Custom foods and meals | Implemented; browser testing pending |
| 6 | Nutrition history and graphs | Implemented; browser testing pending |
| 7 | Training-day nutrition recommendations | Implemented; browser testing pending |
| 8 | Cloud synchronisation | Integrated with existing wellness sync; live testing pending |
| 9 | Changelog and validation | Release candidate prepared; live tests pending |

- Added the approved diary layout, date navigation, manual food entry, editing, copying and deletion.
- Added portion-scaled calorie and macro totals; unknown nutrition stays unknown. Subsequent stages add targets, online search, barcode scanning and cloud integration.
- Local diary is included in existing full backups; browser and mobile testing pending.

- Stage 3: optional editable training/rest-day calorie and macro targets, per-date day type, live progress ring and coloured macro bars. Targets and day types are included in local backups; no automatic dietary prescription or cloud sync.

- Stage 4: Open Food Facts name and barcode lookup, product selection and editable per-100 g nutrition. Native browser barcode scanning where supported; manual barcode entry fallback. Provider connectivity, CORS, rate limits and device camera testing remain pending.

- Stage 5: custom food library, favourites, recent entries, reusable multi-food meal/recipe templates with summed nutrition, and copying meals between dates. Local backup support; dedicated recipe serving scaling and browser validation remain pending.

- Stage 6: 7/30/90-day nutrition history, logged-day averages, calorie bars, macro trends, daily diary shortcuts and dated bodyweight records. Missing or incomplete nutrient data is excluded from averages. Historical target snapshots and browser testing remain pending.

- Stage 7: date-specific nutrition guidance using calendar, central workout records, recovery logs and diary context; manual session, duration and conditions overrides. Advisory only; no automatic target changes or live weather integration. Browser testing pending.

- Stage 8: added food diary, targets, day types, saved food/meal library and bodyweight history to existing account-scoped wellness backup, validation, restore and opt-in automatic sync. Reuses existing argus_wellness table and row-level security; snapshot conflicts require manual review, not entry-level merge. Existing cloud schema and cross-device behaviour require live verification. Offline account startup limitations remain.

- Stage 9: updated version and cache identifiers, README and release checklist; close barcode camera and lookup when changing diary dates. Live browser, provider, account isolation and cross-device tests remain release gates.

- Stage 9 follow-up: native barcode detection now falls back to pinned ZXing browser library loaded on demand; camera permissions, CDN loading and actual device scanning require testing.

## v1.3.0 — Adaptive training (in development)

| Stage | Feature | Status |
| --- | --- | --- |
| 1 | Recovery-aware recommendations | Implemented |
| 2 | Weekly training load analysis | Implemented |
| 3 | Personalised training goals | Implemented |
| 4 | Adaptive running progression | Implemented |
| 5 | Adaptive rowing progression and average split | Implemented |
| 6 | Adaptive strength training | Implemented |
| 7 | Training calendar integration | Implemented |
| 8 | Version updates, refresh improvements and syntax validation | Code complete; device tests pending |

- Updated website, service worker, local launcher and README to v1.3.0.
- Added distance-weighted rowing split and refresh of adaptive guidance when local inputs change.

- Added recovery-aware advisory recommendations based on today's recovery and sleep records.
- Added rolling seven-day training duration comparisons and sport breakdowns from the central workout database.
- Display existing personal training goal and recent running distance with a settings shortcut.
- Added adaptive running guidance using recent running frequency, distance, duration and recovery availability; progression remains optional.
- Added adaptive rowing and strength guidance with weekly session comparisons.
- Display today's saved calendar session and completion status alongside advisory recommendations.
- JavaScript syntax checks passed for these updates; live refresh and browser tests remain pending.
- Recommendations do not automatically change schedules; browser testing remains outstanding.

## v1.2.0 — Fitness integrations (in development)
- Added a central fitness integrations hub in Performance for Garmin, Strava, WHOOP, Concept2 and Apple Health.
- Linked provider cards to existing single-file or bulk import controls.
- Clearly label manual imports and disconnected providers; automatic API connections are not implemented yet.
- Added Strava-specific single and bulk import shortcuts, source selection and expandable export guidance. OAuth remains unconfigured.
- Added Garmin Connect single and bulk import shortcuts with source selection and export guidance; automatic Garmin API access remains unconfigured.
- Added WHOOP workout CSV shortcut, source selection and export guidance.
- Added WHOOP physiological cycle CSV imports for recovery, resting heart rate, HRV and sleep duration, preserving existing recovery dates. Supported headers require real export testing.
- Added Concept2 Logbook CSV import shortcut, source selection and export guidance. Automatic API synchronisation remains unconfigured.
- Added provider-specific saved import history with workout counts and latest activity dates.
- Recheck duplicates against existing workouts and within the pending batch immediately before bulk save.
- Added integration status settings, Apple Health export guidance and account settings shortcut.
- Browser interaction testing remains outstanding.

## v1.1.1 — Seamless Cloud Sync (in development)
- Restore preferences, calendar and training logs at startup when local categories are empty.
- Retrieve initial workouts with pagination, revision metadata and deleted-record filtering.
- Offer consent-based wellness restoration without replacing existing local wellness data.
- Add Sync Everything to merge workouts, create missing backups and flag differing snapshots.
- Record the last successful full sync separately for each account and device.
- Group individual cloud controls under expandable Advanced cloud settings.
- Validate restored data, check account identity and roll back failed local writes in initial restoration paths.
- Added offline detection, repeat-click protection, cloud snapshot validation and checks for local changes during combined sync.
- Automatically expand advanced settings for differing snapshots and preserve startup restoration errors.
- Known limitations: differing snapshots require manual review; local defaults may prevent initial restoration; live device and conflict tests remain outstanding.

## v1.1.0 — Accounts, cloud sync and mobile
- Added accounts, optional cloud sync, backups and workout conflict handling.
- Improved mobile layout and installation icons.
- Added account startup protection. Basic laptop account test passed; cross-device and conflict testing remain outstanding.

## v1.0.0 — Release candidate (Update 9.0)
- Introduced official version branding and removed preview labels.
- Updated README, installation instructions and cache version.
- Preserved the approved interface.
- Added 12 selectable colour themes with previews and persistent local preferences.
- Added local server build and source-folder identification.
- User confirmed theme switching works in an incognito browser; stale normal-browser cache remains a known issue.
- Prepared development branch for publication; main branch release awaits approval.
- Browser, physical-device, offline and real fitness-export verification remain outstanding.

## Update 8.5 — Visual polish and rollback
- Trialled three-column Performance cards, aligned filters, comparison captions and revised spacing.
- Reverted these changes following user feedback, restoring the approved pre-8.5 appearance without removing earlier functional improvements.

## Update 8.4 — Reliability and caching
- Added dedicated Python local server with no-store headers and automatic browser launch.
- Standardised local address at localhost:8782.
- Simplified Windows launcher and clarified port-conflict messages.
- Disabled local service-worker caching and added cleanup of old ARGUS caches.
- Retained hosted offline application shell.
- Local storage remains tied to browser origin; backups are recommended.

## Update 8.3 — Mobile optimisation
- Improved touch targets, input sizes, navigation and narrow-screen workout forms.
- Improved weather selector, scrollable forecasts, exercise diagrams and dashboard sizing.
- Added landscape adjustments and reduced-motion support.
- Physical-device verification pending.

## Update 8.2 — Data storage and importing
- Expanded WHOOP CSV header recognition and blank-row handling.
- Added newer Apple Health WorkoutStatistics support, including distance, energy and heart rate.
- Improved numerical validation.
- Added timestamp-aware duplicate matching to distinguish similar workouts on the same day.
- Validated full backup structure and workout records before restoration.
- Improved restoration rollback and error messages; increased file limit to 25 MB, subject to browser quota.
- Passed initial synthetic FIT tests for distance, duration, heart rate and truncated files; classification used a simplified mapping.
- Passed initial duplicate and backup regression tests.
- Real Garmin, WHOOP, Strava, Apple Health and Concept2 export verification remains pending.

## Update 8.1 — Functionality and bug fixes
- Fixed missing-ID duplicate matching and improved legacy workout dashboard refresh.
- Improved workout value validation and defensive navigation checks.
- Prevented stale weather searches from overriding newer selections.
- Validated weather inputs and saved training-week preferences.
- Improved calendar storage handling, timer reset/resume behaviour and interval validation.
- Added recipe fallback, portion validation, hydration filtering and integer rest-timer validation.
- Improved strength achievement refresh.
- Passed syntax and selected calculation regression tests; full browser verification pending.

## Preview 18 — Dashboard metrics and weather locations
- Expanded dashboard to eight metrics: weekly running, rowing, combined distance, workouts, training time, latest recovery, average running pace and average rowing split.
- Fixed competing dashboard renderers so the new metrics remain visible.
- Added saved forecast locations: Leeds Beckett Headingley Campus, Carnegie track, Headingley, Harewood, Meanwood, Moortown, Alwoodley, Chapel Allerton, Roundhay, Leeds city centre and Harrogate.
- Remembered selected location; retained GPS and custom search.
- Forecast coordinates are approximate; track shares campus forecast.
- Moved local preview from port 8781 to 8782.

## Pre-release workout and nutrition refinements
- Redesigned Add Workout with manual, single-file and bulk-import tabs.
- Grouped activity information, performance and optional details into structured forms.
- Expanded recipe library from six to eighteen, including honey toast, banana toast, porridge, smoothies, sandwiches, pasta and other training snacks.
- Updated meal suggestions and portion calculations.

## Update 7.1 — Achievements and personal records
- Added running and rowing distance-specific personal records, longest workouts and heaviest logged strength set.
- Added milestones for workout counts, distance, training hours and weekly streaks.
- Records use distance tolerances rather than extrapolated finish times.
- Achievements recalculate from stored data.

## Update 7.0 — Advanced performance analytics
- Added 7-, 28-, 90- and 365-day filters and sport selection.
- Added previous-period comparisons, active days, distance, duration and running pace.
- Added estimated training load based on duration and recorded effort.
- Added training-volume charts and sport breakdown.
- Included legacy running and rowing logs with duplicate filtering.

## Update 6.3 — Workout detail viewer
- Added detailed activity statistics, notes, exercise information and lap summaries.
- Added schematic GPS route with start/end markers.
- Added interactive sample charts for heart rate, elevation, cadence, speed and pace when data is available.
- Street basemaps are not included.

## Update 6.2 — Bulk imports
- Added multi-file imports for FIT, TCX and GPX.
- Added WHOOP and Concept2 CSV, Apple Health XML and ARGUS workout JSON backup imports.
- Added preview, duplicate warnings and import limits.
- ZIP archives require extraction before importing.

## Update 6.1 — Single activity imports
- Added FIT binary parsing and TCX/GPX XML parsing.
- Added import preview, editable totals and duplicate warnings.
- Extracted supported GPS, heart rate, cadence, speed, elevation and lap data.
- Limited stored samples for browser storage efficiency.
- FIT multisport and CRC verification are not supported; GPX duration is elapsed time.

## Update 6.0 — Central workout database
- Added manual workout entry, editing, deletion, sport filters and JSON export.
- Supported running, walking, rowing, strength, cycling, swimming, golf, mobility and other activities.
- Added duration, distance, heart rate, calories, effort, watts, stroke rate, exercises and notes.
- Added running pace and rowing split calculations and dashboard Add Workout shortcut.

## Update 5 — Calendar and live workouts
- Added monthly calendar with scheduled sessions, editing and completion tracking.
- Added stopwatch and eight run/walk interval presets with progress and supported vibration.
- Added session completion controls.
- Timers are not guaranteed to run in the background.

## Update 4 — Interactive track laboratory
- Added eight-lane track schematic, selected-lane highlighting and approximate lane distances and staggers.
- Added lap calculator, target-time splits, speed conversion and interval planner.
- Retained standard 400 m lane-one reference table.

## Update 3.2 — Exercise visual preferences
- Added photographs, diagrams and combined viewing modes.
- Remembered visual preference and provided image-error fallback.

## Update 3.1 — Exercise photographs
- Added externally hosted exercise photographs for supported movements.
- Retained schematic illustrations where photographs were unavailable.
- External images require connectivity; individual image rights require verification.

## Update 3 — Exercise illustration library
- Added thirteen schematic exercise cards with paired movement positions, technique cues, repetitions and common mistakes.
- Covered strength, running drills, mobility and rowing.

## Update 2 / Preview 04 — Approved interface
- Introduced compact ARGUS header and slogan.
- Added two rows of four rounded navigation tiles with icons and green active accents.
- Improved desktop width, mobile layouts and dashboard cards.
- Replaced crowded reference text with structured track, gym, rowing, warm-up, cooldown and mobility tables.

## Update 1 / Preview 03 — Grouped navigation
- Organised training tools into grouped application views.
- Added active navigation states and section switching.

## Preview 02 — Athletic Training Hub visual refresh
- Added dashboard panels, progress indicators and training progression charts.
- Added track illustration, exercise diagrams and run/walk timeline.
- Added hydration progress and improved lap reference table.

## Foundation — Original training hub
- Established running, rowing, gym, mobility, nutrition and recovery sections.
- Added eight-week run/walk foundation programme, weekly schedule, warm-up and cooldown routines.
- Added track distance references and pace calculators in kilometres and miles.
- Added Gym A/B programmes, strength logging, rest timer and rowing technique and progression.
- Added GOATA-inspired mobility guidance with limitations.
- Added Open-Meteo weather, clothing advice, hourly and seven-day forecasts, GPS location, daylight, air quality and gym bag checklist.
- Added initial recipes, portions, protein guidance, hydration and shopping list.
- Added manual performance and recovery logs, graphs, goals and preferences.
- Added local backup/restore and PWA manifest, icon and service worker.
- Separated HTML, CSS and JavaScript and established GitHub development workflow.

## Planned releases (not yet implemented)
| Version | Planned features |
| --- | --- |
| v1.1.0 | Accounts and cross-device synchronisation |
| v1.2.0 | Garmin, WHOOP and Strava automatic integrations, subject to API access |
| v1.3.0 | Adaptive training programmes |
| v1.4.0 | Food diary, calories and macronutrients |
| v1.5.0 | Interactive GPS street maps |
| v2.0.0 | Dedicated mobile application |


- v1.4.1 validation: existing CI passed on Stage 10 (run 49378773408); added cloud schema tests and updated CI actions to v5. Live cloud validation remains pending.
