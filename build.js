const fs=require('fs'),path=require('path'),T=require('./content.js'),PG=require('./pages.js'),MT=require('./methods.js'),DIFF=require('./code/difficulty.json'),CO=require('./code/companies.json');
const PAT=Object.fromEntries(T.map(t=>[t.id,require('./patterns/'+t.id+'.js')]));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const md=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
const byId=Object.fromEntries(T.map(t=>[t.id,t]));
const KW=new Set('int long double char bool void auto const unsigned return if else for while do struct class public private new delete using true false nullptr continue break operator size_t explicit default virtual override final noexcept namespace enum constexpr consteval mutable typename template static inline protected switch case decltype static_assert this concept requires try catch throw'.split(' '));
const hl=s=>s.replace(/(\/\/.*$)|(\/\*.*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|([A-Za-z_]\w*)|([\s\S])/gm,(m,c,c2,q,w)=>c||c2?`<i>${esc(m)}</i>`:q?`<q>${esc(m)}</q>`:w&&KW.has(w)?`<b>${m}</b>`:esc(m));

const headerOf=require('./headers.js');
const own=new Set(['ssize','erase_if','erase']);              // come with the container's own header
const strip=c=>c.replace(/("(?:\\.|[^"\\\n])*")|\/\/.*$/gm,(m,q)=>q?'""':'');
const used=c=>[...new Set([...strip(c).matchAll(/std::(?:ranges::)?(\w+)/g)].map(m=>m[1]))];
const heads=c=>{const m={};for(const t of new Set(strip(c).match(/(?<![\w:])u?int(8|16|32|64)_t\b/g)))(m.cstdint??=[]).push(t);for(const n of used(c)){if(own.has(n)||n=='ranges')continue;const h=headerOf(n);if(!h)throw Error('no header for std::'+n);(m[h]??=[]).push(n)}
 if(/<=>/.test(strip(c)))m.compare=['operator<=>'];return m};
const inc=c=>Object.keys(heads(c)).sort().map(h=>`#include <${h}>`).join('\n');
function regions(id){const out=[];let cur=null,inMain=false;
 for(const l of fs.readFileSync(path.join(__dirname,'code',id+'.cpp'),'utf8').split('\n')){
  if(/^int main\(/.test(l))inMain=true;
  const m=l.match(/^\/\/@ (\w+) ?(?:(\d+)\| ?)?(.*)$/);
  if(m){if(m[1]=='end'){out.push(cur);cur=null}else cur={kind:m[1],ord:m[2]?+m[2]:99,title:m[3],top:!inMain,parts:[{text:[],code:[]}]};continue}
  if(!cur)continue;
  let p=cur.parts.at(-1);
  if(l.startsWith('//: ')){if(p.code.some(x=>x.trim()))cur.parts.push(p={text:[],code:[]});else if(p.text.length&&cur.parts.length>1)cur.parts.at(-2).text.push(...p.text.splice(0));p.text.push(l.slice(4))}else p.code.push(l)}
 for(const r of out){r.parts.forEach(p=>p.code=p.code.join('\n').replace(/^\n+|\s+$/g,''));
  // text with no code of its own belongs to the previous part
  r.parts=r.parts.filter((p,i)=>{if(p.code)return true;if(i)r.parts[i-1].text.push(...p.text);return false});
  r.code=r.parts.map(p=>p.code).join('\n');r.inc=inc(r.code)}
 return out}

// Method reference tables (methods.js)
const mOwner={};for(const[pid,ps]of Object.entries(MT.place))for(const[k]of ps)mOwner[k]??=pid;
for(const k of Object.keys(MT.M))if(!mOwner[k])throw Error('table not placed: '+k);
const mUsed=new Set();
const mcode=k=>MT.M[k].ctx+'\n'+MT.M[k].rows.map(r=>r[0]).join(';\n');
const mhdr=k=>{const t=MT.M[k],hs=new Set(Object.keys(heads(t.rows.map(r=>r[0]).join(';\n')))),own=headerOf(t.title.replace(/^std::/,''));if(own)hs.add(own);return [...hs].sort().map(h=>`#include <${h}>`).join('  ')};
const mtable=(pid,k)=>{const t=MT.M[k];return `<div class="mref hit" id="${pid}-m-${k}"><h3>Key methods: ${md('`'+t.title+'`')}</h3><p class="legend">${md(t.legend)} <span class="minc">${esc(mhdr(k))}</span></p><div class="tscroll">${table(['Call','What it does','Returns','Time'],t.rows.map(([c,d,r,o])=>[`<code>${hl(c)}</code>`,md(d),r?md(r):'',esc(o)]),'lite mtab')}</div></div>`};
const mt=(pid,title)=>(MT.place[pid]||[]).filter(([k,f])=>title.startsWith(f)).map(([k])=>{mUsed.add(pid+k);return mtable(pid,k)}).join('');
const alsoP=pid=>(MT.also[pid]||[]).length?`<p class="also">Method tables for the other structures used here: ${MT.also[pid].map(k=>`<a href="#${mOwner[k]}-m-${k}">${md('`'+MT.M[k].title+'`')}</a>`).join(', ')}.</p>`:'';

// Practice tables (code/practice.json): every topic's problems, sorted by difficulty
const PR=require('./code/practice.json');
const PLAN=require('./code/plan.json');
const weekOf={};PLAN.weeks.forEach((w,i)=>w.topics.forEach(t=>weekOf[t]=i+1));
for(const t of T){const l=PLAN.picks[t.id];if(!l||l.length!=7||!weekOf[t.id])throw Error('plan: need 7 problems and a week for '+t.id);
  for(const s of l){const p=PR[t.id].find(x=>x.slug==s);if(!p)throw Error('plan: '+s+' is not in '+t.id);if(p.prem)throw Error('plan: premium problem '+s)}}
const inPlan=(tid,slug)=>PLAN.picks[tid].includes(slug);
const where={};for(const[tid,ps]of Object.entries(PR))for(const p of ps)(where[p.slug]??=[]).push({tid,p});
const AVS=new Set(['Waymo','Zoox','Cruise','Aurora','Nuro','Applied Intuition','Wayve','Motional']);
const cos=slug=>CO[slug]||[];
const coTip=([c,f,src])=>src?`${c}: ${src}`:`${c}: tagged in LeetCode's company lists, relative frequency ${f} out of 100`;
const coChips=slug=>cos(slug).map(x=>`<i class="co${AVS.has(x[0])?' av':''}" title="${esc(coTip(x))}">${esc(x[0])}</i>`).join('');
const coTok=slug=>{const v=cos(slug);return [v.some(x=>AVS.has(x[0]))?'av':'',v.some(x=>!AVS.has(x[0]))?'big':'',...v.map(x=>x[0].replace(/ /g,'-'))].filter(Boolean).join(' ')};
const plink=(slug,own)=>{const w=where[slug];if(!w)throw Error('no practice problem '+slug);const x=w.find(y=>y.tid==own)||w[0];return `<a class="plink" href="#p-${x.tid}-${slug}" data-pslug="${slug}">${inPlan(x.tid,slug)?'<span class="star" title="In your 3-week plan">★</span>':''}${esc(x.p.name)} ${chip(x.p.d)}</a>`};
const tryLinks=(slugs,own)=>slugs&&slugs.length?`<p class="try"><span>Practice</span>${slugs.map(s=>plink(s,own)).join('')}</p>`:'';
const ptable=t=>{const pl=PLAN.picks[t.id],ps=[...PR[t.id]].sort((x,y)=>pl.includes(y.slug)-pl.includes(x.slug)),cnt=d=>ps.filter(p=>p.d==d).length,nPl=d=>pl.filter(s=>PR[t.id].find(p=>p.slug==s).d==d).length;
  const tag=p=>[p.nc150?'NeetCode 150':'',p.b75?'Blind 75':'',p.prem?'Premium':''].filter(Boolean).map(x=>`<i class="tag${x=='Premium'?' prem':''}">${x}</i>`).join('');
  const nAv=ps.filter(p=>coTok(p.slug).split(' ').includes('av')).length,nBig=ps.filter(p=>coTok(p.slug).split(' ').includes('big')).length;
  const names=[...new Set(ps.flatMap(p=>cos(p.slug).map(x=>x[0])))].sort((a,b)=>(AVS.has(b)-AVS.has(a))||a.localeCompare(b));
  const filter=nAv+nBig?`<label>Asked at <select class="cofilter" aria-label="Filter by company"><option value="">All problems</option><option value="plan">3-week plan (7)</option>${nAv?`<option value="av">AV and robotics (${nAv})</option>`:''}${nBig?`<option value="big">Big tech (${nBig})</option>`:''}${names.map(c=>`<option value="${c.replace(/ /g,'-')}">${esc(c)} (${ps.filter(p=>cos(p.slug).some(x=>x[0]==c)).length})</option>`).join('')}</select></label><span class="cocount"></span>`:'';
  const planSum=['Easy','Medium','Hard'].filter(d=>nPl(d)).map(d=>`${nPl(d)} ${d}`).join(', ');
  return `<p class="planlead"><span class="plan">Week ${weekOf[t.id]}</span> The highlighted rows are your 3-week plan for this topic: ${planSum}, picked first from NeetCode 150 and Blind 75${PR[t.id].filter(p=>pl.includes(p.slug)&&!p.nc150&&!p.b75).length?' and, for the rest, from problems that have been reported at autonomous-driving companies':''}.${nPl('Easy')<3?` This topic has only ${PR[t.id].filter(p=>p.d=='Easy').length} Easy problem${PR[t.id].filter(p=>p.d=='Easy').length==1?'':'s'} outside Premium, so the plan fills the gap with harder ones.`:''} Premium problems are never in the plan. See the <a href="#guide-plan">full plan</a>.</p>
<details class="pnoteabout"><summary>About the company labels</summary><p>A label means the problem has been reported at that company. Teal labels are autonomous-driving and robotics companies: Waymo, Zoox, Cruise, Aurora, Nuro, Applied Intuition and Wayve. Grey labels are big tech: Google, Meta, Amazon, Apple, Microsoft and Netflix. The data comes from LeetCode's company tags as collected by <a href="https://github.com/liquidslr/leetcode-company-wise-problems">a public dataset</a>, so it is crowd-sourced and approximate. Every tagged problem is shown for the AV companies, whose lists are short. A big-tech label needs a relative frequency of at least 60 out of 100 for that company. There is no tag data for Motional, and Wayve labels come from a candidate's published write-up. Interviews change with the team and the year, so use the labels to set priorities, not to predict. <a href="#guide-av">What candidates report about these interviews</a>.</p></details>
<div class="ptop" data-topic="${t.id}"><p class="pstat"><b class="pcount">0 of ${ps.length} done</b><span>${['Easy','Medium','Hard'].map(d=>`${cnt(d)} ${d}`).join(' · ')}</span><b class="plancount" title="Problems highlighted in this table">Plan: 0 of 7 done</b><label><input type="checkbox" class="hidedone"> Hide done</label>${filter}</p><p class="psave" role="status">Loading your progress…</p></div>
<div class="tscroll"><table class="ptab"><thead><tr><th scope="col">Done</th><th scope="col">Problem</th><th scope="col">Level</th><th scope="col">Tags</th><th scope="col">Your notes</th></tr></thead><tbody>${['Easy','Medium','Hard'].map(d=>cnt(d)?`<tr class="pgrp"><th colspan="5" scope="rowgroup">${chip(d)} ${cnt(d)} ${cnt(d)==1?"problem":"problems"}</th></tr>`+ps.filter(p=>p.d==d).map(p=>`<tr id="p-${t.id}-${p.slug}" data-slug="${p.slug}" data-co="${coTok(p.slug)}${pl.includes(p.slug)?' plan':''}"${pl.includes(p.slug)?' class="focus"':''}><td class="pc"><input type="checkbox" class="pdone" aria-label="Done: ${esc(p.name)}" disabled></td><td class="pp">${lc(p.slug,p.name)}${pl.includes(p.slug)?`<i class="plan">Plan · Week ${weekOf[t.id]}</i>`:''}</td><td class="pl">${chip(d)}</td><td class="pw">${tag(p)}${coChips(p.slug)}</td><td class="pt"><textarea class="pnote" rows="2" aria-label="Notes: ${esc(p.name)}" placeholder="Add a note" maxlength="2000" disabled></textarea></td></tr>`).join(''):'').join('')}</tbody></table></div>`};
let n=0;
const block=(r,lead='')=>{const copy=(r.inc?r.inc+'\n\n':'')+r.code;
 const pre=(c,i)=>`<pre tabindex="0"><code>${i==0&&r.inc?`<span class="inc">${hl(r.inc)}</span>\n\n`:''}${hl(c)}</code></pre>`;
 const plain=r.parts.every(p=>!p.text.length);
 return `<div class="blk${plain?' plain':''}"><button type="button" class="copy" data-c="${esc(copy)}">Copy</button>${r.parts.map((p,i)=>`<div class="row">${p.text.length?`<div class="say">${p.text.map(x=>`<p>${md(x)}</p>`).join('')}</div>`:''}${pre(p.code,i)}</div>`).join('')}</div>`};
const blk=(id,r,pre='')=>`<article class="hit" id="${id}-${++n}"><h3>${pre}${md(r.title)}</h3>${block(r)}</article>`;
const tips=(id,a,links=[],own=id)=>`<ul class="tips">${a.map(([b,d],i)=>`<li class="hit" id="${id}-${++n}"><h3>${md(b)}</h3><p>${md(d)}</p>${tryLinks(links[i],own)}</li>`).join('')}</ul>`;
// Tips and patterns tab: the concept first, then one card per pattern, each explained before its details
const figure=require('./diagrams.js');
const patCard=(t,p,R,id)=>{const r=p.code&&R.find(x=>x.kind=='pattern'&&x.title==p.code);if(p.code&&!r)throw Error(t.id+': no pattern region '+p.code);
  if(!p.idea)throw Error(t.id+': '+p.name+': no idea text');
  return `<div class="pat hit" id="${id}"><h3>${md(p.name)}</h3><p class="idea">${md(p.idea)}</p>${p.fig?figure(p.fig):''}<dl><dt>When to use it</dt><dd><p>${md(p.when)}</p></dd><dt>How it goes</dt><dd><ol>${p.how.map(x=>`<li>${md(x)}</li>`).join('')}</ol></dd><dt>Why it works</dt><dd><p>${md(p.why)}</p></dd><dt>Watch out for</dt><dd><p>${md(p.watch)}</p></dd><dt>Cost</dt><dd><p>${md(p.cost)}</p></dd></dl>${r?blk(t.id,r,'Example in C++: '):''}${tryLinks(p.problems,t.id)}</div>`};
const patTab=(t,R)=>{const P=PAT[t.id];
  const used=new Set(P.patterns.map(p=>p.code).filter(Boolean));for(const r of R)if(r.kind=='pattern'&&!used.has(r.title))throw Error(t.id+': pattern region not attached: '+r.title);
  if(P.tips.length!=t.tips.length)throw Error(t.id+': tips and tip links differ in length');
  if(!P.concept)throw Error(t.id+': no concept');
  const ids=P.patterns.map(()=>`${t.id}-${++n}`);
  return `<div class="concept hit" id="${t.id}-concept"><h2>The idea</h2>${P.concept.text.map(x=>`<p>${md(x)}</p>`).join('')}${figure(P.concept.fig)}</div>
<h2>The patterns</h2><p class="pintro">${md(P.intro)}</p><ul class="patlist">${P.patterns.map((p,i)=>`<li><a href="#${ids[i]}">${md(p.name)}</a></li>`).join('')}</ul><h3 class="big">Reach for this topic when you see</h3><ul class="sig">${t.signals.map(s=>`<li>${md(s)}</li>`).join('')}</ul>${P.patterns.map((p,i)=>patCard(t,p,R,ids[i])).join('')}<h3 class="big">Tips</h3>${tips(t.id,t.tips,P.tips)}`};
const table=(h,rows,cls='')=>`<table class="${cls}"><thead><tr>${h.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const link=id=>`<a href="#${id}">${esc(byId[id].name)}</a>`;
const lc=(s,x)=>`<a href="https://leetcode.com/problems/${s}/">${esc(x)}</a>`;
const headers=(id,R,sfx='',what='topic')=>{const m=heads(R.map(r=>r.code).join('\n'));for(const r of R)for(const h of Object.keys(heads(r.code)))if(!m[h])throw Error(id+' list misses '+h);
 return `<div class="hit" id="${id}-includes${sfx}"><h3>Includes for this ${what}</h3><ul class="incs">${Object.keys(m).sort().map(h=>`<li><code>#include &lt;${h}&gt;</code><span>${m[h].map(x=>x.startsWith('op')?`<code>${esc(x)}</code>`:`<code>std::${x}</code>`).join(', ')}</span></li>`).join('')}</ul></div>`};
const BN=Object.fromEntries(fs.readFileSync(path.join(__dirname,'code','bench.txt'),'utf8').trim().split('\n').map(l=>{const [id,w,a,b]=l.split('|');return [id,{w,a:+a,b:+b}]}));
const dur=u=>u<.1?'under 0.1 µs':u<10?u.toFixed(1)+' µs':u<1000?Math.round(u)+' µs':u<1e4?(u/1000).toFixed(1)+' ms':Math.round(u/1000)+' ms';
const round=x=>{const p=10**Math.max(0,Math.floor(Math.log10(x))-1);return (Math.round(x/p)*p).toLocaleString('en-US')};
const diff=s=>DIFF[s]||(()=>{throw Error('no difficulty '+s)})();
const chip=d=>`<em class="${d}">${d}</em>`;
const PREM=new Set(['meeting-rooms','meeting-rooms-ii','alien-dictionary']);
const page=(t,i)=>{const R=regions(t.id),w=t.walk,k=x=>R.filter(r=>r.kind==x),next=T.filter(x=>x.after.includes(t.id)),B1=BN[t.id];
  const prev=i?T[i-1]:null,nx=T[i+1],ratio=B1.b<.1?null:B1.a/B1.b;
  return `<section class="page" id="${t.id}" data-name="${esc(t.name)}" hidden><header><h1 tabindex="-1">${esc(t.name)}</h1><p class="sum">${md(t.sum)}</p>
<p class="path">${t.after.length?`Builds on ${t.after.map(link).join(' and ')}. `:'Start of the roadmap. '}${next.length?`Leads to ${next.map(x=>link(x.id)).join(', ')}.`:'End of this branch.'}</p>
<nav class="ptabs" aria-label="${esc(t.name)} sections"><a href="#${t.id}-learn">Syntax and walkthrough</a><a href="#${t.id}-patterns">Tips and patterns</a><a href="#${t.id}-practice">Practice</a></nav></header>
<section class="panel" id="${t.id}-learn"><div class="sub" id="${t.id}-syntax"><h2>Data structures and syntax</h2>${headers(t.id,R)}${k('syntax').map(r=>blk(t.id,r)+mt(t.id,r.title)).join('')}${alsoP(t.id)}
<div class="hit" id="${t.id}-costs"><h3>What it costs</h3>${table(['Operation','Cost','Note'],t.ops.map(r=>r.map(md)))}</div></div>
<div class="sub hit" id="${t.id}-walkthrough"><h2>Walkthrough: ${lc(w.slug,w.title)} ${chip(diff(w.slug))}</h2><p class="ask">${md(w.ask)}</p><p><code>${esc(w.input)}</code></p>
<h3 class="big">How to think about it</h3><ol class="think">${w.think.map(([a,b])=>`<li><h4>${md(a)}</h4><p>${md(b)}</p></li>`).join('')}</ol>
<h3 class="big">The naive solution</h3><p>${md(w.naive[0])} Time ${esc(w.naive[1])}.</p>${block(k('brute')[0])}
<h3 class="big">The better solution</h3><p>${md(w.better[0])} Time ${esc(w.better[1])}.</p>${block(k('example')[0])}
<h3 class="big">Step by step</h3><ol class="trace">${w.trace.map(([a,b])=>`<li><code>${esc(a)}</code><span>${esc(b)}</span></li>`).join('')}</ol><p class="out">Answer: <strong>${esc(w.out)}</strong></p>
<h3 class="big">What you gain</h3><div class="vs"><div><h4>Naive</h4><b>${dur(B1.a)}</b><p>Time ${esc(w.naive[1])}<br>Extra space ${esc(w.naive[2])}</p></div><div class="win"><h4>Better</h4><b>${dur(B1.b)}</b><p>Time ${esc(w.better[1])}<br>Extra space ${esc(w.better[2])}</p></div></div>
<p class="meas">Measured on ${esc(B1.w)}${ratio?`: about ${round(ratio)} times faster`:''}. Apple silicon Mac, clang with -O2. Your numbers will differ.</p><p>${md(w.gain)}</p></div></section>
<section class="panel" id="${t.id}-patterns" hidden>${patTab(t,R)}</section>
<section class="panel" id="${t.id}-practice" hidden><h2>Practice problems</h2>${ptable(t)}</section>
<nav class="pn" aria-label="Previous and next topic">${prev?`<a href="#${prev.id}">Previous: ${esc(prev.name)}</a>`:'<a href="#best-practices">Previous: Best practices</a>'}${nx?`<a href="#${nx.id}">Next: ${esc(nx.name)}</a>`:'<a href="#roadmap">Back to the roadmap</a>'}</nav></section>`};
// map: [x%, row] wide and narrow
const W={'arrays-hashing':[50,0],'two-pointers':[38,1],stack:[62,1],'binary-search':[20,2],'sliding-window':[42,2],'linked-list':[64,2],trees:[42,3],tries:[14,4],heap:[36,4],backtracking:[64,4],graphs:[56,5],'dp-1d':[82,5],intervals:[10,6],greedy:[30,6],'advanced-graphs':[50,6],'dp-2d':[70,6],'bit-manipulation':[90,6],'math-geometry':[80,7]};
const N={'arrays-hashing':[50,0],'two-pointers':[34,1],stack:[72,1],'binary-search':[18,2],'sliding-window':[50,2],'linked-list':[82,2],trees:[50,3],heap:[18,4],tries:[50,4],backtracking:[82,4],intervals:[18,5],graphs:[50,5],'dp-1d':[82,5],greedy:[18,6],'advanced-graphs':[50,6],'dp-2d':[82,6],'bit-manipulation':[82,7],'math-geometry':[50,8]};
const edges=(M,rows,cls,bow={})=>`<svg class="${cls}" viewBox="0 0 100 ${rows*10}" preserveAspectRatio="none" aria-hidden="true">${T.flatMap(t=>t.after.map(a=>{const [x1,r1]=M[a],[x2,r2]=M[t.id],y1=r1*10+5,y2=r2*10+5,m=(y1+y2)/2,b=bow[a+'>'+t.id];return `<path d="M${x1} ${y1}C${b??x1} ${m} ${b??x2} ${m} ${x2} ${y2}"/>`})).join('')}</svg>`;
const map=`<nav class="map" aria-label="Roadmap">${edges(W,8,'w')}${edges(N,9,'n',{'heap>greedy':-4,'dp-1d>bit-manipulation':104})}${T.map(t=>`<a href="#${t.id}" style="--x:${W[t.id][0]}%;--y:${(W[t.id][1]+.5)/8*100}%;--nx:${N[t.id][0]}%;--ny:${(N[t.id][1]+.5)/9*100}%">${esc(t.name.replace('Dynamic Programming','DP').replace(' / Priority Queue',''))}</a>`).join('')}</nav>`;
const clues=[["Sorted array, find something","binary-search"],["Pair or triplet in a sorted array","two-pointers"],["Longest or shortest contiguous run","sliding-window"],["Seen before? How many times?","arrays-hashing"],["Matching brackets, next greater","stack"],["Top k, kth, always the smallest","heap"],["All combinations or arrangements","backtracking"],["Fewest steps, equal cost","graphs"],["Cheapest path, different costs","advanced-graphs"],["Dependencies, valid order","graphs"],["Number of ways, min cost, can you reach","dp-1d"],["Two strings, or items with a budget","dp-2d"],["Many words, shared prefixes","tries"],["Start and end times","intervals"]];
const sizes=[["up to 10","O(n!)","permutations"],["up to 20","O(2ⁿ)","subsets, bitmask"],["up to 500","O(n³)","triple loop, interval DP"],["up to 5,000","O(n²)","2-D DP, all pairs"],["up to 10⁵ or 10⁶","O(n log n)","sort, heap, binary search"],["up to 10⁷ or 10⁸","O(n)","hash map, window, one pass"],["larger","O(log n)","binary search, math"]];
const lk=(u,t)=>`<a href="${u}">${t}</a>`;
const AVROWS=[
 ['<b>Waymo</b>',`Medium to hard coding questions, most often on graphs, trees, arrays and heaps. The problems tend to be grounded in space and time: tracking objects, grids, intervals and ranges. ${lk('https://www.finalroundai.com/blog/waymo-interview-questions','Report')}`,`${link('graphs')}, ${link('heap')}, ${link('intervals')}, ${link('math-geometry')}`],
 ['<b>Wayve</b>',`A coding screen of practical medium problems: strings, heaps and streaming data such as a running median or a hit counter, plus timestamp and sensor-data logic. Later rounds mix harder coding with system design for driving-data pipelines. For C++ roles, expect code review on smart pointers and clean class design. ${lk('https://www.techprep.app/companies/wayve','Report 1')}, ${lk('https://www.frontend101.com/blog/wayve-backend-interview-experience','report 2')}`,`${link('heap')}, ${link('arrays-hashing')}, ${link('sliding-window')}, <a href="#cpp-basics-g-memory">smart pointers</a>, <a href="#cpp-basics-g-poly">polymorphism and design</a>`],
 ['<b>Motional</b>',`A recruiter call, then several LeetCode-style rounds, most of them medium, and a system design round. Roles close to the vehicle expect solid C and C++ and embedded debugging. ${lk('https://www.glassdoor.com/Interview/Motional-Software-Engineer-Interview-Questions-EI_IE3439934.0,8_KO9,26.htm','Report 1')}, ${lk('https://www.interviewquery.com/interview-guides/motional-software-engineer','report 2')}`,`every topic, and <a href="#cpp-basics">C++ reference</a>`],
 ['<b>Zoox, Aurora, Nuro, Cruise, Applied Intuition</b>',`The public tag lists are short. They repeat grid BFS and DFS (rotting oranges, shortest path in a grid), LRU Cache, interval and sweep problems, small design classes, and field-of-view geometry: Maximum Number of Visible Points is tagged at both Aurora and Nuro. ${lk('https://github.com/liquidslr/leetcode-company-wise-problems','Tag data')}`,`${link('graphs')}, ${link('intervals')}, ${link('math-geometry')}, ${link('sliding-window')}`]
];
const AVSEC=`<section class="panel hit" id="guide-av" hidden><h2>Autonomous driving and robotics interviews</h2><p>Public candidate reports describe these interviews as ordinary coding rounds on the topics in this wiki, plus system design, and for C++ roles some language and design questions. The summary below is anecdotal: it comes from published interview write-ups and from LeetCode's company tags, so use it to set priorities, not to predict your questions. Wayve and Motional have few public reports. The Practice tab of each topic marks the problems that were reported at these companies, and can filter by company.</p>${table(['Company','What candidates report','Practise here'],AVROWS,'lite')}</section>`;
// The C++ reference page is split across several files: pages/<id>.js (text) and code/<id>.cpp (snippets)
const CPPX=['types','lib','sorting','memory','templates','concurrency','patterns'].map(x=>'cpp-'+x);
for(const id of CPPX){const x=require('./pages/'+id+'.js');for(const k of ['sections','qa','tips'])PG.basics[k].push(...(x[k]||[]))}
{const ids=PG.basics.sections.map(s=>s.id),d=ids.find((x,i)=>ids.indexOf(x)!=i);if(d)throw Error('duplicate section '+d)}
const bR=['cpp-basics',...CPPX].flatMap(regions);
const nPlan=Object.values(PLAN.picks).flat().length;
const home=`<section class="page home" id="roadmap" data-name="Roadmap"><header><h1 tabindex="-1">NeetCode roadmap in C++</h1><p class="sum">Pick a topic.</p>${map}</header></section>`;
const planTopic=(tid)=>{const t=byId[tid];return `<li class="plantopic"><div class="pthead"><h4><a href="#${tid}">${esc(t.name)}</a></h4><span class="plancnt" data-topic="${tid}">0/7</span><a class="smalllink" href="#${tid}-practice">Practice tab</a></div>${tryLinks(PLAN.picks[tid],tid).replace('<span>Practice</span>','')}</li>`};
const guide=`<section class="page" id="guide" data-name="Interview guide" hidden><header><h1 tabindex="-1">Interview guide</h1><p class="sum">A three-week plan, a way to match wording to a pattern, how to run the interview itself, and what candidates report about autonomous-driving and robotics interviews.</p><nav class="ptabs" aria-label="Interview guide sections"><a href="#guide-plan">3-week plan</a><a href="#guide-patterns">Spot the pattern</a><a href="#guide-process">In the interview</a><a href="#guide-av">AV and robotics</a></nav></header>
<section class="panel" id="guide-plan"><h2>Three weeks, ${nPlan} problems</h2><p class="pintro">Each topic has seven plan problems, usually three Easy and four Medium, chosen first from NeetCode 150 and Blind 75, and then from problems reported at autonomous-driving companies. They are highlighted in each Practice tab. When all seven are done, the topic's box on the roadmap turns teal.</p>
<p class="pstat"><b class="planall">0 of ${nPlan} plan problems done</b></p>
<ul class="tips"><li><h3>Pace</h3><p>About 7 problems a day for 6 days a week is 42 a week. Keep the seventh day to redo what you missed. If that is too much, follow the order under “If time runs short”.</p></li><li><h3>Timebox</h3><p>Give each problem 25 to 30 minutes. Stuck after 10? Reread the topic’s tips and patterns, not the solution, then try again. After 30, read the solution, close it, and write it from memory the next day.</p></li><li><h3>Say it out loud</h3><p>State the brute force with its complexity, then the improvement, then the final complexity, as in a real round. Test one edge case before you run the code.</p></li><li><h3>Count it only if you could do it cold</h3><p>Tick “Done” when you could solve the problem again without help. The plan is for recall under pressure.</p></li><li><h3>If time runs short</h3><p>Do the weeks in this order: arrays and hashing, two pointers, graphs, trees, heap, intervals, 1-D DP, binary search, the rest. For autonomous-driving roles, graphs, heaps and intervals come before DP.</p></li></ul>
${PLAN.weeks.map((w,i)=>`<div class="week hit" id="guide-week-${i+1}"><h3 class="big">${esc(w.title)}</h3><p>${md(w.goal)}</p><ul class="planlist">${w.topics.map(planTopic).join('')}</ul></div>`).join('')}
<p class="meas">Where a topic has fewer than three Easy problems (tries, heap, backtracking, intervals, greedy, advanced graphs, 2-D DP), the plan fills the gap with Medium or Hard ones. Premium problems are left out, so everything in the plan is free on LeetCode.</p></section>
<section class="panel" id="guide-patterns" hidden><h2>Match the wording to a pattern</h2><ul class="clue">${clues.map(([c,id])=>`<li><span>${c}</span>${link(id)}</li>`).join('')}</ul><h2 class="gap">Let the input size pick the complexity</h2><p>A rough guide for a limit of about one second.</p>${table(['n is','Aim for','Usually means'],sizes.map(r=>r.map(esc)))}</section>
<section class="panel" id="guide-process" hidden><h2>In the interview</h2><ol class="steps"><li><h3>Clarify</h3><p>Ask about empty input, duplicates, negatives, size limits and whether you may change the input.</p></li><li><h3>Brute force aloud</h3><p>State it with its complexity in one minute. It proves you understand the problem.</p></li><li><h3>Improve</h3><p>Name the repeated work, then the structure that removes it. Agree on the plan before coding.</p></li><li><h3>Code</h3><p>Write the signature first, take read-only input by <code>const&amp;</code>, and use clear names.</p></li><li><h3>Test</h3><p>Trace a small case by hand, then an edge case. Finish with time and space.</p></li></ol><h2 class="gap">Using the code</h2><p>All code is C++20 and lists the headers it needs. Functions are written on their own, so on LeetCode, put them inside <code>class Solution</code> under <code>public:</code>. LeetCode often passes vectors by non-const reference; its signature works with the same body. LeetCode defines <code>ListNode</code> and <code>TreeNode</code> for you.</p></section>
${AVSEC}
</section>`;
const G='https://google.github.io/styleguide/cppguide.html#';
const mdl=x=>md(x).replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g,'<a href="$2">$1</a>');
const PB=PG.basics,BP=PG.bp,bpR=regions('best-practices');
const rowsOf=t=>typeof t.rows=='string'?PB[t.rows]:t.rows;
const sect=(pid,s,R,extra='')=>`<section id="${pid}-${s.id}" class="hit"><h2>${esc(s.title)}</h2>${(s.intro||[]).map(p=>`<p>${mdl(p)}</p>`).join('')}${s.table?table(s.table.head,rowsOf(s.table).map(r=>r.map(md)),['containers','params'].includes(s.id)?'':'lite'):''}${(s.after||[]).map(p=>`<p>${mdl(p)}</p>`).join('')}${(s.see||[]).length?`<p class="also">Covered in the DSA topics: ${s.see.map(link).join(', ')}.</p>`:''}${extra}${R.filter(r=>r.kind==s.id).sort((x,y)=>x.ord-y.ord).map(r=>blk(pid,r)+mt(pid,r.title)).join('')}</section>`;
const jump=(pid,ss)=>`<nav class="jump" aria-label="On this page">${ss.map(s=>`<a href="#${pid}-${s.id}">${esc(s.short||s.title)}</a>`).join('')}</nav>`;
// Building a project: text and listings from pages/building.js, with a tab per build system
const BLD=require('./pages/building.js');PB.sections.push(BLD.section);PB.groups.find(g=>g.id=='build').sections.unshift('building');
const em=x=>mdl(x).replace(/\*([^*<>]+)\*/g,'<span class="term">$1</span>');
const listing=c=>`<h4>${esc(c.title)}</h4><div class="blk plain"><button type="button" class="copy" data-c="${esc(c.text)}">Copy</button><div class="row"><pre tabindex="0"><code>${c.cpp?hl(c.text):esc(c.text)}</code></pre></div></div>`;
const part=p=>(p.h?`<h3>${esc(p.h)}</h3>`:'')+(p.p||[]).map(x=>`<p>${em(x)}</p>`).join('')+(p.steps?`<ol>${p.steps.map(x=>`<li>${em(x)}</li>`).join('')}</ol>`:'')+(p.table?table(p.table.head,p.table.rows.map(r=>r.map(md)),'lite'):'')+(p.code?listing(p.code):'');
const building=()=>`${figure(BLD.fig)}<div class="subtabs" role="group" aria-label="Build system">${BLD.tabs.map((t,i)=>`<button type="button" data-sub="cpp-basics-building-${t.id}" aria-pressed="${!i}">${esc(t.title)}</button>`).join('')}</div>${BLD.tabs.map((t,i)=>`<div class="subpanel" id="cpp-basics-building-${t.id}"${i?' hidden':''}>${t.parts.map(part).join('')}</div>`).join('')}`;
const secOf=Object.fromEntries(PB.sections.map(s=>[s.id,s]));
for(const g of PB.groups)for(const id of g.sections)if(!secOf[id])throw Error('no section '+id);
for(const sc of PB.sections)if(!PB.groups.some(g=>g.sections.includes(sc.id)))throw Error('section in no group: '+sc.id);
const gpanel=(g,i)=>`<section class="panel" id="cpp-basics-g-${g.id}"${i?' hidden':''}><p class="pintro">${md(g.intro)}</p>${g.sections.length>1?`<p class="subjump">On this tab: ${g.sections.map(id=>`<a href="#cpp-basics-${id}">${esc(secOf[id].short||secOf[id].title)}</a>`).join('')}</p>`:''}${g.sections.map(id=>sect('cpp-basics',secOf[id],bR,id=='building'?building():'')).join('')}${headers('cpp-basics',bR.filter(r=>g.sections.includes(r.kind)),'-'+g.id,'tab')}</section>`;
const basics=`<section class="page" id="cpp-basics" data-name="C++ reference" hidden><header><h1 tabindex="-1">C++ reference</h1><p class="sum">${md(PB.sum)}</p><nav class="ptabs" aria-label="C++ reference sections">${[...PB.groups.map(g=>[`cpp-basics-g-${g.id}`,g.title]),['cpp-basics-g-qa','Tips and questions']].map(([id,t])=>`<a href="#${id}">${esc(t)}</a>`).join('')}</nav></header>
${PB.groups.map(gpanel).join('\n')}
<section class="panel" id="cpp-basics-g-qa" hidden><p class="pintro">Habits that keep interview code correct, and the language questions that come up most often, including the object-oriented ones.</p><section id="cpp-basics-tips"><h2>Tips</h2>${tips('cpp-basics',PB.tips)}</section><section id="cpp-basics-questions"><h2>Language questions</h2>${tips('cpp-basics',PB.qa)}</section></section>
<nav class="pn" aria-label="Previous and next topic"><a href="#roadmap">Back to the roadmap</a><a href="#best-practices">Next: Best practices</a></nav></section>`;
const bpExtra=s=>`<p class="src">In the guide: ${s.links.map(([t,a])=>`<a href="${G}${a}">${esc(t)}</a>`).join(', ')}</p>${s.points.length?`<ul class="tips">${s.points.map(([h,d])=>`<li><h3>${md(h)}</h3><p>${md(d)}</p></li>`).join('')}</ul>`:''}`;
const exExtra=s=>`${(s.points||[]).length?`<ul class="tips">${s.points.map(([h,d])=>`<li><h3>${md(h)}</h3><p>${md(d)}</p></li>`).join('')}</ul>`:''}${(s.src||[]).length?`<p class="src">Sources: ${s.src.map(([t,u])=>`<a href="${u}">${esc(t)}</a>`).join(', ')}</p>`:''}`;
const note=(h,s)=>h.replace(/<\/section>$/,s.interview?`<div class="note"><h3>In an interview</h3><p>${md(s.interview)}</p></div></section>`:'</section>');
const TST=require('./pages/testing.js');
{const i=BP.tabs.findIndex(t=>t.id=='tooling'),tool=BP.tabs[i];tool.title='Tooling';tool.sections=tool.sections.filter(s=>s.id!='tltest');
  tool.sum='Sanitizers, debuggers, static analysis, continuous integration and code review. Knowing what each tool can’t find is part of the job.';BP.tabs.splice(i,0,TST.testing,TST.gtest)}
const BPX=BP.tabs.flatMap(t=>t.sections);
for(const[R,ss]of[[bR,PB.sections],[bpR,[...BP.sections,...BPX]]])for(const r of R)if(!ss.some(s=>s.id==r.kind))throw Error('no section for '+r.kind);
const bpTab=(t,i)=>`<section class="panel" id="best-practices-t-${t.id}" hidden><p class="pintro">${md(t.sum)}</p>${t.sections.map(s=>note(sect('best-practices',s,bpR,exExtra(s)+(s.parts?`<div class="subpanel">${s.parts.map(part).join('')}</div>`:'')),s)).join('')}${bpR.some(r=>t.sections.some(s=>s.id==r.kind))?headers('best-practices',bpR.filter(r=>t.sections.some(s=>s.id==r.kind)),'-'+t.id,'tab'):''}</section>`;
const bpage=`<section class="page" id="best-practices" data-name="Best practices" hidden><header><h1 tabindex="-1">C++ best practices</h1><p class="sum">${md(BP.sum)}</p><nav class="ptabs" aria-label="Best practices sections"><a href="#best-practices-t-google">Google style</a>${BP.tabs.map(t=>`<a href="#best-practices-t-${t.id}">${esc(t.title)}</a>`).join('')}</nav></header>
<section class="panel" id="best-practices-t-google"><section><h2>How to use this page</h2>${BP.intro.map(p=>`<p>${mdl(p)}</p>`).join('')}<h3 class="big">This wiki compared with Google style</h3>${table(['','This wiki','Google style'],BP.diff.map(r=>r.map(md)),'lite')}</section>
${BP.sections.map(s=>note(sect('best-practices',s,bpR,bpExtra(s)),s)).join('')}
<section><h2>Includes for this tab</h2>${headers('best-practices',bpR.filter(r=>BP.sections.some(s=>s.id==r.kind)),'-google','tab')}<p class="meas">Summaries of the <a href="https://google.github.io/styleguide/cppguide.html">Google C++ Style Guide</a>, which Google publishes under CC BY 3.0. The guide has many more rules and exceptions, so read the linked sections before relying on a detail.</p></section></section>
${BP.tabs.map(bpTab).join('')}
<nav class="pn" aria-label="Previous and next topic"><a href="#cpp-basics">Previous: C++ reference</a><a href="#arrays-hashing">Next: Arrays &amp; Hashing</a></nav></section>`;
const tabs=`<nav class="tabs" aria-label="Topics"><a href="#roadmap">Roadmap</a><a href="#guide">Interview guide</a><a href="#cpp-basics">C++ reference</a><a href="#best-practices">Best practices</a>${T.map(t=>`<a href="#${t.id}">${esc(t.name)}</a>`).join('')}</nav>`;
const tpl=fs.readFileSync(path.join(__dirname,'template.html'),'utf8');
const PAGES=home+guide+basics+bpage+T.map(page).join('\n');
for(const[pid,ps]of Object.entries(MT.place))for(const[k]of ps)if(!mUsed.has(pid+k))throw Error('no block for table '+pid+' '+k);
fs.writeFileSync(path.join(__dirname,'index.html'),tpl.replace('<!--TABS-->',()=>tabs).replace('<!--PAGES-->',()=>PAGES));
console.log('built',T.length);

if(process.argv[2]=='--methods'){for(const k of Object.keys(MT.M))fs.writeFileSync(path.join(process.argv[3],`m-${k}.cpp`),`${inc(mcode(k))}\nvoid check() {\n${MT.M[k].ctx}\n${MT.M[k].rows.map(r=>`  { ${r[0]}; }`).join('\n')}\n}\n`);console.log('methods',Object.keys(MT.M).length)}
// --emit DIR: write every block as its own file, with only the headers it lists
if(process.argv[2]=='--emit'){const L='struct ListNode{int val;ListNode*next;ListNode(int v=0,ListNode*n=nullptr):val(v),next(n){}};\n',Tn='struct TreeNode{int val;TreeNode*left=nullptr;TreeNode*right=nullptr;};\n';let c=0;
 for(const id of ['cpp-basics',...CPPX,'best-practices',...T.map(t=>t.id)])for(const r of regions(id)){
  const pre=(/ListNode/.test(r.code)&&!/struct ListNode/.test(r.code)?L:'')+(/TreeNode/.test(r.code)&&!/struct TreeNode/.test(r.code)?Tn:'');
  const all=regions(id),ctx=all.filter(q=>q.top&&(!r.top||all.indexOf(q)<all.findIndex(z=>z.code==r.code))).map(q=>q.inc+'\n'+q.code).join('\n'),src=ctx+r.code;
  const pre2=(/ListNode/.test(src)&&!/struct ListNode/.test(src)?L:'')+(/TreeNode/.test(src)&&!/struct TreeNode/.test(src)?Tn:'');
  fs.writeFileSync(path.join(process.argv[3],`${id}-${c++}.cpp`),`${r.inc}\n${pre2}${ctx}\n${r.top?r.code:`void snippet_body(){\n${r.code}\n}`}\n`)}console.log('emitted',c)}
