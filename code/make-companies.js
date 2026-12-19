// Rebuilds code/companies.json: which companies are reported to ask each problem.
// Inputs:
//  - code/company-data/<Company>.csv, the "All" file of each company in
//    github.com/liquidslr/leetcode-company-wise-problems (columns: Difficulty,
//    Title, Frequency, Acceptance Rate, Link, Topics). Frequency is relative to that
//    company's most-asked problem (100). Not committed; see README.
//  - code/companies-extra.txt: hand-checked reports, as slug|Company|source
// Output: { slug: [[company, frequency or null, source or null], ...] }
//
// Autonomous-vehicle and robotics companies are listed for every problem they are
// tagged with, since their lists are short. The big-tech lists are huge (Google tags
// over 2,000 problems), so a problem counts only at frequency >= BIG_MIN.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'company-data');
const AV = ['Waymo', 'Zoox', 'Cruise', 'Aurora', 'Nuro', 'Applied-Intuition'];
const BIG = ['Google', 'Meta', 'Amazon', 'Apple', 'Microsoft', 'Netflix'];
const BIG_MIN = 60;
const out = {};
const add = (slug, co, f, src) => (out[slug] ??= []).push([co, f, src]);
for (const co of [...AV, ...BIG]) {
  const f = path.join(dir, co + '.csv');
  if (!fs.existsSync(f)) { console.warn('missing ' + f); continue; }
  for (const l of fs.readFileSync(f, 'utf8').trim().split('\n').slice(1)) {
    const m = l.match(/^\w+,.*?,([\d.]+),[\d.e-]+,https:\/\/leetcode\.com\/problems\/([^,/]+)\/?,/);
    if (!m) continue;
    const freq = +m[1];
    if (AV.includes(co) || freq >= BIG_MIN) add(m[2], co.replace('-', ' '), Math.round(freq), null);
  }
}
for (const l of fs.readFileSync(path.join(__dirname, 'companies-extra.txt'), 'utf8').trim().split('\n')) {
  const [slug, co, src] = l.split('|');
  add(slug, co, null, src);
}
// AV and robotics first, then big tech, each by name
const order = [...AV.map(x => x.replace('-', ' ')), 'Wayve', 'Motional', ...BIG];
for (const v of Object.values(out)) v.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
fs.writeFileSync(path.join(__dirname, 'companies.json'), JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"'));
console.log('problems with a company tag', Object.keys(out).length);
