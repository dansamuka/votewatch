# VoteWatch 2027

Scenario model for Kenya's 2027 presidential election. Put the candidates on
teams and the model re-runs Kenya's 1,450 IEBC wards to show whether anyone wins outright,
who meets in a run-off, how each county votes, and where the scenario is sensitive to close county results.

Live: https://dansamuka.github.io/votewatch/

## Using it

1. **Teams** (left, or the top panel on mobile): every candidate polling in
   2026 is listed with their weighted average in the selected polling period and source
   view (* one poll lists them; † no poll in this view lists them, so they get a
   share of those polls' "other" figure). Put each one on team A (Ruto's
   side), team B, an extra team (up to four), or Solo. Then adjust
   follow-through, swings, youth turnout, protest vote and turnout by region.

   **Default ("Everyone united, Nyanza and Coast adjusted")**, chosen by the owner
   on 24 Dec 2026, a scenario rather than a forecast: Ruto–Kindiki (with Oburu
   Odinga off the ticket) against Sifuna–Kalonzo backed by every other candidate,
   with the Nyanza and Coast adjustment below switched on.

   **Preset "Three-way split"**, also the reference line-up for the validation scripts:
   - A, Broad-based government: Ruto for president, Kithure Kindiki as running
     mate; Oburu Odinga (ODM's government wing) on the team, off the ticket
   - B, United opposition: Edwin Sifuna for president, Irungu Kang’ata as
     hypothetical running mate; Kalonzo, Babu Owino, Gachagua, Maraga, Karua, Orengo and Omtata on
     the team, off the ticket
   - C, Third force: Fred Matiang'i for president, Ndindi Nyoro as running
     mate (their bases split the opposition vote instead of only leaking)
   - running alone: Wajackoyah and Wanjigi
   - 65% of a running mate's supporters follow (bases of former rivals
     transfer poorly); the presidential candidate keeps all their supporters
   - preset "No third force" keeps Matiang'i and Nyoro with the opposition
     for comparison
   - preset "Everyone united" puts every candidate but Ruto and Oburu behind a
     Sifuna–Kalonzo ticket, a straight contest with Ruto; it is the default
     without the county adjustment
   - every region votes at its 2022 turnout; the preset "Three-way split,
     uneven turnout" applies Mt Kenya −12, Rift Valley +2, Nyanza −3,
     Ukambani +4, Coast −5 and Western −5 points
   - Research mode: 5,000 seeded runs. A quick 400-run estimate shows first
     ("refining…") and the full run finishes in the background.

   **Tickets.** Each team with two or more members has a presidential candidate
   and a running mate (Tickets, in the sidebar). Anyone else on the team is
   "off the ticket": how many of their supporters follow, and how the rest
   split between staying home, crossing to the other main side and voting for
   someone else, are set per candidate and region (`TRANSFER_PRIORS` in
   `data/context.js`; e.g. Kalonzo keeps 86% in Ukambani, 70% elsewhere).
   Crossing rises where the other side is locally strong. The sliders under
   "Where the others go" scale these priors; the cross-over share varies ±25%
   between simulations. Every valid vote goes to a named contestant, so
   "someone else" needs a destination: the setting "Where do supporters who
   leave go?" sends them to third parties in proportion to local support, each
   taking at most its own local base, with the rest staying home (default), or
   all home, or to anyone including the rival. The uncertainty note shows team
   A's round-one range across the three and who, if anyone, wins outright
   under each.

   **Ruto's running mate** can also be someone outside the presidential polls,
   with a small assumed regional pull for team A: Kithure Kindiki (+3 Meru &
   Embu, +1 Mt Kenya, +2 more in Tharaka-Nithi), Anne Waiguru (+2 Mt Kenya,
   +1 Meru & Embu, +2 more in Kirinyaga), John Mbadi (+2 Luo Nyanza, +2 more in
   Homa Bay), Gladys Wanga (+2.5 Luo Nyanza, +2.5 more in Homa Bay), Musalia
   Mudavadi (+2 Western, +2.5 more in Vihiga) or Moses Wetang'ula (+1.5 Western,
   +3 more in Bungoma). With
   Mbadi or Wanga, Oburu Odinga's supporters follow as if he were on the
   ticket. Or pick an opposition defector: they join team A, and because they
   are crossing camps only 60% of the supporters who would follow them from off
   the ticket come along (`DEFECTOR_KEEP`), whatever their role. Edit `RM_PICKS`
   in `js/app.js` to add names or change effects.

   **Team B's external running mate:** Irungu Kang’ata (Murang’a governor,
   DCP) is Sifuna's running mate in the three-way and "No third force" presets. He is not a
   separately polled presidential candidate. For this counterfactual only, use
   an incremental +1 percentage point in MTK, +0.5 in MERU and +2 more in Murang’a
   (3 total), after the incumbent running-mate adjustment. These are conservative
   scenario assumptions, NOT measured transfer rates. They redistribute existing
   votes and do not increase turnout or add Gachagua’s already-modelled base.
   Kalonzo stays off-ticket unless selected as running mate.
   Kang’ata joined DCP in July 2026 ([Nation](https://www.thecitizen.co.tz/kenya/news/politics/muranga-governor-kang-ata-joins-gachagua-dcp-11083682)),
   but [ruled out a DP bid on 5 November 2026](https://peopledaily.digital/inside-politics/kangata-rules-out-running-mate-role-reveals-what-he-wants-from-opposition).
   The [1 December Infotrak release, p.20](https://www.infotrakresearch.com/wp-content/uploads/2026/12/INFOTRAK_VOP_NOV-2026_MEDIA_RELEASE-ON-DEC-1.pdf#page=20)
   separately reports Sifuna–Kalonzo at 23% on a best-opposition-ticket question,
   not vote intention; it does not separately report Sifuna–Kang’ata.
   That ticket is user-selected for exploration, not a judgement that the ticket is likely.

   Eugene Wamalwa and Jeremiah Kioni have no published presidential polling,
   so they are not separate entries in the model.
   **How the model treats polls and voters** (details in `docs/AUDIT.md`):
   - **Evidence** (sidebar): the voter register (the December 25.43m interim county register by
     default, the August 25.04m historical proxy, the 28.40m county target scenario, or the 2022 certified register),
     the polls (all published by default, or validated only) and past poll bias
     (off by default; on adds the +4.2-point average miss of the final polls in
     2013–2022 to team A's two-way share). Presets follow these settings. If
     the last three months hold no usable poll for the selected view, levels,
     their uncertainty and the undecided rate all fall back to the full history
     together, and the sidebar says so. The Signals tab shows each poll's weight
     in the current polling input. Choose a weighted average or a dated individual
     national poll from **Signals → Latest national polls → Use in scenarios** (also
     in Evidence). A single poll has 100% weight, uses its own decided shares and
     reported undecided share (20% assumption if missing), and retains pooled model
     uncertainty as a sensitivity assumption, not its own margin of error. The
     selection is shared by all scenario views and exports. Methodology-unverified
     polls are available only in the all-published view; changing to validated-only
     resets an ineligible selection to the three-month average.
   - **Nyanza and Coast adjustment** (Evidence, on by default): a judgement,
     not a measurement, that adds fixed points to team A in six counties
     (`COUNTY_ADJ` in `data/context.js`), where recent polls put Ruto above the
     regional profiles. Points were set on 24 Dec 2026 for the "Everyone united"
     line-up and stay fixed as polls change. Every other preset switches it off
   - each poll is turned into shares of its decided respondents, and a name the
     poll does not list shares its "other" figure; polls are then weighted by
     recency, sample size and pollster quality, with no prior or shrinkage. Each
     team gets its own poll error per run
   - the simulations' national error is calibrated to Kenya's record: at the
     final-week horizon team A's two-way share varies by 4.2 points, the RMS
     miss of the final polls in 2013, 2017 and 2022 (`data/history.js`,
     `scripts/calibrate-error.mjs`). The error widens with the time left before
     10 Aug 2027 (×(1 + days/200), at most ×2), since polls months out miss by
     more than final-week polls
   - undecided voters (nationally weighted from the selected polling view; Mt
     Kenya at 26/18 of the national rate, the ratio in Infotrak's 13 Jul 2026
     release) split like decided
     voters by default; separate sensitivities test the A/B break, movement to
     other candidates and participation of the undecided cohort. The A/B break
     also varies in simulations, most where more voters are undecided
   - in a run-off, each eliminated candidate's voters split by
     candidate-by-region priors (`RUNOFF_INC_PRIORS`), weighted by each member's
     support in that county, with one shock per eliminated contestant in every
     simulation, shared across counties and drawn on the logit scale so each
     region's average stays at its prior; protest votes split evenly. Because
     Kenya has no observed presidential run-off under the current constitution,
     deterministic views keep turnout neutral while simulations add zero-mean
     finalist/transfer-voter remobilisation uncertainty
   - young voters back team A 10 points less than older voters (adjustable);
     this matters when youth turnout changes, and changes every named
     contestant's share
   - on its own, every control labelled in points moves its side by exactly
     that many points (a zero-sum transfer from everyone else in proportion to
     share); a side holding every vote in a ward cannot lose any. Combined
     controls apply in order (team A, team B, third force, protest), each to the
     shares the last one left, so their effects do not simply add up
   - the protest-vote slider is the only share that goes to no modelled
     candidate; it counts as votes for candidates outside the model
   - home counties get ×1.25
   - events such as development tours are listed in Signals but never added
     as vote points; "Test events" in the header is a hypothetical sandbox
     whose effects are made-up sizes for sensitivity testing
   - "What this means" gives two ranges: the 80% simulation range for this
     line-up, and the spread across the preset line-ups (who runs together).
     County ranges include county-level error calibrated on the 2022 back-test,
     where 81% of counties then fell inside their 80% range. This is in-sample
     calibration, not independent proof of 80% future coverage (Signals tab,
     `docs/AUDIT.md`)
2. **Result** in the header: the most likely outcome and the run-off pairing,
   as a share of simulations **if this line-up runs** (not the chance that the
   line-up forms).
3. **Tabs**: Overview, Run-off, Swing counties, Scenarios (ready-made
   line-ups), Article 138, Map (click a county for its result and wards),
   Dispute risk, Signals (latest polls and key facts), Report.
4. **Report** (and Export): a dashboard. Teams first (each ticket, first-round
   share and votes, 25%-county meter, chance of winning, who else is on the
   team), then four headline figures, round one, the run-off with vote counts,
   what it means and where it is decided, then running-mate options and
   assumptions. Prints as three A4 landscape pages: at a glance, the race,
   the detail. CSVs from Export.

Header buttons switch between public and analyst wording and between the light
and dark themes (light and public are the defaults; the choice is remembered).
Technical tables sit in "Technical detail" sections, closed by default.

## Structure

```
index.html              markup: header, Teams sidebar, tab panels
css/tokens.css          all design tokens: surfaces, ink, team + lifecycle colours, map ramps,
                        8pt spacing, type scale, shadows, motion (light default; dark via
                        <html data-theme="dark">; print overrides)
css/app.css             component styles, one home per selector (base · shell · header · tabs ·
                        sidebar · surfaces · text · controls · tables · graphics · map · report)
js/viz.js               hero ribbon + Kenya dot map, outcome dots, margin strip, Article 138
                        gates, run-off flow, 25% threshold strip
js/app.js               engine (candidate field, teams, simulation, run-off) and rendering
js/enhance.js           tabs (ARIA, sliding indicator), docking header verdict, county band,
                        first-visit guide
docs/DESIGN-SPEC.md     v9 design audit and spec (colour contract, type scale, motion tokens)
js/map.js               county map and county panel
data/wards.js           1,450 IEBC wards (const WD), generated by scripts/build-wards.mjs
data/counties.js        county dataset      (const CO)
data/transport.js       road links for test-event spillover (synthetic)
data/history.js         final polls vs results 2013–2022, poll-error calibration, undecided rates
data/backtest2022.js    2022 back-test results (generated by scripts/backtest-2022.mjs)
data/context.js         candidate polling averages and regional profiles, national polls, key facts
data/kenya-geo.js       Kenya + 47 county outlines + lakes, pre-projected (from the Projects Atlas; geoBoundaries / Natural Earth, public domain)
docs/AUDIT.md           engine and data audit, method and calibration notes
```

## Design rules

- **Colour contract.** Team hues identify sides (A orange, B blue, C teal,
  D violet, others slate) and never mean good or bad. Red, green and amber mean
  state (risk, passes, watch) and never identify a side. Blue accent marks
  interactive and selected things only.
- **Public vs analyst view.** Technical columns carry `class="opt"` and method
  notes `class="analyst-only"`; both are hidden in public view. A "More
  columns" button (`data-more`) reveals one table's extra columns.
- **Cascade layers.** tokens < base < components < utilities < overrides
  (reduced motion, touch targets, print). Add new component rules inside
  `@layer components`.
- **Touch.** On coarse pointers every control is at least 44px.
- **Spacing and type** come from tokens (`--sp-*`, `--t-*`); avoid raw px.

## Validation

`scripts/validate-model.mjs` (run by the Pages workflow before every build; a
failure blocks deployment) reports:

- **integrity checks** (557): geography 47 / 290 / 1,450; the 2022 register;
  register scenarios reconcile exactly to every county; ward turnout matches each
  county's 2022 turnout; data-quality tiers and regions follow their rules; 2022
  results against the IEBC declaration and the county figures; 2017 history; the
  poll-error record; poll aggregation (levels are weighted decided shares and add
  up to 100%); undecided rates and A/B/other/turnout sensitivities; named
  contestants hold 100% of valid votes in every county; every point control
  moves its side by its label; youth turnout reaches every contestant; a defector
  brings fewer supporters than an ordinary running mate; presets match the header
  with poll bias on; run-off transfer rates average their priors; deterministic
  run-off vote conservation plus stochastic remobilisation bounds; the bias
  correction; simulated error within 5% of the 4.2-point record in both poll
  views; no failed draws; seeded reproducibility; sandbox labels; the back-test
  file matches the current history; candidate splits agree with independent
  county compilations in all 47 counties; the county error comes from the back-test
- **sanity bounds** (6): judgement bounds such as Kisii's third force at 45–65%.
  Passing them is not validation.

`scripts/backtest-2022.mjs` reruns the 2022 back-test (including the regional
layer, from TIFA's 29 Jul 2022 zone poll) and calibrates county error,
`scripts/check-2022.mjs` reruns the county check of the 2022 candidate splits, and
`scripts/calibrate-error.mjs` refits the error scale; both use
`scripts/model-harness.mjs`, which loads the browser model in Node.

```bash
node scripts/validate-model.mjs
node scripts/audit-controls.mjs
node scripts/test-poll-sync.mjs
```

## Run locally

No build step needed for development. Serve the folder:

```bash
python -m http.server 8000
```

## Deploy

GitHub Pages runs `.github/workflows/static.yml` on every push to `main`. It
runs `node scripts/build.mjs`, which bundles and minifies the stylesheets and
scripts listed in `index.html` into two content-hashed files in `_site/`
(1 CSS + 1 JS instead of 11 requests) and publishes that folder. To preview
the production build locally, run the same command and serve `_site/`.

## Updating

- **New polls / candidates:** edit `CANDIDATES` (averages from the
  kenya-election-intelligence-engine `polling_average_all.json`) and `POLLS` in
  `data/context.js`.
- **Preset line-ups:** `SCENS` near the top of `js/app.js`.

## Ward data

`data/wards.js` is generated from the Kenya Data Atlas:

```bash
node scripts/build-wards.mjs <path-to-kenya-data-atlas>
```

- **Wards:** the official 1,450 wards and 290 constituencies (IEBC, 2012
  boundaries).
- **Registered voters:** 2022 figures per ward from IEBC Gazette Notice 7290
  (total 22,102,532), scaled in the app to the selected register scenario by
  county: the default uses the [IEBC interim register as at 8 December 2026](https://www.iebc.or.ke/uploads/resources/5b068272ae82138e.pdf) (published 15 December). Its 47 county rows total 25,425,975; the reported national total is 25,442,749. The 16,774 difference is not allocated to counties. The August proxy is retained for comparison; the target scenario allocates the remaining 2,977,709 national additions proportionally to December county totals, using largest-remainder rounding (28,403,684 modelled county voters; 28,420,458 national target). Current ward numbers remain estimates. 1,440 wards come straight
  from the gazette; the 10 Mandera East and Lafey wards are on a boundary hold
  in the atlas and share their constituency's official total equally.
- **Turnout:** each constituency's own 2022 presidential turnout: the Form 34B
  figure for the 186 of 290 constituencies the atlas publishes, else the tally's
  valid plus rejected votes over the official register. This replaced a regional
  placeholder (`turnoutBase`) that missed some counties by up to 17 points.
- **2022 presidential results:** votes for all 290 constituencies from a
  public tally of IEBC Forms 34B (`data/source/pres2022-constituency-tally.csv`),
  checked against the atlas's official Form 34B reads: 224 match, 17 were
  rescaled to the official total, 4 had been recorded under the wrong
  constituency and are swapped back, 45 have no official read to check
  against. Registered voters are the official 2022 constituency register (the
  tally's figure was wrong in a few rows). National total: Ruto 50.49%, as
  IEBC declared. Written to `data/results2022.js`; they also replace the
  county 2022 shares in `data/counties.js`, which were wrong (e.g. Mandera
  had Ruto at 74%; he won 21%), and set each county's 2022 turnout, region
  (from `COUNTY_GROUP`) and data-quality tier (high, medium or low when up to
  15%, 35% or more of its register sits in the 45 unchecked constituencies).
- **Wards** share their constituency's 2022 result: IEBC publishes no
  ward-level presidential totals. The county panel lists constituencies with
  the actual 2022 result beside the 2027 estimate; Export has the 2022
  results as a CSV.

## Caveats

Constituency patterns come from the 2022 presidential results and assumed regional profiles; national
levels come from published polls, some with undisclosed methods. Treat output
as scenario analysis, not a forecast. See `docs/AUDIT.md`.
# Poll synchronization: 1 December 2026

The 1 December Infotrak release is included in the default all-polls scenario
and displayed as pending primary-report review. VoteWatch mirrors upstream
eligibility decisions, including revisions to existing polls, and imports
candidate uncertainty margins for both polling universes. National undecided
support uses the same poll weights as the selected polling universe; regional
assumptions remain separately dated historical observations.

To synchronize a reviewed local engine checkout, run
`node scripts/sync-polls.mjs --source-dir ../kenya-election-intelligence-engine/data/foundation`.
Without `--source-dir`, the script reads the upstream repository. Validate with
`node scripts/test-poll-sync.mjs` and `node scripts/validate-model.mjs`.

## Rolling polling window

The default weighted average uses the preceding three calendar months by stored
poll date (release date for most polls; documented fieldwork end for Stats Kenya).
On 1 December 2026 the inclusive cutoff is 1 September 2026. Recency, sample and
pollster weighting still apply within this window. Both polling universes have
separate full-history comparisons; historical charts retain the entire ledger.
The engine refreshes the cutoff daily at midnight Nairobi time.

## Control and computation audit: 1 December 2026

[Full audit, fixes and limitations](docs/CONTROL_AUDIT_2026-12-01.md).
The controls audit runs before Pages deployment and after polling synchronization.
It checks every numerical control family, vote/register conservation, all named
contestants' election thresholds, reproducibility, scenario isolation, exports
and 100 combined-control stress cases. Browser checks also cover the 21 sliders,
evidence selectors, team and ticket controls, presets, presentation, map and exports.

Coalition leakage without a named recipient was shown separately as
"Unallocated preferences" and kept in the 50% and 25% denominators, which no
real count does. Since the 2 December 2026 engine review it goes to a real
destination chosen under "Where do supporters who leave go?" (third parties up
to their local base, then home, by default). A remaining solo candidate still
cannot inherit the whole pool. The only share outside the named contestants is
the protest-vote slider.

## Engine review: 2 December 2026

The fixes from the engine and calculation review (point controls that delivered
14–83% of their label, the unallocated bloc, uncertainty that ignored the time
to election, poll aggregation, defaults, presets, defectors, youth and undecided
flows, run-off shocks, the dispute score, map indicators, ward turnout,
data-quality tiers, regions, the 2017 result and the by-election panel) are
listed with before and after figures in `docs/AUDIT.md`.
