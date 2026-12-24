# VoteWatch 2027: method and audit

The method notes below originated in v11.0 (4 October 2026). The
[1 December control and computation audit](CONTROL_AUDIT_2026-12-01.md) and the
2 December engine review (end of this section) record the latest corrections,
coverage and limitations and take precedence over older examples or archived
results in this file.

# Current method (amended 2 December 2026)

## Data

| Layer | Source | Status |
|---|---|---|
| Geography | IEBC 47 counties / 290 constituencies / 1,450 wards (Kenya Data Atlas registry) | verified |
| 2022 register | IEBC Gazette Notice 7290, 22,102,532 by ward; 10 Mandera East/Lafey wards on a boundary hold share their constituency total exactly | verified |
| Register scenarios | Default: IEBC 8 Dec 2026 interim county register, 25,425,975; 2022 certified 22,102,532; historical August proxy 25,039,048; 2027 county target scenario 28,403,684. [IEBC release](https://www.iebc.or.ke/uploads/resources/5b068272ae82138e.pdf), national total 25,442,749 and target 28,420,458. | 16,774 national/county gap not assigned; target additions proportional to December county register; ward totals estimated from 2022 shares and reconciled exactly. |
| 2022 presidential results | Public tally of IEBC Forms 34B for 290 constituencies. Totals checked against the atlas's official Form 34B reads: 224 match (75.4% of the register), 15 rescaled to the official total, 2 re-split from county Form 34C figures (Juja, Wajir West), 4 swapped back, 45 with no official total read (17.4%). Candidate splits checked by county against two independent compilations of IEBC's county results (ELOG; Wikipedia's Form 34C table where it adds up): all 47 counties agree (`scripts/check-2022.mjs`, `data/check2022.js`). National Ruto share 50.49%, as declared | totals: 245 constituencies official; splits: county level, all 290 |
| 2022 turnout | Each ward takes its constituency's own 2022 turnout: atlas official Form 34B turnout for 186 constituencies, the checked tally over the official register for the other 104. Replaced a regional placeholder (`turnoutBase`) that missed Garissa by 17 points and Nairobi, Mombasa and Kisumu by 7–10 | every county within 0.2 points of its 2022 turnout |
| 2017 history | County results (ELOG compilation of IEBC county results, via the engine repo): Kenyatta share, Odinga share, turnout | compiled, not IEBC primary |
| 2013 history | Removed: the shares on file contradicted the 2013 county winner in 9 counties | — |
| Polls, 2026 | `POLLS` in `data/context.js`; default all-published view, separate validated-only eligibility; three-calendar-month window by default, full history available. Rows carry the upstream ledger's poll id (`uid`); fields corrected here against the publisher (`keep`) survive later syncs | Dec 1 Infotrak primary report pending review; excluded from validated-only |
| Polls, 2013–2022 | Final validated polls vs results, `data/history.js` | sourced per poll |
| Undecided | National estimate uses the selected polling source/window weights. Mt Kenya wards carry 26/18 times the rate of the rest (the ratio in Infotrak's 13 Jul 2026 release); the base rate is set so the register-weighted national average is the selected estimate | one poll's regional ratio |
| Regions and data quality | Each county's region follows `COUNTY_GROUP`; its data-quality tier follows the share of its 2022 register in the 45 constituencies with no official result read (high ≤15%, medium ≤35%, low above) | written by `scripts/build-wards.mjs` |

## Engine

1. **Candidate levels.** Each poll becomes shares of its decided respondents
   (listed names plus "other"); a modelled name the poll does not list shares its
   "other" figure equally with the other unlisted names. Polls in the selected
   source view and period are then weighted by recency (180-day), sample size and
   pollster quality, with no prior or shrinkage, so levels add up to 100%.
   Defaults: all published, last three calendar months. Validated-only and full
   history remain comparisons.
2. **Geography.** Iterative proportional fitting spreads each candidate's level
   across 1,450 wards: county-group strength from 2026 regional polls (`g`,
   hand-calibrated) × the constituency's 2022 result, softened by a square root ×
   home county ×1.25. National levels are preserved exactly.
3. **Teams and tickets.** Presidential candidates keep all their supporters;
   running mates keep the follow-through slider (65%); others follow
   candidate-by-region priors (`TRANSFER_PRIORS`). Those who leave stay home,
   cross (more where the other side is locally strong) or vote for someone else.
   "Someone else" goes where `cfg.route` sends it: third parties outside the
   voter's own team and its rival, by local strength, each taking at most its own
   local base, the rest staying home (default); everyone home; or every other
   contestant including the rival. The uncertainty note prints team A's round-one
   range across the three and who, if anyone, wins outright under each. A defector to team A brings 60% (`DEFECTOR_KEEP`) of
   the supporters who would follow them from off the ticket, whatever their role.
   The off-ticket slider preserves priors at its default and respects 0%/100%
   endpoints. Every control labelled in points is a zero-sum transfer
   (`pushShare`): on its own it moves its side by exactly the label, taking from
   everyone else in proportion to share. A side holding every vote in a ward
   cannot lose any (the move is capped, never sent to the protest vote), and a
   third-force test event has no effect where no named third contestant has
   support. Combined controls apply in order (team A, team B, third force,
   protest), each to the shares the last one left. Youth and undecided flows to
   "other candidates" go to the named contestants outside teams A and B.
4. **Undecided voters.** Polls are shares of decided voters, so by default the
   undecided split in proportion. Separate sensitivities test the A/B break,
   movement to other contestants and turnout of the undecided cohort. The A/B
   break also varies in simulations, with more effect where more voters are
   undecided. The other-candidate and turnout sensitivities default to zero
   because no published poll measures those transitions directly.
5. **Poll bias.** Optional correction: +4.2 two-way points to team A, the average
   miss of the final validated polls in 2013, 2017 (54.27% declared) and 2022. Off
   in the central case. Presets follow this and the other Evidence settings.
6. **Youth.** Young voters back team A 10 points less (Infotrak, Jun 2026); this
   only moves the vote when youth turnout changes.
7. **Simulations.** 5,000 seeded runs. Per run: a national swing, the undecided
   break, a poll error per team, regional and ward noise, and how many cross over.
   The national error is calibrated (`ERR_SCALE` 0.708, `scripts/calibrate-error.mjs`)
   at the final-week horizon so team A's two-way share varies by 4.2 points, the
   RMS miss of 2013–2022, in both poll views; the app then multiplies the national
   and undecided errors by 1 + days/200 (at most 2) for the time left before
   10 Aug 2027. Failed draws are counted and excluded; the data-quality panel
   reports them.
8. **Article 138.** Each named contestant needs over 50% and 25% in 24 counties
   to win outright; otherwise the top two named contestants meet, if available.
   The protest vote cannot win or qualify and splits evenly in a run-off. Exact
   run-off ties remain unresolved. Run-off transfers follow candidate-by-region
   priors (`RUNOFF_INC_PRIORS`), weighted by each member's support in the county,
   with one shock per eliminated contestant shared across counties, drawn on the
   logit scale (SD 1.0, about 0.15 at a 20% prior) with a shift that keeps each
   county's average at its prior. Deterministic
   views keep round-two turnout neutral; Monte Carlo adds zero-mean finalist and
   transfer-voter remobilisation uncertainty because Kenya has no observed
   presidential run-off under the current constitution.
9. **Uncertainty shown.** The 80% simulation range for the line-up, county ranges
   and 25% odds, the spread across the preset line-ups (structural) and across the
   "someone else" routes. Preset cards use 200 seeded runs and say so (about ±3.5
   points of sampling noise).
11. **Dispute sensitivity.** A heuristic score from the Article 138 lines, not a
    probability: up to 40 points for the leader within 5 points of 50%, up to 30
    for counties within 2 points of 25% for a contestant within 5 points of 50%
    and within 3 counties of 24, and up to 30 for a run-off within 5 points of
    50/50. Close county races are listed for context only.
10. **Events.** News events are listed in Signals with no vote effect. The "Test
    events" sandbox applies made-up effects for sensitivity testing only.
    Switching it off clears active effects and restores the central calculation.

## Validation

`scripts/validate-model.mjs` (run by CI before every deploy) reports two kinds of check:
**integrity** (557: totals, sources, conservation, exact allocation, exact point controls,
poll aggregation, turnout and data-tier rules, calibration to the poll-error record in both
poll views, run-off transfer means, failure-free and reproducible simulations, back-test
consistency, the county-level check of candidate splits, the county error calibrated by the
back-test) and
**sanity bounds** (6 judgement bounds, such as Kisii's third force at 45–65%; passing them
is not validation, and Gusii was tuned to respect one). The Kisumu/Migori bound on team A
moved from 48% to 60% on 2 December: it had held only because one 7% poll of Babu Owino was
shrunk to 4.1% nationally; as a decided share across the window he is at 0.4%.

## 2022 back-test

`scripts/backtest-2022.mjs` predicts 2022 using only what was known before the
election: the final validated polls, the 2017 county pattern, the June 2022
register, the poll-error record of 2013 and 2017, and a pre-election regional poll
(TIFA, 29 Jul 2022, nine zones with its own zone-to-county list), used the way the
2027 model uses its regional layer. Results are in `data/backtest2022.js` and the
Signals tab.

| Method | National miss | County MAE | Winner | 25% test | In 80% range |
|---|---|---|---|---|---|
| Full model (regional layer), polls as published | +4.6 | 9.4 | 43/47 | 40/47 | 47% |
| Full model + bias correction (2013/17) | +0.7 | 9.1 | 41/47 | 40/47 | 49% |
| Full model + bias correction + calibrated county error | +0.7 | 9.1 | 41/47 | 40/47 | 81% |
| No regional layer + bias correction | +0.7 | 9.2 | 44/47 | 42/47 | 51% |
| Uniform swing from 2017 | +4.0 | 11.2 | 45/47 | 38/47 | 45% |

Findings:
- The bias correction works out of sample: estimated from 2013 and 2017 alone,
  it cuts the 2022 national miss from 4.6 to 0.7 points.
- The regional layer lowers county error (9.2 → 9.1 MAE, 12.8 → 12.0 RMSE) but
  TIFA's zones are coarse (Northern joins Mandera and Garissa with Turkana and
  West Pokot; Central Rift joins Nakuru with the Kalenjin counties), so winner
  and 25%-test calls do not improve. The 2027 model's eleven groups are finer.
- With the earlier noise, county 80% ranges held in about half of counties. The
  model now adds county-level error of 10.2 two-way points (`COUNTY_SD`, read from
  the back-test file), the smallest value at which 80% of counties fall inside
  their range. The national error was refitted (`ERR_SCALE` 0.708, at the
  final-week horizon) so the total stays at the 4.2-point record.
- Two limits: the back-test runs a two-candidate version of the method, not the
  full engine, and the county error is fitted on the same 47 counties it is
  scored on, so the 81% coverage is in-sample.

## Engine review: 2 December 2026

Fixes from the engine and calculation review of commit 5f08a0d. Figures use the new
defaults (all published polls, last three months, current register, 2022 turnout in
every region) and 5,000 seeded runs.

| Item | Before | After |
|---|---|---|
| "Someone else" voters | 9.6% bloc for no candidate inside the 50% and 25% tests | third parties up to their local base, rest home; selector for the alternatives |
| Swing to team A +6 | moved A by 3.2 points | moves A by 6.0 (exact in every ward away from 0%/100%) |
| Rift Valley switch (−3) | moved Kalenjin counties by 0.4 | moves them by 3.0 |
| National error, 251 days out | final-week size | ×2.0 (4.18 points per side) |
| Unpolled names | 0.5–0.8% each from a prior | a share of the polls' "other" figure (0.1%) |
| Defector running mate | same team A share as an ordinary running mate | brings 60% of the off-ticket followers |
| Youth +10 / undecided to others | moved only the unallocated bloc for "others" | reach every named contestant |
| Presets with poll bias on | ignored the switch | follow it |
| Run-off transfer shocks | clamped, a 5% prior averaged about 10% | mean-preserving logit shocks; members weighted by local support |
| Dispute score | close county leads (no legal weight) | distance from 50%, the 25% edge and a close run-off |
| Ward turnout | regional placeholder, Garissa +17 points | each constituency's 2022 turnout |
| 2017 result | 54.17 / 44.94 | 54.27 / 44.74 as declared |
| By-election panel | three unverifiable 2023–24 rows | the 27 Nov 2025 Mbeere North and Malava results |
| Headline | A 42.9%, B 37.7%; A outright 0.9%, run-off 99.2% | A 45.0%, B 39.5%; A outright 19.6%, B 5.1%, run-off 75.3%; A wins overall 41.4% |
| A outright across routes | (one treatment only) | third parties 16.6%, all home 39.1%, anyone 51.1% |

The route choice is now the largest single assumption in the model: team A's overall
win share runs from 38% to 67% across the three settings. It is unmeasured, so the
uncertainty note under the headline shows the range.

Data corrections made on the way: the Infotrak poll released 13 Jul 2026 (fieldwork
22–26 June, n=3,000) had Kalonzo Musyoka at 4% instead of 13% and omitted Babu Owino
(3%), David Maraga (2%) and Martha Karua (1%). The upstream ledger
(kenya-election-intelligence-engine) was corrected the same day, along with the TIFA
wave dates and a Western Kenya regional poll it had counted as national; both VoteWatch
rows now follow the corrected upstream records. The tally's register was wrong
for Baringo North and had not moved with the swapped Kajiado East/West and Maara rows;
the official 2022 register is used throughout.

## Second review: 2 December 2026

An independent review of the merged fixes found five issues, all reproduced and fixed:

- **Window fallback.** With no usable poll in the last three months, candidate levels
  fell back to the full history while the undecided rate dropped to a 20% default
  (full history: 10.8%) and uncertainty kept the three-month table. One effective
  window per source view now feeds all three, and the sidebar and report say so.
- **Run-off pairing.** The header, race strip and report printed the share of runs
  with any run-off beside the named pairing. In the Ruto-vs-top-four preset with
  +5 for team B, 99% of runs went to a run-off but the named pair met in 54.5%. The
  pairing's own share now comes from the simulated pairing counts, with the overall
  run-off share beside it when larger. (The default line-up was unaffected: its
  only simulated pairing is A vs B.)
- **Protest votes from a swing.** A negative move for a side holding every vote in a
  ward sent the released share to the protest vote (5.6% with every candidate on
  team A). The move is now capped; a third-force test event likewise no longer
  creates protest votes where no third contestant has support.
- **Poll display.** Polls with unverified methods were labelled "held out" although
  the default view counts them (they carry 66% of its weight). Rows now show their
  weight in the current average, and the bars use the model's decided-share
  calculation, "other" included.
- **Windows path.** `scripts/test-poll-sync.mjs` resolves its script with
  `fileURLToPath`.

## Open

- Read candidate splits constituency by constituency from Forms 34B (IEBC's forms
  portal was unreachable): today they are checked at county level only, where
  offsetting errors between constituencies of one county would not show up.
- Net register: rebuild when IEBC publishes the updated register.
- Estimate transfer, run-off, running-mate and regional-turnout priors from data;
  the run-off transfer and turnout layers are sampled today, but their prior
  magnitudes still need empirical calibration.
- Run-off turnout now has explicit zero-mean remobilisation uncertainty in
  simulations, but its magnitude is not empirically calibrated because Kenya has
  no observed presidential run-off under the current constitution. The
  deterministic central case therefore remains turnout-neutral.
- House effects need more polls than the 6 validated ones available.

---

# Version history (archived)

The sections below describe earlier versions and are kept for provenance.
Figures and methods in them (for example "186/290 turnout", 50/50 or 70/30
run-off splits, the census-trend register, the 2013 history) are superseded
by the current method above.

## Engine and data audit (v5.0–7.0, October 2026)

Scope: the scenario engine in `js/app.js` (`sim`, `mc`, `r2sim`, `disRisk`,
`tipPts`, shocks), the rendering that reports its numbers, and the data files.

Verification: a Node harness loads the data and `app.js` in a VM and compares
deterministic runs and a seeded 300-iteration Monte Carlo run before and after
the changes. With no shocks active, every national, county and ward figure
is **bit-for-bit identical** to v4.6. Only runs that include shocks differ,
because of fixes 1 and 2 below.

## Merge with vote2watch v8 (v10.9, 4 Oct 2026)

vote2watch (a fork of VoteWatch at d78cd4b) re-implemented the external review
independently. Its stronger parts are merged here; VoteWatch's 2022 results,
constituency turnout, ward builder and county ranges are kept.

| From vote2watch | Notes |
|---|---|
| Register scenarios | Default: IEBC 8 Dec 2026 interim county register, 25,425,975; 2022 certified 22,102,532; historical August proxy 25,039,048; 2027 county target scenario 28,403,684. [IEBC release](https://www.iebc.or.ke/uploads/resources/5b068272ae82138e.pdf), national total 25,442,749 and target 28,420,458. | 16,774 national/county gap not assigned; target additions proportional to December county register; ward totals estimated from 2022 shares and reconciled exactly. |
| Poll weighting | Recency (180-day), sample size and pollster-quality weights; validated polls in the central case, all polls as a sensitivity switch. Shrinkage by poll count (1 poll 55%, 2 75%, 3 90%, 4+ none) replaces the 1% prior that also pulled well-polled candidates. |
| Off-ticket transfers | `TRANSFER_PRIORS` by candidate and county group; the sliders scale them. VoteWatch's local-strength factor for crossing is kept on top. |
| Run-off transfers | `RUNOFF_INC_PRIORS` by candidate and county group, weighted by each member's national level, with a shock per eliminated contestant (SD 0.15). **Fixed while porting:** vote2watch dropped protest-slider votes from round two; they now split evenly, and the validator checks that round two keeps every round-one vote. When neither finalist is team A, eliminated voters split evenly instead of by 2022 lean (which would treat Gachagua's voters as Ruto-leaning). |
| Structural range | Team A's spread across the preset line-ups, shown beside the 80% simulation range. |
| Salient events | Listed in Signals; never vote points. |
| Gusii calibration | Matiang'i's Gusii strength 5.5 → 3.6: Kisii third force 67.6% → 58.8%. |
| Validator + deploy gate | `scripts/validate-model.mjs` (172 checks), run by the Pages workflow before the build. |

Fixed while adding the validator: `wards` in `data/counties.js` still had the
old 1,457-ward counts for seven counties (Busia, Kisumu, Homa Bay, Migori,
Kisii, Nyamira, Nairobi); the builder now writes them from the IEBC registry.
The 2022 ward register now reconciles exactly (the held Mandera wards split
with the remainder assigned, instead of rounding).

Default after the merge: 38.4 / 37.6 / 24.0 (all-polls sensitivity 40.1 / 36.8 /
23.1); structural range for team A 35.7–39.3%; modelled run-off team A 43.6%,
United opposition wins about 94% of simulated run-offs.

Not taken from vote2watch: its 2022 baseline (wrong county figures copied to
every ward), its flat within-county turnout, its home boost (×1.5) and its
youth tilt of the candidate field (unsourced coefficients).

## 2022 presidential results by constituency (v10.8, 4 Oct 2026)

**Source.** No official machine-readable table exists: IEBC publishes Forms 34B
(one scanned PDF per constituency) and Form 34C, and the forms portal was not
reachable. The Kenya Data Atlas read the official Form 34B TOTAL rows for 245
constituencies but recorded only registered, valid and rejected votes. Candidate
votes for all 290 come from a public tally of the Forms 34B published on ArcGIS
by MapsBySifa (`Constituency_Results_gdb`), saved as
`data/source/pres2022-constituency-tally.csv`.

**Checks.**
- Against the atlas's 245 official valid-vote totals: 224 within 0.5%. Two
  pairs had been entered under each other's constituency (Kajiado East/West,
  Maara/Chuka-Igambang'ombe) and are swapped back; 17 others differ by more
  (e.g. Juja +10%) and are rescaled to the official total, keeping their
  shares. 45 constituencies have no official read to check against.
- Against Wikipedia's county table (Form 34C): 41 of 47 counties within one
  point. In 5 of the other 6, Wikipedia's own candidate columns don't add up
  to its valid-vote total while the tally does; Narok's Wikipedia row has more
  valid votes than registered voters.
- National: Ruto 7,164,119 (50.45%), Odinga 6,942,662; IEBC declared
  7,176,141 (50.49%) and 6,942,930, which include diaspora and prisons.

**What changed in the model.**
- Each ward's 2022 lean (`bi` Ruto, `bo` Odinga) is now its constituency's
  actual result instead of a county value. Within a region, candidates are
  spread across counties and constituencies by these results.
- Constituency turnout uses the tally where the atlas has no official figure
  (290 of 290 covered, up from 186).
- `baseIncumbent2022` / `baseOpposition2022` in `data/counties.js` were
  wrong for most counties (Mandera Ruto 74% vs 21% actual; Kitui 11% vs 27%;
  Garissa 72% vs 25%) and are replaced from the same totals. They feed the
  "Past results" chart and the 2017→2022 column; `hist13` and `hist17` were
  not re-checked.
- The county panel shows each constituency's 2022 result beside the 2027
  estimate; Export adds "2022 results by constituency (CSV)".

## External review fixes (v10.7, 4 Oct 2026)

All ten points from the external model review that were confirmed against the
code are addressed:

| # | Issue | Fix |
|---|---|---|
| 1 | Same register growth everywhere | (Superseded in v10.9 by IEBC registration scenarios.) 2022→2027 growth by county: half the national rate, half in proportion to 2009→2019 census growth (KNBS via the Kenya Data Atlas; floored at zero because the 2009 north-east counts were inflated). Range 2.6% (Mandera) to 10.8% (Isiolo); national total unchanged. |
| 2 | Ward results looked more precise than they are | (Superseded in v10.8: constituencies now carry their actual 2022 results.) Vote shares were only estimated per county. The county panel lists constituencies (IEBC register, estimated turnout, estimated votes) and states the county's shares once; "Most influential wards" became constituencies; ward CSV columns are labelled `_county_est` and include the IEBC 2022 register. |
| 3 | Probabilities read as forecasts | Wording is now "if this line-up runs" or "of simulations of this line-up", with a note that this is not the chance the line-up forms. |
| 4 | No range around county results | The Monte Carlo keeps every county's result in every run: the county card shows the 80% range for teams A and B and how often A reaches 25%; the swing-counties table adds "25%+ in" and the range. |
| 5 | Polls: validated and held-out mixed | Model levels use validated polls only (`polling_average.json`); Mizani and Politrack stay visible but are held out. The all-polls figure is in each candidate's tooltip. |
| 6 | One-poll candidates at full weight | (Superseded in v10.9 by weighted polls and count-based shrinkage.) Shrinkage: level = (n × poll + 1 × 1%) / (n + 1), n = effective validated polls (unvalidated-only candidates count half). Each team also gets its own poll error per simulation (members' 95% margins, half attributed to the candidate, half to the national swing already drawn). |
| 7 | Run-off split 50/50 in the simulations | (Superseded in v10.9 by candidate × region priors with per-contestant shocks.) Each eliminated contestant's voters follow an assumed run-off loyalty (`gov` in `data/context.js`: share who would back Ruto's side), with a ±8-point national shift drawn per simulation. The lean-to-A / even / lean-to-B views remain for comparison. |
| 8 | Same leak split for every candidate and region | (Superseded in v10.9 by candidate × region priors; the local-strength factor is kept.) The cross-over share is scaled per candidate by their loyalty to the side they would cross to (×0.2–1.8) and per ward by that side's local strength (×0.5–1.6, square root of local vs national). The rest goes to "someone else". |
| 9 | Home boost ×1.5, untested | Tempered to ×1.25 (`HOME_BOOST`): regional strength already carries most of the home pull. |
| 10 | No youth preference | Young voters back team A by `yg` points less than older voters (default 10; Infotrak, Jun 2026: Sifuna leads 18–26s at 20% while Ruto polls 32% overall). Polls already include the youth mix, so only a change in youth turnout moves the vote. |

**Effect on the default line-up.** Round one: Broad-based government 37.7%,
United opposition 36.1%, Third force 22.6% (was 44.5 / 36.0 / 19.5). The drop
for team A comes mainly from item 5: Ruto's validated average is 28.7% against
33.7% when the two held-out pollsters (45% and 39%) are included. Run-off:
United opposition wins 95% of simulated run-offs (was 4%), because Third force
voters mostly follow their opposition loyalty; with an even split team A would
still edge it, 50.8%.

Still not observed: an IEBC register update after 2022. (2022 results by
constituency were added in v10.8, above.)

## Fixed

| # | Problem | Effect before | Fix |
|---|---|---|---|
| 1 | Shock definitions use `cl`, the engine read `cluster` | 6 of the 8 synthetic events (every cluster-wide one) had no effect on results | Engine accepts either key |
| 2 | Third-force shock value (`stf`) computed but never used | "Third Force youth rally" did nothing | Added to the ward third-force share |
| 3 | Sensitivity tornado used hard-coded offsets (`base-0.080` etc.) | Chart showed fixed numbers regardless of the scenario | Each bar is now a real deterministic re-run |
| 4 | "Nearest county to 25%" picked the nearest nationally, not in the cluster named, and called a county below 25% "0.2% from threshold" | Implication #2 named Kwale (Coast) under Urban/Protest | Uses the closest county inside that cluster |
| 5 | `minM=margs[0]\|\|0.15` | A real 0.0 margin was treated as "no close counties" | Length check instead of falsy check |
| 6 | Reset left `ITERS` at the old value, and didn't reset political context, polls or theme | After Research → Reset, 5,000 iterations ran while the label said Preview 400 | Full reset that re-syncs every control |
| 7 | Poll Anchor markup showed ON highlighted while the anchor was off | Contradicted the "INACTIVE" badge | Replaced with real switches bound to state |
| 8 | Lever text `(<KSh 2B)` inserted as raw HTML | Browser parsed it as a tag and nested the rest of the Signals list | Escaped |
| 9 | Seed text inserted raw into the report and downloaded HTML | HTML injection via the seed field | Escaped |
| 10 | Poll inputs: `Number(v)\|\|48` | Typing 0 silently became 48; no range limits | Clamped to each field's min/max |
| 11 | Live events every 30s by default | Numbers changed while being read | Off by default; toggle in the header |

## Performance

`sim()` rebuilt ten lookup tables and array literals for every ward on every
iteration. These are now computed once per ward (`WK`), and county totals use an
array instead of a Map. The results are identical (see Verification). A full re-render
dropped from about 950 ms to about 210 ms in Preview mode, and Research mode is
correspondingly faster. Slider labels update instantly; the model re-run is
debounced.

## Model changes (v5.1, approved)

These change outputs on purpose.

1. **Monte Carlo spread widened.** `rng()` was `(sum of 4 uniforms − 2)/2`,
   giving a standard deviation of about 0.29 rather than 1. It is now scaled by √3
   to unit variance, so the cluster (σ 3.6pp), ward and turnout noise terms have
   the sizes their constants imply. A national swing (`NAT_SWING_SD` = 2pp) is
   now drawn once per simulated election and applied to every ward, moving
   support between incumbent and opposition. Previously all error was local
   and averaged away.

   | Default settings, Research mode | v5.0 | v5.1 |
   |---|---|---|
   | Incumbent 10–90% range | 46.4–47.2% | 44.0–49.5% |
   | Outright incumbent win | 0% | 6% |
   | Run-off | 100% | 94% |

   With an incumbent swing of +8pp: outright win 54%, run-off 46%. Deterministic
   (no-noise) results are unchanged.
2. **Run-off rule follows Article 138(7).** In the fresh election, the candidate
   with the most votes is elected. `r2sim` no longer also requires 25% in 24
   counties. The Run-off tab now shows how many counties each side leads,
   instead of the 25% count.

## County sense check (v7.3, 4 Oct 2026)

Each county was checked against the July 2026 regional cuts (TIFA 24 Jul;
Infotrak 13 Jul). Problems found under v7.0 and fixed:

| County / region | v7.0 | Problem | v7.3 |
|---|---|---|---|
| Busia | Ruto 51% | Western/ODM county, not a Ruto stronghold | Ruto 20%, Sifuna 41% |
| Kisii, Nyamira | Ruto 45%, Matiang'i 21% | Matiang'i's home; TIFA has him leading Nyanza at 29% | Matiang'i 54%, Ruto 20% |
| Kajiado, Isiolo, Taita Taveta | Kalonzo 46–54% | Non-Kamba counties inherited Ukambani strength | Ruto 52% / 67% / 38% |
| Ukambani | Ruto 7–9% | TIFA/Infotrak Ruto 15–19% | Ruto 12–18%, Kalonzo 64–74% |
| Mt Kenya | Ruto 21–27% | TIFA Ruto 8% (≈11% of decided) | Ruto 12–14%; Gachagua 18–32%, Matiang'i 17–22% |
| Western | Sifuna 44–48% | TIFA Sifuna 28% of all (≈35% decided) | Sifuna 38–47% (home Bungoma highest) |
| Coast | Ruto 25–28% | TIFA 21%, Infotrak 33% | Ruto 27–30% (Lamu, Tana River higher) |
| Nairobi | Sifuna 43%, Ruto 21% | TIFA Sifuna 22%; split field | Ruto 24, Sifuna 24, Owino 14, Kalonzo 15, Matiang'i 11, Gachagua 6 |
| Luo Nyanza | Ruto 24–32% | ODM pact; Nyanza Ruto 30–40% | Ruto 30–39%, Owino 26–29% |

**Method change.** Strength is now set per county group (North, Kalenjin Rift,
Mixed Rift, Luo Nyanza, Gusii, Western, Nairobi, Coast, Ukambani, Mt Kenya,
Meru & Embu), calibrated to those regional figures, with home counties ×1.5 (×1.25 since v10.7). 2022
results (square-rooted) only spread support between counties and wards within a
group. National averages are unchanged, so headline results barely move
(default: team A 38.2%, team B 46.6%).

Each county card on the Map tab now has a **Basis** note giving the regional poll
evidence and any home-county effect behind its result.

## Teams model (v7.0) — replaces the v6 alliance layer below

**Candidate field.** 14 candidates with their average across all published
national polls (engine repo `polling_average_all.json`, 1 Oct 2026; Ruto 33.7,
Kalonzo 15.1, Sifuna 13.8, Matiang'i 11.1 …), normalised to decided voters.
Each candidate's share in every ward is fitted by iterative proportional fitting:
the starting pattern is a regional profile × home-county boost (×1.6) × the
square root of the ward's 2022 lean, and the fit makes every ward sum to 100% and
every candidate's national share match their polling average. The profiles are
assumptions; Ruto's uses TIFA Jul 2026 regional ratios (Nyanza and the Rift above
his national share).

**Teams.** Team A is Ruto's side (Ruto is fixed there), team B the main
challenger slot, up to two more teams, and Solo. Teams with two or more members
keep the follow-through share (default 85%) of their members' support; the rest
scatters across the field. The run-off pairs the top two contestants (any team or
solo candidate). Everyone else's voters split 70/30 toward the finalist they lean
to, or 50/50. The old regional transfer table (`R2T`) is removed: its
"lean to the opposition" still sent 78% of Mt Kenya votes to Ruto.

**Removed with v7:** the Mt Kenya / ODM / Sifuna realignment rules, poll anchor,
leakage rule and background third-force table (polls now set national levels
directly); the Leaflet map and the 1 MB boundary file (9 of 47 counties were
proxies). These are replaced by the 47 geoBoundaries outlines (32 KB) from the
Kenya Projects Atlas.

**Default (Ruto vs the top four):** team A 38.2%, team B 46.7%, others 15.0%;
run-off in ~91% of simulations, which team B wins.

## 2027 alliance layer (v6.0, superseded)

The v5 options described a 2025 world: "Gachagua runs" as a Mt Kenya third
force, an "ODM–Linda Ground" coast deal, and a sentiment item about Raila
Odinga's travel. After Raila's death (Oct 2025) the live questions are
different. Sources and polls are in `data/context.js`, taken from the
kenya-election-intelligence-engine repo plus dated press reports.

**Blocs.** inc = Ruto and allies; opp = the United Opposition candidate
(Kalonzo, Gachagua, Matiang'i, Karua); tf = everyone else, chiefly Sifuna.

**Realignment rules** (applied to each ward's 2022 Ruto/Raila baseline, before swings):

| Option | Rule | Basis |
|---|---|---|
| Mt Kenya shift (slider, default 55%) | That share of Ruto's 2022 Mt Kenya vote moves to the opposition | Engine repo regional assumption: GEMA transfer 60% (40–80) |
| Gachagua runs separately | 75% of that moved vote goes to him as third force instead | Assumption |
| ODM (Oburu) backs Ruto | 30% of the 2022 Raila vote in Nyanza, 20% Coast, 10% Western/Nairobi, 5% Rift moves to Ruto; 10% in Kisii/Nyamira | TIFA Jul 2026: Ruto ~40% in Nyanza (14% in 2022) |
| Sifuna runs on his own ticket | Of the remaining opposition vote, 45% Western/Nairobi, 30% Coast, 20% Nyanza, 5% elsewhere goes to him | TIFA Jul 2026: Sifuna 28% Western, 27% Coast, 22% Nairobi |

The realigned third-force vote is added after the leakage rule so it isn't amplified.
The old `TF_GACH` table is removed.

**Calibration check** (deterministic, default "Current trajectory"): Ruto 44.5,
opposition 40.4, third force 15.0, against the anchor default of 43.5 / 39 / 17
(average of the two latest model-eligible polls, Swiss Poll Aug and Infotrak Jul 2026).
Regional: Ruto 34% in Nyanza, Sifuna 33% in Western/Nairobi and 23% at the Coast.

**Presets** (seeded 200-draw Monte Carlo each):

| Scenario | Ruto | Opposition | Third force | Most likely |
|---|---|---|---|---|
| Current trajectory | 44.5 | 40.4 | 15.0 | Run-off (~99%) |
| Grand opposition (Sifuna joins) | 44.0 | 49.4 | 6.6 | Run-off (~60%), opposition outright ~40% |
| Fragmented field (Gachagua and Sifuna run) | 45.0 | 33.3 | 21.7 | Run-off (~99%) |
| ODM walks out | 38.1 | 53.7 | 8.2 | Opposition outright (~96%) |

**Poll anchor** now measures the gap from the model's own result at the same
settings, rather than from the fixed 2022 national result, which would have
double-counted the realignment.

These transfer rates are judgement calls, not measurements. The first item on
the data roadmap is to replace them with regional cuts from published polls.

## Open: needs a modelling decision (not changed)

1. **Run-off turnout.** Round two reuses round-one turnout and fixed cluster transfer
   rates (`R2T`). It also assumes the run-off is Ruto vs the opposition bloc,
   even when the third force (e.g. Sifuna) out-polls the opposition in round one.
2. **Reproducibility.** Seeded Research mode covers `mc()` and, since v6, the
   scenario cards. Live-event shocks still use `Math.random`.
3. **Errors are swallowed.** `mc()` still wraps each iteration in an empty
   `catch`. A failing run is silently dropped but still counted in the
   denominator.

## Data notes

- Wards: the official 1,450 IEBC wards. Registered voters are observed (2022,
  IEBC Gazette Notice 7290; 10 Mandera wards split from their constituency
  total) and scaled to 2027 by county. Turnout bases vary by constituency where
  2022 Form 34B turnout is published (186/290). Vote leanings (`bi`, `bo`)
  and `dq`, `vl`, `yr` are county values; `dn` is a model attribute.
  Built by `scripts/build-wards.mjs` from the Kenya Data Atlas.
- The transport network in `data/transport.js` is marked `source: "synthetic"`.
- County geometry has 38 source polygons and 9 proxy polygons (shown in the
  Map tab's diagnostics).

## United-opposition presets and county adjustment: 24 December 2026

Two presets were added, both with Kalonzo as running mate whatever the default is. The default line-up and its result are unchanged.

| Preset | Team A | Team B | Team A ahead (5,000 runs) |
|---|---|---|---|
| Everyone united | 47.0% | 53.0% | 29% |
| Everyone united, Nyanza and Coast adjusted | 49.6% | 50.4% | 45% |

The adjustment adds fixed points to team A: Homa Bay +34.4, Siaya +24.0, Kisumu +13.4,
Kilifi +9.1, Kwale +8.1, Mombasa +7.2. It is a judgement. The Luo Nyanza figures lean on
one poll (Stats Kenya, November 2026) with small county samples; the Coast figures on a
regional Infotrak result (Sifuna 44%, Ruto 38%), not county results. Only counties where
the model looked low for Ruto were reviewed, so the adjustment moves one way. "Everyone
united" joins the structural range (team A upper end 45.8% to 47.0%); the adjusted preset
does not, because its line-up is the same.

### Default selection update

The six-county adjustment is now enabled in the initial scenario, on reset, and
in presets except the explicit "Everyone united, unadjusted" comparison. The
adjusted united scenario is included in the structural range in place of its
unadjusted duplicate, so the range uses the same county-adjustment assumption.
The county point values and their methodological caveats are unchanged.
The poll-error calibration remains on the unadjusted historical reference; the
fixed county judgement can compress the adjusted simulation spread (3.94 points
versus the 4.17-point target in the all-polls final-week validation run). No error
parameter was refitted merely to enable the scenario default.
