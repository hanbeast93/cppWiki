// node patterns/check.js [topic-id ...]   (no ids: every topic)
// Validates patterns/<id>.js without running the full build. build.js applies the same rules.
const fs = require('fs'), path = require('path');
const figure = require('../diagrams.js');
const T = require('../content.js'), PR = require('../code/practice.json');
const known = new Set(Object.values(PR).flat().map(p => p.slug));
const ids = process.argv.length > 2 ? process.argv.slice(2) : T.map(t => t.id);
let bad = 0;
const fail = (id, m) => { bad++; console.error(`${id}: ${m}`); };
for (const id of ids) {
  const t = T.find(x => x.id == id);
  if (!t) { fail(id, 'no such topic'); continue; }
  const f = path.join(__dirname, id + '.js');
  if (!fs.existsSync(f)) { fail(id, 'missing patterns file'); continue; }
  const P = require(f);
  const text = s => { if (typeof s != 'string' || !s.trim()) return false; if ((s.match(/`/g) || []).length % 2) return false; return true; };
  const draw = (what, fig) => { try { figure(fig); } catch (e) { fail(id, `${what}: ${e.message}`); } };
  const c = P.concept;
  if (!c || !Array.isArray(c.text) || c.text.length < 2 || c.text.length > 4 || !c.text.every(text)) fail(id, 'concept.text must be 2 to 4 paragraphs');
  draw('concept', c && c.fig);
  for (const p of P.patterns || []) { if (!text(p.idea)) fail(id, `${p.name}: bad idea`); if (p.fig) draw(p.name, p.fig); }
  if (!text(P.intro)) fail(id, 'intro must be a non-empty string with balanced backticks');
  if (!Array.isArray(P.patterns) || P.patterns.length < 3) fail(id, 'need at least 3 patterns');
  const code = fs.readFileSync(path.join(__dirname, '..', 'code', id + '.cpp'), 'utf8');
  const regions = [...code.matchAll(/^\/\/@ pattern (?:\d+\| ?)?(.*)$/gm)].map(m => m[1]);
  const used = new Set();
  for (const p of P.patterns || []) {
    const n = p.name || '(unnamed)';
    for (const k of ['name', 'when', 'why', 'watch', 'cost']) if (!text(p[k])) fail(id, `${n}: bad ${k}`);
    if (!Array.isArray(p.how) || p.how.length < 2 || p.how.length > 5 || !p.how.every(text)) fail(id, `${n}: how must be 2 to 5 strings`);
    if (!Array.isArray(p.problems) || p.problems.length < 2 || p.problems.length > 7) fail(id, `${n}: problems must list 2 to 7 slugs`);
    for (const s of p.problems || []) if (!known.has(s)) fail(id, `${n}: unknown problem slug ${s}`);
    if (p.code) { if (!regions.includes(p.code)) fail(id, `${n}: no pattern region titled "${p.code}"`); used.add(p.code); }
  }
  for (const r of regions) if (!used.has(r)) fail(id, `pattern region "${r}" is not attached to any pattern`);
  if (!Array.isArray(P.tips) || P.tips.length != t.tips.length) fail(id, `tips must have ${t.tips.length} lists, one per tip in content.js`);
  for (const l of P.tips || []) {
    if (!Array.isArray(l) || l.length < 1 || l.length > 4) fail(id, 'each tip needs 1 to 4 problems');
    for (const s of l || []) if (!known.has(s)) fail(id, `tip: unknown problem slug ${s}`);
  }
}
if (bad) { console.error(bad + ' problem(s)'); process.exit(1); }
console.log('patterns ok:', ids.join(' '));
