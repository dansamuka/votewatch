// Exercise review updates, response categories, future exclusion, idempotency,
// matching by upstream poll id and locally kept corrections.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'votewatch-poll-sync-'));
try{
  fs.mkdirSync(path.join(tmp,'data/foundation'),{recursive:true});
  fs.mkdirSync(path.join(tmp,'data/model'));
  const row={date:'2026-11-27',pollster:'Stats Kenya',n:1203,eligible:false,url:'old',r:{'William Ruto':27.4,'Edwin Sifuna':19.6}};
  fs.writeFileSync(path.join(tmp,'data/context.js'),"const CTX_AS_OF='2026-11-27';\nconst POLLS=[\n"+JSON.stringify(row)+"\n];\nconst POLL_UNCERTAINTY={};\n");
  const polls=[{poll_id:'reviewed',...row,poll_type:'preferred_presidential_candidate',geography:'Kenya',model_eligible:true,source_url:'https://example.org/reviewed',sample_size:1203,response_categories:{'No response':1,Undecided:7}},
    {poll_id:'future',...row,date:'2099-11-30',poll_type:'preferred_presidential_candidate',geography:'Kenya',model_eligible:true}];
  fs.writeFileSync(path.join(tmp,'data/foundation/polls_normalized.json'),JSON.stringify(polls));
  fs.writeFileSync(path.join(tmp,'data/foundation/poll_results_long.json'),JSON.stringify(polls.flatMap(p=>Object.entries(p.r).map(([candidate,value])=>({poll_id:p.poll_id,candidate,value,metric:'percentage'})))));
  for(const name of ['polling_average','polling_average_all','polling_average_history','polling_average_all_history'])fs.writeFileSync(path.join(tmp,'data/model/'+name+'.json'),JSON.stringify([{poll_type:'presidential_horse_race',candidate:'William Ruto',uncertainty_margin:3.5}]));
  // fileURLToPath, not URL.pathname, which gives /C:/... on Windows
  const script=fileURLToPath(new URL('./sync-polls.mjs',import.meta.url));
  const run=()=>execFileSync(process.execPath,[script,'--source-dir',path.join(tmp,'data/foundation')],{cwd:tmp,encoding:'utf8'});
  run();const first=fs.readFileSync(path.join(tmp,'data/context.js'),'utf8');
  const rows=new Function(first+';return POLLS;')();
  assert.equal(rows.length,1);assert.equal(rows[0].eligible,true);assert.equal(rows[0].didNotSay,1);assert.equal(rows[0].undecided,7);
  assert.equal(rows[0].url,'https://example.org/reviewed');
  run();assert.equal(fs.readFileSync(path.join(tmp,'data/context.js'),'utf8'),first);
  assert.equal(rows[0].uid,'reviewed');
  // a date corrected upstream updates the same record instead of adding a duplicate
  const write=list=>{fs.writeFileSync(path.join(tmp,'data/foundation/polls_normalized.json'),JSON.stringify(list));
    fs.writeFileSync(path.join(tmp,'data/foundation/poll_results_long.json'),JSON.stringify(list.flatMap(p=>Object.entries(p.r).map(([candidate,value])=>({poll_id:p.poll_id,candidate,value,metric:'percentage'})))));};
  polls[0]={...polls[0],date:'2026-11-26'};write(polls);run();
  let now=new Function(fs.readFileSync(path.join(tmp,'data/context.js'),'utf8')+';return POLLS;')();
  assert.equal(now.length,1);assert.equal(now[0].date,'2026-11-26');
  // fields corrected locally and listed in keep survive later syncs
  const ctx=fs.readFileSync(path.join(tmp,'data/context.js'),'utf8').replace('"date":"2026-11-26"','"date":"2026-11-25","keep":["date","r"]').replace('"Edwin Sifuna":19.6','"Edwin Sifuna":21');
  fs.writeFileSync(path.join(tmp,'data/context.js'),ctx);
  polls[0]={...polls[0],sample_size:1300};write(polls);run();
  now=new Function(fs.readFileSync(path.join(tmp,'data/context.js'),'utf8')+';return POLLS;')();
  assert.equal(now.length,1);assert.equal(now[0].date,'2026-11-25');assert.equal(now[0].r['Edwin Sifuna'],21);assert.equal(now[0].n,1300);
  console.log('Poll sync regression checks: PASS');
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
