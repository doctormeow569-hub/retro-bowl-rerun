# Offline mode feature backlog

Reference: Ryan's 56.9-second recording, December 27, 2026, and https://rbcremake.pages.dev/. The URL could not be opened during this review; earlier user-provided remake recordings are the visual reference. These are requirements, not completed features.

## P0 — finish existing requested features
- Coach: 1998–2026 start years, matching rules/teams/schedules, season-specific recruiting and NFL drafts, connected coaching ladder.
- Exhibition: finish tested native integration of historical and all-time teams, independent seasons, visible coverage and editorial rating labels.
- Broadcast: network-specific team intros, native pixel player spotlights, accurate season statistics, touchdown graphics and active commentary. Test actual gameplay.
- Finish gear, celebrations, custom plays and playoff formats; preserve existing saves.

## P1 — selected from new community recording
- Coach: clearer recruiting board and commitment feedback; realistic schedules and optional custom schedules; defensive players eligible for awards using era/competition rules; neutral-site state championships; watch simulated games as commissioner; trophy celebrations.
- Exhibition: expanded practice including 7-on-7, two-RB formations, optional challenge flags, harder CPU defense, historical CBS/ESPN/FOX/Big Ten scorebugs, selectable independent of roster season.
- Career: configurable 1–7 weekly activity blocks with balanced progression, expanded practice, JUCO path, high-school postseason, realistic in-game injury substitutions and recovery, visible accessories and appearance options, meaningful postgame interviews, improved DB targeting.
- Shared: record pass breakups only on successful credited deflections, not interceptions or duplicate events; spike and kneel with correct game-clock rules; stat overlays; playoff and championship field art.

## Existing native features to extend, not duplicate
Upstream source already contains a career practice/drill system, career press conferences, adaptive CPU defense, career equipment rendering and a pass-deflection mechanic. Inspect those implementations before modifying their behavior; the recording contains suggestions for a separate game, so its bugs are not assumed to affect Expansion.

## Deferred
Online franchise, 2-player dynasty, matchmaking and online position lock. Ryan explicitly requested online later. No additional standalone modes until current offline features are stable.

## Verification
Latest prior deployment and regression tests for commit a89cd95754423f4d74fe6020ba0468d534b31947 completed successfully. This does not establish browser gameplay correctness or full historical coverage.
