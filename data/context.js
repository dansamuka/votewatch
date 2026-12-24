// Political context and national presidential-preference polls (date is tracked in CTX_AS_OF).
// Polls are taken from the kenya-election-intelligence-engine repo
// (data/foundation/poll_results_long.json + polls_normalized.json). `eligible`
// mirrors that repo's model_eligible flag: polls whose methodology is not yet
// verified are left out of the "validated only" view and included in the default
// "all published" view, where they can carry most of the weight.
// Regional-only polls (e.g. Infotrak "Mulembe Nation", Western only) are excluded.

const CTX_AS_OF='2026-12-15';

const POLLS=[
  {"uid":"2026_12_15_politrack_africa_preferred_presidential_candidate_https_thekenyatimes_com_breaking_news_ruto_takes_a_commanding_lead_in_2027_presidential_race_as_sifuna_overtakes_kalonz","date":"2026-12-15","field":"2–9 December 2026 (as reported)","pollster":"Politrack Africa","n":32374,"eligible":false,"url":"https://thekenyatimes.com/breaking-news/ruto-takes-a-commanding-lead-in-2027-presidential-race-as-sifuna-overtakes-kalonzo/","r":{"Edwin Sifuna":25,"Fred Matiang'i":6.3,"Kalonzo Musyoka":10.2,"Martha Karua":0.7,"Ndindi Nyoro":4,"Rigathi Gachagua":5,"William Ruto":45.4},"review":"PARTIALLY_DISCLOSED_PLATFORM_SAMPLE","undecided":3.3,"other":0.1},
  {"uid":"2026_12_01_infotrak_research_preferred_presidential_candidate_https_ntvkenya_co_ke_news_infotrak_poll_ruto_leads_with_sifuna_second","date":"2026-12-01","field":"24–26 November 2026 (as reported)","pollster":"Infotrak Research","n":5000,"eligible":false,"url":"https://ntvkenya.co.ke/news/infotrak-poll-ruto-leads-with-sifuna-second/","r":{"David Maraga":0.7,"Edwin Sifuna":29,"Fred Matiang'i":7,"Kalonzo Musyoka":8,"Martha Karua":1,"Ndindi Nyoro":2,"Rigathi Gachagua":7,"William Ruto":37},"review":"SECONDARY_REPORTING_CORROBORATED_PRIMARY_REPORT_PENDING","undecided":7,"other":0.3,"didNotSay":1},
  {"uid":"2026_11_27_stats_kenya_preferred_presidential_candidate_https_statskenya_co_ke_at_stats_kenya_about_who_will_win_the_2027_elections_stats_kenya_november_2026_survey_188","date":"2026-11-27","field":"2–27 November 2026","pollster":"Stats Kenya","n":1203,"eligible":true,"url":"https://statskenya.co.ke/at-stats-kenya/about/who-will-win-the-2027-elections-stats-kenya-november-2026-survey/188/","r":{"David Maraga":0.3,"Edwin Sifuna":19.6,"Fred Matiang'i":5.1,"Kalonzo Musyoka":5.9,"Ndindi Nyoro":1.4,"Rigathi Gachagua":5,"William Ruto":27.4},"undecided":11.5,"none":7.1,"didNotSay":16.8,"moe":3.65},
  {"uid":"2026_11_12_tifa_research_preferred_presidential_candidate_https_www_tifaresearch_com_wp_content_uploads_2023_03_tifa_polls_presidential_race_running_mates_and_political_parties_12_","date":"2026-11-12","field":"26 October – 5 November 2026","pollster":"TIFA Research","n":2036,"eligible":true,"url":"https://www.tifaresearch.com/wp-content/uploads/2023/03/TIFA_Polls_Presidential-Race-Running-Mates-and-Political-Parties_12-Nov-2026.pdf","r":{"Edwin Sifuna":31,"Fred Matiang'i":5,"Kalonzo Musyoka":9,"Ndindi Nyoro":1,"Rigathi Gachagua":4,"William Ruto":31},"undecided":15,"other":1,"didNotSay":2,"none":2},
  {"uid":"2026_10_28_swiss_poll_international_preferred_presidential_candidate_https_touchlinenews_com_ruto_leads_2027_presidential_race_at_40_2_as_kalonzo_and_sifuna_trail_swisspoll_survey_","date":"2026-10-28","field":"19–22 October 2026 (as reported)","pollster":"Swiss Poll International","n":6146,"eligible":false,"url":"https://touchlinenews.com/ruto-leads-2027-presidential-race-at-40-2-as-kalonzo-and-sifuna-trail-swisspoll-survey-shows/","r":{"Edwin Sifuna":17.6,"Fred Matiang'i":6,"Kalonzo Musyoka":19.7,"Ndindi Nyoro":4.5,"Rigathi Gachagua":7.5,"William Ruto":40.2},"review":"PARTIAL_SECONDARY_DISCLOSURE_PRIMARY_METHODOLOGY_UNVERIFIED","undecided":3.3,"other":1.2},
  {"date":"2026-10-24","field":"not disclosed","pollster":"Research 8020","n":null,"eligible":false,"url":"https://dansamuka.github.io/kenya-election-intelligence-engine/data/manual_sources/research_8020_2026-10-24_presidential_preference.json","r":{"William Ruto":26,"Edwin Sifuna":25,"Kalonzo Musyoka":11,"Fred Matiang'i":9,"Rigathi Gachagua":7},"undecided":5,"review":"Pending primary report, fieldwork and methodology verification"},
  {"uid":"2026_10_01_politrack_africa_preferred_presidential_candidate_https_capitalfm_africa_ruto_leads_2027_presidential_race_with_45_1_politrack_africa_poll","date":"2026-10-01","field":"15–25 September 2026","pollster":"Politrack Africa","n":20419,"eligible":false,"url":"https://capitalfm.africa/ruto-leads-2027-presidential-race-with-45-1-politrack-africa-poll/","r":{"David Maraga":0.8,"Edwin Sifuna":19.6,"Fred Matiang'i":7.2,"George Wajackoyah":1.1,"James Orengo":0.4,"Jimi Wanjigi":0.3,"Kalonzo Musyoka":10.3,"Martha Karua":0.8,"Rigathi Gachagua":6,"William Ruto":45.1},"review":"PARTIALLY_DISCLOSED_PLATFORM_SAMPLE","undecided":8.4},
  {"uid":"2026_09_25_mizani_africa_preferred_presidential_candidate_https_capitalfm_africa_mizani_poll_ruto_leads_kalonzo_sifuna_in_presidential_preference_survey","date":"2026-09-25","field":"not disclosed","pollster":"Mizani Africa","n":null,"eligible":false,"url":"https://capitalfm.africa/mizani-poll-ruto-leads-kalonzo-sifuna-in-presidential-preference-survey/","r":{"David Maraga":0.1,"Edwin Sifuna":13.2,"Fred Matiang'i":7.7,"Kalonzo Musyoka":27.5,"Martha Karua":0.3,"Ndindi Nyoro":3.1,"Rigathi Gachagua":4.4,"William Ruto":38.7},"review":"NOT_DISCLOSED","undecided":5},
  {"uid":"2026_08_20_swiss_poll_international_preferred_presidential_aspirant_https_capitalfm_africa_kalonzo_emerges_as_leading_opposition_choice_in_2027_race_swiss_poll_shows","date":"2026-08-20","field":"25 July–6 August 2026","pollster":"Swiss Poll International","n":4037,"eligible":true,"url":"https://capitalfm.africa/kalonzo-emerges-as-leading-opposition-choice-in-2027-race-swiss-poll-shows/","r":{"Edwin Sifuna":13,"Fred Matiang'i":11,"Kalonzo Musyoka":22,"Rigathi Gachagua":6,"William Ruto":31}},
  {"uid":"2026_07_31_stats_kenya_preferred_presidential_candidate_https_statskenya_co_ke_at_stats_kenya_about_who_will_win_the_2027_elections_stats_kenya_july_2026_survey_161","date":"2026-07-31","field":"2–31 July 2026","pollster":"Stats Kenya","n":1144,"eligible":true,"url":"https://statskenya.co.ke/at-stats-kenya/about/who-will-win-the-2027-elections-stats-kenya-july-2026-survey/161/","r":{"Edwin Sifuna":13.1,"Fred Matiang'i":7.7,"Kalonzo Musyoka":6.3,"Rigathi Gachagua":5.6,"William Ruto":22},"undecided":25.9,"none":2.6,"didNotSay":15.4,"moe":3.46},
  {"uid":"2026_07_13_infotrak_research_preferred_presidential_aspirant_https_www_infotrakresearch_com_2743_2","date":"2026-07-13","field":"22–26 June 2026","pollster":"Infotrak Research","n":3000,"eligible":true,"url":"https://www.infotrakresearch.com/2743-2/","r":{"Babu Owino":3,"David Maraga":2,"Edwin Sifuna":12,"Fred Matiang'i":12,"Kalonzo Musyoka":13,"Martha Karua":1,"Rigathi Gachagua":4,"William Ruto":32},"undecided":18,"didNotSay":3,"other":1},
  {"uid":"2026_05_14_tifa_research_preferred_presidential_aspirant_https_www_tifaresearch_com_wp_content_uploads_2023_03_tifa_research_political_alignments_and_2027_election_prospects_14_may","date":"2026-05-14","field":"May 2026","pollster":"TIFA Research","n":2013,"eligible":true,"url":"https://www.tifaresearch.com/wp-content/uploads/2023/03/TIFA-Research_Political-Alignments-and-2027-Election-Prospects_14-May-2026.pdf","r":{"Edwin Sifuna":9,"Fred Matiang'i":16,"Kalonzo Musyoka":19,"Rigathi Gachagua":6,"William Ruto":24}},
  {"uid":"2026_03_29_stats_kenya_preferred_presidential_candidate_https_statskenya_co_ke_at_stats_kenya_about_who_will_win_the_2027_kenya_presidential_elections_stats_kenya_survey_155","date":"2026-03-29","field":"9–29 March 2026","pollster":"Stats Kenya","n":1102,"eligible":true,"url":"https://statskenya.co.ke/at-stats-kenya/about/who-will-win-the-2027-kenya-presidential-elections-stats-kenya-survey/155/","r":{"Edwin Sifuna":8.2,"Fred Matiang'i":13.4,"Kalonzo Musyoka":7.6,"Rigathi Gachagua":3.8,"William Ruto":27.3},"undecided":26.6,"none":3,"didNotSay":7.4,"moe":3.51},
  {"uid":"2025_12_28_infotrak_research_preferred_presidential_aspirant_https_nation_africa_kenya_news_politics_ruto_leads_in_popularity_poll_babu_owino_tipped_for_luo_kingpin_after_raila_dea","date":"2025-12-28","field":"19–20 December 2025","pollster":"Infotrak Research","n":1000,"eligible":true,"url":"https://nation.africa/kenya/news/politics/ruto-leads-in-popularity-poll-babu-owino-tipped-for-luo-kingpin-after-raila-death-infotrak-5310226","r":{"Babu Owino":7,"David Maraga":2,"Edwin Sifuna":0.2,"Fred Matiang'i":13,"Kalonzo Musyoka":12,"Martha Karua":2,"Rigathi Gachagua":5,"William Ruto":28}},
  {"uid":"2025_11_17_tifa_research_preferred_presidential_aspirant_https_www_tifaresearch_com_wp_content_uploads_2023_03_tifa_research_political_alignments_and_2027_election_prospects_14_may","date":"2025-11-17","field":"10–17 November 2025","pollster":"TIFA Research","n":2053,"eligible":true,"url":"https://www.tifaresearch.com/wp-content/uploads/2023/03/TIFA-Research_Political-Alignments-and-2027-Election-Prospects_14-May-2026.pdf","r":{"Edwin Sifuna":10,"Fred Matiang'i":16,"Kalonzo Musyoka":18,"Rigathi Gachagua":8,"William Ruto":25}}
];

// A poll regrouped by the current teams: team A, team B and everyone else, as shares
// of decided respondents computed exactly as the model does (pollDecidedShares: the
// listed names plus "other" in the denominator). Uses the live team assignment S.cfg.
function pollTeams(p){
  const asg=(typeof S!=="undefined"&&S.cfg&&S.cfg.assign)||{},d=pollDecidedShares(p)||{},b={inc:0,opp:0};
  for(const [name,v] of Object.entries(d)){const t=asg[name];if(t===0)b.inc+=v;else if(t===1)b.opp+=v;}
  return {inc:b.inc,opp:b.opp,tf:Math.max(0,100-b.inc-b.opp)};
}

// Dated, sourced facts behind the political-context options.
const CONTEXT_FACTS=[
  {date:'2025-10',t:'Raila Odinga dies; Oburu Oginga leads ODM.',
   url:'https://nation.africa/kenya/news/politics/raila-s-anniversary-ruto-alliance-party-divisions-oburu-returns-to-a-full-in-tray-5613852'},
  {date:'2026',t:'ODM (Oburu) stays in the broad-based arrangement with Ruto; UDA–ODM zoning for 2027 still disputed.',
   url:'https://nation.africa/kenya/news/politics/ruto-oburu-pact-faces-first-major-test-over-2027-zoning-plan-5593340'},
  {date:'2026-05',t:'TIFA: support for the broad-based government falls to 30% (56% oppose).',
   url:'https://www.capitalfm.co.ke/news/2026/05/ruto-support-weakens-fragmented-opposition-2027-tifa-poll/'},
  {date:'2026-09',t:'Linda Mwananchi endorses Edwin Sifuna as its 2027 presidential candidate; party to be unveiled in October.',
   url:'https://citizen.digital/article/linda-mwananchi-group-settles-on-sifuna-as-its-2027-presidential-candidate-n390997'},
  {date:'2026-09',t:'United Opposition principals (Kalonzo, Gachagua, Matiang\'i, Karua) still split on how to pick one candidate: negotiation vs polling.',
   url:'https://eastleighvoice.co.ke/news/265402/cracks-in-united-opposition-as-gachagua-kalonzo-clash-on-when-to-name-2027-presidential-candidate'},
  {date:'2026-09-28',t:'Gachagua, Kalonzo, Sifuna and Matiang\'i ask MP Edward Muriu to draft a coalition formula for a single candidate.',
   url:'https://peopledaily.digital/inside-politics/gachagua-kalonzo-sifuna-and-matiangi-task-gatanga-mp-edward-muriu-to-draft-2027-coalition-formula'},
  {date:'2027-08-10',t:'General election (second Tuesday of August). Outright win needs 50%+1 and 25% in 24 counties; a run-off is decided by most votes (Art. 138).',
   url:'https://www.electionguide.org/elections/id/2614/'},
];

// ═══ COUNTY ADJUSTMENT (optional; on in the default scenario) ═══
// Points added to team A in six counties where recent polls put Ruto above the model's
// regional profiles. A judgement, not a measurement: set on 24 Dec 2026 so that, with the
// whole opposition on one ticket, Ruto lands on `target` (%). Fixed point shifts, so the
// county levels still move with new polls and other line-ups. Evidence: Stats Kenya
// Nov 2026 (Homa Bay 68, Siaya 63, Kisumu 60; small county samples) and Infotrak
// 1 Dec 2026 (Coast: Sifuna 44, Ruto 38).
const COUNTY_ADJ={
  'Mombasa':{pts:7.2,target:45},'Kwale':{pts:8.1,target:40},'Kilifi':{pts:9.1,target:40},
  'Siaya':{pts:24.0,target:63},'Kisumu':{pts:13.4,target:57.5},'Homa Bay':{pts:34.4,target:70}
};

// ═══ CANDIDATE FIELD ═══
// Candidate levels are computed from POLLS above:
//   - each poll is weighted by recency (180-day exponential), sample size and a
//     pollster-quality prior (POLLSTER_QUALITY);
//   - the default view uses all published polls; "Validated polls only" keeps the
//     model-eligible ones (the Evidence selector in the sidebar);
//   - each poll is first converted to shares of decided respondents (its listed
//     candidates plus its "other" figure), then the shares are averaged;
//   - a modelled candidate a poll does not list shares that poll's "other" figure
//     equally with the other unlisted modelled candidates (zero when the poll reports
//     no "other"), instead of counting as missing data.
// The uncertainty margins (POLL_UNCERTAINTY, 95%, points) come from the engine repo's
//   polling_average files; they set each team's own poll error in the simulations.
//
// Where each candidate's support sits is set per COUNTY GROUP (g), as strength
// relative to their national level, calibrated to the July 2026 regional cuts:
//   TIFA (Jul 24): Ruto North 61, Central Rift 49, Nyanza 30, Coast 21,
//     Lower Eastern 15, Western 14, Mt Kenya 8 (national 24); Kalonzo Lower
//     Eastern 58; Matiang'i Nyanza 29, Mt Kenya 18; Sifuna Western 28, Coast 27,
//     Nairobi 22; Gachagua Mt Kenya 19.
//   Infotrak (Jul 13): Ruto North Eastern 59, Rift 46, Nyanza 40, Eastern 19;
//     Kalonzo Eastern 40; Matiang'i leads Central at 19 (26% undecided).
// home: home counties (x1.25, HOME_BOOST in js/app.js). Groups not listed default to `rest`.
const COUNTY_GROUP={
  NE:['Garissa','Wajir','Mandera','Marsabit','Isiolo'],
  KAL:['Baringo','Bomet','Elgeyo/Marakwet','Kericho','Nandi','Uasin Gishu','West Pokot'],
  RIFT:['Nakuru','Narok','Kajiado','Trans Nzoia','Turkana','Samburu'],
  LUO:['Siaya','Kisumu','Homa Bay','Migori'],
  GUSII:['Kisii','Nyamira'],
  WEST:['Kakamega','Vihiga','Bungoma','Busia'],
  NBI:['Nairobi City'],
  COAST:['Mombasa','Kilifi','Kwale','Lamu','Tana River','Taita Taveta'],
  KAMBA:['Machakos','Makueni','Kitui'],
  MTK:['Nyeri',"Murang'A",'Kiambu','Kirinyaga','Nyandarua','Laikipia'],
  MERU:['Meru','Tharaka - Nithi','Embu']
};
const GROUP_LABEL={NE:'North',KAL:'Kalenjin Rift',RIFT:'Mixed Rift',LUO:'Luo Nyanza',GUSII:'Gusii',WEST:'Western',NBI:'Nairobi',COAST:'Coast',KAMBA:'Ukambani',MTK:'Mt Kenya',MERU:'Meru & Embu'};
const POLL_UNCERTAINTY={"recent":{"validated":{"William Ruto":3.5,"Edwin Sifuna":7.89,"Kalonzo Musyoka":3.5,"Fred Matiang'i":3.5,"Rigathi Gachagua":3.5,"Ndindi Nyoro":3.5,"David Maraga":3.5},"all":{"William Ruto":4.9,"Edwin Sifuna":3.96,"Kalonzo Musyoka":4.2,"Fred Matiang'i":3.5,"Rigathi Gachagua":3.5,"Ndindi Nyoro":3.5,"Martha Karua":3.5,"David Maraga":3.5,"George Wajackoyah":3.5,"James Orengo":3.5,"Jimi Wanjigi":3.5}},"history":{"validated":{"William Ruto":3.5,"Edwin Sifuna":6.71,"Kalonzo Musyoka":4.45,"Fred Matiang'i":3.5,"Rigathi Gachagua":3.5,"Babu Owino":3.5,"Ndindi Nyoro":3.5,"David Maraga":3.5,"Martha Karua":3.5},"all":{"William Ruto":4.21,"Edwin Sifuna":4.3,"Kalonzo Musyoka":3.5,"Fred Matiang'i":3.5,"Rigathi Gachagua":3.5,"Ndindi Nyoro":3.5,"Martha Karua":3.5,"David Maraga":3.5,"Babu Owino":3.5,"George Wajackoyah":3.5,"James Orengo":3.5,"Jimi Wanjigi":3.5}}};
const CANDIDATES=[
  {name:'William Ruto',      lean:'bi',g:{NE:2.3,KAL:2.5,RIFT:1.45,LUO:1.3,GUSII:0.65,WEST:0.55,NBI:0.75,COAST:0.85,KAMBA:0.55,MTK:0.3,MERU:0.55},home:[]},
  {name:'Kalonzo Musyoka',   lean:'bo',g:{KAMBA:4.5,NBI:1.0,COAST:1.0,MTK:0.8,MERU:0.9,RIFT:0.7,WEST:0.55,LUO:0.45,GUSII:0.45,NE:0.5,KAL:0.2},home:['Kitui']},
  {name:'Edwin Sifuna',      lean:'bo',g:{WEST:1.8,NBI:1.5,COAST:1.7,LUO:1.0,GUSII:0.5,RIFT:0.8,KAMBA:0.4,MTK:0.3,MERU:0.3,NE:0.4,KAL:0.3},home:['Bungoma']},
  {name:"Fred Matiang'i",    lean:'bo',g:{GUSII:3.6,LUO:0.7,MTK:1.4,MERU:1.2,NBI:1.1,RIFT:0.9,WEST:0.5,COAST:0.5,KAMBA:0.5,NE:0.6,KAL:0.4},home:[]},
  {name:'Babu Owino',        lean:'bo',g:{LUO:3.6,NBI:1.6,WEST:0.8,COAST:0.7,GUSII:0.5,rest:0.3},home:[]},
  {name:'Rigathi Gachagua',  lean:'bi',g:{MTK:4.5,MERU:2.0,NBI:2.0,RIFT:1.2,rest:0.2},home:['Nyeri']},
  {name:'Ndindi Nyoro',      lean:'bi',g:{MTK:3.0,MERU:1.0,NBI:1.0,RIFT:0.8,rest:0.3},home:["Murang'A"]},
  {name:'George Wajackoyah', lean:'bo',g:{WEST:2.0,rest:0.8},home:['Kakamega']},
  {name:'Oburu Odinga',      lean:'bo',g:{LUO:5.0,rest:0.2},home:['Siaya']},
  {name:'David Maraga',      lean:'bo',g:{GUSII:4.0,rest:0.7},home:['Nyamira']},
  {name:'Martha Karua',      lean:'bi',g:{MTK:2.5,MERU:1.2,rest:0.7},home:['Kirinyaga']},
  {name:'James Orengo',      lean:'bo',g:{LUO:5.0,rest:0.2},home:['Siaya']},
  {name:'Okiya Omtata',      lean:'bo',g:{WEST:2.0,rest:0.8},home:['Busia']},
  {name:'Jimi Wanjigi',      lean:'bi',g:{MTK:2.0,rest:0.8},home:['Nyeri']},
];
// Poll weighting (from vote2watch v8)
const POLLSTER_QUALITY={
  'TIFA Research':1.00,'Infotrak Research':1.00,'Swiss Poll International':0.82,
  'Stats Kenya':0.55,'Politrack Africa':0.35,'Mizani Africa':0.30,
  'Research 8020':0.25
};
function pollAsOf(){return new Date(new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Nairobi'}).format(new Date())+'T00:00:00Z');}
function pollWindowStart(asOf=pollAsOf()){
  const start=new Date(asOf),day=start.getUTCDate();
  start.setUTCDate(1);start.setUTCMonth(start.getUTCMonth()-3);
  const last=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
  start.setUTCDate(Math.min(day,last));return start;
}
// Individual poll selection uses an explicit stable record key, never a pollster-wide blend.
function pollInputKey(p){return 'poll:'+(p.uid||[p.date,p.pollster,p.url||''].join('|'));}
function isSinglePollInput(window){return typeof window==='string'&&window.startsWith('poll:');}
function selectedPoll(window){return isSinglePollInput(window)?POLLS.find(p=>pollInputKey(p)===window)||null:null;}
function pollInputOptions(includeHeld=true,asOf=pollAsOf()){
  return POLLS.filter(p=>(includeHeld||p.eligible)&&pollWithinWindow(p,'all',asOf)&&pollDecidedShares(p))
    .sort((a,b)=>b.date.localeCompare(a.date)||a.pollster.localeCompare(b.pollster));
}
function pollWithinWindow(p,window='3m',asOf=pollAsOf()){
  const dt=new Date(p.date+'T00:00:00Z');
  return Number.isFinite(+dt)&&dt<=asOf&&(isSinglePollInput(window)?pollInputKey(p)===window:window==='all'||dt>=pollWindowStart(asOf));
}
function _pollWeight(p,includeHeld=false,window='3m'){
  if(!p.eligible&&!includeHeld)return 0;
  const asOf=pollAsOf(),dt=new Date(p.date+'T00:00:00Z');
  if(!pollWithinWindow(p,window,asOf))return 0;
  if(isSinglePollInput(window))return 1;
  const days=Math.max(0,(asOf-dt)/86400000),rec=Math.exp(-days/180);
  const sample=p.n?Math.min(1.20,Math.max(0.55,Math.sqrt(p.n/2000))):0.60;
  const q=POLLSTER_QUALITY[p.pollster]??0.65;
  return rec*sample*q;
}
// One poll as shares (%) of its decided respondents, for every modelled candidate.
function pollDecidedShares(p){
  const names=CANDIDATES.map(c=>c.name),other=Number.isFinite(p.other)?Math.max(0,p.other):0;
  const dec=Object.values(p.r||{}).filter(Number.isFinite).reduce((a,b)=>a+b,0)+other;
  if(!(dec>0))return null;
  const unlisted=names.filter(n=>!Number.isFinite(p.r[n])),out={};
  names.forEach(n=>out[n]=Number.isFinite(p.r[n])?100*p.r[n]/dec:100*other/dec/unlisted.length);
  return out;
}
// avg: weighted mean share of decided respondents (the model level); mean: weighted
// mean of the published figures in the polls that list the candidate (display only).
function candidatePollEstimate(name,includeHeld=false,window='3m'){
  let sw=0,sv=0,swR=0,svR=0,n=0;
  for(const p of POLLS){
    const w=_pollWeight(p,includeHeld,window);if(!(w>0))continue;
    const d=pollDecidedShares(p);if(!d)continue;
    sw+=w;sv+=w*d[name];
    if(Number.isFinite(p.r[name])){n++;swR+=w;svR+=w*p.r[name];}
  }
  return{avg:sw?sv/sw:0,polls:n,mean:swR?svR/swR:null,weight:sw};
}
function pollUndecidedEstimate(includeHeld=false,window=POLL_WINDOW_USED[includeHeld?'all':'validated']){
  let sw=0,sv=0;
  for(const p of POLLS){
    if(!Number.isFinite(p.undecided)||p.undecided<0||p.undecided>100)continue;
    const w=_pollWeight(p,includeHeld,window);if(w>0){sw+=w;sv+=w*p.undecided/100;}
  }
  return sw?sv/sw:0.20;
}
// avgVal / avgAll: model levels for the two poll universes; poll / pollAll: weighted
// means of the published figures (shown in the Teams panel). avg is the active level.
// A universe with no usable poll in the selected period falls back to its full history.
// POLL_WINDOW_USED is that effective window per universe; applyModelBase uses it for the
// candidate levels, their uncertainty and the undecided rate alike, and the page says so.
const POLL_WINDOW_USED={validated:'3m',all:'3m'};
// Share of the active average (source view and effective window) that one poll carries.
function pollActiveWeight(p,includeHeld=false){
  const win=POLL_WINDOW_USED[includeHeld?'all':'validated'],w=q=>pollDecidedShares(q)?_pollWeight(q,includeHeld,win):0;
  const tot=POLLS.reduce((a,q)=>a+w(q),0);return tot?w(p)/tot:0;
}
function refreshCandidateEstimates(window='3m'){
  const has=held=>POLLS.some(p=>_pollWeight(p,held,window)>0&&pollDecidedShares(p));
  // An explicit poll is never silently blended with historical records in either view.
  POLL_WINDOW_USED.validated=isSinglePollInput(window)||has(false)?window:'all';POLL_WINDOW_USED.all=isSinglePollInput(window)||has(true)?window:'all';
  CANDIDATES.forEach(c=>{
    const v=candidatePollEstimate(c.name,false,POLL_WINDOW_USED.validated),a=candidatePollEstimate(c.name,true,POLL_WINDOW_USED.all);
    Object.assign(c,{avgVal:+v.avg.toFixed(3),avgAll:+a.avg.toFixed(3),polls:v.polls,pollsAll:a.polls,
      poll:v.mean!=null?+v.mean.toFixed(2):null,pollAll:a.mean!=null?+a.mean.toFixed(2):null,val:v.polls>0,avg:+v.avg.toFixed(3)});
  });
}
refreshCandidateEstimates();

// Off-ticket follow-through by candidate and county group (from vote2watch v8;
// judgemental priors, not measurements). keep: share of an off-ticket member's
// supporters who follow the team; stay/cross/else: how the rest split before the
// sidebar sliders scale them.
const TRANSFER_PRIORS={
  'Kalonzo Musyoka':{keep:.70,groups:{KAMBA:.86,NBI:.74},stay:.22,cross:.12,else:.66},
  'Edwin Sifuna':{keep:.67,groups:{WEST:.78,NBI:.76,COAST:.72},stay:.20,cross:.10,else:.70},
  "Fred Matiang'i":{keep:.64,groups:{GUSII:.80,MTK:.68,MERU:.68},stay:.20,cross:.12,else:.68},
  'Babu Owino':{keep:.66,groups:{LUO:.76,NBI:.78},stay:.24,cross:.07,else:.69},
  'Rigathi Gachagua':{keep:.62,groups:{MTK:.74,MERU:.68},stay:.22,cross:.18,else:.60},
  'Ndindi Nyoro':{keep:.58,groups:{MTK:.70,MERU:.64},stay:.20,cross:.24,else:.56},
  'Oburu Odinga':{keep:.30,groups:{LUO:.38},stay:.27,cross:.25,else:.48},
  'David Maraga':{keep:.58,groups:{GUSII:.68},stay:.24,cross:.10,else:.66},
  'Martha Karua':{keep:.54,groups:{MTK:.62},stay:.24,cross:.14,else:.62},
  'James Orengo':{keep:.64,groups:{LUO:.74},stay:.24,cross:.07,else:.69},
  'Okiya Omtata':{keep:.55,groups:{WEST:.63},stay:.23,cross:.09,else:.68},
  'George Wajackoyah':{keep:.48,groups:{WEST:.56},stay:.25,cross:.22,else:.53},
  'Jimi Wanjigi':{keep:.45,groups:{MTK:.52},stay:.25,cross:.25,else:.50}
};
const TRANSFER_DEFAULT={keep:.55,stay:.25,cross:.18,else:.57};
function transferPrior(name,group){
  const p=TRANSFER_PRIORS[name]||TRANSFER_DEFAULT;
  return{keep:(p.groups&&p.groups[group])??p.keep,stay:p.stay,cross:p.cross,else:p.else};
}

// Run-off: expected share of each eliminated candidate's voters who back Ruto's
// side against the main opposition, by county group (from vote2watch v8;
// judgemental priors). Each simulation adds a shock per eliminated contestant
// (SD 0.15), shared across all counties.
const RUNOFF_INC_PRIORS={
  'Kalonzo Musyoka':{base:.08,KAMBA:.05,NBI:.10},
  'Edwin Sifuna':{base:.10,WEST:.08,NBI:.08,COAST:.10},
  "Fred Matiang'i":{base:.20,GUSII:.15,MTK:.24,MERU:.24},
  'Babu Owino':{base:.07,LUO:.05,NBI:.07},
  'Rigathi Gachagua':{base:.22,MTK:.30,MERU:.28},
  'Ndindi Nyoro':{base:.30,MTK:.36,MERU:.34},
  'Oburu Odinga':{base:.35,LUO:.38},
  'David Maraga':{base:.15,GUSII:.13},
  'Martha Karua':{base:.18,MTK:.20},
  'James Orengo':{base:.08,LUO:.06},
  'Okiya Omtata':{base:.10,WEST:.08},
  'George Wajackoyah':{base:.25,WEST:.22},
  'Jimi Wanjigi':{base:.28,MTK:.30}
};
function runoffIncShare(name,group){const p=RUNOFF_INC_PRIORS[name];return p?(p[group]??p.base):0.2;}

// High-salience events: shown in Signals, never turned into vote points
// automatically (they would double-count visibility already in the polls).
const SALIENT_EVENTS=[
  {date:'2026-09-26',region:'Coast',type:'development',measured:false,title:'Coast development tour, title deeds and project launches',note:'Post-dates the latest model-eligible regional evidence; no automatic vote uplift.'},
  {date:'2026-09',region:'Nyanza',type:'development',measured:false,title:'High-visibility Nyanza development programme',note:'Ruto gains in July regional polls are modelled; later project hype is only a signal until measured.'},
  {date:'2026-09',region:'National',type:'economy',measured:true,title:'Cost-of-living pressure remains material',note:'September inflation 6.8%; food and transport pressures are treated as contextual risk, not a deterministic vote penalty.'}
];
// county name → group key
const GROUP_OF={};Object.entries(COUNTY_GROUP).forEach(([g,list])=>list.forEach(n=>GROUP_OF[n]=g));

// Why each county looks the way it does: shown as "Basis" on the map's county card.
const GROUP_BASIS={
  NE:"Ruto polled 59–61% across the North and North Eastern in July 2026 (Infotrak, TIFA).",
  KAL:"Ruto's home base: 46–49% across the Rift in July 2026 polls (Infotrak, TIFA), highest in Kalenjin counties.",
  RIFT:"Ruto leads, but below his Kalenjin base; these counties have large Kikuyu, Luhya or pastoralist votes.",
  LUO:"The ODM–Ruto pact lifted Ruto to 30–40% in Nyanza (TIFA, Infotrak, Jul 2026); Babu Owino and Sifuna split the rest.",
  GUSII:"Matiang'i's home region; he leads Nyanza-wide at 29% (TIFA, Jul 2026).",
  WEST:"Sifuna leads Western at 28%, Ruto 14% (TIFA, Jul 2026); Sifuna was endorsed as the Luhya flagbearer.",
  NBI:"Sifuna 22% in Nairobi (TIFA, Jul 2026); a split field with Babu Owino, Kalonzo and Matiang'i.",
  COAST:"Sifuna 27%, Ruto 21–33% at the Coast (TIFA, Infotrak, Jul 2026).",
  KAMBA:"Kalonzo's home region: 58% in Lower Eastern, Ruto 15–19% (TIFA, Infotrak, Jul 2026).",
  MTK:"Gachagua 19%, Matiang'i 18%, Ruto 8% in Mt Kenya (TIFA, Jul 2026).",
  MERU:"Like Mt Kenya, but Ruto stronger with Deputy President Kindiki (from Tharaka-Nithi)."
};
// Home-county notes (candidates' own counties get a x1.25 boost in the model)
const HOME_NOTE={};
CANDIDATES.forEach(c=>c.home.forEach(n=>(HOME_NOTE[n]=HOME_NOTE[n]||[]).push(c.name)));
// Notes only (no extra boost: already reflected in the regional strength)
(HOME_NOTE['Kisii']=HOME_NOTE['Kisii']||[]).unshift("Fred Matiang'i");
(HOME_NOTE['Tharaka - Nithi']=HOME_NOTE['Tharaka - Nithi']||[]).push('Deputy President Kithure Kindiki (Ruto\'s running mate)');

