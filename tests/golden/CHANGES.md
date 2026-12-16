# Golden-master change log

`scripts/golden-master.mjs` fails on any difference between the engine and
`tests/golden/golden.json`. When a change to the numbers is intended, regenerate the
snapshot with `node scripts/golden-master.mjs --update` and add an entry here explaining
what moved and why, so every published number change is traceable to a reviewed commit.

## Baseline — captured at a49f66f (deployed main, 10 Oct 2026)

28 deterministic cases (6 preset line-ups, 2 extra register scenarios, 20 fixed random
settings) and 3 seeded Monte Carlo cases (300 Research-mode runs each).

## Valid votes: rejected ballots and out-of-county votes (Phase 0, item 4)

Ward turnout bases count ballots cast, and the engine used to treat every ballot cast as
a vote for someone. Valid votes are now ballots cast × (1 − the county's 2022 rejection
rate from Forms 34B; 0.78% nationally), and 12,371 out-of-county votes per 14.2m (2022
diaspora and prisons) are added to the national denominator only.

- County shares: unchanged (rejection applies equally to every contestant in a county).
- National shares: move by at most 0.023 points (counties with higher rejection rates
  carry slightly less weight). Validator default stays 38.4 / 37.6 / 24.0.
- County vote totals: about 0.8% lower (valid, not cast).
- Monte Carlo outcome frequencies: unchanged; county 25%-pass frequencies move by at
  most 2 of 300 draws, from integer rounding at the line.

## Seeded draws in every mode; common random numbers (Phase 0, item 5)

Only Research mode was seeded, and its seed hashed every setting, so any change
re-randomised all draws. Each Monte Carlo draw now has its own stream keyed by the seed
and the draw index only, in every simulation depth; the preset cards use the same draws.

- Deterministic results: unchanged.
- Monte Carlo summaries: new random draws, so 300-draw values move within sampling
  error (largest: one county's 25%-pass frequency, 8.7 points at n=300, ≈3 standard
  errors as the maximum over 141 values). At n=3,000 the old and new streams agree
  within sampling error on every outcome (e.g. s0b B outright 39.8% vs 39.9%).

## Re-based on main after the poll-sync merge (21 Nov 2026)

`main` added an automated poll sync that commits new poll data to `data/context.js`, and
changed the page defaults to all published polls and the IEBC 2027 target register. Both
change every model output, so the snapshot was regenerated on the merged code. No engine
logic changed in this step.

The check now runs on a frozen copy of the poll data (`tests/golden/context.fixture.js`,
taken from `main` at c7e1030) with the poll and register modes pinned in the script, so
future automated syncs cannot fail it. It prints a note when live data has moved on.
Register cases now cover `base` and `current`, with `target` as the pinned default.

## Fixture moved forward with the second main merge (1 Dec 2026)

`main` (c332aca) changed the structure of `data/context.js` (new `POLLS`,
`POLL_UNCERTAINTY`, `CTX_AS_OF` and undecided estimates that `js/app.js` now reads), so
the old fixture could no longer load the engine. The fixture is now `main`'s
`data/context.js` at c332aca and the snapshot is regenerated on it. No engine logic
changed in this step.

## Third main merge: three-month poll window (1 Dec 2026)

`main` (a478b41) averages polls over a three-month window measured from today's date
(`pollAsOf()` reads the clock). Unpinned, the golden master would start failing on its
own as polls aged out of the window: moving the date to 1 Apr 2027 changes 5,539 values.
The harness gains an optional fixed clock (`loadModel(..., { now })`), the check runs on
`CLOCK = 2026-12-01T12:00+03:00`, and `pollWindow: '3m'` joins the pinned settings. The
fixture moves to `main`'s `data/context.js` at a478b41 and the snapshot is regenerated.
No engine logic changed in this step. The validator still uses the real date.

## Fourth main merge: coalition leakage fix (2 Dec 2026)

`main` (5f08a0d) stopped crediting unexplained "others" support to named minor
contestants: it now sits in an unallocated pool, in the denominator but with no
candidate. This is an engine change on `main`; the snapshot moves accordingly:
national shares by at most 0.55 points (A), 0.53 (B) and 0.48 (others), county shares
by at most 2.7 points, and Monte Carlo outcomes within sampling error.

On this branch, `firstRoundWinner()` now delegates to the integer Article 138 test, so
deterministic views and simulations share one rule. Out-of-county votes enter that test
only with an explicit split: a proportional split changes no share, and rounding it
could break an exact tie in favour of whichever contestant is listed first.

## Fifth main merge: engine review fixes, PR #3 (2 Dec 2026)

`main` (8bea5a0) fixed engine and data defects from its 2 Dec review (ward turnout and
data tiers rebuilt from 2022 data, corrected poll records and the 2017 result, decided-
share aggregation, a new preset) and changed the structure of `data/context.js`
(`pollDecidedShares`), so the fixture moves forward to `main`'s copy at 8bea5a0 and the
snapshot is regenerated: now 29 deterministic cases. County turnout is ballots cast over
the register, since `tv` is valid votes on this branch.

## Sixth main merge: second review fixes and corrected poll records, PRs #4–#5 (2 Dec 2026)

`main` (e05bbe6) followed corrected upstream poll records, added a poll-window fallback
and changed the structure of `data/context.js` again (`pollWindowUsed` and related
helpers), so the fixture moves forward to `main`'s copy at e05bbe6 and the snapshot is
regenerated. The harness now takes one options object, `loadModel(files, { now,
overrides })`, combining `main`'s fixed clock with this branch's fixture override.

## Seventh main merge: Sifuna–Kalonzo default ticket (2 Dec 2026)

`main` (574e0ab) made Sifuna the Team B presidential candidate with Kalonzo as running
mate in the default and related presets. Only cases built on those line-ups move
(national shares by up to 4.7 points in the random settings that use them); the
snapshot is regenerated. No engine logic changed.

## Eighth main merge: dated individual poll inputs (15 Dec 2026)

`main` (ad0be59) added dated individual poll inputs and synced new polls, changing the
structure of `data/context.js` again (`isSinglePollInput` and related helpers). The
fixture moves to `main`'s copy at ad0be59 and the snapshot is regenerated. No engine
logic changed on this branch.

## Ninth main merge: IEBC December 2026 interim register (16 Dec 2026)

`main` (40a93a3) made IEBC's interim register of 8 Dec 2026 (25,425,975 across the 47
counties) the default, kept the August gross-additions proxy as `august`, and revised the
county target to 28,403,684. The golden master reads live county data, so vote counts
scale with the new registers and shares move by at most 0.6 points. The register cases
now cover `base`, `august` and `current` (30 deterministic cases). No engine logic
changed on this branch.
