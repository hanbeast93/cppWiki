// Renders the step-through diagrams on the patterns tabs. The format is described in patterns/README.md.
// fig = { title, frames: [ { say, rows: [ {type, label?, ...} ] } ] }. Bad input throws.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const STATES = ['hl', 'hl2', 'done', 'dim'];

function check(ok, msg) { if (!ok) throw Error(msg); }
// state of item i: the first of row.hl / row.hl2 / row.done / row.dim that lists it
const same = (a, b) => Array.isArray(a) ? a.length === b.length && a.every((x, i) => x === b[i]) : a === b;
const state = (row, i) => { const s = STATES.find(k => (row[k] || []).some(x => same(x, i))); return s ? ' ' + s : ''; };
const inRange = (row, n, what) => { for (const k of STATES) for (const i of row[k] || []) check(Number.isInteger(i) && i >= 0 && i < n, `${what}: ${k} index ${i} out of range`); };

// pointer names under each position; a pointer may sit one past either end (-1 or n)
function pointers(row, n, what) {
  const at = {};
  for (const [name, i] of Object.entries(row.ptr || {})) {
    check(Number.isInteger(i) && i >= -1 && i <= n, `${what}: pointer ${name}=${i} out of range`);
    (at[i] ??= []).push(name);
  }
  return at;
}

function cells(row) {
  const v = row.v, what = row.type;
  check(Array.isArray(v), `${what}: v must be an array`);
  inRange(row, v.length, what);
  const at = pointers(row, v.length, what);
  const cell = i => {
    const x = i >= 0 && i < v.length;
    return `<div class="dc"><span class="box${x ? state(row, i) : ' ghost'}">${x ? esc(v[i]) : ''}</span>${row.index ? `<small>${x ? i : ''}</small>` : ''}<span class="dptr">${(at[i] || []).map(esc).join(' ')}</span></div>`;
  };
  const ids = v.map((_, i) => i);
  if (at[-1]) ids.unshift(-1);
  if (at[v.length]) ids.push(v.length);
  return ids.length ? `<div class="dcells">${ids.map(cell).join('')}</div>` : '<div class="dempty">empty</div>';
}

const DRAW = {
  array: cells,
  queue: cells,   // front on the left
  stack: cells,   // bottom on the left, top on the right
  // hash map, set or any labelled values: v = ['2 → 0', ...]
  set: row => { check(Array.isArray(row.v), 'set: v'); inRange(row, row.v.length, 'set'); return row.v.length ? `<div class="dchips">${row.v.map((x, i) => `<span class="box${state(row, i)}">${esc(x)}</span>`).join('')}</div>` : '<div class="dempty">empty</div>'; },
  text: row => { check(typeof row.text == 'string', 'text: text'); return `<div class="dtext">${md(row.text)}</div>`; },
  // linked list: v values; links[i] joins node i and i+1: '>' forward, '<' backward, '-' none
  list: row => {
    const v = row.v; check(Array.isArray(v) && v.length, 'list: v'); inRange(row, v.length, 'list');
    const links = row.links || Array(v.length - 1).fill('>');
    check(links.length === v.length - 1, 'list: links needs v.length - 1 entries');
    const at = pointers(row, v.length, 'list'), em = i => `<span class="dptr">${(at[i] || []).map(esc).join(' ')}</span>`;
    const node = i => `<div class="dc"><span class="box${state(row, i)}">${esc(v[i])}</span>${em(i)}</div>`;
    const end = i => at[i] ? `<div class="dc"><span class="box null">∅</span>${em(i)}</div>` : '';
    const arrow = a => { check(a == '>' || a == '<' || a == '-', 'list: link ' + a); return `<span class="darrow">${a == '>' ? '→' : a == '<' ? '←' : ' '}</span>`; };
    return `<div class="dcells">${end(-1)}${v.map((_, i) => (i ? arrow(links[i - 1]) : '') + node(i)).join('')}${end(v.length)}</div>`;
  },
  // grid: v is a list of rows; hl etc. are [row, col] pairs
  grid: row => {
    const v = row.v; check(Array.isArray(v) && v.length && v.every(r => r.length === v[0].length), 'grid: v must be rectangular');
    for (const k of STATES) for (const [r, c] of row[k] || []) check(v[r] && c >= 0 && c < v[0].length, `grid: ${k} [${r},${c}] out of range`);
    const head = row.cols ? `<tr>${row.rows ? '<th></th>' : ''}${row.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>` : '';
    return `<table class="dgrid">${head}${v.map((r, i) => `<tr>${row.rows ? `<th>${esc(row.rows[i])}</th>` : ''}${r.map((x, j) => `<td class="box${state(row, [i, j])}">${esc(x)}</td>`).join('')}</tr>`).join('')}</table>`;
  },
  // binary tree in level order, null for a missing child
  tree: row => {
    const v = row.v; check(Array.isArray(v) && v.length && v[0] != null, 'tree: v'); inRange(row, v.length, 'tree');
    const depth = Math.floor(Math.log2(v.length)) + 1; check(depth <= 5, 'tree: at most 5 levels');
    const W = Math.max(240, 2 ** (depth - 1) * 46), H = depth * 56;
    const pos = v.map((_, i) => { const d = Math.floor(Math.log2(i + 1)), k = i - (2 ** d - 1); return [W * (k + .5) / 2 ** d, 26 + d * 56]; });
    const at = pointers(row, v.length, 'tree');
    const edges = v.map((x, i) => i && x != null ? (check(v[(i - 1) >> 1] != null, `tree: node ${i} has no parent`), line(pos[(i - 1) >> 1], pos[i], '')) : '').join('');
    return svg(W, H, edges + v.map((x, i) => x == null ? '' : node(pos[i], x, state(row, i), at[i])).join(''));
  },
  // graph: nodes [[x, y, label]], edges [[a, b, weight?]], directed; hl etc. are node indices, hlEdges / dimEdges edge indices
  graph: row => {
    const { nodes, edges = [] } = row; check(Array.isArray(nodes) && nodes.length, 'graph: nodes'); inRange(row, nodes.length, 'graph');
    for (const k of ['hlEdges', 'dimEdges']) for (const i of row[k] || []) check(edges[i], `graph: ${k} ${i} out of range`);
    for (const [x, y] of nodes) check(x >= 0 && y >= 0 && x <= 600 && y <= 320, 'graph: node position must be within 600 x 320');
    const at = pointers(row, nodes.length, 'graph');
    // leave room on the right for pointer names, which sit beside their node
    const W = Math.max(...nodes.map((n, i) => n[0] + Math.max(30, at[i] ? at[i].join(' ').length * 3.5 + 6 : 0))), H = Math.max(...nodes.map(n => n[1])) + 30;
    const draw = edges.map(([a, b, w], i) => {
      check(nodes[a] && nodes[b] && a !== b, `graph: bad edge ${i}`);
      const cls = (row.hlEdges || []).includes(i) ? ' hl' : (row.dimEdges || []).includes(i) ? ' dim' : '';
      const [x1, y1] = nodes[a], [x2, y2] = nodes[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      const tip = [x2 - ux * 18, y2 - uy * 18];
      const head = row.directed ? `<path class="ahead${cls}" d="M${tip[0]},${tip[1]}L${tip[0] - ux * 9 - uy * 5},${tip[1] - uy * 9 + ux * 5}L${tip[0] - ux * 9 + uy * 5},${tip[1] - uy * 9 - ux * 5}Z"/>` : '';
      const label = w == null ? '' : `<text class="w" x="${(x1 + x2) / 2 - uy * 11}" y="${(y1 + y2) / 2 + ux * 11}">${esc(w)}</text>`;
      return line([x1, y1], [x2, y2], cls) + head + label;
    }).join('');
    return svg(W, H, draw + nodes.map(([x, y, l], i) => node([x, y], l, state(row, i), at[i])).join(''));
  },
  // number line: v [[start, end, label?]]; min and max fix the scale across frames
  intervals: row => {
    const { v, min, max } = row; check(Array.isArray(v) && Number.isFinite(min) && max > min, 'intervals: needs v, min, max'); inRange(row, v.length, 'intervals');
    const x = t => 20 + 440 * (t - min) / (max - min), H = v.length * 26 + 8;
    return v.length ? svg(480, H, v.map(([s, e, l], i) => { check(s >= min && e <= max && s <= e, `intervals: [${s},${e}] outside scale`); return `<rect class="nd${state(row, i)}" x="${x(s)}" y="${i * 26 + 4}" width="${Math.max(4, x(e) - x(s))}" height="20" rx="4"/><text x="${x((s + e) / 2)}" y="${i * 26 + 14}">${esc(l ?? `${s}–${e}`)}</text>`; }).join('')) : '<div class="dempty">empty</div>';
  },
};
const svg = (w, h, body) => `<svg viewBox="0 -8 ${w} ${h + 8}" width="${w}" height="${h + 8}" aria-hidden="true">${body}</svg>`;
const line = (a, b, cls) => `<line class="ed${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
const node = ([x, y], label, cls, ptr) => `<circle class="nd${cls}" cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y}">${esc(label)}</text>${ptr ? `<text class="ptr" x="${x}" y="${y - 25}">${esc(ptr.join(' '))}</text>` : ''}`;

function figure(fig) {
  check(fig && typeof fig.title == 'string' && fig.title.trim(), 'figure: needs a title');
  check(Array.isArray(fig.frames) && fig.frames.length >= 1 && fig.frames.length <= 16, `figure "${fig.title}": 1 to 16 frames`);
  const frames = fig.frames.map((f, k) => {
    const where = `figure "${fig.title}" frame ${k + 1}`;
    check(typeof f.say == 'string' && f.say.trim() && !((f.say.match(/`/g) || []).length % 2), where + ': needs say, with balanced backticks');
    check(Array.isArray(f.rows) && f.rows.length, where + ': needs rows');
    const rows = f.rows.map(r => {
      check(DRAW[r.type], where + ': unknown row type ' + r.type);
      try { return `<div class="drow">${r.label ? `<span class="dlabel">${esc(r.label)}</span>` : ''}${DRAW[r.type](r)}</div>`; }
      catch (e) { throw Error(where + ': ' + e.message); }
    }).join('');
    return `<div class="frame${k ? '' : ' on'}">${rows}<p class="say">${md(f.say)}</p></div>`;
  }).join('');
  const many = fig.frames.length > 1;
  return `<figure class="dia"><figcaption>${md(fig.title)}</figcaption><div class="frames">${frames}</div>${many ? `<div class="dctl"><button type="button" data-d="prev">Back</button><button type="button" data-d="play">Play</button><button type="button" data-d="next">Next</button><span class="dstep">Step 1 of ${fig.frames.length}</span></div>` : ''}</figure>`;
}
module.exports = figure;
