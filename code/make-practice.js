// Rebuilds code/practice.json: the curated problems in content.js (with notes),
// then the verified extras in practice-extras.txt, then NeetCode's full list for
// the topic's pattern. Difficulty comes from NeetCode, then difficulty.json
// (doocs), then the extras file, whose entries were checked against doocs.
const fs = require('fs'), path = require('path');
const T = require('../content.js'), nc = require('./neetcode-problems.json'), D = require('./difficulty.json');
const ex = fs.readFileSync(path.join(__dirname, 'practice-extras.txt'), 'utf8').trim().split('\n')
  .map(l => { const [t, n, s, name, d, note] = l.split('|'); return {t, s, name, d, note}; });
const ncBy = Object.fromEntries(nc.map(p => [p.link.replace(/\/$/, ''), p]));
const PREM = new Set(['meeting-rooms', 'meeting-rooms-ii', 'alien-dictionary',
  'logger-rate-limiter', 'design-tic-tac-toe', 'shortest-distance-from-all-buildings', 'minimum-knight-moves',
  'number-of-islands-ii', 'number-of-distinct-islands', 'robot-room-cleaner', 'sparse-matrix-multiplication',
  'dot-product-of-two-sparse-vectors', 'best-meeting-point', 'design-hit-counter']);
const ord = {Easy: 0, Medium: 1, Hard: 2}, out = {};
for (const t of T) {
  const seen = new Map();
  const add = (s, name, note, d) => {
    if (seen.has(s)) return;
    const n = ncBy[s] || {}, dd = n.difficulty || D[s] || d;
    if (!dd) throw Error('no difficulty for ' + s);
    seen.set(s, {slug: s, name: n.problem || name, note: note || '', d: dd,
      nc150: !!n.neetcode150, b75: !!n.blind75, prem: !!n.premium || PREM.has(s)});
  };
  for (const p of t.practice) add(p.slug, p.name, p.note);
  for (const e of ex.filter(e => e.t == t.id)) add(e.s, e.name, e.note, e.d);
  for (const p of nc.filter(p => p.pattern == t.name).sort((a, b) => b.neetcode150 - a.neetcode150))
    add(p.link.replace(/\/$/, ''), p.problem, '');
  out[t.id] = [...seen.values()].sort((a, b) => ord[a.d] - ord[b.d]);
}
fs.writeFileSync(path.join(__dirname, 'practice.json'), JSON.stringify(out, null, 1));
console.log('problems', Object.values(out).flat().length);
