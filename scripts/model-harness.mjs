// Loads the browser model (data files + js/app.js) into a Node VM for the validator,
// calibration and back-test scripts. Keep FILES in the same order as index.html.
import fs from 'node:fs';
import vm from 'node:vm';

export const FILES = ['data/wards.js', 'data/counties.js', 'data/results2022.js', 'data/check2022.js', 'data/transport.js', 'data/context.js', 'data/history.js', 'data/backtest2022.js', 'js/app.js'];
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

// Validation, audit and calibration run on the three-way split without the county
// adjustment, so their fixed expectations do not depend on the scenario the app opens on.
export function useReferenceLineup(V) {
  V.S.cfg = JSON.parse(JSON.stringify(V.activeScenarios().find(s => s.id === 's0').cfg));
  V.S.ca = 'off'; V.applyModelBase();
}

// options.now (ISO string) fixes the model's clock, for dated tests of the polling window.
export function loadModel(extraFiles = [], options = {}) {
  const el = () => null;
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
  for (const p of [...FILES, ...extraFiles]) vm.runInContext(read(p), context, { filename: p });
  vm.runInContext(`globalThis.__V={CO,WARDS,WD,R22,S,CANDIDATES,SH_DEF,POLL_ERR,POLL_HISTORY,UNDECIDED,POLLS,POLL_UNCERTAINTY,CTX_AS_OF,pollUndecidedEstimate,pollWithinWindow,pollWindowStart,candidatePollEstimate,REGIONAL_POLL_2022,pollHistoryErrors,pollErrorStats,
    CHECK2022,sim,r2sim,r2pair,firstRoundWinner,mostLikelyOutcome,countyNamedMargin,disRisk,mc,mcCore,structuralSummary,applyModelBase,setErrorScale,REGISTER_META,COUNTY_ADJ,GROUP_OF,COUNTY_GROUP,
    RT_REGIONS,RT_ZERO,DEFAULTS,RM_PICKS,ticketOf,runningMateOptions,offTicketKeep,setLive,activeScenarios,scenarioParams,DEFAULT_SCEN,csvRows,currentScenarioSettings,
    get CAND(){return CAND},get WT(){return WT},get ITERS(){return ITERS},
    get WU(){return WU},get NAT_SWING_SD(){return NAT_SWING_SD},get UB_SD(){return UB_SD},get ERR_SCALE(){return ERR_SCALE},get COUNTY_SD(){return COUNTY_SD},
    get HORIZON(){return horizonFactor()},setHorizon:h=>{HORIZON_OVERRIDE=h;setErrorScale(ERR_SCALE);},daysToElection,pushShare,routeSummary,ROUTES,contestantToA,r2MeanShift,R2_LOGIT_SD,runoffPairShare,pollWindowUsed,pollWindowLabel,pollActiveWeight,pollTeams,POLL_WINDOW_USED,DEFECTOR_KEEP,defectorKeepShare,tipPts,rng,pollDecidedShares,pollWeight:_pollWeight,pollInputKey,pollInputOptions,selectedPoll,
    seedRng:s=>{RNG_SOURCE=mulberry32(seedHash(s));}};`, context);
  return context.__V;
}
