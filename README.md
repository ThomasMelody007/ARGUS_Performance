# ARGUS Performance

**Engineered for athletic development**

Development version 1.4.1 — Advanced Supplement Tracking (release candidate)

A responsive personal training hub for running, rowing, strength, mobility, nutrition and recovery.

## Features
- Training dashboard, eight-week foundation programme and calendar
- Local weather forecasts and clothing guidance
- Track, pace and rowing calculators; exercise library and timers
- Workout database, analytics, personal records and achievements
- Manual activity entry and FIT, TCX, GPX, CSV and Apple Health XML imports
- Local backups and restore, nutrition recipes and hydration tracking

## Advanced Nutrition
- Daily food diary, portion-scaled calories and macros, optional training/rest targets.
- Open Food Facts lookup and native barcode scanning with ZXing browser fallback (internet required for initial library load); manual fallback.
- Saved foods and meal templates, 7/30/90-day trends, bodyweight history and training guidance.
- Opt-in wellness cloud snapshots; conflicts require manual review.

## Advanced Supplement Tracking
- Daily supplement routines, product profiles, barcode lookup, saved stacks and reminders while the app is open.
- Intake history, inventory, purchases and training/recovery context.
- Limited ingredient and interaction screening; not a comprehensive clinical safety check.
- Opt-in cloud wellness snapshots include supplement records; live multi-device validation remains pending.

## Getting started
On Windows, install Python 3, extract the repository and run `Start-local.bat`. Open http://localhost:8782. Close the server with Ctrl+C before starting another copy.

The published site is intended to be available at https://thomasmelody007.github.io/ARGUS_Performance/ after release.

## Data and limitations
Data is stored locally in your browser. Export a full backup before clearing browser data or changing addresses. Optional Supabase accounts and wellness synchronisation are available when configured. Automatic fitness provider synchronisation is not included. Import compatibility varies by export format; review imported totals. The hosted app supports an offline shell; live forecasts and external exercise photos require internet. Local preview caching is disabled.

Training guidance is general information, not medical advice.

## Release verification
Code-level tests have been performed. Real device, fitness export, offline and end-to-end browser verification remain outstanding.

## v1.1.1 — Seamless Cloud Sync

The development build offers initial cloud restoration on empty devices, consent-based wellness retrieval, Sync Everything, a device-local last successful full sync timestamp and expandable advanced cloud settings. Differing snapshots require manual review. Back up existing data before testing. Run `Start-local.bat` and open http://localhost:8782. Live cross-device testing is pending.

## v1.3.0 — Adaptive Training (development)
Recovery-aware advisory guidance, rolling training volume, personal goals, running, rowing, strength and calendar summaries. Fitness provider imports are manual; browser and device validation remains pending. See CHANGELOG.md.
