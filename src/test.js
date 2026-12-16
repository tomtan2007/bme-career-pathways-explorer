// node test.js
const fs=require('fs'),assert=require('assert'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const X=new Function(`const COURSES=${r('courses.json')};${r('content.js')}${r('logic.js')};return{COURSES,QS,PATHS,KEYS,BY,MAX,TRACKS,PRACTICES,DENIED,score,fragile,audit,warnings,terms,questions,codes,late,termWindow,draftPlan,schedule,shared,info}`)();
const it=(k,b,cr,when='')=>({k,b,cr:cr??X.BY[k].cr??3,when});
for(const k of X.KEYS){const p=X.PATHS[k];
  p.s.forEach(c=>assert(X.BY[c],`${k}: ${c} not in guide`));p.tracks.forEach(t=>assert(X.TRACKS[t]));Object.keys(p.lead).forEach(t=>assert(X.PRACTICES[t]));
  // each direction's suggestions must be enough to finish all three buckets
  const left=p.s.slice(),plan=[];for(const b of['pip','ee','cd']){for(const c of left.slice()){if(X.audit(plan).ok[b])break;if(X.BY[c].b.includes(b)&&!(b==='pip'&&X.BY[c].b.includes('ee')&&c!=='BIOMEDE 490')){plan.push(it(c,b));left.splice(left.indexOf(c),1);}}}
  const a=X.audit(plan);assert(a.ok.ee&&a.ok.cd&&a.ok.pip,k+JSON.stringify(a));}
for(const d in X.DENIED)assert(!X.BY[d]||d==='STATS 250');
// scoring: every direction can win; a second choice never pushes a score over 100
const win={};for(let n=0;n<5**8;n+=7){let x=n;const s=X.score(X.QS.map(()=>{const a=[x%5];x=x/5|0;return a;}));win[s[0].k]=(win[s[0].k]||0)+1;assert(s[0].pct<=100);}
assert.equal(Object.keys(win).length,7);console.log('share of first places',Object.fromEntries(Object.entries(win).map(([k,v])=>[k,(v/(5**8/7)*100).toFixed(1)+'%'])));
assert.equal(X.score(X.QS.map(()=>[0,1])).length,7);
// audit rules
let a=X.audit([it('BIOMEDE 331','ee'),it('CHE 342','ee'),it('CHE 343','ee'),it('EECS 445','ee')]);
assert.deepEqual([a.ee,a.bme,a.spill,a.cd,a.ok.ee],[10,4,6,6,false]); // 12 non-BIOMEDE credits: only 6 fit, 6 spill over
a=X.audit([it('BIOMEDE 331','ee'),it('BIOMEDE 332','ee'),it('BIOMEDE 311','ee'),it('BIOMEDE 417','ee')]);
assert.deepEqual([a.ee,a.spill,a.cd],[12,4,4]);
a=X.audit([it('BIOMEDE 500','cd'),it('BIOMEDE 550','cd')]);assert.equal(a.cd,1); // seminar cap
a=X.audit([it('BIOMEDE 331','ee',4,'taken'),it('BIOMEDE 332','ee')]);assert.deepEqual([a.ee,a.done.ee],[8,4]);
let p=[it('BIOMEDE 331','ee'),it('CHE 341','ee')];assert(X.warnings(p[1],p).some(w=>/cannot be combined/.test(w)));
assert.equal(X.audit(p).ee,4);assert(X.audit([it('BIOMEDE 490','pip',3)]).pending('pip'));
assert(X.warnings(it('BIOMEDE 331','ee',4,'W2027'),[]).some(w=>/fall only/.test(w)));assert(!X.warnings(it('BIOMEDE 331','ee',4,'F2027'),[]).length);
assert(X.warnings(it('BIOMEDE 537','ee'),[]).some(w=>/graduate standing/.test(w)));
assert.deepEqual(X.terms(new Date(2026,11,15)).slice(0,3).map(t=>t.id),['W2027','F2027','W2028']);assert.equal(X.terms(new Date(2027,2,1))[0].id,'F2027');
assert.deepEqual(X.codes('BIOMEDE 211, 231 and 241; MATH 215 or 285'),['BIOMEDE 211','BIOMEDE 231','BIOMEDE 241','MATH 215','MATH 285']);
p=[it('BIOMEDE 332','ee',4,'F2027'),it('BIOMEDE 456','ee',3,'W2027')];assert.deepEqual(X.late(p[1],p),['BIOMEDE 332']);p[1].when='W2028';assert(!X.late(p[1],p).length);
const dec=new Date(2026,11,15);{const q=[it('BIOMEDE 332','ee',4,''),it('BIOMEDE 331','ee',4,'')];X.schedule(q,'soph',dec,'BIOMEDE 331');assert.equal(q[0].when,'');assert.equal(q[1].when[0],'F');}assert.deepEqual(X.termWindow('soph',dec).map(t=>t.id),['F2027','W2028','F2028','W2029']);
assert.deepEqual(X.termWindow('upper',dec).map(t=>t.id),['W2027','F2027','W2028']);assert.equal(X.termWindow('first',dec)[0].id,'F2028');
// every draft covers all 21 credits, schedules every course in a term it runs, and raises no avoidable warning
for(const now of[dec,new Date(2027,2,1),new Date(2027,8,10)])for(const k of X.KEYS)for(const y of['first','soph','upper']){
  for(const start of[[],[it('BIOMEDE 331','ee',4,'taken')],[it('CHE 341','ee'),it('EECS 280','cd')]]){
  const d=X.draftPlan(start,k,y,now),a=X.audit(d),id=[k,y,now.getMonth(),start.length].join();
  assert(a.total===21,id+JSON.stringify(a));assert.equal(new Set(d.map(i=>i.k)).size,d.length);
  d.forEach(i=>{assert(i.when,id+' unscheduled '+i.k);const w=X.warnings(i,d).filter(w=>!/Needs approval|committee/.test(w));assert(!w.length||start.some(s=>s.k===i.k),id+i.k+w);});
  }}
console.log('all checks passed,',X.COURSES.length,'courses');
