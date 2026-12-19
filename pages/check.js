// node pages/check.js cpp-<name> [...]   (no names: every extra C++ reference file)
// Checks pages/<name>.js against code/<name>.cpp without running the full build.
const fs = require('fs'), path = require('path');
const T = require('../content.js'), headerOf = require('../headers.js');
const all = ['types', 'lib', 'sorting', 'memory', 'templates', 'concurrency', 'patterns'].map(x => 'cpp-' + x);
let bad = 0;
const fail = (id, m) => { bad++; console.error(`${id}: ${m}`); };
for (const id of process.argv.length > 2 ? process.argv.slice(2) : all) {
  const P = require(`./${id}.js`), code = fs.readFileSync(path.join(__dirname, '..', 'code', id + '.cpp'), 'utf8');
  const text = s => typeof s == 'string' && s.trim() && !((s.match(/`/g) || []).length % 2);
  const ids = new Set();
  for (const s of P.sections || []) {
    ids.add(s.id);
    if (!/^\w+$/.test(s.id)) fail(id, `bad section id ${s.id}`);
    if (!text(s.title) || !text(s.short)) fail(id, `${s.id}: needs title and short`);
    for (const p of [...(s.intro || []), ...(s.after || [])]) if (!text(p)) fail(id, `${s.id}: empty paragraph or unbalanced backticks`);
    if (s.table) for (const r of [s.table.head, ...s.table.rows]) { if (r.length != s.table.head.length) fail(id, `${s.id}: table row length`); for (const c of r) if (c && !text(c)) fail(id, `${s.id}: table cell ${c}`); }
    for (const t of s.see || []) if (!T.some(x => x.id == t)) fail(id, `${s.id}: no topic ${t}`);
  }
  for (const k of ['qa', 'tips']) for (const [q, a] of P[k] || []) if (!text(q) || !text(a)) fail(id, `${k}: bad entry ${q}`);
  let open = null;
  const kinds = new Set();
  for (const l of code.split('\n')) {
    const m = l.match(/^\/\/@ (\w+)/);
    if (!m) continue;
    if (m[1] == 'end') open = null;
    else { if (open) fail(id, 'nested region'); open = m[1]; kinds.add(m[1]); if (!ids.has(m[1])) fail(id, `region kind ${m[1]} has no section`); }
  }
  if (open) fail(id, 'unclosed region');
  for (const s of ids) if (!kinds.has(s)) fail(id, `section ${s} has no code region`);
  const strip = code.replace(/("(?:\\.|[^"\\\n])*")|\/\/.*$/gm, (m, q) => q ? '""' : '');
  for (const n of new Set([...strip.matchAll(/std::(?:ranges::)?(\w+)/g)].map(m => m[1])))
    if (!['ssize', 'erase_if', 'erase', 'ranges'].includes(n) && !headerOf(n)) fail(id, `headers.js has no header for std::${n}`);
}
if (bad) { console.error(bad + ' problem(s)'); process.exit(1); }
console.log('pages ok');
