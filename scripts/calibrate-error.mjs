// Fit ERR_SCALE (js/app.js) so the simulated spread of team A's two-way share
// (A / (A + B), three-way split, central settings) matches the historical error of
// Kenya's final validated polls (POLL_ERR.rms in data/history.js).
//   node scripts/calibrate-error.mjs [runs]
// The record is of final-week polls, so the fit runs at the election-day horizon
// (horizon factor 1); the app then widens the national error for the time left.
// One ERR_SCALE serves both poll views, so it is fitted to their average spread and
// both are reported (the validator requires each within 5% of the target).
import { loadModel, useReferenceLineup } from './model-harness.mjs';

const V = loadModel();
useReferenceLineup(V);
const target = V.POLL_ERR.rms; // two-way points
const N = +(process.argv[2] || 3000);
const VIEWS = ['all', 'validated'];
V.setHorizon(1);
function spreadIn(view, k) {
  V.S.pollMode = view; V.applyModelBase(); V.setErrorScale(k);
  V.seedRng('calibrate-error|' + view);
  const xs = [];
  for (let i = 0; i < N; i++) { const r = V.sim({}, true, false, false); xs.push(100 * r.nat.i / (r.nat.i + r.nat.o)); }
  const m = xs.reduce((a, b) => a + b, 0) / N;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (N - 1));
}
const spread = k => VIEWS.reduce((s, v) => s + spreadIn(v, k), 0) / VIEWS.length;
let lo = 0.1, hi = 2.0;
for (let it = 0; it < 14; it++) { const mid = (lo + hi) / 2; if (spread(mid) < target) lo = mid; else hi = mid; }
const k = +((lo + hi) / 2).toFixed(3);
console.log(JSON.stringify({ target: +target.toFixed(2), ERR_SCALE: k,
  achieved: Object.fromEntries(VIEWS.map(v => [v, +spreadIn(v, k).toFixed(2)])), runs: N }));
