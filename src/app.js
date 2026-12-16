const $=s=>document.querySelector(s), main=$('#main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORE='bme-pathways-v2';
const fresh=()=>({view:'home',year:'',q:0,ans:QS.map(()=>[]),path:'',chose:false,cmp:'',plan:[],story:{},len:'short',f:{b:'ee',track:'',term:'',q:'',n:8,open:false}});
let S=fresh();
// Kept for this tab only, so a refresh is safe and every new visit starts blank.
try{localStorage.removeItem(STORE);}catch(e){}
try{const o=JSON.parse(sessionStorage.getItem(STORE));if(o&&o.ans&&o.ans.length===QS.length){S={...fresh(),...o,f:fresh().f};S.plan=S.plan.filter(i=>i.own||BY[i.k]);}}catch(e){}
const save=()=>{try{sessionStorage.setItem(STORE,JSON.stringify(S));}catch(e){}};
const finished=()=>S.ans.every(a=>a.length);
const started=()=>S.ans.some(a=>a.length);
const low=k=>PATHS[k].n.toLowerCase();
const jobs=p=>p.roles.map((r,i)=>i&&/^[A-Z][a-z]/.test(r)&&!r.startsWith('PhD')?r[0].toLowerCase()+r.slice(1):r).join(', ');
const path=()=>S.path||(finished()?score(S.ans)[0].k:'');
const VIEWS={quiz:'Questions',paths:'Careers',plan:'Plan',summary:'Summary'};
const TAG={ee:'Engineering',cd:'Cross-Disciplinary',pip:'Practice'};
let two=false;
let toastT,before=null;
// Pass the previous plan to offer Undo with the message.
function say(m,prev){const l=$('#live');before=prev||null;l.innerHTML=`<span>${esc(m)}</span>${prev?'<button data-a="undo">Undo</button>':''}`;clearTimeout(toastT);toastT=setTimeout(()=>{if(l.contains(document.activeElement))return;l.textContent='';before=null;},prev?9000:2600);}
const hush=()=>{$('#live').textContent='';before=null;};
const copyPlan=()=>S.plan.map(i=>({...i}));

// Every career path ranked by share of points, with the one being read highlighted.
function ranked(R,sel){return `<ol class="rank-l">${R.map(r=>`<li><button id="lane-${r.k}" data-a="path" data-v="${r.k}" aria-pressed="${r.k===sel}"><span>${PATHS[r.k].n}</span><b>${r.pct}%</b><i aria-hidden="true">${r.pct?`<u style="width:${r.pct}%"></u>`:""}</i></button></li>`).join('')}</ol>`;}
const actsHTML=()=>`<div class="acts"><button class="btn" id="next" data-a="next" aria-disabled="${!S.ans[S.q].length}">${S.q===QS.length-1?'See your careers':'Next'}</button><button class="txt soft" id="two" data-a="two" aria-pressed="${two}">${two?'Pick just one':'Torn? Pick two'}</button>${two?'<span class="soft small">Your second choice counts for a third</span>':''}</div>`;
function optsHTML(qi){const q=QS[qi],a=S.ans[qi];return `<div class="opts" role="group" aria-label="Answers">${q.o.map((o,i)=>{const r=a.indexOf(i)+1;return `<button class="opt" id="opt-${i}" data-a="pick" data-v="${i}" data-r="${r||''}" aria-pressed="${!!r}"><span>${o[0]}</span>${two&&r?`<span class="rank">${r===1?'First':'Second'}</span>`:''}</button>`;}).join('')}</div>`;}
const rowsOf=ans=>Object.fromEntries(score(ans).map(r=>[r.k,r]));

const V={
home(){const fin=finished(),i=S.q,n=S.ans.filter(a=>a.length).length;
 return `<div class="wrap hero"><div><h1 tabindex="-1">Find a BME career that fits, then plan your depth courses</h1>
 <p class="lead">${fin?'Your answers and plan stay here until you close this tab':'Answer eight quick questions. You get your closest career paths and a draft plan for all 21 depth credits.'}</p>
 ${fin?`<div class="row"><button class="btn" data-a="go" data-v="${S.plan.length?'plan':'paths'}">${S.plan.length?'Open your plan':'See your careers'}</button><button class="txt" data-a="reset">Start over</button></div>`:`${S.ans.some(a=>a.length)?'<button class="txt" data-a="reset">Start over</button>':''}`}</div>
 ${fin?`<section aria-label="Your careers"><h2 class="s">Your closest career paths</h2>${ranked(score(S.ans),score(S.ans)[0].k)}</section>`
 :`<section class="first" aria-label="Question ${i+1}"><div class="prog"><div aria-hidden="true"><i style="width:${(i+1)/QS.length*100}%"></i></div><span>Question ${i+1} of 8</span></div><h2>${QS[i].t}</h2>${optsHTML(i)}${actsHTML()}</section>`}</div>`;},

quiz(){const q=QS[S.q],a=S.ans[S.q];
 return `<div class="wrap quiz"><div class="prog">${S.q?'<button class="txt" data-a="back">Back</button>':''}<div aria-hidden="true"><i style="width:${(S.q+1)/QS.length*100}%"></i></div><span>${S.q+1} of ${QS.length}</span></div>
 <h1 tabindex="-1">${q.t}</h1>${q.c?`<p class="soft">${q.c}</p>`:''}${optsHTML(S.q)}
 ${actsHTML()}</div>`;},

paths(){
 const fin=finished(),R=fin?score(S.ans):KEYS.map(k=>({k,pct:0})),rows=rowsOf(S.ans),sel=path()||'MD',p=PATHS[sel],[a,b]=R,gap=a.pct-b.pct,near=fin&&gap<=8,other=sel===a.k?b.k:a.k;
 const intro=fin?`<h1 tabindex="-1">${near?`It is close between ${low(a.k)} and ${low(b.k)}`:`Your closest match is ${low(a.k)}`}</h1><p class="lede">${near?'Read both before you choose courses':fragile(S.ans)?'Changing one answer could put another path first, so treat this as a starting point':'No single answer would change your top result'}</p>`
  :`<h1 tabindex="-1">Seven career paths from BME</h1><p class="lede">Read about any of them, or answer eight questions to see which fit you</p>`;
 if(S.cmp&&S.cmp!==sel)return `<div class="wrap sec">${compareHTML(sel,S.cmp,fin?rows:null)}</div>`;
 return `<div class="wrap sec">${intro}<div class="split"><section aria-label="Career paths">${fin?ranked(R,sel):`<ol class="rank-l plain">${KEYS.map(k=>`<li><button id="lane-${k}" data-a="path" data-v="${k}" aria-pressed="${k===sel}"><span>${PATHS[k].n}</span></button></li>`).join('')}</ol>`}
 <div class="row under">${fin?`<button class="txt small" data-a="edit" data-v="0">Change your answers</button>`:`<button class="btn" data-a="go" data-v="quiz">${started()?'Continue the questions':'Start the questions'}</button>`}</div></section>
 <article class="detail" id="detail"><h2 id="pathh" tabindex="-1">${p.n}</h2><p class="lede">${p.d}</p>
 <div class="row go"><button class="btn" data-a="planfor" data-v="${sel}">Plan courses for this path</button><button class="txt" data-a="compare" data-v="${sel},${other}">Compare with ${low(other)}</button></div>
 <h3>Jobs to look up</h3><p>${jobs(p)}</p>
 <h3>What to do next</h3><ol class="steps">${S.year?`<li><span>${YEARSTEP[S.year]}</span></li>`:''}${p.steps.map(s=>`<li><span>${s}</span></li>`).join('')}</ol>
 ${fin?`<details><summary>Why it scored ${rows[sel].pct}%</summary><p class="soft small">These answers added the most. The percentage is the share of points this path could have earned, not a prediction of how well you would do.</p>${whyHTML(sel,rows,4)}</details>`:''}
 <details><summary>Skills and BME tracks</summary><dl class="prac">${Object.entries(p.lead).map(([k,t])=>`<div><dt><b>${PRACTICES[k]}</b></dt><dd class="soft">${t}</dd></div>`).join('')}</dl><p class="soft small">From Michigan Engineering’s <a href="${LEAD}" target="_blank" rel="noopener">six leadership practices</a>. Related tracks, all optional: ${p.tracks.map(t=>TRACKS[t]).join(', ')}.</p></details></article></div></div>`;},

plan(){const f=S.f,p=path();
 return `<div class="wrap sec"><div id="top">${planTop()}</div><div id="board">${boardHTML()}</div>
 <details class="add" id="courses"${f.open?' open':''}><summary class="btn alt">${S.plan.length?'Add or swap a course':'Choose courses myself'}</summary><p class="soft small">${p?`Courses for ${low(p)} come first. `:''}All are from the <a href="${GUIDE}" target="_blank" rel="noopener">BME Depth Requirement Guide</a>.</p>
 <div class="tabs" role="group" aria-label="Requirement">${Object.entries(BUCKETS).map(([k,b])=>`<button id="b-${k}" data-a="bucket" data-v="${k}" aria-pressed="${f.b===k}">${b.n}</button>`).join('')}</div>
 <div class="filters"><div><label class="sr" for="fq">Search courses</label><input type="search" id="fq" value="${esc(f.q)}" placeholder="Search by name or number" autocomplete="off"></div>
 <div><label class="sr" for="ft">Track</label><select id="ft"><option value="">Any track</option>${Object.entries(TRACKS).map(([k,n])=>`<option value="${k}"${f.track===k?' selected':''}>${n}</option>`).join('')}</select></div>
 <div><label class="sr" for="fw">Term</label><select id="fw"><option value="">Any term</option><option value="F"${f.term==='F'?' selected':''}>Fall</option><option value="W"${f.term==='W'?' selected':''}>Winter</option></select></div></div>
 <div id="list">${listHTML()}</div>
 <details class="off"><summary>My course is not listed</summary><form id="own" class="own"><div class="field"><label for="oc">Course number</label><input type="text" id="oc" required maxlength="24" placeholder="HMP 200"></div><div class="field"><label for="on">Course name</label><input type="text" id="on" maxlength="80"></div><button class="btn alt">Add</button></form></details></details></div>`;},

story(){const k=path(),ex=k?PATHS[k].ex:['a health problem you care about','describe one thing you did','say what you would do differently now','say what you want to do after graduating'];
 const F=[['topic','I want to work on'],['did','In a project, lab or course, I'],['learned','It taught me'],['next','Next, I want to']];
 return `<div class="wrap sec"><h1 tabindex="-1">Answer “why BME?”</h1><p class="lede">Finish four sentences and edit the draft until it sounds like you</p>
 <div class="story"><form onsubmit="return false">${F.map(([id,l],n)=>`<div class="field"><label for="s-${id}">${l}…</label><textarea id="s-${id}" data-s="${id}" rows="2" maxlength="400" aria-describedby="h-${id}">${esc(S.story[id]||'')}</textarea><p class="small soft" id="h-${id}">For example: ${esc(ex[n])}</p></div>`).join('')}</form>
 <section aria-label="Draft"><div class="tabs" role="group" aria-label="Draft length">${[['short','To say out loud'],['long','For an application']].map(([x,t])=>`<button id="d-${x}" data-a="length" data-v="${x}" aria-pressed="${x===S.len}">${t}</button>`).join('')}</div><p class="said" id="drafts">${draft(S.len)}</p><div class="row"><button class="btn" data-a="go" data-v="summary">Done</button><button class="txt" data-a="copydraft">Copy</button></div></section></div></div>`;},

summary(){const a=audit(S.plan),fin=finished(),R=score(S.ans),k=path(),qs=questions(S.plan,a);
 return `<div class="wrap sec sheet"><div class="sheet-h"><div><h1 tabindex="-1">BME plan for advising</h1><p class="soft" style="margin-top:4px">${[S.year?YEARS[S.year]:'',new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})].filter(Boolean).join(', ')}</p></div>
 <div class="row noprint"><button class="txt" data-a="copysum">Copy as text</button><button class="btn" data-a="print">Print or save as PDF</button></div></div>
 <section class="sheet-g"><div><h2 class="s">Career path</h2>${fin?`<table><tbody>${R.slice(0,3).map(r=>`<tr><td>${PATHS[r.k].n}${r.k===k?' (exploring)':''}</td><td class="num">${r.pct}%</td></tr>`).join('')}</tbody></table>`:`<p>${k?`Exploring ${low(k)}.`:'Not chosen yet.'} <button class="txt noprint" data-a="go" data-v="quiz">${started()?'Finish':'Answer'} the questions</button></p>`}</div>
 <div><h2 class="s">${a.total} of 21 credits planned${Object.keys(BUCKETS).some(a.pending)?', some awaiting approval':''}</h2><table><tbody>${Object.entries(BUCKETS).map(([b,x])=>`<tr><td><i class="dot ${b}" aria-hidden="true"></i>${x.n}${b==='ee'?` <span class="soft">(${a.bme} BIOMEDE, min 6)</span>`:''}</td><td class="num">${a[b]} of ${x.need}</td></tr>`).join('')}</tbody></table></div></section>
 <section><h2 class="s">Courses</h2>${S.plan.length?`<table class="by"><thead><tr><th scope="col">Course</th><th scope="col">Requirement</th><th scope="col">Term</th><th scope="col" class="num">Credits</th></tr></thead><tbody>${sortedPlan().map(i=>{const c=info(i);return `<tr><td><span class="code">${esc(c.c)}</span> ${esc(c.n)}</td><td>${BUCKETS[i.b].n}</td><td>${termName(i.when)}</td><td class="num">${i.cr}${c.cr==null?'*':''}</td></tr>`;}).join('')}</tbody></table>${S.plan.some(i=>info(i).cr==null)?'<p class="small soft" style="margin-top:8px">* Credits entered by hand or assumed. Check them in the course guide.</p>':''}`:'<p>No courses yet. <button class="txt noprint" data-a="go" data-v="plan">Open your plan</button></p>'}</section>
 <section><h2 class="s">Questions to ask</h2><ul class="ask">${qs.map(q=>`<li>${esc(q)}</li>`).join('')||'<li>Does this plan meet every depth requirement?</li>'}</ul></section>
 ${Object.values(S.story).some(v=>v&&v.trim())?`<section><h2 class="s">Why BME</h2><p class="measure">${draft('short',false)}</p><button class="txt noprint" data-a="go" data-v="story">Edit</button></section>`:`<section class="noprint"><h2 class="s">Why BME</h2><p class="soft">Interviewers and advisors often ask. Finish four sentences and get a short answer you can add here.</p><button class="txt" data-a="go" data-v="story">Write my answer</button></section>`}
 <p class="small soft" style="margin-top:32px">Made with an unofficial prototype. Course data was read on ${DATA_DATE}. BME Advising makes the final decision.</p>
 <div class="row noprint" style="margin-top:32px"><a href="${ADVISING}" target="_blank" rel="noopener">Book an advising appointment</a><button class="txt" style="font-weight:400" data-a="reset">Clear everything</button></div></div>`;}
};

function whyHTML(k,rows,n){const w=QS.map((q,i)=>({i,p:rows[k].by[i]})).filter(x=>x.p>=1).sort((x,y)=>y.p-x.p).slice(0,n);
 return w.length?`<ul>${w.map(w=>{const j=S.ans[w.i].find(j=>QS[w.i].o[j][1][k]);return `<li>${QS[w.i].o[j][0]}</li>`;}).join('')}</ul>`:'<p class="soft">None of your answers added much to this direction.</p>';}
function compareHTML(x,y,rows){const both=shared(x,y).filter(c=>c.p!=='Graduate standing');
 const col=k=>{const p=PATHS[k];return `<article><div><h2>${p.n}${rows?` <span class="soft">${rows[k].pct}%</span>`:''}</h2><p class="soft">${p.d}</p></div>
 <div><h3>Jobs to look up</h3><p>${jobs(p)}</p></div><div><h3>A good first step</h3><p>${p.steps[0]}</p></div>
 <div><button class="btn" data-a="planfor" data-v="${k}">Plan for ${low(k)}</button></div></article>`;};
 return `<button class="txt" data-a="choose" data-v="${x}">Back to all careers</button><div class="bar"><h1 id="pathh" tabindex="-1">Side by side</h1><div class="pick"><label for="cmp">Compare with</label><select id="cmp">${KEYS.filter(k=>k!==x).map(k=>`<option value="${k}"${y===k?' selected':''}>${PATHS[k].n}</option>`).join('')}</select></div></div><div class="cmp">${col(x)}${col(y)}</div>
 <h2 class="s" style="margin-top:56px">Courses that suit both</h2><p class="soft">${both.length?'Start here if you are undecided':'These two share no suggested courses. Most BIOMEDE courses still count toward Engineering Expertise either way.'}</p><div style="margin-top:8px">${both.map(bothRow).join('')}</div>`;}
const addBtn=(c,a,inn)=>`<button class="btn alt${inn?' in':''}" id="add-${esc(c.k)}" data-a="${inn?'drop':a}" data-v="${esc(c.k)}" aria-label="${inn?'Remove':'Add'} ${c.c} ${esc(c.n)}">${inn?'Remove':'Add'}</button>`;
const inPlan=c=>S.plan.some(i=>i.k===c.k);
const bothRow=c=>`<div class="course"><div><span class="code">${c.c}</span> ${esc(c.n)}<div class="small soft">${BUCKETS[c.b[0]].n}${c.cr!=null?`, ${c.cr} ${c.cr===1?'credit':'credits'}`:''}</div></div>${addBtn(c,'addto',inPlan(c))}</div>`;

const blkId=k=>'blk-'+esc(k).replace(/[^\w.-]/g,'_');
function startHTML(note){const k=path();return `<h1 tabindex="-1">${k?'What year are you?':'Start your plan'}</h1><p class="lede">${note}</p>
 <div class="pathline"><label for="sd">Career path</label><select id="sd"><option value="">Choose one</option>${KEYS.map(x=>`<option value="${x}"${x===k?' selected':''}>${PATHS[x].n}</option>`).join('')}</select></div>
 <p class="yl" id="yl">Your year</p><div class="years" role="group" aria-labelledby="yl">${Object.entries(YEARS).map(([y,n])=>`<button class="opt" data-a="draft" data-v="${y}">${n}</button>`).join('')}</div>`;}
// The one thing to do next, in words, above the credit check.
function planTop(){const a=audit(S.plan),left=21-a.total,k=path();
 if(!S.plan.length)return startHTML('You get a draft that covers all 21 depth credits, and you can change anything in it');
 const chk=S.plan.filter(needs).length;
 return `<div class="sheet-h"><div><h1 tabindex="-1">${left?`${a.total} of 21 credits planned`:'Your plan covers all 21 credits'}</h1><p class="lede">${left?'Fill the rest with suggestions, or add courses yourself':chk?`${chk} ${chk===1?'course needs':'courses need'} a closer look. Select ${chk===1?'it':'one'} to see why.`:'Select a course to move or remove it'}</p></div>
 <div class="row"><button class="txt" data-a="clear">Start over</button>${left?`<button class="btn" data-a="fill">Fill the last ${left}</button>`:'<button class="btn" data-a="go" data-v="summary">See the summary</button>'}</div></div><section class="need" aria-label="Credit check">${auditHTML()}</section>`;}
const needs=i=>i.when!=='taken'&&warnings(i,S.plan).length;
function boardHTML(){if(!S.plan.length)return '';
 const T=terms(),used=S.plan.map(i=>i.when),sched=[...new Set(used.filter(w=>w&&w!=='taken'))].sort((a,b)=>rank(a)-rank(b));
 const all=[...new Set([...T.map(t=>t.id),...sched])].sort((a,b)=>rank(a)-rank(b));
 const mid=sched.length?all.filter(t=>rank(t)>=rank(sched[0])&&rank(t)<=rank(sched.at(-1))):[];
 const lanes=[...(used.includes('')?['']:[]),...(used.includes('taken')?['taken']:[]),...mid];
 return `<h2 class="sr" tabindex="-1">Courses by term</h2><div class="lanes" style="--n:${lanes.length}">${lanes.map(t=>{const l=S.plan.filter(i=>i.when===t),n=l.reduce((x,i)=>x+i.cr,0);
 return `<section class="lane" aria-label="${termName(t)}"><h3>${termName(t)}<span>${n?`${n} cr`:''}</span></h3>${l.map(i=>{const c=info(i);return `<button class="blk" id="${blkId(i.k)}" data-a="show" data-v="${esc(i.k)}" aria-haspopup="dialog"><b>${esc(c.c)}</b><span>${esc(c.n)}</span><small><i class="${i.b}">${TAG[i.b]}</i>${i.cr} cr</small>${needs(i)?'<em>Needs a look</em>':''}</button>`;}).join('')}${t&&t!=='taken'&&n>12?'<p class="small">That is a lot of depth courses for one term.</p>':''}</section>`;}).join('')}</div>`;}

function auditHTML(){const a=audit(S.plan);
 const msg={ee:a.ok.ee?'Covered':a.bme<6?`Needs ${6-a.bme} more BIOMEDE credits, 300-level or higher`:'BIOMEDE minimum met',
  cd:a.spill?`Includes ${Math.min(a.spill,Math.max(0,6-Math.min(6,a.cdRaw)))||0} extra Engineering Expertise credits`:a.ok.cd?'Covered':'200-level or higher',
  pip:a.ok.pip?'Covered':'A registered hands-on course'};
 if(a.spill&&a.cdRaw>=6)msg.cd='Covered';
 for(const b in BUCKETS)if(a.ok[b]&&a.pending(b))msg[b]='Covered if advising approves';
 return Object.entries(BUCKETS).map(([k,b])=>`<div><h2 class="s">${b.n}<span>${a[k]} of ${b.need}</span></h2><div class="meter" aria-hidden="true"><i class="${k}" style="--w:${a[k]/b.need*100}%"></i></div><p>${msg[k]}${a.done[k]?`. ${a.done[k]} already taken`:''}</p></div>`).join('');}

function matches(){const f=S.f,q=f.q.trim().toLowerCase().replace(/\bbme\b/,'biomede'),p=path(),sg=p?PATHS[p].s:[];
 return COURSES.filter(c=>c.b.includes(f.b)&&(!f.track||c.t.includes(f.track))&&(!f.term||c.w.includes(f.term))&&(!q||(c.c+' '+c.n+' '+(c.al||[]).join(' ')).toLowerCase().includes(q)))
 .map((c,i)=>({c,i,s:sg.includes(c.k)&&!(f.b==='cd'&&isBME(c)&&c.b.includes('ee'))?sg.indexOf(c.k):(f.b==='ee'&&!c.w.length?2000:1000)})).sort((x,y)=>x.s-y.s||x.i-y.i).map(x=>({...x.c,sug:x.s<1000}));}
const offered=c=>c.w.length===2?'Fall and winter':c.w[0]==='F'?'Fall':c.w[0]==='W'?'Winter':'';
function listHTML(){const f=S.f,l=matches(),n=f.n;
 const key=f.q.trim().toUpperCase().replace(/\s+/g,' '),no=Object.keys(DENIED).find(d=>key&&(d===key||d.replace(' ','')===key.replace(' ','')));
 const nn=no?`<p class="empty"><span class="flag">${no} is not approved</span> for ${DENIED[no]}.</p>`:'';
 if(!l.length)return nn||`<p class="empty">No approved ${BUCKETS[f.b].n} course matches. Try another requirement above, clear a filter, or add the course as unlisted and ask for pre-approval.</p>`;
 return nn+`<p class="sr" role="status">${l.length} ${l.length===1?'course':'courses'}</p>`+l.slice(0,n).map(c=>{
 const meta=[c.cr!=null?c.cr+(c.cr===1?' credit':' credits'):'Credits not listed',offered(c)||(c.b.includes('ee')&&c.k!=='BIOMEDE 452'?'no term listed':''),c.p?`requires ${c.p}`:''].filter(Boolean).join(', ');
 return `<div class="course"><div><span class="code">${c.c}</span> ${esc(c.n)}<div class="small soft">${meta}${c.x?`. ${c.x}`:''}</div></div>${addBtn(c,'add',inPlan(c))}</div>`;}).join('')+(l.length>n?`<button class="btn alt more" id="more" data-a="more">Show more of ${l.length}</button>`:'');}
const ORDER=()=>['taken',...terms().map(t=>t.id)];
const sortedPlan=()=>{const o=ORDER(),r=i=>{const x=o.indexOf(i.when);return x<0?99:x;};return S.plan.slice().sort((a,b)=>r(a)-r(b));};
function editHTML(k){const i=S.plan.find(x=>x.k===k),c=info(i),T=terms(),w=warnings(i,S.plan),max=k==='BIOMEDE 452'?2:k==='MDP'&&i.b==='pip'?3:6,known=T.some(t=>t.id===i.when)||i.when==='taken'||!i.when;
 if(c.cr==null&&!c.own)w.push('The guide gives no credit count, so this starts at 3. Correct it here.');
 return `<h2 id="ed-h">${esc(c.c)}</h2><p>${esc(c.n)}</p><p class="soft small" style="margin-top:4px">${[offered(c)&&`Offered ${offered(c).toLowerCase()}`,c.p&&`Requires ${c.p}`,c.al&&`Also listed as ${c.al.join(', ')}`].filter(Boolean).join('. ')}</p>
 <div class="grid"><div class="field"><label for="e-when">Term</label><select id="e-when" data-e="when"><option value="">Not scheduled</option><option value="taken"${i.when==='taken'?' selected':''}>Already taken</option>${known?'':`<option value="${esc(i.when)}" selected>${esc(termName(i.when))}</option>`}${T.map(t=>`<option value="${t.id}"${i.when===t.id?' selected':''}>${t.n}</option>`).join('')}</select></div>
 <div class="field"><label for="e-cr">Credits</label><input type="number" id="e-cr" data-e="cr" min="0.5" max="${max}" step="0.5" value="${i.cr}"></div>
 ${c.b.length>1?`<div class="field wide"><label for="e-b">Counts as</label><select id="e-b" data-e="b">${c.b.map(y=>`<option value="${y}"${y===i.b?' selected':''}>${BUCKETS[y].n}</option>`).join('')}</select></div>`:''}</div>
 ${w.length?`<div class="notes">${w.map(t=>`<p>${t}</p>`).join('')}</div>`:''}<div class="row"><button class="txt" data-a="remove">Remove</button><button class="btn" data-a="close">Done</button></div>`;}

const names=l=>{const n=l.map(i=>{const c=info(i);return c.n?`${c.n} (${c.c})`:c.c;});return n.length<2?n.join(''):n.length===2?n.join(' and '):n.slice(0,-1).join(', ')+' and '+n.at(-1);};
function draft(kind,marks=true){
 const gap=t=>marks?`<span class="gap">[${t}]</span>`:'______';
 const v=(id,t)=>{let x=(S.story[id]||'').trim().replace(/[.\s]+$/,'');return x?esc(x):gap(t);};
 const pk=b=>S.plan.filter(i=>i.b===b),split=l=>[l.filter(i=>i.when==='taken'),l.filter(i=>i.when!=='taken')];
 const [et,ep]=split(pk('ee')),cd=pk('cd'),[ct,cp]=split(cd),[pt,pp]=split(pk('pip'));
 const s=[`I chose biomedical engineering because I want to work on ${v('topic','a problem you care about')}.`];
 const cap=kind==='short'?2:4;
 const list=(t,p,tail,lead='')=>{const a=t.slice(0,cap),b=p.slice(0,Math.max(0,cap-a.length));const r=[];if(a.length)r.push(`${lead}I took ${esc(names(a))}${tail}.`);if(b.length)r.push(`${a.length?'':lead}I ${a.length?'also plan':'plan'} to take ${esc(names(b))}${a.length?'':tail}.`);return r;};
 if(et.length+ep.length)s.push(...list(et,ep,' to learn the engineering behind it'));else s.push(`I picked ${gap('two or three courses from your plan')} to learn the engineering behind it.`);
 if(kind==='long'&&cd.length)s.push(...list(ct,cp,'','Alongside that, '));
 if(kind==='long'&&pt.length+pp.length)s.push(...list(pt,pp,'','For hands-on experience, '));
 s.push(`In a recent project, I ${v('did','one thing you did')}.`,`It taught me ${v('learned','what changed in how you work')}.`,`Next, I want to ${v('next','your next step')}.`);
 return s.join(' ');}
const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent;};
async function copy(t){try{await navigator.clipboard.writeText(t);say('Copied');}catch(e){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){}a.remove();say(ok?'Copied':'Your browser blocked copying. Select the text and copy it yourself.');}}
function summaryText(){const a=audit(S.plan),L=['BME plan to bring to advising',''];
 if(finished())L.push('Career paths: '+score(S.ans).slice(0,3).map(r=>`${PATHS[r.k].n} ${r.pct}%`).join('; '));
 L.push(`Credits planned: ${a.total} of 21`);
 for(const b in BUCKETS){L.push('',`${BUCKETS[b].n}: ${a[b]} of ${BUCKETS[b].need}`);S.plan.filter(i=>i.b===b).forEach(i=>{const c=info(i);L.push(`- ${c.c} ${c.n}, ${i.cr} credits${c.cr==null?' (unconfirmed)':''}, ${termName(i.when).toLowerCase().replace(/^(fall|winter)/,m=>m[0].toUpperCase()+m.slice(1))}`);});}
 L.push('','Questions to ask');questions(S.plan,a).forEach(q=>L.push('- '+q));return L.join('\n');}

// Each step opens once the one before it is done. Returns what is still missing, or '' when open.
function locked(v){if(v==='home'||v==='quiz')return '';if(!finished())return 'Answer all eight questions first';if(v==='paths')return '';
 if(!S.chose&&!S.plan.length)return 'Choose a career path first';return v!=='plan'&&!S.plan.length?'Add courses to your plan first':'';}
function nav(){const v=S.view==='story'?'summary':S.view;$('#nav').innerHTML=Object.entries(VIEWS).map(([k,n],i)=>{const why=locked(k);return `<button data-a="go" data-v="${k}"${v===k?' aria-current="page"':''}${why?` aria-disabled="true" title="${why}"`:''}><span${{quiz:finished(),paths:S.chose||S.plan.length,plan:S.plan.length&&audit(S.plan).total===21}[k]?' class="done"':''}>${i+1}</span>${n}</button>`;}).join('');}
function render(focus){if(!V[S.view]||locked(S.view))S.view='home';main.innerHTML=V[S.view]();nav();save();
 if(focus==='top'){scrollTo(0,0);const h=main.querySelector('[tabindex="-1"]');if(h)h.focus({preventScroll:true});$('#nav [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});}
 else if(focus)document.getElementById(focus)?.focus({preventScroll:true});}
function go(v){const why=locked(v);if(why){say(why);return;}two=false;hush();S.view=v;if((v==='quiz'||v==='home')&&!finished()){const i=S.ans.findIndex(a=>!a.length);S.q=i;}two=S.ans[S.q].length===2;render('top');}
function refreshPlan(focus){if(S.view!=='plan'){const y=scrollY;render(focus);scrollTo(0,y);return;}
 const el=$('#courses');el.querySelector('summary').textContent=S.plan.length?'Add or swap a course':'Choose courses myself';const y=el.getBoundingClientRect().top;$('#top').innerHTML=planTop();$('#board').innerHTML=boardHTML();
 $('#list').innerHTML=listHTML();nav();if(y<innerHeight/2)scrollBy(0,el.getBoundingClientRect().top-y);save();if(focus)document.getElementById(focus)?.focus({preventScroll:true});}
const ed=$('#ed');let edK='';
ed.addEventListener('close',()=>{document.getElementById(blkId(edK))?.focus();});

const A={
 go,
 // Choosing only selects. Next is always what moves on.
 pick(v){v=+v;const a=S.ans[S.q],i=a.indexOf(v);S.path='';
  if(i>=0)a.splice(i,1);else if(!two)S.ans[S.q]=[v];else if(a.length<2)a.push(v);else a[1]=v;
  const y=scrollY;render('opt-'+v);scrollTo(0,y);},
 two(){two=!two;if(!two)S.ans[S.q].length=Math.min(1,S.ans[S.q].length);render('two');},
 show1(){two=S.ans[S.q].length===2;render('top');},
 next(){if(!S.ans[S.q].length){say('Choose an answer first');return;}S.view='quiz';if(S.q<QS.length-1){S.q++;A.show1();}else{const i=S.ans.findIndex(a=>!a.length);if(i>=0){S.q=i;A.show1();say('This question still needs an answer');return;}two=false;S.view='paths';S.cmp='';render('top');}},
 back(){S.q--;A.show1();},
 edit(v){S.q=+v;S.view='quiz';A.show1();},
 path(v){S.path=v;S.cmp='';if(S.view!=='paths'){S.view='paths';render('top');return;}const y=scrollY;render('lane-'+v);scrollTo(0,y);const h=$('#pathh');if(h.getBoundingClientRect().top>innerHeight*.75){h.scrollIntoView();h.focus({preventScroll:true});}},
 planfor(v){S.path=v;S.chose=true;S.cmp='';S.view='plan';S.f.track='';render('top');},
 draft(y){const k=$('#sd')?$('#sd').value:path();if(!k){$('#sd').focus();say('Choose a career path first');return;}const prev=copyPlan();S.path=k;S.year=y;S.plan=draftPlan(prev,k,y);const n=S.plan.length-prev.length;S.f.open=false;render('top');say(`${n} ${n===1?'course':'courses'} added`,prev);},
 fill(){if(path()&&S.year)A.draft(S.year);else{const b=$('#top');b.innerHTML=startHTML('We keep your courses and fill in the rest');b.querySelector('h1').focus();}},
 bucket(v){S.f.b=v;S.f.n=8;const y=scrollY;render('b-'+v);scrollTo(0,y);},
 more(){const n=S.f.n;S.f.n+=16;refreshPlan();document.querySelectorAll('#list .course button')[n]?.focus();},
 add(k,b){const c=BY[k];S.plan.push({k,b:b||S.f.b,cr:c.cr??3,when:''});if(S.year)schedule(S.plan,S.year,new Date(),k);const w=S.plan.at(-1).when;refreshPlan('add-'+k);say(`${c.c} added${w?` to ${termName(w)}`:''}`);},
 drop(k){const i=S.plan.findIndex(x=>x.k===k);if(i<0)return;const c=info(S.plan[i]),prev=copyPlan();S.plan.splice(i,1);refreshPlan('add-'+k);say(`${c.c} removed`,prev);},
 addto(k){A.add(k,BY[k].b[0]);},
 undo(){if(!before)return;S.plan=before;before=null;refreshPlan();say('Undone');},
 show(k){edK=k;ed.innerHTML=editHTML(k);ed.showModal();},
 close(){ed.close();},
 remove(){const k=edK;ed.close();A.drop(k);$('#board h2')?.focus({preventScroll:true});},
 clear(){const prev=copyPlan();S.plan=[];refreshPlan();scrollTo(0,0);$('main h1').focus({preventScroll:true});say('Plan cleared',prev);},
 length(v){S.len=v;render('d-'+v);},
 compare(v){[S.path,S.cmp]=v.split(',');render('top');},
 choose(v){S.path=v;S.cmp='';render('top');},
 copydraft(){copy(plain(draft(S.len)));},copysum(){copy(summaryText());},print(){window.print();},
 reset(){if(confirm('Clear your answers, course plan and story? You cannot undo this.')){S=fresh();render('top');}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.v);else if(e.target===ed)ed.close();});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='cmp'){S.cmp=t.value;const y=scrollY;render('cmp');scrollTo(0,y);}
 if(t.id==='sd'&&t.value){S.path=t.value;S.f.n=8;$('#list').innerHTML=listHTML();save();}
 if(t.id==='ft'||t.id==='fw'){S.f[t.id==='ft'?'track':'term']=t.value;S.f.n=8;$('#list').innerHTML=listHTML();}
 if(t.dataset.e){hush();const i=S.plan.find(x=>x.k===edK);let v=t.value;if(t.dataset.e==='cr'){v=Math.round(parseFloat(v)*2)/2;v=Math.min(+t.max,Math.max(.5,v||.5));}i[t.dataset.e]=v;if(i.k==='MDP'&&i.b==='pip')i.cr=Math.min(3,i.cr);refreshPlan();ed.innerHTML=editHTML(edK);document.getElementById(t.id)?.focus();}
});
document.addEventListener('keydown',e=>{if(S.view==='quiz'&&/^[1-5]$/.test(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&QS[S.q].o[e.key-1])A.pick(e.key-1);});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='fq'){S.f.q=t.value;S.f.n=8;$('#list').innerHTML=listHTML();}if(t.dataset.s){S.story[t.dataset.s]=t.value;$('#drafts').innerHTML=draft(S.len);save();}});
document.addEventListener('submit',e=>{
 if(e.target.id!=='own')return;e.preventDefault();const c=$('#oc').value.trim().toUpperCase(),n=$('#on').value.trim();if(!c)return;
 const hit=COURSES.find(x=>(x.c===c||(x.al||[]).includes(c))&&x.b.includes(S.f.b));
 if(hit){S.f.q=c;render('fq');say(`${c} is on the approved list`);return;}
 const k='own:'+c;if(S.plan.some(i=>i.k===k)){say(`${c} is already in your plan`);return;}
 S.plan.push({k,own:1,c,n,b:S.f.b,cr:3,when:''});e.target.reset();refreshPlan();say(`${c} added`);});
document.addEventListener('toggle',e=>{if(e.target.id==='courses')S.f.open=e.target.open;},true);
render();
