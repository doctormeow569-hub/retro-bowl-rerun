# CURRENT_TASK.md

Last updated: 2026-12-29
Branch: main
Latest verified live build: a614d2f8486803d32d141af1a1ba67a498d9475d (release 0.8.0)

## Current task
Historic Moments catalog expansion and exhibition auto setup (in progress).

## Next priorities (in order)
1. Historic Moments: exact score/clock/down/distance/field-position injection remains BLOCKED on native engine property reference. Auto setup now applies teams and season where roster data exists; target state is shown in the preview bar.
2. Indoor practice facility pixel art (Phase C1) — needs engine/asset work.
3. Recruiting overhaul: connect recruiting actions to real native state and tests.
4. NFL historical roster pipeline: 800 datasets (Phase B2) — needs data engineering.
5. In-game playbook and custom play creator (Phase C2/C3).
6. QB movement and throwing on the run (Phase C4).
7. Interactive World View expansion + stadium economy (Phase D).
8. Settings audit: every setting changes real behavior.

## Notes
- Browser automation is unavailable; no E2E or visual tests run.
- 11 loader tests skip without RBU_GAME_DIR.
- Menu music remains postponed.
