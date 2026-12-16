// Pure logic: scoring and the depth audit. No DOM access, so test.js can run it in Node.
const MAX=Object.fromEntries(KEYS.map(k=>[k,QS.reduce((a,q)=>a+Math.max(...q.o.map(o=>o[1][k]||0)),0)]));
// ans[i] is [first, second]; a second choice splits the question two thirds to one third.
function pointsFor(qi,a,k){
  if(!a||!a.length)return 0;
  const v=i=>QS[qi].o[i][1][k]||0;
  return a.length===1?v(a[0]):v(a[0])*2/3+v(a[1])/3;
}
function score(ans){
  return KEYS.map(k=>{
    const by=QS.map((_,i)=>pointsFor(i,ans[i],k)), sum=by.reduce((x,y)=>x+y,0);
    return{k,by,sum,pct:Math.round(sum/MAX[k]*100),raw:sum/MAX[k]};
  }).sort((a,b)=>b.raw-a.raw);
}
// How many questions could move a different direction into first place if answered differently?
function fragile(ans){
  const top=score(ans)[0].k;
  return QS.reduce((n,q,i)=>n+(q.o.some((_,j)=>{const t=ans.slice();t[i]=[j];return score(t)[0].k!==top;})?1:0),0);
}
const BY=Object.fromEntries(COURSES.map(c=>[c.k,c]));
const isBME=c=>c.c.startsWith('BIOMEDE');
const SEMINAR=['BIOMEDE 500','BIOMEDE 550'];
const CLASH=[['BIOMEDE 331','CHE 341'],['BIOMEDE 487','CHE 696 Applied Data Science for Engineers']];
const info=it=>it.own?{k:it.k,c:it.c,n:it.n,b:['ee','cd','pip'],t:[],w:[],own:1}:BY[it.k];
// An item counts as done when its term is "taken".
function tally(all){
  // Of two courses that cannot be combined, only the first one added counts.
  const plan=all.filter((i,n)=>!CLASH.some(p=>p.includes(i.k)&&all.slice(0,n).some(x=>x.k!==i.k&&p.includes(x.k))));
  const of=b=>plan.filter(i=>i.b===b), sum=(l)=>l.reduce((a,i)=>a+i.cr,0);
  const ee=of('ee'), bme=sum(ee.filter(i=>isBME(info(i)))), other=sum(ee)-bme;
  // At least 6 of the 12 must be BIOMEDE, so at most 6 other credits can sit in this bucket.
  const eeN=Math.min(12,bme+Math.min(other,6)), spill=bme+other-eeN;
  const cd=of('cd'), sem=sum(cd.filter(i=>SEMINAR.includes(i.k))), cdRaw=sum(cd)-sem+Math.min(sem,1);
  return{ee:eeN,bme,spill,sem,cd:Math.min(6,cdRaw+spill),cdRaw,pip:Math.min(3,sum(of('pip')))};
}
function audit(plan){
  const all=tally(plan), done=tally(plan.filter(i=>i.when==='taken'));
  return{...all,done,pending:b=>plan.some(i=>i.b===b&&i.when!=='taken'&&(info(i).own||info(i).ap)),total:all.ee+all.cd+all.pip,ok:{ee:all.ee>=12,cd:all.cd>=6,pip:all.pip>=3}};
}
function terms(now=new Date()){
  // Next eight fall and winter terms, starting with the one after today.
  const out=[];let y=now.getFullYear(),s=now.getMonth()>=8?'W':'F';if(s==='W')y++;
  for(let i=0;i<8;i++){out.push({id:s+y,n:(s==='W'?'Winter ':'Fall ')+y});if(s==='W')s='F';else{s='W';y++;}}
  return out;
}
const termName=id=>id==='taken'?'Already taken':id?({W:'Winter ',F:'Fall '}[id[0]]+id.slice(1)):'Not scheduled';
function warnings(it,plan){
  const c=info(it),w=[];
  if(c.own)w.push('Not on the approved list. Get pre-approval from BME Advising before you enroll.');
  if(it.when!=='taken'){
    if(c.ap)w.push(it.k==='MFG 504'?'The committee reviews this after the class ends.':'Needs approval from BME Advising.');
    if(c.b.includes('ee')&&!c.w.length&&!c.own&&c.k!=='BIOMEDE 452')w.push('The guide lists no term for this course. Ask whether it will run.');
    else if(it.when&&c.w.length&&!c.w.includes(it.when[0]))w.push(`The guide lists this for ${c.w[0]==='W'?'winter':'fall'} only.`);
    if(c.p==='Graduate standing')w.push('The bulletin requires graduate standing. Ask whether undergraduates can enroll.');
  }
  for(const n of late(it,plan))w.push(`The bulletin lists ${n} as a prerequisite, but your plan has it in the same term or later.`);
  for(const p of CLASH)if(p.includes(it.k)&&plan.some(x=>x.k!==it.k&&p.includes(x.k)))w.push('You have also added a course that cannot be combined with this one. Only the first one added counts here.');
  return w;
}
function questions(plan,a){
  const q=[],add=(re,t)=>{const l=plan.filter(re).map(i=>info(i).c);if(l.length)q.push(t(l.join(', ')));};
  add(i=>i.own,l=>`Can you pre-approve ${l}? It is not on the Depth Requirement Guide.`);
  add(i=>info(i).ap,l=>`What approval do I need for ${l}, and by when?`);
  add(i=>warnings(i,[]).some(w=>w.includes('no term')),l=>`Will ${l} be offered before I graduate?`);
  add(i=>i.when!=='taken'&&info(i).p==='Graduate standing',l=>`Can an undergraduate enroll in ${l}?`);
  add(i=>i.when!=='taken'&&info(i).p&&info(i).p!=='Graduate standing',l=>`Will I have the prerequisites in time for ${l}?`);
  add(i=>info(i).cr==null&&!info(i).own,l=>`How many credits will ${l} carry?`);
  add(i=>i.b==='ee'&&info(i).al&&isBME(info(i)),l=>`If I enroll in ${l} under another department’s number, does it still count toward the 6 BIOMEDE credits?`);
  if(a.spill)q.push(`I have ${a.spill} Engineering Expertise ${a.spill===1?'credit':'credits'} beyond what that bucket can hold. Will ${a.spill===1?'it':'they'} count as Cross-Disciplinary?`);
  if(plan.some(i=>CLASH.some(p=>p.includes(i.k)&&plan.some(x=>x.k!==i.k&&p.includes(x.k)))))q.push('Two courses in my plan cannot be combined. Which should I keep?');
  for(const b in BUCKETS)if(!a.ok[b]){const n=BUCKETS[b].need-a[b];q.push(`What would you suggest for my last ${n===1?'':n+' '}${BUCKETS[b].n} ${n===1?'credit':'credits'}?`);}
  return q;
}

// Course numbers named in a prerequisite line. "BIOMEDE 211, 231 and 241" carries the department forward.
// Alternatives in brackets, such as "(or EECS 280)", are left out because the student may not need them.
function codes(p){let d='';return [...(p||'').replace(/\(or[^)]*\)/g,'').matchAll(/([A-Z]{2,})\s(\d{3})|\b(\d{3})\b/g)].map(m=>{if(m[1])d=m[1];return d+' '+(m[2]||m[3]);});}
const rank=id=>id==='taken'?0:+id.slice(1)*2+(id[0]==='F'?1:0);
// Prerequisites that are in the plan but scheduled too late for this course.
function late(it,plan){
  const c=info(it);if(!c.p||!it.when||it.when==='taken')return [];
  const own=codes(c.p),same=/alongside/.test(c.p);
  return plan.filter(x=>x.when&&x.when!=='taken'&&own.includes(info(x).c)&&(rank(x.when)>rank(it.when)||(!same&&x.when===it.when))).map(x=>info(x).c);
}
// Terms a student in this year would normally use for depth courses, assuming four years and a winter graduation.
function termWindow(year,now=new Date()){
  const ay=now.getMonth()>=8?now.getFullYear():now.getFullYear()-1;
  const end=rank('W'+(ay+{first:4,soph:3,upper:2}[year])),from={first:rank('F'+(ay+2)),soph:rank('F'+(ay+1)),upper:0}[year];
  return terms(now).filter(t=>rank(t.id)>=from&&rank(t.id)<=end);
}
// Left out of drafts: each needs a prerequisite from outside the usual BME sequence, or another course first.
const SKIP=['BIOMEDE 410','BIOMEDE 510','BIOMEDE 517','BIOMEDE 524','BIOMEDE 527','BIOMEDE 452','EECS 216','EECS 281','EECS 351','EECS 441','EECS 445','MECHENG 350','CHE 341','CHE 342','CHE 343'];
const FIRST={'BIOMEDE 456':'BIOMEDE 332','IOE 436':'IOE 333'};
const SENIOR=c=>/senior|BIOMEDE 418|221 and 418/i.test(c.p||'');
// Add suggested courses until every requirement is covered, then give unscheduled courses a term.
function draftPlan(plan,path,year,now=new Date()){
  const out=plan.map(i=>({...i})),P=PATHS[path],has=k=>out.some(i=>i.k===k);
  const sug=P.s.map(k=>BY[k]),more=COURSES.filter(c=>isBME(c)&&c.b.includes('ee')&&c.cr!=null&&!c.ap&&!P.s.includes(c.k)).sort((a,b)=>b.t.some(t=>P.tracks.includes(t))-a.t.some(t=>P.tracks.includes(t)));
  const fits=(c,b)=>!has(c.k)&&c.b.includes(b)&&c.p!=='Graduate standing'&&!SKIP.includes(c.k)&&!SEMINAR.includes(c.k)&&!(FIRST[c.k]&&!has(FIRST[c.k]))&&!CLASH.some(p=>p.includes(c.k)&&p.some(has))&&!(c.b.includes('ee')&&!c.w.length&&c.k!=='BIOMEDE 490');
  const add=(c,b)=>out.push({k:c.k,b,cr:c.cr??3,when:''});
  const fill=(b,pool)=>{for(const c of pool){const a=audit(out);if(a.ok[b])return;
    if(!fits(c,b))continue;
    if(b==='ee'&&!isBME(c)&&a.ee-a.bme>=6)continue;
    add(c,b);}};
  fill('pip',[...sug.filter(c=>!c.b.includes('ee')||c.k==='BIOMEDE 490'),BY['BIOMEDE 490']]);
  fill('ee',[...sug.filter(c=>!c.ap),...more]);
  fill('cd',[...sug.filter(c=>!c.b.includes('ee')&&!c.ap),...sug.filter(c=>!c.ap),...more]);
  return schedule(out,year,now);
}
// Give unscheduled courses (or just the one named) a term they run in, after their prerequisites.
function schedule(out,year,now=new Date(),only){
  const win=termWindow(year,now),load=id=>out.reduce((n,i)=>n+(i.when===id?i.cr:0),0);
  const depth=(i,n=0)=>n>5?n:Math.max(n,...out.filter(x=>x!==i&&codes(info(i).p).includes(info(x).c)).map(x=>depth(x,n+1)));
  for(const i of out.filter(i=>!i.when&&(!only||i.k===only)).sort((a,b)=>depth(a)-depth(b)||info(b).w.length%2-info(a).w.length%2)){
    const c=info(i),pre=out.filter(x=>x!==i&&x.when&&codes(c.p).includes(info(x).c)).map(x=>rank(x.when));
    const fit=win.filter((t,n)=>(!c.w.length||c.w.includes(t.id[0]))&&(!SENIOR(c)||n>=win.length-2)&&pre.every(r=>r<rank(t.id)));
    if(fit.length)i.when=fit.reduce((a,t)=>load(t.id)<load(a.id)?t:a).id;
  }
  return out;
}
// Courses suggested for both directions.
const shared=(a,b)=>PATHS[a].s.filter(k=>PATHS[b].s.includes(k)).map(k=>BY[k]);
