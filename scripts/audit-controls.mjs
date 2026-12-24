// Exercise every numerical control family, endpoint interactions and outcome rules.
// This checks calculation behaviour; it does not validate electoral assumptions.
import { loadModel, useReferenceLineup } from './model-harness.mjs';

const V=loadModel(),results=[],failures=[];
useReferenceLineup(V);
const copy=x=>JSON.parse(JSON.stringify(x));
const initial=copy({tf:V.S.tf,si:V.S.si,so:V.S.so,ys:V.S.ys,yg:V.S.yg,ub:V.S.ub,uo:V.S.uo,ua:V.S.ua,
  pollBias:V.S.pollBias,ca:V.S.ca,registerMode:V.S.registerMode,pollMode:V.S.pollMode,pollWindow:V.S.pollWindow,
  reg:V.S.reg,rt:V.S.rt,cfg:V.S.cfg,live:false,shocks:[],mcMode:'research',seed:'control-audit'});
let assertions=0;
function check(x,message){assertions++;if(!x)throw new Error(message);}
function near(a,b,t,message){check(Number.isFinite(a)&&Math.abs(a-b)<=t,`${message}: ${a} vs ${b}`);}
function test(name,fn){try{fn();results.push({name,status:'pass'});}catch(e){failures.push({name,error:String(e.message||e)});results.push({name,status:'fail'});}}
function reset(){Object.assign(V.S,copy(initial));V.applyModelBase();}
function physical(r,tf=V.S.tf){
  const n=r.nat;
  // the protest-vote slider is the only share outside the named contestants
  if(tf===0)near(n.unallocated,0,1e-12,'no vote outside named contestants without the protest slider');
  check([n.i,n.o,n.t,n.unallocated,n.v].every(Number.isFinite),'finite national values');
  near(n.i+n.o+n.t,1,1e-9,'national shares conserve votes');
  near(n.others.reduce((s,o)=>s+o.share,0)+n.unallocated,n.t,1e-9,'named and unallocated others reconcile');
  near(r.ctyRes.reduce((s,c)=>s+c.tv,0),n.v,1e-5,'county votes reconcile nationally');
  for(const c of r.ctyRes){
    check([c.i,c.o,c.t,c.unallocated,c.to].every(x=>Number.isFinite(x)&&x>=-1e-10&&x<=1+1e-10),c.name+': bounded shares');
    near(c.i+c.o+c.t,1,1e-9,c.name+': shares sum to one');
    near(c.to,c.tv/c.pop,1e-12,c.name+': turnout is vote-weighted');
    near(c.oc.reduce((s,v)=>s+v,0)+c.unallocated*c.tv,c.tfv,1e-5,c.name+': named others and protest vote reconcile');
    check(c.tv<=c.pop+1e-5&&c.tv>=0,c.name+': votes do not exceed register');
  }
  if(r.wardRes.length){
    check(r.wardRes.length===1450,'all wards returned');
    check(r.wardRes.every(w=>[w.inc,w.opp,w.tf,w.to].every(Number.isFinite)&&Math.abs(w.inc+w.opp+w.tf-1)<1e-9),'ward shares reconcile');
    near(r.wardRes.reduce((s,w)=>s+w.voters*w.to,0),n.v,1e-5,'wards reconcile nationally');
  }
  const order=[['inc',n.i],...(n.B?.members.length?[['opp',n.o]]:[]),...n.others.map(o=>[o.key,o.share])].sort((a,b)=>b[1]-a[1]);
  const pair=V.r2pair(n);
  check(pair.a===order[0][0]&&pair.b===(order[1]?.[0]||null),'top two are actual named contestants');
  check(pair.a!=='unallocated'&&pair.b!=='unallocated','the protest vote is not a finalist');
}

reset();
test('Screenshot regression: moving the last tiny outsider does not transfer the entire leakage pool',()=>{
  const cfg=copy(V.S.cfg);
  V.CANDIDATES.forEach(c=>cfg.assign[c.name]=['William Ruto','Oburu Odinga'].includes(c.name)?0:1);
  cfg.assign['Jimi Wanjigi']=-1;
  const solo=V.sim({cfg},false,false,true);
  cfg.assign['Jimi Wanjigi']=1;
  const joined=V.sim({cfg},false,false,true);
  physical(solo);physical(joined);
  // "someone else" goes to third parties up to each one's local base, so the outsider
  // stays near his own level and moving him barely moves team A
  check(solo.nat.others.find(o=>o.name==='Jimi Wanjigi').share<0.01,'tiny outsider must not inherit all leakage');
  check(Math.abs(joined.nat.i-solo.nat.i)<0.005,'moving a tiny outsider changes team A by under half a point');
});

for(const window of ['3m','all'])for(const source of ['validated','all'])for(const register of ['base','august','current','target'])test(`Evidence/register combination ${window}/${source}/${register}`,()=>{
  Object.assign(V.S,{pollWindow:window,pollMode:source,registerMode:register});V.applyModelBase();physical(V.sim({},false,false,true));
  const sum=V.WARDS.reduce((s,w)=>s+w.voters,0),expected={base:22102532,august:25039048,current:25425975,target:28403684}[register];
  near(sum,expected,0,'register scenario reconciles');
  const wt=V.WT.reduce((s,w)=>s+w,0);
  V.CANDIDATES.forEach((c,i)=>near(V.CAND.share[i].reduce((s,p,j)=>s+p*V.WT[j],0)/wt,V.CAND.target[i],0.0002,c.name+': fitted national poll target'));
});

reset();
for(const [key,lo,hi,metric] of [['si',-12,12,'i'],['so',-12,12,'o'],['ub',-30,30,'i'],['uo',-20,20,'t'],['tf',0,20,'t'],['ua',-30,30,'v'],['ys',-5,18,'v']])test(`Slider direction and endpoints: ${key}`,()=>{
  const a=V.sim({[key]:lo},false,false,true),b=V.sim({[key]:hi},false,false,true);
  physical(a,key==='tf'?lo:V.S.tf);physical(b,key==='tf'?hi:V.S.tf);
  check(b.nat[metric]>a.nat[metric],key+': increasing control must increase the specified outcome');
});
test('Youth preference gap has no effect without a youth-turnout change',()=>{
  const a=V.sim({ys:0,yg:0},false,false,false),b=V.sim({ys:0,yg:25},false,false,false);
  near(a.nat.i,b.nat.i,1e-12,'no double-counting baseline youth preference');
  check(V.sim({ys:18,yg:25},false,false,false).nat.i<V.sim({ys:18,yg:0},false,false,false).nat.i,'youth gap affects the changed cohort');
});
for(const region of V.RT_REGIONS)test('Regional turnout isolation: '+region.k,()=>{
  const rt={...V.S.rt,[region.k]:-20},a=V.sim({rt},false,false,true);
  rt[region.k]=20;const b=V.sim({rt},false,false,true);
  const counties=new Set(region.g.flatMap(g=>V.COUNTY_GROUP[g]));
  for(let i=0;i<a.ctyRes.length;i++)if(!counties.has(a.ctyRes[i].name))near(a.ctyRes[i].tv,b.ctyRes[i].tv,1e-8,'unrelated county unchanged');
  check(b.nat.v>a.nat.v,'higher regional turnout raises votes');
});
test('Rift Valley context switch affects only the specified counties',()=>{
  const a=V.sim({reg:{uda:true}},false,false,true),b=V.sim({reg:{uda:false}},false,false,true);
  const names=new Set(['Nandi','Kericho','Bomet','Baringo','Elgeyo/Marakwet','Uasin Gishu','West Pokot']);
  a.ctyRes.forEach((c,i)=>names.has(c.name)?check(b.ctyRes[i].i<c.i,c.name+': switch direction'):near(c.i,b.ctyRes[i].i,1e-12,c.name+': unaffected'));
});
test('Historical poll bias correction applies once',()=>{
  const a=V.sim({pollBias:false},false,false,false),b=V.sim({pollBias:true},false,false,false);
  const tw=r=>100*r.nat.i/(r.nat.i+r.nat.o);
  near(tw(b)-tw(a),V.POLL_ERR.mean,0.35,'correction matches recorded historical mean');
});
test('Off-ticket follow-through respects 0%, default and 100%',()=>{
  for(const prior of [0.3,0.55,0.86]){near(V.offTicketKeep(prior,0),0,0,'zero means none');near(V.offTicketKeep(prior,0.55),prior,1e-12,'default preserves regional prior');near(V.offTicketKeep(prior,1),1,0,'100 means everybody');}
  const cfg=copy(V.S.cfg);cfg.follow=100;cfg.offFollow=100;
  const base=V.sim({cfg},false,false,false).nat;
  for(const route of Object.keys(V.ROUTES)){cfg.route=route;const r=V.sim({cfg},false,false,false).nat;
    near(r.i,base.i,1e-12,'full follow-through leaves nothing for the routing setting ('+route+')');near(r.v,base.v,1e-6,'votes unchanged ('+route+')');}
});
for(const channel of ['home','cross','else','none'])test('Leakage routing endpoint: '+channel,()=>{
  const cfg=copy(V.S.cfg);cfg.follow=50;cfg.offFollow=0;cfg.leak={home:0,cross:0,else:0};if(channel!=='none')cfg.leak[channel]=100;
  const out={};
  for(const route of Object.keys(V.ROUTES)){cfg.route=route;const r=V.sim({cfg},false,false,true);physical(r);out[route]=r.nat;}
  if(channel==='else'||channel==='none'){
    // "someone else" voters reach a candidate or stay home: the more destinations a
    // route allows, the more of them vote
    check(out.all.v>out.third.v&&out.third.v>out.abstain.v,'votes cast rise with the destinations a route allows');
  }else for(const route of ['abstain','all'])near(out[route].i,out.third.i,1e-12,'routing setting is inert when no one chooses someone else ('+route+')');
});
test('Running-mate follow-through is directional for its own team',()=>{
  const cfg=copy(V.S.cfg);cfg.tickets[1].r='Kalonzo Musyoka';cfg.follow=50;const lo=V.sim({cfg},false,false,false);cfg.follow=100;const hi=V.sim({cfg},false,false,false);
  check(hi.nat.o>lo.nat.o,'more of the main challenger running mate follows its team');
});
for(const [id,pick] of Object.entries(V.RM_PICKS).filter(([,p])=>p.team!==1))test('External running-mate option: '+id,()=>{
  const cfg=copy(V.S.cfg);cfg.tickets[0].r=null;const a=V.sim({cfg},false,false,true);
  cfg.tickets[0].r='pick:'+id;const b=V.sim({cfg},false,false,true);physical(b);
  check(b.nat.i>=a.nat.i,'assumed positive running-mate pull raises own team');
  check(V.ticketOf(cfg,0).pick.name===pick.name,'selected running mate resolves correctly');
});
test('Kang’ata is an external Team B option with conservative, conserved share effects',()=>{
  const cfg=copy(V.S.cfg);cfg.tickets[1].r=null;const a=V.sim({cfg},false,false,true);
  cfg.tickets[1].r='pick:kangata';const b=V.sim({cfg},false,false,true);physical(b);
  const pick=V.ticketOf(cfg,1).pick;
  check(pick?.name==='Irungu Kang’ata','Kang’ata resolves outside the polls');
  check(!V.CANDIDATES.some(c=>c.name===pick.name),'no invented polling base');
  check(V.runningMateOptions(1).some(o=>o.r==='pick:kangata'&&o.cur),'report includes current option');
  check(!V.runningMateOptions(0).some(o=>o.r==='pick:kangata'),'not an incumbent option');
  check(b.nat.o>a.nat.o&&b.nat.o-a.nat.o<.01,'positive but under one point nationally');
  near(b.nat.v,a.nat.v,1e-6,'no separate voter pool or turnout uplift');
  for(const [i,c] of a.ctyRes.entries()){
    const expected=((pick.g[V.GROUP_OF[c.name]]||0)+(pick.home[c.name]||0))/100;
    near(b.ctyRes[i].o-c.o,expected,1e-9,c.name+': only the documented incremental assumption');
  }
  delete cfg.tickets[1].r;
  check(V.ticketOf(cfg,1).r==='pick:kangata','implicit Sifuna ticket defaults to Kang’ata');
  cfg.tickets[1].r='Kalonzo Musyoka';
  check(V.ticketOf(cfg,1).r==='Kalonzo Musyoka','explicit alternate remains selectable');
  cfg.tickets[0].r='pick:kangata';
  check(!V.ticketOf(cfg,0).pick,'invalid team assignment rejected');
});
test('Tickets never nominate the same person twice or a missing team member',()=>{
  const cfg=copy(V.S.cfg);cfg.tickets[1]={p:'William Ruto',r:'William Ruto'};
  const t=V.ticketOf(cfg,1);check(t.p!==t.r&&t.members.includes(t.p)&&(!t.r||t.members.includes(t.r)),'invalid ticket falls back to valid distinct members');
});

test('Run-off considers two leading third-party contestants',()=>{
  const pair=V.r2pair({i:0.10,o:0.15,B:{members:[1]},others:[{key:'t2',share:0.4},{key:'t3',share:0.35}],unallocated:0});
  check(pair.a==='t2'&&pair.b==='t3','two others can both qualify');
});
test('A third team can win outright; exactly 50% is not a majority',()=>{
  const make=share=>({nat:{i:1-share,o:0,B:{members:[1]},others:[{idx:0,key:'t2',share}]},ctyRes:Array.from({length:47},()=>({i:1-share,o:0,tv:1,oc:[share]}))});
  check(V.firstRoundWinner(make(0.6))==='t2','third team clears national and county tests');
  check(V.firstRoundWinner(make(0.5))===null,'50% is not over 50%');
  const narrow=make(0.6);narrow.ctyRes.forEach((c,i)=>c.oc[0]=i<23?0.6:0.2);
  check(V.firstRoundWinner(narrow)===null,'national majority alone is insufficient');
});
test('Missing second contestant never creates a fictitious run-off',()=>{
  const nat={i:0.7,o:0,t:0.3,B:{members:[]},others:[],unallocated:0.3};
  check(!V.r2pair(nat).available,'pair is unavailable');check(V.r2sim([],nat).available===false,'run-off reports insufficient line-up');
});
test('An exactly tied run-off does not award victory to the first team',()=>{
  const nat={i:0.5,o:0.5,t:0,A:{members:[0]},B:{members:[1]},others:[]};
  const r=V.r2sim([{name:'Nairobi City',tv:100,iv:50,ov:50,tfv:0,oc:[]}],nat,'spl');
  check(r.winner===null&&r.r2cty[0].r2lead===null,'tie remains unresolved');
});
test('Headline uses the most common outcome even below 50% probability',()=>{
  check(V.mostLikelyOutcome({ro:0.49,outright:{inc:0.30,opp:0.21}}).type==='runoff','49% runoff exceeds either outright outcome');
  check(V.mostLikelyOutcome({ro:0.1,outright:{inc:0.1,opp:0.1,t2:0.7}}).key==='t2','third-team verdict is supported');
});
test('Run-off sensitivities preserve votes and move in the indicated direction',()=>{
  const r=V.sim({},false,false,true),a=V.r2sim(r.ctyRes,r.nat,'toA'),b=V.r2sim(r.ctyRes,r.nat,'toB');
  for(const dir of ['aff','toA','spl','toB']){const ro=V.r2sim(r.ctyRes,r.nat,dir);near(ro.votesA+ro.votesB,r.nat.v,1e-5,'neutral turnout conserves first-round votes');}
  check(a.shareA>b.shareA,'lean-to-leader control moves toward that finalist');
});
test('Monte Carlo outcomes conserve probability, including third-team wins',()=>{
  const cfg=copy(V.S.cfg);V.CANDIDATES.forEach(c=>cfg.assign[c.name]=c.name==='William Ruto'?0:2);cfg.follow=100;cfg.offFollow=100;
  const m=V.mc({cfg},150);
  near(m.iW+m.oW+m.otherW+m.ro+m.unresolved,1,1e-12,'outcomes sum to one');
  check(m.otherW>0,'third-team first-round victories are counted');check(m.failed===0,'no failed draws');
});
test('Research simulations are reproducible and chunk-independent',()=>{
  const a=V.mc({},120),core=V.mcCore({},120);while(!core.step(17)){}
  check(JSON.stringify(a)===JSON.stringify(core.result()),'chunked calculation gives exactly the same results');
  near(Object.values(a.r2Win).reduce((s,v)=>s+v,0)+a.r2Tie,a.ro?1:0,1e-12,'conditional run-off wins and ties conserve probability');
});
test('Scenario presets isolate unrelated sliders and switches but follow Evidence settings',()=>{
  const sc=V.activeScenarios().find(s=>s.id==='s2'),p=V.scenarioParams(sc),a=V.sim(p,false,false,false);
  Object.assign(V.S,{si:12,so:-12,ys:18,yg:25,ub:30,uo:20,ua:-30,reg:{uda:false}});
  const b=V.sim(V.scenarioParams(sc),false,false,false);near(a.nat.i,b.nat.i,1e-12,'preset result does not inherit unrelated live sliders');
  V.S.pollBias=true;
  const c=V.sim(V.scenarioParams(sc),false,false,false);check(c.nat.i>a.nat.i+0.01,'preset applies the Evidence poll-bias setting');reset();
});
test('Test events cannot affect the central scenario while switched off',()=>{
  const a=V.sim({},false,true,false);V.S.shocks=[{cl:'Mt Kenya',si:0.1,eff:1}];V.S.live=false;
  near(V.sim({},false,true,false).nat.i,a.nat.i,1e-12,'off excludes stored shocks');
  V.S.live=true;check(Math.abs(V.sim({},false,true,false).nat.i-a.nat.i)>0.001,'on applies a hypothetical event');
  V.setLive(false);check(V.S.shocks.length===0&&!V.S.live,'switching off clears active event effects');reset();
});
test('Zero undecided share cannot create infinite error parameters',()=>{
  const value=V.UNDECIDED.national,k=V.ERR_SCALE;V.UNDECIDED.national=0;V.setErrorScale(k);check(Number.isFinite(V.UB_SD),'zero pool gives finite shock scale');V.UNDECIDED.national=value;V.setErrorScale(k);
});
test('CSV exports reconcile rows, registers and turnout',()=>{
  const r=V.sim({},false,false,true);V.S.wards=r.wardRes;
  for(const kind of ['county','ward','results2022']){const rows=V.csvRows(kind,r);check(rows.length>1,kind+': data exists');check(rows.every(row=>row.length===rows[0].length),kind+': consistent columns');}
  const rows=V.csvRows('county',r),head=rows[0];
  const votes=head.indexOf('VotesCast'),reg=head.indexOf('RegisteredVoters');
  near(rows.slice(1).reduce((s,row)=>s+row[reg],0),V.WARDS.reduce((s,w)=>s+w.voters,0),0,'CSV register equals the active register scenario');
  near(rows.slice(1).reduce((s,row)=>s+row[votes],0),r.nat.v,24,'rounding-bounded CSV vote total');
});
test('Multi-candidate county closeness uses the top-two gap, excluding the protest vote',()=>{
  const c={i:0.44,o:0.43,t:0.13,tv:100,oc:[1],unallocated:0.12,ls:0.44,cluster:'Test',dq:'high'};
  near(V.countyNamedMargin(c),0.01,1e-12,'44 versus 43 is a one-point lead');
  const third={...c,i:0.2,o:0.19,oc:[45],t:0.61};
  near(V.countyNamedMargin(third),0.25,1e-12,'actual third contestant leads by 25 points');
});
test('Dispute sensitivity scores the Article 138 lines, not county leads',()=>{
  const r=V.sim({},false,false,true),dr=V.disRisk(r.ctyRes,r.nat);
  near(dr.parts.national+dr.parts.edge+dr.parts.runoff,dr.score,1e-9,'score is the sum of its three parts');
  check(dr.score>=0&&dr.score<=100,'score is bounded');
  check(dr.close.every(c=>V.countyNamedMargin(c)<=0.06)&&dr.n===dr.close.length,'close county races are listed for context');
  const x=V.sim({si:(0.5-r.nat.i)*100},false,false,true),dx=V.disRisk(x.ctyRes,x.nat);
  check(dx.leader==='inc'&&dx.parts.national>39,'a leader on 50% scores the full national part');
  check(dx.edge.every(e=>Math.abs(e.share-0.25)<=0.02),'edge counties are within 2 points of 25%');
});
test('National error widens with the days left before election day',()=>{
  V.setHorizon(1);const one=V.NAT_SWING_SD;V.setHorizon(2);const two=V.NAT_SWING_SD;V.setHorizon(null);
  near(two,2*one,1e-15,'national error scales with the horizon factor');
  near(V.HORIZON,Math.min(2,1+V.daysToElection()/200),1e-12,'horizon factor follows the days to 10 Aug 2027');
  check(V.HORIZON>=1&&V.HORIZON<=2,'horizon factor stays between 1 and 2');
});
test('A named run-off pairing reports its own share of runs, not the share of any run-off',()=>{
  const sc=V.activeScenarios().find(s=>s.id==='s3'),p={...V.scenarioParams(sc),so:5};
  V.seedRng('audit-pairing');const m=V.mc(p,400),r=V.sim(p,false,false,false),pr=V.r2pair(r.nat);
  const share=V.runoffPairShare(m,pr),key=[pr.a,pr.b].sort().join('|');
  near(share,m.ro*(m.pairs[key]||0),1e-12,'pairing share comes from the simulated pairing counts');
  check(Object.keys(m.pairs).length>1&&share<m.ro-0.05,'with several pairings the named pair is below the run-off share');
  near(Object.values(m.pairs).reduce((a,b)=>a+b,0),1,1e-9,'pairing shares of the run-off draws add up to one');
  const d=V.mc({},200),dp=V.r2pair(V.sim({},false,false,false).nat);
  if(Object.keys(d.pairs).length===1)near(V.runoffPairShare(d,dp),d.ro,1e-12,'with one pairing the two shares agree');
});
test('A third-force test event never creates protest votes',()=>{
  const cfg=copy(V.S.cfg);V.CANDIDATES.forEach(c=>cfg.assign[c.name]=c.name==='William Ruto'?0:1);
  V.S.shocks=[{cl:'Mt Kenya',tf:0.1,eff:1}];V.S.live=true;
  const r=V.sim({cfg},false,true,false);near(r.nat.unallocated,0,1e-12,'no named third contestant: the event has no effect');
  near(r.nat.i+r.nat.o,1,1e-9,'votes stay with the named teams');reset();
});
test('Report records every numerical setting needed to reproduce the scenario',()=>{
  const s=V.currentScenarioSettings();
  for(const key of ['pollMode','pollWindow','pollWindowUsed','registerMode','pollBias','countyAdjustment','youthPreferenceGap','undecidedBreak','undecidedOthers','undecidedTurnout','regionalTurnout','leak','tickets','configuration','testEvents'])check(key in s,'report setting captured: '+key);
});

// With the protest slider at zero no combination of controls may leave votes outside
// the named contestants, including line-ups where one team holds every vote.
let seed0=20261202;const rnd0=()=>{seed0=(Math.imul(seed0,1664525)+1013904223)>>>0;return seed0/4294967296;};
for(let run=0;run<40;run++)test('Combined controls without the protest slider '+run,()=>{
  const cfg=copy(initial.cfg),solo=run%4===0;cfg.teams=solo?['A','B']:['A','B','C'].slice(0,2+Math.floor(rnd0()*2));
  V.CANDIDATES.forEach(c=>cfg.assign[c.name]=solo?0:c.name==='William Ruto'?0:Math.floor(rnd0()*(cfg.teams.length+1))-1);
  cfg.follow=50+Math.floor(rnd0()*51);cfg.offFollow=Math.floor(rnd0()*101);cfg.route=['third','abstain','all'][run%3];
  const p={cfg,tf:0,si:rnd0()*24-12,so:rnd0()*24-12,ys:rnd0()*23-5,yg:rnd0()*25,ub:rnd0()*60-30,uo:rnd0()*40-20,ua:rnd0()*60-30,
    rt:Object.fromEntries(V.RT_REGIONS.map(r=>[r.k,rnd0()*40-20])),reg:{uda:rnd0()>0.5},pollBias:rnd0()>0.5};
  physical(V.sim(p,false,false,true),0);
});

// Pairwise/end-point combinations: all controls can be valid individually while
// producing impossible totals together. Use a fixed generator for repeatability.
let seed=20261201;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
for(let run=0;run<100;run++)test('Combined control stress case '+run,()=>{
  const cfg=copy(initial.cfg);cfg.teams=['A','B','C','D'].slice(0,2+Math.floor(rnd()*3));
  V.CANDIDATES.forEach(c=>cfg.assign[c.name]=c.name==='William Ruto'?0:Math.floor(rnd()*(cfg.teams.length+1))-1);
  cfg.follow=50+Math.floor(rnd()*51);cfg.offFollow=Math.floor(rnd()*101);cfg.leak={home:Math.floor(rnd()*101),cross:Math.floor(rnd()*101),else:Math.floor(rnd()*101)};
  const p={cfg,tf:rnd()*20,si:rnd()*24-12,so:rnd()*24-12,ys:rnd()*23-5,yg:rnd()*25,ub:rnd()*60-30,uo:rnd()*40-20,ua:rnd()*60-30,rt:Object.fromEntries(V.RT_REGIONS.map(r=>[r.k,rnd()*40-20])),reg:{uda:rnd()>0.5},pollBias:rnd()>0.5};
  physical(V.sim(p,false,false,true),p.tf);
});

const out={status:failures.length?'FAIL':'PASS',cases:results.length,assertions,failures,coverage:results.filter(r=>!r.name.startsWith('Combined control')).map(r=>r.name)};
console.log(JSON.stringify(out,null,2));if(failures.length)process.exitCode=1;
