# v1.4.0 release verification

- [ ] Desktop and iPhone: add, edit, copy and delete foods; reload and verify persistence.
- [ ] Check 150 g of a product with 200 kcal per 100 g gives 300 kcal; unknown nutrients remain unknown.
- [ ] Check training/rest targets and date changes.
- [ ] Search Open Food Facts and test barcode lookup, camera permission and manual fallback.
- [ ] Save custom food and meal, copy between dates, verify history and weight charts.
- [ ] Verify training guidance against actual calendar and recovery records.
- [ ] With two test accounts, verify isolation, opt-in sync, restore, conflict handling and offline edits; back up first.
- [ ] Verify service worker update and offline shell on hosted site.
- [ ] Run JavaScript syntax checks and inspect browser console.
- [ ] Approve merge and publish release only after tests pass.

## v1.4.1 release gates
- [ ] Test supplement CRUD, stacks, intake and inventory on desktop and iPhone.
- [ ] Verify live barcode lookup and camera.
- [ ] Verify recovery and food context with actual records.
- [ ] Test two accounts and devices, backup/restore, conflicts and sign-out isolation.
- [ ] Verify older backups cannot silently erase supplements and reminders stay local.
- [ ] Pass cloud schema CI before release.
