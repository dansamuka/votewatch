#!/usr/bin/env node
// Sync fresh national presidential-preference polls from the upstream evidence ledger.
// Source governance decides eligibility; this script never promotes unverified polls.
import fs from 'node:fs';
import path from 'node:path';
const base='https://raw.githubusercontent.com/dansamuka/kenya-election-intelligence-engine/main/data/foundation/';
const sourceDir=process.argv.includes('--source-dir')?process.argv[process.argv.indexOf('--source-dir')+1]:null;
if(process.argv.includes('--source-dir')&&!sourceDir)throw new Error('--source-dir requires an upstream foundation directory');
const read=async filename=>{
  if(sourceDir)return JSON.parse(fs.readFileSync(path.join(sourceDir,filename),'utf8'));
  const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),25000);
  try{const res=await fetch(base+filename,{signal:ctrl.signal,headers:{'Accept':'application/json'}});
    if(!res.ok)throw new Error(filename+': HTTP '+res.status);
    return await res.json();
  }finally{clearTimeout(t);}
};
const [polls,results,validatedAverages,allAverages,validatedHistory,allHistory]=await Promise.all([
 read('polls_normalized.json'),read('poll_results_long.json'),
 read('../model/polling_average.json'),read('../model/polling_average_all.json'),
 read('../model/polling_average_history.json'),read('../model/polling_average_all_history.json')
]);
if(!Array.isArray(polls)||!Array.isArray(results)||polls.length===0)throw new Error('Invalid upstream evidence');
const perId=new Map();
for(const r of results){
 if(r.metric!=='percentage'||!Number.isFinite(Number(r.value)))continue;
 const x=perId.get(r.poll_id)||{};x[r.candidate]=Number(r.value);perId.set(r.poll_id,x);
}
const file='data/context.js';let src=fs.readFileSync(file,'utf8');
const begin=src.indexOf('const POLLS=['),end=src.indexOf('\n];',begin);
if(begin<0||end<0)throw new Error('POLLS array markers missing');
// Keep every previously curated record (including methodology-held records).
const currentBlock=src.slice(begin,end+3);
const evaluate=new Function(currentBlock+';return POLLS;');
const existing=evaluate();
const supported=new Set(['preferred_presidential_aspirant','preferred_presidential_candidate','presidential_preference','presidential_preference_reported']);
let added=0,updated=0,held=0;
// Polls are dated in Kenyan time (UTC+3 all year); a UTC date would skip a poll
// released on the evening of its publication day until the next run.
const today=new Date(Date.now()+3*3600e3).toISOString().slice(0,10);
// Rows dated before this were curated by hand when the sync started; upstream rows that
// old are matched and refreshed, but never added as new records.
const SYNC_FROM='2026-10-03';
for(const p of polls){
 if(!supported.has(p.poll_type))continue;
 if(String(p.geography||'').toLowerCase()!=='kenya')continue;
 if(p.compatible_group&&!String(p.compatible_group).startsWith('presidential_horse_race'))continue;
 if(!/^\d{4}-\d\d-\d\d$/.test(p.date)||p.date>today)continue;
 const votes=perId.get(p.poll_id);
 if(!votes||Object.keys(votes).length<2)continue;
 // Match on the upstream poll id, so a corrected date updates the record instead of
 // adding a duplicate; rows not yet carrying an id fall back to date and pollster.
 let index=existing.findIndex(x=>x.uid===p.poll_id);
 if(index<0)index=existing.findIndex(x=>!x.uid&&x.date===p.date&&x.pollster===p.pollster);
 if(index<0&&p.date<SYNC_FROM)continue;
 // Update existing records too: upstream methodology reviews must reach the model.
 // Preserve separately curated display metadata while refreshing authoritative fields.
 const eligible=p.model_eligible===true;
 const row={...(index<0?{}:existing[index]),uid:p.poll_id,date:p.date,field:p.fieldwork_dates||'not disclosed',pollster:p.pollster,
   n:Number.isFinite(Number(p.sample_size))&&Number(p.sample_size)>0?Number(p.sample_size):null,
   eligible,url:p.source_url||'',r:votes};
 if(!eligible)row.review=p.methodology_status||'Not approved for central estimate';
 else delete row.review;
 // Keep non-candidate responses as metadata, never as candidate vote shares.
 const undecided=Number(p.response_categories?.Undecided);
 if(p.response_categories?.Undecided!=null&&Number.isFinite(undecided))row.undecided=undecided;
 const other=Number(p.response_categories?.['Other candidates']);
 if(p.response_categories?.['Other candidates']!=null&&Number.isFinite(other))row.other=other;
 for(const [source,key] of [['No response','didNotSay'],['Did not say','didNotSay'],['None','none'],['None / would not vote','none']]){
   if(p.response_categories?.[source]!=null)row[key]=Number(p.response_categories[source]);
 }
 // Fields corrected here against the publisher's release (listed in a row's keep) are
 // not overwritten until the upstream ledger carries the same correction.
 if(index>=0)for(const k of existing[index].keep||[]){if(k in existing[index])row[k]=existing[index][k];else delete row[k];}
 if(index<0){existing.push(row);added++;if(!eligible)held++;}
 else if(JSON.stringify(existing[index])!==JSON.stringify(row)){existing[index]=row;updated++;}
}
const margins=rows=>Object.fromEntries(rows.filter(r=>r.poll_type==='presidential_horse_race'&&Number.isFinite(r.uncertainty_margin)).map(r=>[r.candidate,r.uncertainty_margin]));
const uncertainty='const POLL_UNCERTAINTY='+JSON.stringify({recent:{validated:margins(validatedAverages),all:margins(allAverages)},history:{validated:margins(validatedHistory),all:margins(allHistory)}})+';';
if(!src.includes('const POLL_UNCERTAINTY='))throw new Error('Uncertainty marker missing');
const uncertaintyChanged=!src.includes(uncertainty);
if(added===0&&updated===0&&!uncertaintyChanged){console.log('Poll sync: no new or revised supported national presidential polls');process.exit(0);}
existing.sort((a,b)=>b.date.localeCompare(a.date));
const latest=existing[0].date;
const body='const POLLS=[\n'+existing.map(x=>'  '+JSON.stringify(x)).join(',\n')+'\n];';
src=src.slice(0,begin)+body+src.slice(end+3);
src=src.replace(/const CTX_AS_OF='\d{4}-\d\d-\d\d';/,"const CTX_AS_OF='"+latest+"';");
src=src.replace(/const POLL_UNCERTAINTY=.*;/,uncertainty);
fs.writeFileSync(file,src);
console.log('Poll sync: added '+added+' national polls; updated '+updated+'; '+held+' new methodology-held; latest '+latest);
