// Loads the browser model (data files + js/app.js) into a Node VM for the validator,
// calibration and back-test scripts. Keep FILES in the same order as index.html.
import fs from 'node:fs';
import vm from 'node:vm';

export const FILES = ['data/wards.js', 'data/counties.js', 'data/results2022.js', 'data/check2022.js', 'data/transport.js', 'data/context.js', 'data/history.js', 'data/backtest2022.js', 'js/article138.js', 'js/app.js'];
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

// options.now (ISO string) fixes the model's clock, for dated tests of the polling window.
// options.overrides ({ 'data/context.js': 'tests/golden/context.fixture.js' }) loads a frozen
// copy in place of a data file (the golden master pins poll data so poll syncs don't trip it).
export function loadModel(extraFiles = [], options = {}) {
  const el = () => null;
  const overrides = options.overrides || {};
  const now = options.now ? Date.parse(options.now) : null;
  const ModelDate = now == null ? Date : class extends Date {
    constructor(...a) { super(...(a.length ? a : [now])); }
    static now() { return now; }
  };
  const context = {
    console, Math, Date: ModelDate, Intl, URL, Blob: class {},
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    localStorage: { getItem: () => null, setItem: () => {} }, window: {},
    document: { addEventListener: () => {}, querySelector: el, querySelectorAll: () => [], getElementById: el, documentElement: { dataset: {} } },
    Event: function () {}
  };
  context.globalThis = context;
  vm.createContext(context);
  for (const p of [...FILES, ...extraFiles]) vm.runInContext(read(overrides[p] || p), context, { filename: overrides[p] || p });
  vm.runInContext(`globalThis.__V={CO,WARDS,WD,R22,S,CANDIDATES,SH_DEF,POLL_ERR,POLL_HISTORY,UNDECIDED,POLLS,POLL_UNCERTAINTY,CTX_AS_OF,pollUndecidedEstimate,pollWithinWindow,pollWindowStart,candidatePollEstimate,REGIONAL_POLL_2022,pollHistoryErrors,pollErrorStats,
    CHECK2022,SCENS,A138,REJ_RATE,OOC_SHARE,sim,r2sim,r2pair,firstRoundWinner,mostLikelyOutcome,countyNamedMargin,disRisk,mc,mcCore,structuralSummary,applyModelBase,setErrorScale,REGISTER_META,GROUP_OF,COUNTY_GROUP,
    RT_REGIONS,RT_ZERO,DEFAULTS,RM_PICKS,ticketOf,offTicketKeep,setLive,activeScenarios,scenarioParams,csvRows,currentScenarioSettings,
    get CAND(){return CAND},get WT(){return WT},get ITERS(){return ITERS},
    get WU(){return WU},get NAT_SWING_SD(){return NAT_SWING_SD},get UB_SD(){return UB_SD},get ERR_SCALE(){return ERR_SCALE},get COUNTY_SD(){return COUNTY_SD},
    get HORIZON(){return horizonFactor()},setHorizon:h=>{HORIZON_OVERRIDE=h;setErrorScale(ERR_SCALE);},daysToElection,pushShare,routeSummary,ROUTES,contestantToA,r2MeanShift,R2_LOGIT_SD,runoffPairShare,pollWindowUsed,pollWindowLabel,pollActiveWeight,pollTeams,POLL_WINDOW_USED,DEFECTOR_KEEP,defectorKeepShare,tipPts,rng,pollDecidedShares,pollWeight:_pollWeight,pollInputKey,pollInputOptions,selectedPoll,
    seedRng:s=>{RNG_SOURCE=mulberry32(seedHash(s));},drawRng:(seed,i)=>{RNG_SOURCE=drawStream(seed,i);},clearRng:()=>{RNG_SOURCE=null;},addShock,mcCore};`, context);
  return context.__V;
}
