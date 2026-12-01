# Control and computation audit — 1 December 2026

The screenshot discrepancy was a calculation defect. The expanded audit also
found defects in follow-through endpoints, routing, turnout aggregation, outcome
classification, preset isolation and the hypothetical-event switch. These are
fixed and covered by regression checks. Passing this audit establishes numerical
consistency and the tested control behaviour; it does not establish the accuracy
of the political assumptions or forecast probabilities.

## Screenshot regression

The screenshots can be reproduced with Ruto and Oburu on A, the other candidates
on B, and Wanjigi either solo or on B. Team C is empty. With the default recent
all-published polling view and other controls at their defaults:

| Calculation | Wanjigi solo: A | Wanjigi on B: A | Change in A |
| --- | ---: | ---: | ---: |
| Before | 43.45% | 54.94% | +11.49 points |
| Corrected | 43.50% | 43.57% | +0.08 points |

Previously, support leaking “elsewhere” was pooled across every off-ticket and
running-mate electorate. If only one named outsider remained, that candidate
inherited the entire pool: Wanjigi rose from a roughly 0.3% polling input to
11.9% in this scenario. Once he joined B, the fallback sent the pool to A.

There is no evidence identifying the destination of that support. It now remains
in an explicit **Unallocated preferences** pool, separate from every named
contestant. Wanjigi's corrected solo share is approximately 0.43%; the unallocated
pool is approximately 11.39%, rising to 11.52% when he joins B. The pool remains
in the unresolved preference denominator, cannot be a finalist or winner, and
splits evenly in the neutral run-off sensitivity. The 70/30 controls are explicit
alternative sensitivities. This treatment exposes missing destinations rather
than inventing a recipient; it is still an assumption about unresolved preferences.

## Defects corrected

| Area | Finding and correction |
| --- | --- |
| Coalition assignments | Removed the last-outsider/last-rival windfall described above. Named outsider poll error no longer amplifies the unrelated unallocated pool. |
| Off-ticket follow-through | The previous 0% setting still kept at least 15% of supporters and the maximum was capped below 100%. The endpoints now mean none/all, with the default preserving candidate and regional priors. |
| Leakage routes | Local rival strength previously modified one route after normalization, silently creating an “elsewhere” remainder even at an exclusive cross-over setting. All route weights now normalize together. All-zero or destinationless routing stays unallocated. |
| Turnout | County turnout is votes cast divided by registered voters, rather than the unweighted mean of ward turnout rates. County and national exports reconcile. |
| First-round results | Every named contestant now receives the national majority and 24-county tests. Third-team and solo wins are no longer counted as run-offs. Exactly 50% is not a majority. |
| Run-off qualification | All contestants are ranked; two additional teams can both qualify. An incomplete line-up does not create a fictitious second finalist. Exact second-round ties remain unresolved. |
| Outcome probabilities | Outright wins, run-offs and incomplete outcomes conserve probability. Conditional run-off wins and ties reconcile. The most common individual outcome supplies the headline even when it is below 50%. |
| Reports and Article 138 | Third-team victories now appear consistently in verdicts, reports, team-win probabilities and threshold explanations. Aggregated unallocated/other support cannot pass as one candidate. |
| County closeness | Dispute sensitivity uses the gap between the leading two named contestants, not distance from 50%. A 44% versus 43% race is close; an unallocated pool is not a contestant. The separate A/B strip explicitly identifies its narrower comparison. |
| Presets | Unspecified sliders and political context reset to preset defaults. Applying a preset clears hypothetical events. The top-four preset follows the currently selected polling evidence instead of retaining a stale candidate list. |
| Hypothetical events | Stored effects cannot affect calculations while the switch is off. Switching off clears active effects and restores the central scenario. Adding an event enables the sandbox. Event decay occurs before the result is rendered. |
| Presentation | Switching public/analyst view or theme preserves the existing simulation instead of generating a new unseeded result. |
| Exports and explanations | Corrected county votes/register/turnout fields, added evidence/scenario metadata to computed CSVs, clarified relative routing weights, and exposed unallocated preferences. HTML reports record the full configuration and numerical settings in an embedded JSON record. |
| Numerical guard | A zero national undecided pool cannot create an infinite undecided-error parameter. |

## Automated verification

Run from the repository root:

```bash
node scripts/audit-controls.mjs
node scripts/validate-model.mjs
node scripts/test-poll-sync.mjs
node scripts/build.mjs
git diff --check
```

Results on this revision:

- **158 control/regression cases, 34,327 assertions: PASS.** Includes 100
  deterministic combined-control stress cases across two to four teams.
- **321 existing integrity checks and 6 judgement-based sanity bounds: PASS.**
- Poll synchronization regression: **PASS**.
- Production bundle and whitespace checks: **PASS**.

The new audit runs in both the Pages deployment and poll-sync workflows. A failed
check blocks the corresponding publication path.

| Coverage | Checks |
| --- | --- |
| Evidence and registers | Both polling periods × both source views × all three registers; fitted candidate targets; totals of 22,102,532 / 25,039,048 / 28,500,000. |
| Numerical controls | A/B swings, protest/extra unallocated support, youth turnout, youth preference gap, undecided A/B break, undecided other preferences and undecided participation; endpoints, direction and combined cases. |
| Regional controls | Each of the eight turnout regions changes only its assigned counties; the Rift Valley context switch changes only the intended counties. |
| Tickets and transfers | Follow-through endpoints/default, exclusive leakage routes, all-zero routing, all six external running-mate options and invalid-ticket fallback. |
| Election rules | Every named winner, national and county thresholds, two other finalists, missing second contestant, exact run-off tie and conditional win accounting. |
| Reproducibility | Identical research seeds reproduce results; chunked and uninterrupted simulations agree exactly; no failed draws in the tested cases. |
| Scenario state | Preset isolation, event on/off exclusion and clearing, finite zero-undecided behaviour. |
| Aggregation and exports | 1,450 wards, 47 counties, votes, register, turnout, named/unallocated shares, CSV schemas and captured report settings. |

## Browser verification

Checked the production bundle through the actual interface:

- All **21 range controls** respond to their minimum and maximum keyboard
  endpoints; Reset restores the numerical defaults and evidence/context choices.
- Poll source, polling period, historical bias and all register options update
  results. Preview, Standard and Research modes are selectable.
- Reproduced the screenshot line-up, then moved Wanjigi onto B; displayed A
  changed from 43.5% to 43.6%, with the separate unallocated pool retained.
- Added and removed a fourth team, changed an external running mate and applied
  a preset after changing an unrelated slider; the preset restored its own setting.
- Public/analyst view and theme preserved the result text and shares exactly.
- Added a hypothetical event, then switched events off; central shares were
  restored exactly.
- Visited all analytical tabs, exercised run-off splits, county selection,
  constituency search and map measures.
- Put every challenger on team C at full follow-through: both overview and report
  correctly showed **Third force wins**, rather than a main-team victory/run-off.
- The report rendered without NaN/Infinity; HTML and county CSV downloads
  completed. Exported calculations are also tested by the numerical harness.
- No application render errors were observed in the checked browser console logs.

The operating system's print dialog and printer/PDF output were not exercised
end to end. The existing report print layout was retained.

## Interpretation and remaining limits

The Infotrak release supplied on 1 December is included in the all-published
view, with its primary report still pending review; it is held out of the
validated-only view. The default weighted window is the last three calendar
months; older rows remain in the history view. VoteWatch and the upstream engine
retain their respective existing weighting/shrinkage methods, so their displayed
averages need not be identical.

Transfer priors, running-mate pulls, youth preference effects, regional turnout
assumptions, unallocated-preference treatment and hypothetical event sizes remain
scenario inputs. Kenya has no observed presidential run-off under the current
constitution to validate the transfer model against. Ward estimates inherit
constituency baselines and are not independently measured ward forecasts.

The dispute sensitivity score is a heuristic, not a calibrated probability of a
petition or disorder. Existing historical calibration is primarily in sample.
The automated tests verify the implemented rules and conservation properties;
they do not provide independent electoral predictive validation.
