const fs=require('fs'),path=require('path'),T=require('./content.js'),PG=require('./pages.js'),MT=require('./methods.js'),DIFF=require('./code/difficulty.json'),B=T.basics;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const md=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
const byId=Object.fromEntries(T.map(t=>[t.id,t]));
const KW=new Set('int long double char bool void auto const unsigned return if else for while do struct class public private new delete using true false nullptr continue break operator size_t explicit default virtual override final noexcept namespace enum constexpr consteval mutable typename template static inline protected switch case decltype static_assert this'.split(' '));
const hl=s=>s.replace(/(\/\/.*$)|(\/\*.*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|([A-Za-z_]\w*)|([\s\S])/gm,(m,c,c2,q,w)=>c||c2?`<i>${esc(m)}</i>`:q?`<q>${esc(m)}</q>`:w&&KW.has(w)?`<b>${m}</b>`:esc(m));

const H={};const reg=(h,n)=>n.split(' ').forEach(x=>H[x]=h);
reg('vector','vector');reg('string','string to_string stoi getline');reg('unordered_map','unordered_map');reg('unordered_set','unordered_set');reg('map','map');reg('set','set multiset');
reg('stack','stack');reg('queue','queue priority_queue');reg('deque','deque');reg('list','list');reg('forward_list','forward_list');reg('array','array');
reg('algorithm','sort stable_sort reverse max min minmax max_element min_element minmax_element lower_bound upper_bound binary_search partition_point unique nth_element partial_sort next_permutation make_heap pop_heap clamp find any_of copy_n');
reg('numeric','accumulate partial_sum iota gcd lcm midpoint');reg('functional','function greater less hash bit_xor');reg('utility','pair move swap exchange');
reg('limits','numeric_limits');reg('memory','unique_ptr make_unique shared_ptr make_shared weak_ptr');reg('cstddef','size_t');reg('iterator','prev next back_inserter');
reg('cctype','isalnum tolower');reg('cstdint','uint32_t');reg('bit','popcount countr_zero bit_width has_single_bit');reg('bitset','bitset');reg('cmath','sqrt llround');reg('cstdlib','abs');
reg('string_view','string_view');reg('algorithm','equal_range push_heap prev_permutation fill count all_of none_of');reg('cctype','isalpha isdigit isspace toupper');reg('bit','countl_zero bit_floor bit_ceil');reg('cmath','pow floor ceil');reg('type_traits','is_same_v is_nothrow_move_constructible_v is_convertible_v is_copy_constructible_v is_move_constructible_v');reg('optional','optional nullopt');reg('utility','forward');reg('algorithm','copy_if remove copy_n');reg('cstddef','ptrdiff_t');reg('iterator','distance advance');reg('span','span');reg('sstream','istringstream');reg('tuple','tuple tie make_tuple');
const own=new Set(['ssize','erase_if','erase']);              // come with the container's own header
const strip=c=>c.replace(/("(?:\\.|[^"\\\n])*")|\/\/.*$/gm,(m,q)=>q?'""':'');
const used=c=>[...new Set([...strip(c).matchAll(/std::(?:ranges::)?(\w+)/g)].map(m=>m[1]))];
const heads=c=>{const m={};for(const t of new Set(strip(c).match(/(?<![\w:])u?int(8|16|32|64)_t\b/g)))(m.cstdint??=[]).push(t);for(const n of used(c)){if(own.has(n)||n=='ranges')continue;if(!H[n])throw Error('no header for std::'+n);(m[H[n]]??=[]).push(n)}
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
const mhdr=k=>{const t=MT.M[k],hs=new Set(Object.keys(heads(t.rows.map(r=>r[0]).join(';\n')))),own=H[t.title.replace(/^std::/,'')];if(own)hs.add(own);return [...hs].sort().map(h=>`#include <${h}>`).join('  ')};
const mtable=(pid,k)=>{const t=MT.M[k];return `<div class="mref hit" id="${pid}-m-${k}"><h3>Key methods: ${md('`'+t.title+'`')}</h3><p class="legend">${md(t.legend)} <span class="minc">${esc(mhdr(k))}</span></p><div class="tscroll">${table(['Call','What it does','Returns','Time'],t.rows.map(([c,d,r,o])=>[`<code>${hl(c)}</code>`,md(d),r?md(r):'',esc(o)]),'lite mtab')}</div></div>`};
const mt=(pid,title)=>(MT.place[pid]||[]).filter(([k,f])=>title.startsWith(f)).map(([k])=>{mUsed.add(pid+k);return mtable(pid,k)}).join('');
const alsoP=pid=>(MT.also[pid]||[]).length?`<p class="also">Method tables for the other structures used here: ${MT.also[pid].map(k=>`<a href="#${mOwner[k]}-m-${k}">${md('`'+MT.M[k].title+'`')}</a>`).join(', ')}.</p>`:'';

// Practice tables (code/practice.json): every topic's problems, sorted by difficulty
const PR=require('./code/practice.json');
const ptable=t=>{const ps=PR[t.id],cnt=d=>ps.filter(p=>p.d==d).length;
 const tag=p=>[p.nc150?'NeetCode 150':'',p.b75?'Blind 75':'',p.prem?'Premium':''].filter(Boolean).map(x=>`<i class="tag${x=='Premium'?' prem':''}">${x}</i>`).join('');
 return `<div class="ptop" data-topic="${t.id}"><p class="pstat"><b class="pcount">0 of ${ps.length} done</b><span>${['Easy','Medium','Hard'].map(d=>`${cnt(d)} ${d}`).join(' · ')}</span><label><input type="checkbox" class="hidedone"> Hide done</label></p><p class="psave" role="status">Loading your progress…</p></div>
<div class="tscroll"><table class="ptab"><thead><tr><th scope="col">Done</th><th scope="col">Problem</th><th scope="col">Level</th><th scope="col">Hint</th><th scope="col">Your notes</th></tr></thead><tbody>${['Easy','Medium','Hard'].map(d=>cnt(d)?`<tr class="pgrp"><th colspan="5" scope="rowgroup">${chip(d)} ${cnt(d)} ${cnt(d)==1?"problem":"problems"}</th></tr>`+ps.filter(p=>p.d==d).map(p=>`<tr data-slug="${p.slug}"><td class="pc"><input type="checkbox" class="pdone" aria-label="Done: ${esc(p.name)}" disabled></td><td class="pp">${lc(p.slug,p.name)}</td><td class="pl">${chip(d)}</td><td class="ph">${p.note?`<span>${md(p.note)}</span>`:''}${tag(p)}</td><td class="pt"><textarea class="pnote" rows="1" aria-label="Notes: ${esc(p.name)}" placeholder="Add a note" maxlength="2000" disabled></textarea></td></tr>`).join(''):'').join('')}</tbody></table></div>`};
let n=0;
const block=(r,lead='')=>{const copy=(r.inc?r.inc+'\n\n':'')+r.code;
 const pre=(c,i)=>`<pre tabindex="0"><code>${i==0&&r.inc?`<span class="inc">${hl(r.inc)}</span>\n\n`:''}${hl(c)}</code></pre>`;
 const plain=r.parts.every(p=>!p.text.length);
 return `<div class="blk${plain?' plain':''}"><button type="button" class="copy" data-c="${esc(copy)}">Copy</button>${r.parts.map((p,i)=>`<div class="row">${p.text.length?`<div class="say">${p.text.map(x=>`<p>${md(x)}</p>`).join('')}</div>`:''}${pre(p.code,i)}</div>`).join('')}</div>`};
const blk=(id,r)=>`<article class="hit" id="${id}-${++n}"><h3>${md(r.title)}</h3>${block(r)}</article>`;
const tips=(id,a)=>`<ul class="tips">${a.map(([b,d])=>`<li class="hit" id="${id}-${++n}"><h3>${md(b)}</h3><p>${md(d)}</p></li>`).join('')}</ul>`;
const table=(h,rows,cls='')=>`<table class="${cls}"><thead><tr>${h.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const link=id=>`<a href="#${id}">${esc(byId[id].name)}</a>`;
const lc=(s,x)=>`<a href="https://leetcode.com/problems/${s}/">${esc(x)}</a>`;
const headers=(id,R)=>{const m=heads(R.map(r=>r.code).join('\n'));for(const r of R)for(const h of Object.keys(heads(r.code)))if(!m[h])throw Error(id+' list misses '+h);
 return `<div class="hit" id="${id}-includes"><h3>Includes for this page</h3><ul class="incs">${Object.keys(m).sort().map(h=>`<li><code>#include &lt;${h}&gt;</code><span>${m[h].map(x=>x.startsWith('op')?`<code>${esc(x)}</code>`:`<code>std::${x}</code>`).join(', ')}</span></li>`).join('')}</ul></div>`};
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
<nav class="jump" aria-label="On this page"><a href="#${t.id}-syntax">1. Data structures</a><a href="#${t.id}-patterns">2. Patterns and tips</a><a href="#${t.id}-walkthrough">3. Walkthrough</a><a href="#${t.id}-practice">4. Practice</a></nav></header>
<section id="${t.id}-syntax"><h2>1. Data structures and syntax</h2>${headers(t.id,R)}${k('syntax').map(r=>blk(t.id,r)+mt(t.id,r.title)).join('')}${alsoP(t.id)}
<div class="hit" id="${t.id}-costs"><h3>What it costs</h3>${table(['Operation','Cost','Note'],t.ops.map(r=>r.map(md)))}</div></section>
<section id="${t.id}-patterns"><h2>2. Patterns and tips</h2><h3>Reach for it when you see</h3><ul class="sig">${t.signals.map(s=>`<li>${md(s)}</li>`).join('')}</ul>${k('pattern').map(r=>blk(t.id,r)).join('')}<h3 class="big">Tips</h3>${tips(t.id,t.tips)}</section>
<section class="hit" id="${t.id}-walkthrough"><h2>3. Walkthrough: ${lc(w.slug,w.title)} ${chip(diff(w.slug))}</h2><p class="ask">${md(w.ask)}</p><p><code>${esc(w.input)}</code></p>
<h3 class="big">How to think about it</h3><ol class="think">${w.think.map(([a,b])=>`<li><h4>${md(a)}</h4><p>${md(b)}</p></li>`).join('')}</ol>
<h3 class="big">The naive solution</h3><p>${md(w.naive[0])} Time ${esc(w.naive[1])}.</p>${block(k('brute')[0])}
<h3 class="big">The better solution</h3><p>${md(w.better[0])} Time ${esc(w.better[1])}.</p>${block(k('example')[0])}
<h3 class="big">Step by step</h3><ol class="trace">${w.trace.map(([a,b])=>`<li><code>${esc(a)}</code><span>${esc(b)}</span></li>`).join('')}</ol><p class="out">Answer: <strong>${esc(w.out)}</strong></p>
<h3 class="big">What you gain</h3><div class="vs"><div><h4>Naive</h4><b>${dur(B1.a)}</b><p>Time ${esc(w.naive[1])}<br>Extra space ${esc(w.naive[2])}</p></div><div class="win"><h4>Better</h4><b>${dur(B1.b)}</b><p>Time ${esc(w.better[1])}<br>Extra space ${esc(w.better[2])}</p></div></div>
<p class="meas">Measured on ${esc(B1.w)}${ratio?`: about ${round(ratio)} times faster`:''}. Apple silicon Mac, clang with -O2. Your numbers will differ.</p><p>${md(w.gain)}</p></section>
<section id="${t.id}-practice"><h2>4. Practice problems</h2>${ptable(t)}</section>
<nav class="pn" aria-label="Previous and next topic">${prev?`<a href="#${prev.id}">Previous: ${esc(prev.name)}</a>`:'<a href="#best-practices">Previous: Best practices</a>'}${nx?`<a href="#${nx.id}">Next: ${esc(nx.name)}</a>`:'<a href="#roadmap">Back to the roadmap</a>'}</nav></section>`};
// map: [x%, row] wide and narrow
const W={'arrays-hashing':[50,0],'two-pointers':[38,1],stack:[62,1],'binary-search':[20,2],'sliding-window':[42,2],'linked-list':[64,2],trees:[42,3],tries:[14,4],heap:[36,4],backtracking:[64,4],graphs:[56,5],'dp-1d':[82,5],intervals:[10,6],greedy:[30,6],'advanced-graphs':[50,6],'dp-2d':[70,6],'bit-manipulation':[90,6],'math-geometry':[80,7]};
const N={'arrays-hashing':[50,0],'two-pointers':[34,1],stack:[72,1],'binary-search':[18,2],'sliding-window':[50,2],'linked-list':[82,2],trees:[50,3],heap:[18,4],tries:[50,4],backtracking:[82,4],intervals:[18,5],graphs:[50,5],'dp-1d':[82,5],greedy:[18,6],'advanced-graphs':[50,6],'dp-2d':[82,6],'bit-manipulation':[82,7],'math-geometry':[50,8]};
const edges=(M,rows,cls,bow={})=>`<svg class="${cls}" viewBox="0 0 100 ${rows*10}" preserveAspectRatio="none" aria-hidden="true">${T.flatMap(t=>t.after.map(a=>{const [x1,r1]=M[a],[x2,r2]=M[t.id],y1=r1*10+5,y2=r2*10+5,m=(y1+y2)/2,b=bow[a+'>'+t.id];return `<path d="M${x1} ${y1}C${b??x1} ${m} ${b??x2} ${m} ${x2} ${y2}"/>`})).join('')}</svg>`;
const map=`<nav class="map" aria-label="Roadmap">${edges(W,8,'w')}${edges(N,9,'n',{'heap>greedy':-4,'dp-1d>bit-manipulation':104})}${T.map(t=>`<a href="#${t.id}" style="--x:${W[t.id][0]}%;--y:${(W[t.id][1]+.5)/8*100}%;--nx:${N[t.id][0]}%;--ny:${(N[t.id][1]+.5)/9*100}%">${esc(t.name.replace('Dynamic Programming','DP').replace(' / Priority Queue',''))}</a>`).join('')}</nav>`;
const clues=[["Sorted array, find something","binary-search"],["Pair or triplet in a sorted array","two-pointers"],["Longest or shortest contiguous run","sliding-window"],["Seen before? How many times?","arrays-hashing"],["Matching brackets, next greater","stack"],["Top k, kth, always the smallest","heap"],["All combinations or arrangements","backtracking"],["Fewest steps, equal cost","graphs"],["Cheapest path, different costs","advanced-graphs"],["Dependencies, valid order","graphs"],["Number of ways, min cost, can you reach","dp-1d"],["Two strings, or items with a budget","dp-2d"],["Many words, shared prefixes","tries"],["Start and end times","intervals"]];
const sizes=[["up to 10","O(n!)","permutations"],["up to 20","O(2ⁿ)","subsets, bitmask"],["up to 500","O(n³)","triple loop, interval DP"],["up to 5,000","O(n²)","2-D DP, all pairs"],["up to 10⁵ or 10⁶","O(n log n)","sort, heap, binary search"],["up to 10⁷ or 10⁸","O(n)","hash map, window, one pass"],["larger","O(log n)","binary search, math"]];
const bR=regions('cpp-basics');
const home=`<section class="page home" id="roadmap" data-name="Roadmap"><header><h1 tabindex="-1">NeetCode roadmap in C++</h1><p class="sum">Pick a topic. Each page covers the data structures, the patterns, a worked problem with a naive and a better solution, and practice problems by difficulty.</p>${map}</header>
<section><h2>Match the wording to a pattern</h2><ul class="clue">${clues.map(([c,id])=>`<li><span>${c}</span>${link(id)}</li>`).join('')}</ul></section>
<section><h2>Let the input size pick the complexity</h2><p>A rough guide for a limit of about one second.</p>${table(['n is','Aim for','Usually means'],sizes.map(r=>r.map(esc)))}</section>
<section><h2>Using the code</h2><p>All code is C++20 and lists the headers it needs. Functions are written on their own, so on LeetCode, put them inside <code>class Solution</code> under <code>public:</code>. LeetCode often passes vectors by non-const reference; its signature works with the same body. LeetCode defines <code>ListNode</code> and <code>TreeNode</code> for you.</p></section><section><h2>In the interview</h2><ol class="steps"><li><h3>Clarify</h3><p>Ask about empty input, duplicates, negatives, size limits and whether you may change the input.</p></li><li><h3>Brute force aloud</h3><p>State it with its complexity in one minute. It proves you understand the problem.</p></li><li><h3>Improve</h3><p>Name the repeated work, then the structure that removes it. Agree on the plan before coding.</p></li><li><h3>Code</h3><p>Write the signature first, take read-only input by <code>const&amp;</code>, and use clear names.</p></li><li><h3>Test</h3><p>Trace a small case by hand, then an edge case. Finish with time and space.</p></li></ol></section></section>`;
const G='https://google.github.io/styleguide/cppguide.html#';
const mdl=x=>md(x).replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g,'<a href="$2">$1</a>');
const PB=PG.basics,BP=PG.bp,bpR=regions('best-practices');
const rowsOf=t=>typeof t.rows=='string'?PB[t.rows]:t.rows;
const sect=(pid,s,R,extra='')=>`<section id="${pid}-${s.id}" class="hit"><h2>${esc(s.title)}</h2>${(s.intro||[]).map(p=>`<p>${mdl(p)}</p>`).join('')}${s.table?table(s.table.head,rowsOf(s.table).map(r=>r.map(md)),['containers','params'].includes(s.id)?'':'lite'):''}${(s.after||[]).map(p=>`<p>${mdl(p)}</p>`).join('')}${extra}${R.filter(r=>r.kind==s.id).sort((x,y)=>x.ord-y.ord).map(r=>blk(pid,r)+mt(pid,r.title)).join('')}</section>`;
const jump=(pid,ss)=>`<nav class="jump" aria-label="On this page">${ss.map(s=>`<a href="#${pid}-${s.id}">${esc(s.short||s.title)}</a>`).join('')}</nav>`;
const basics=`<section class="page" id="cpp-basics" data-name="C++ basics" hidden><header><h1 tabindex="-1">C++ basics</h1><p class="sum">${md(PB.sum)}</p>${jump('cpp-basics',[...PB.sections,{id:'tips',title:'Tips'},{id:'questions',title:'Language questions'}])}</header>
${PB.sections.map(s=>sect('cpp-basics',s,bR)).join('')}
<section id="cpp-basics-tips"><h2>Tips</h2>${tips('cpp-basics',PB.tips)}</section>
<section id="cpp-basics-questions"><h2>Language questions</h2>${tips('cpp-basics',PB.qa)}</section>
<section><h2>Includes for this page</h2>${headers('cpp-basics',bR)}</section>
<nav class="pn" aria-label="Previous and next topic"><a href="#roadmap">Back to the roadmap</a><a href="#best-practices">Next: Best practices</a></nav></section>`;
const bpExtra=s=>`<p class="src">In the guide: ${s.links.map(([t,a])=>`<a href="${G}${a}">${esc(t)}</a>`).join(', ')}</p>${s.points.length?`<ul class="tips">${s.points.map(([h,d])=>`<li><h3>${md(h)}</h3><p>${md(d)}</p></li>`).join('')}</ul>`:''}`;
for(const[R,ss]of[[bR,PB.sections],[bpR,BP.sections]])for(const r of R)if(!ss.some(s=>s.id==r.kind))throw Error('no section for '+r.kind);
const bpage=`<section class="page" id="best-practices" data-name="Best practices" hidden><header><h1 tabindex="-1">C++ best practices</h1><p class="sum">${md(BP.sum)}</p>${jump('best-practices',BP.sections)}</header>
<section><h2>How to use this page</h2>${BP.intro.map(p=>`<p>${mdl(p)}</p>`).join('')}<h3 class="big">This wiki compared with Google style</h3>${table(['','This wiki','Google style'],BP.diff.map(r=>r.map(md)),'lite')}</section>
${BP.sections.map(s=>sect('best-practices',s,bpR,bpExtra(s)).replace(/<\/section>$/,`<div class="note"><h3>In an interview</h3><p>${md(s.interview)}</p></div></section>`)).join('')}
<section><h2>Includes for this page</h2>${headers('best-practices',bpR)}<p class="meas">Summaries of the <a href="https://google.github.io/styleguide/cppguide.html">Google C++ Style Guide</a>, which Google publishes under CC BY 3.0. The guide has many more rules and exceptions, so read the linked sections before relying on a detail.</p></section>
<nav class="pn" aria-label="Previous and next topic"><a href="#cpp-basics">Previous: C++ basics</a><a href="#arrays-hashing">Next: Arrays &amp; Hashing</a></nav></section>`;
const tabs=`<nav class="tabs" aria-label="Topics"><a href="#roadmap">Roadmap</a><a href="#cpp-basics">C++ basics</a><a href="#best-practices">Best practices</a>${T.map(t=>`<a href="#${t.id}">${esc(t.name)}</a>`).join('')}</nav>`;
const tpl=fs.readFileSync(path.join(__dirname,'template.html'),'utf8');
const PAGES=home+basics+bpage+T.map(page).join('\n');
for(const[pid,ps]of Object.entries(MT.place))for(const[k]of ps)if(!mUsed.has(pid+k))throw Error('no block for table '+pid+' '+k);
fs.writeFileSync(path.join(__dirname,'index.html'),tpl.replace('<!--TABS-->',()=>tabs).replace('<!--PAGES-->',()=>PAGES));
console.log('built',T.length);

if(process.argv[2]=='--methods'){for(const k of Object.keys(MT.M))fs.writeFileSync(path.join(process.argv[3],`m-${k}.cpp`),`${inc(mcode(k))}\nvoid check() {\n${MT.M[k].ctx}\n${MT.M[k].rows.map(r=>`  { ${r[0]}; }`).join('\n')}\n}\n`);console.log('methods',Object.keys(MT.M).length)}
// --emit DIR: write every block as its own file, with only the headers it lists
if(process.argv[2]=='--emit'){const L='struct ListNode{int val;ListNode*next;ListNode(int v=0,ListNode*n=nullptr):val(v),next(n){}};\n',Tn='struct TreeNode{int val;TreeNode*left=nullptr;TreeNode*right=nullptr;};\n';let c=0;
 for(const id of ['cpp-basics','best-practices',...T.map(t=>t.id)])for(const r of regions(id)){
  const pre=(/ListNode/.test(r.code)&&!/struct ListNode/.test(r.code)?L:'')+(/TreeNode/.test(r.code)&&!/struct TreeNode/.test(r.code)?Tn:'');
  const all=regions(id),ctx=all.filter(q=>q.top&&(!r.top||all.indexOf(q)<all.findIndex(z=>z.code==r.code))).map(q=>q.inc+'\n'+q.code).join('\n'),src=ctx+r.code;
  const pre2=(/ListNode/.test(src)&&!/struct ListNode/.test(src)?L:'')+(/TreeNode/.test(src)&&!/struct TreeNode/.test(src)?Tn:'');
  fs.writeFileSync(path.join(process.argv[3],`${id}-${c++}.cpp`),`${r.inc}\n${pre2}${ctx}\n${r.top?r.code:`void snippet_body(){\n${r.code}\n}`}\n`)}console.log('emitted',c)}
