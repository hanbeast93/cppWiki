// Patterns tab for Advanced Graphs. See patterns/README.md for the format.
// Figure builders: each one runs the algorithm and records a frame as it goes.
const chips = (label, v, extra) => ({ type: 'set', label, v: [...v], ...extra });
const INF = 1e9, show = d => d === INF ? '∞' : d;

function conceptFig() {
  const nodes = [[60, 120, 'A'], [240, 40, 'B'], [240, 200, 'C'], [420, 120, 'D']];
  const edges = [[0, 3, 9], [0, 1, 2], [1, 3, 3], [0, 2, 1], [2, 3, 7]];
  const f = (say, hlEdges, text) => ({ say, rows: [{ type: 'graph', label: 'the number on a line is what it costs to use it', nodes, edges, hlEdges, hl: [0, 3] }, { type: 'text', text }] });
  return { title: 'Three routes from A to D', frames: [
    f('We want to get from A to D. Lines now have costs, such as minutes of travel.', [], 'which route is cheapest?'),
    f('The direct road has the fewest edges, but it costs 9.', [0], 'A → D = 9'),
    f('Going through C costs 1 + 7.', [3, 4], 'A → C → D = 8'),
    f('Going through B costs 2 + 3. It is the cheapest, so counting edges would have given the wrong answer.', [1, 2], 'A → B → D = 5') ] };
}

// Dijkstra; combine() decides what the cost of a longer path is
function pathFig(title, nodes, edges, directed, combine, costName, intro) {
  const dist = nodes.map(() => INF); dist[0] = 0;
  const heap = [[0, 0]], done = [], frames = [];
  const name = i => nodes[i][2];
  const push = (say, hl, hlEdges) => frames.push({ say, rows: [
    { type: 'graph', nodes, edges, directed, hl, done: done.filter(x => !hl.includes(x)), hlEdges },
    chips(costName, dist.map((d, i) => `${name(i)}: ${show(d)}`)),
    chips('min-heap (cost, node), smallest first', heap.map(([d, n]) => `(${d}, ${name(n)})`)) ] });
  push(intro, [], []);
  while (heap.length) {
    const [d, u] = heap.shift();
    if (d > dist[u]) { push(`Pop (${d}, ${name(u)}). ${name(u)} already has ${dist[u]}, so this entry is out of date. Skip it.`, [u], []); continue; }
    done.push(u);
    const better = [], used = [];
    edges.forEach(([a, b, w], i) => {
      const v = a === u ? b : !directed && b === u ? a : -1;
      if (v < 0 || done.includes(v)) return;
      const nd = combine(d, w);
      if (nd < dist[v]) { dist[v] = nd; heap.push([nd, v]); better.push(`${name(v)} = ${nd}`); used.push(i); }
    });
    heap.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    push(`Pop (${d}, ${name(u)}): ${name(u)} is final.${better.length ? ' Improved: ' + better.join(', ') + '.' : ' Nothing improves.'}`, [u], used);
  }
  return { title, frames };
}
const dN = [[60, 120, '1'], [240, 40, '2'], [240, 200, '3'], [420, 120, '4']];

function zeroOneFig() {
  const nodes = [[50, 110, 'A'], [180, 40, 'B'], [180, 190, 'C'], [320, 190, 'D'], [430, 100, 'E']];
  const edges = [[0, 1, 1], [0, 2, 0], [2, 1, 0], [2, 3, 1], [1, 4, 1], [3, 4, 0]];
  const dist = nodes.map(() => INF); dist[0] = 0;
  const dq = [0], frames = [], name = i => nodes[i][2], done = [];
  const push = (say, hl, hlEdges) => frames.push({ say, rows: [
    { type: 'graph', label: 'every edge costs 0 or 1', nodes, edges, directed: true, hl, hlEdges, done: done.filter(x => !hl.includes(x)) },
    chips('distance from A', dist.map((d, i) => `${name(i)}: ${show(d)}`)),
    { type: 'queue', label: 'deque (we take from the front, on the left)', v: dq.map(name) } ] });
  push('Start with A in the deque, a queue you can add to at both ends.', [], []);
  while (dq.length) {
    const u = dq.shift(), acts = [], used = [];
    edges.forEach(([a, b, w], i) => {
      if (a !== u || dist[u] + w >= dist[b]) return;
      dist[b] = dist[u] + w; used.push(i);
      if (w) { dq.push(b); acts.push(`${name(b)} costs 1 more, to the back`); }
      else { dq.unshift(b); acts.push(`${name(b)} is free, to the front`); }
    });
    const again = done.includes(u);
    done.push(u);
    push(`Take ${name(u)}${again ? ' again (already handled, nothing changes)' : ''}.${acts.length ? ' ' + acts.join('; ') + '.' : again ? '' : ' Nothing improves.'}`, [u], used);
  }
  return { title: '0-1 BFS from A', frames };
}

function limitFig() {
  const nodes = [[60, 160, '0'], [200, 60, '1'], [340, 60, '2'], [480, 160, '3']];
  const edges = [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 10], [0, 2, 5]];
  let dist = [0, INF, INF, INF]; const k = 2, frames = [];
  const push = (say, hlEdges) => frames.push({ say, rows: [
    { type: 'graph', label: 'flights with prices, from city 0 to city 3', nodes, edges, directed: true, hl: [0], hl2: [3], hlEdges },
    { type: 'array', label: 'cheapest price to city 0, 1, 2, 3', v: dist.map(show), index: true } ] });
  push(`At most ${k} stops means at most ${k + 1} flights. Before any flight, only city 0 is reachable.`, []);
  for (let round = 1; round <= k + 1; round++) {
    const next = [...dist], used = [];
    edges.forEach(([a, b, w], i) => { if (dist[a] + w < next[b]) { next[b] = dist[a] + w; used[b] = i; } });
    dist = next;
    push(`Round ${round}: extend last round's prices by one flight. Now these are the best prices with at most ${round} flight${round > 1 ? 's' : ''}.`, used.filter(x => x !== undefined));
  }
  push(`The answer is ${dist[3]}, the route 0 → 1 → 2 → 3.`, [0, 1, 2]);
  return { title: 'Cheapest flight with at most 2 stops', frames };
}

function dsuFig() {
  const spot = [[60, 0], [160, 0], [260, 0], [360, 0], [460, 0]];
  const parent = [0, 1, 2, 3, 4], size = [1, 1, 1, 1, 1], frames = [];
  const find = x => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  const depth = i => parent[i] === i ? 0 : 1 + depth(parent[i]);
  const push = (say, hl) => frames.push({ say, rows: [
    { type: 'graph', label: 'arrows point to the parent; the top node of a tree is its root', nodes: spot.map(([x], i) => [x, 40 + 80 * depth(i), String(i)]), edges: parent.map((p, i) => [i, p]).filter(([i, p]) => i !== p), directed: true, hl },
    chips('tree size at each root', parent.map((p, i) => p === i ? `root ${i}: ${size[i]}` : null).filter(Boolean)) ] });
  push('Five separate items, each its own root.', []);
  const unite = (a, b) => {
    let x = find(a), y = find(b);
    if (x === y) return push(`unite(${a}, ${b}): both find root ${x}. Already connected, so return false.`, [a, b]);
    if (size[x] < size[y]) [x, y] = [y, x];
    parent[y] = x; size[x] += size[y];
    push(`unite(${a}, ${b}): hang the smaller tree (root ${y}) under root ${x}.`, [x, y]);
  };
  unite(0, 1); unite(2, 3); unite(0, 2);
  find(3);
  push('find(3) walks up to the root and re-points nodes higher on the way (path halving), so the next walk is shorter.', [3]);
  unite(3, 4); unite(1, 4);
  return { title: 'Union-find trees for 5 items', frames };
}

function primFig() {
  const p = [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]], frames = [];
  const nodes = p.map(([x, y], i) => [50 + x * 60, 250 - y * 22, String.fromCharCode(65 + i)]);
  const name = i => nodes[i][2], n = p.length, cost = Array(n).fill(INF), from = [], done = [], edges = [];
  cost[0] = 0; let total = 0;
  const push = (say, hl) => frames.push({ say, rows: [
    { type: 'graph', label: 'points; a connection costs |x difference| + |y difference|', nodes, edges: edges.map(e => [...e]), hl, done: done.filter(x => !hl.includes(x)), hlEdges: edges.map((_, i) => i) },
    chips('cheapest link from the tree', cost.map((c, i) => done.includes(i) ? `${name(i)}: in` : `${name(i)}: ${show(c)}`)),
    { type: 'text', text: `total cost = ${total}` } ] });
  push('Grow one tree. Start it at A.', [0]);
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done.includes(i) && (u < 0 || cost[i] < cost[u])) u = i;
    done.push(u); total += cost[u];
    if (from[u] !== undefined) edges.push([from[u], u, cost[u]]);
    for (let v = 0; v < n; v++) {
      const d = Math.abs(p[u][0] - p[v][0]) + Math.abs(p[u][1] - p[v][1]);
      if (!done.includes(v) && d < cost[v]) { cost[v] = d; from[v] = u; }
    }
    push(step ? `${name(u)} has the cheapest link (${cost[u]}), so add it. Then update the other links.` : 'Record how far every other point is from A.', [u]);
  }
  push(`All points are connected for a total of ${total}.`, []);
  return { title: "Prim's algorithm on 5 points", frames };
}

function bridgeFig() {
  const nodes = [[60, 60, '0'], [60, 200, '1'], [190, 130, '2'], [330, 130, '3'], [460, 130, '4']];
  const edges = [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4]];
  const disc = [], low = [], frames = [], bridges = []; let t = 0;
  const push = (say, hl) => frames.push({ say, rows: [
    { type: 'graph', label: 'amber edges are bridges', nodes, edges, hl, hlEdges: [...bridges] },
    chips('node: disc / low', nodes.map((_, i) => `${i}: ${disc[i] ?? '?'} / ${low[i] ?? '?'}`)) ] });
  push('disc is the order in which the search first reaches a node. low is the earliest disc it can get back to without reusing the edge it came in by.', []);
  const go = (u, via) => {
    disc[u] = low[u] = t++;
    push(`Reach node ${u}: disc = ${disc[u]}.`, [u]);
    edges.forEach(([a, b], i) => {
      const v = a === u ? b : b === u ? a : -1;
      if (v < 0 || i === via) return;
      if (disc[v] === undefined) {
        go(v, i);
        low[u] = Math.min(low[u], low[v]);
        const br = low[v] > disc[u];
        if (br) bridges.push(i);
        push(br ? `Back at ${u}: low of ${v} is ${low[v]}, above disc of ${u} (${disc[u]}). Nothing under ${v} gets back, so ${u}-${v} is a bridge.` : `Back at ${u}: ${v} can get back to ${low[v]}, so ${u}-${v} lies on a cycle.`, [u]);
      } else if (disc[v] < low[u]) { low[u] = disc[v]; push(`Node ${u} has an edge to the already visited node ${v}, so low of ${u} drops to ${low[u]}.`, [u]); }
    });
  };
  go(0, -1);
  return { title: 'Finding bridges with a DFS', frames };
}

module.exports = {
  concept: {
    text: [
      "Here each edge of a graph carries a number, called its weight. It might be a distance, a time or a price. The cost of a route is usually the sum of the weights along it.",
      "That changes the question. A route with more edges can be cheaper than a route with fewer, so plain BFS, which only counts edges, no longer finds the best one.",
      "Two goals come up most. A shortest path is the cheapest route from one node to another. A spanning tree is a set of edges that connects every node without any loop, and the minimum one has the lowest total cost.",
    ],
    fig: conceptFig()
  },
  intro: "These problems put numbers on the edges. First ask what you are optimising: the cheapest path from one node (Dijkstra), the cheapest way to connect everything (a spanning tree), or something about order or structure (topological sort, Euler path, bridges). The patterns differ in what “distance” means and in which shortcut applies, such as weights of only 0 and 1.",
  patterns: [
    {
      name: "Dijkstra with a priority queue",
      idea: "Keep the best cost found so far to every node. Always work next on the unfinished node that is cheapest to reach, and see whether going through it makes its neighbors cheaper. A priority queue (min-heap) hands you that cheapest node each time.",
      fig: pathFig('Dijkstra from node 1', dN, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5]], true, (d, w) => d + w, 'best distance', 'Node 1 costs 0. All others are unknown (∞).'),
      when: "You need the cheapest path from one source in a graph with non-negative weights. Typical wording: “time for a signal to reach every node”, “minimum effort”, “probability of the best path”, “number of shortest paths”. Grids with different costs per cell count as graphs too.",
      why: "Take the unfinished node with the smallest distance. Any other route to it must go through a node that is at least as far, then add a weight of 0 or more, so it cannot be cheaper. That makes the node final, and each edge is tried once from it. Negative weights break exactly this argument.",
      how: [
        "Build an adjacency list and set `dist` to a large value for every node except the source, which is 0.",
        "Push `{0, src}` into a `std::priority_queue` with `std::greater<>`, so the pair with the smallest distance is on top.",
        "Pop `{d, u}`. If `d > dist[u]` the entry is stale, so skip it. Otherwise try `dist[u] + w` for each edge and push any improvement."
      ],
      watch: "Put the distance first in the pair, since pairs compare `first` first. A `std::priority_queue` has no decrease-key, so the same node can be in it several times, and the stale check is what keeps the cost at O((V + E) log V). Use `long long` when sums can pass `INT_MAX`, and do not add a weight to an infinite sentinel. A graph that is not connected leaves unreached nodes at the sentinel, which usually means answer -1.",
      cost: "O((V + E) log V) time, O(V + E) space",
      problems: ["network-delay-time", "path-with-maximum-probability", "number-of-ways-to-arrive-at-destination", "swim-in-rising-water"]
    },
    {
      name: "Change what “distance” means",
      idea: "The same method works when a route's cost is not a sum. For a hike you might care only about the steepest single step. You change how a route's cost grows when you add an edge, and keep the rest.",
      fig: pathFig('Smallest possible largest step, from A', [[60, 120, 'A'], [240, 40, 'B'], [240, 200, 'C'], [420, 120, 'D']], [[0, 1, 2], [0, 2, 6], [1, 2, 3], [1, 3, 8], [2, 3, 4]], false, (d, w) => Math.max(d, w), 'largest step needed', 'Here the cost of a route is its biggest single edge: max, not sum.'),
      when: "The path cost is not a sum of edge weights: it is the largest edge on the path, the product of probabilities, the worst step in a grid, or the time you have to wait before you can move. Typical wording: “minimise the maximum”, “maximum probability”, “minimum effort”.",
      why: "Dijkstra needs a cost that never gets better when a path gets longer. It also needs a combine step that keeps order: a better path stays at least as good after adding the same edge. `max(d, w)` qualifies, and so does `d * p` for probabilities of at most 1 (with a max-heap). The same loop and argument then apply.",
      how: [
        "Decide the combine step: `d + w`, `max(d, w)`, `d * p`.",
        "Pick the heap order that matches: min-heap for costs, max-heap for probabilities.",
        "Keep the stale-entry check, comparing against the best value stored for that node."
      ],
      watch: "Check the monotonicity before reusing Dijkstra: a cost that can decrease along a path (a negative edge, or a probability above 1) breaks it. For products, many multiplications of small values can underflow in `double`. For “minimise the maximum” problems on a grid, binary search plus BFS and union-find on sorted cells are also valid, so mention the alternatives.",
      cost: "O((V + E) log V) time, same as Dijkstra",
      problems: ["path-with-minimum-effort", "swim-in-rising-water", "path-with-maximum-probability", "network-delay-time"]
    },
    {
      name: "0-1 BFS when weights are 0 or 1",
      idea: "Some moves are free and the others cost 1. A queue you can add to at both ends is enough. Put free moves at the front so they are handled right away, and costly moves at the back.",
      fig: zeroOneFig(),
      when: "Every edge costs either 0 or 1, or a grid move is free in one case and costs one in another (follow the arrow, or change it). Typical wording: “minimum number of changes”, “minimum number of obstacles removed”.",
      why: "A deque is a queue open at both ends. A zero-cost edge goes to the front, so the node is handled at the same distance as its parent. A one-cost edge goes to the back. The deque only ever holds two different distances, in order, so no heap is needed and the search is O(V + E).",
      how: [
        "Use a `std::deque` of nodes and a `dist` array with an infinite sentinel.",
        "For a 0-cost edge, relax and `push_front`. For a 1-cost edge, relax and `push_back`.",
        "Relax only when the new distance is strictly smaller, so a node enters again only if it really improved."
      ],
      watch: "A plain FIFO queue is wrong here, because a zero-cost edge reached late would be processed too late. If weights can be 0, 1 and 2, or arbitrary, return to Dijkstra. Say that this is Dijkstra with a cheaper data structure. With unit weights everywhere, such as Shortest Path in Binary Matrix, a plain FIFO queue is enough.",
      cost: "O(V + E) time, O(V) space",
      problems: ["minimum-cost-to-make-at-least-one-valid-path-in-a-grid", "shortest-path-in-binary-matrix"]
    },
    {
      name: "A limit on the number of edges",
      idea: "You want the cheapest route that uses at most a certain number of legs. Work in rounds. Round 1 finds the best prices using one flight, round 2 using up to two, and so on.",
      fig: limitFig(),
      code: "A limit on the number of edges",
      when: "A path is only allowed to use at most `k` edges, stops or flights, or a graph has negative edges. Typical wording: “at most k stops”, “cheapest flight within k”, “detect a negative cycle”.",
      why: "Dijkstra keeps only the cheapest route to a node, even if it used too many edges, and a pricier but shorter route is then lost. Bellman-Ford tries every edge in rounds. After round `i`, `dist` holds the best cost using at most `i` edges. Each round must read a copy of the previous values, or one round can chain several edges.",
      how: [
        "Set `dist[src] = 0` and everything else to infinity.",
        "Repeat `k + 1` times, because `k` stops means `k + 1` flights: copy `dist` to `next`, relax every edge from `dist` into `next`, then swap them.",
        "Return `dist[dst]`, or -1 if it is still infinite."
      ],
      watch: "Without the copy, one round can chain several edges and the limit stops meaning anything. Skip edges whose source is infinite, or the addition overflows. Unrestricted Bellman-Ford needs `V - 1` rounds, and a further relaxation in round `V` shows a negative cycle. It runs in O(V · E), so it is slower than Dijkstra when no limit and no negative edges exist.",
      cost: "O(k · E) time, O(V) space",
      problems: ["cheapest-flights-within-k-stops", "shortest-path-in-a-grid-with-obstacles-elimination"]
    },
    {
      name: "Union-find",
      idea: "Keep nodes in groups, each group drawn as a small tree with one root. To check two nodes, climb to their roots and compare. To merge groups, hang one root under the other.",
      fig: dsuFig(),
      code: "Union-find",
      when: "Edges arrive one at a time and you must answer “are these connected?” or “does this edge close a cycle?”, or you must count components while merging. Typical wording: “redundant connection”, “merge accounts”, “is this a valid tree”.",
      why: "`find` follows parents to the root, and `unite` joins two roots. Path halving (pointing a node at its grandparent) and union by size (small tree under big) keep trees almost flat. So each operation is O(α(n)), a function that stays below 5 for any realistic input. That beats running a DFS again after every edge.",
      how: [
        "Start with `parent[i] = i` and `size[i] = 1`.",
        "`find(x)` walks to the root and halves the path as it goes.",
        "`unite(a, b)` finds both roots, returns `false` if they are equal (the edge closes a cycle), and otherwise attaches the smaller tree under the larger."
      ],
      watch: "A node's parent is not its root until you call `find`, so never compare `parent[a]` directly. For Redundant Connection, return the last edge in the input that makes `unite` fail. A graph with `n` nodes is a tree only if it has `n - 1` edges and never closes a cycle. Union-find cannot undo a merge.",
      cost: "O(α(n)) per operation, O(n) space",
      problems: ["redundant-connection", "graph-valid-tree", "accounts-merge", "number-of-good-paths", "remove-max-number-of-edges-to-keep-graph-fully-traversable"]
    },
    {
      name: "Minimum spanning tree: Prim or Kruskal",
      idea: "Connect every point as cheaply as possible, with no loops. Prim starts from one point and repeatedly adds the cheapest link to a point not yet connected. Kruskal instead takes the cheapest links anywhere, skipping any that would form a loop.",
      fig: primFig(),
      code: "Minimum spanning tree with Prim",
      when: "You must connect all nodes at the lowest total cost: “connect all points”, “lay cables”, “keep the graph connected with fewest edges”. The answer is a set of edges, not a path from one source.",
      why: "The cut property: split the nodes into two groups in any way, and a cheapest edge between the groups belongs to some minimum spanning tree. Prim takes the cheapest edge leaving its tree. Kruskal takes edges in order of weight when they join two different components (union-find checks that). On a complete graph, array Prim in O(n²) beats sorting about n²/2 edges. On a sparse graph, one with few edges, Kruskal is simpler.",
      how: [
        "Prim, dense: keep `best[i]`, the cheapest edge from the tree to node `i`, and a `used` flag.",
        "Each round pick the unused node with the smallest `best`, add its cost, then update `best` for the others.",
        "Kruskal, sparse: sort edges by weight, and add each edge whose `unite` call returns true, until `n - 1` edges are in."
      ],
      watch: "Manhattan distances between integer points fit in `int`, but total costs may not, so check the limits. MST is not a shortest-path tree: the path between two nodes inside an MST is not necessarily their shortest path. If the graph may be disconnected, Kruskal ends with fewer than `n - 1` edges, which signals “impossible”.",
      cost: "Prim (array) O(V²), Prim (heap) O(E log V), Kruskal O(E log E)",
      problems: ["min-cost-to-connect-all-points", "redundant-connection", "remove-max-number-of-edges-to-keep-graph-fully-traversable", "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree"]
    },
    {
      name: "Order and structure: topological sort, Euler path, bridges",
      idea: "These questions are about how the graph is wired, not about costs. You may need a valid order of items, a walk that uses every edge once, or the links whose removal splits the graph. The last kind is called a bridge, shown below.",
      fig: bridgeFig(),
      when: "The question is about dependency order, using every edge exactly once, or which edge's removal disconnects the graph. Typical wording: “derive the alphabet from a sorted dictionary”, “use every ticket exactly once”, “critical connections”.",
      why: "A topological order (every arrow points forward) exists exactly when a directed graph has no cycle. Kahn's algorithm finds it by removing nodes with no incoming edges. An Euler path uses each edge once, and Hierholzer's algorithm builds it with a DFS that appends a node after all its edges are used. A tree edge `(u, v)`, one the DFS used to first reach `v`, is a bridge when `low[v] > disc[u]`.",
      how: [
        "Alien Dictionary: compare adjacent words, add an edge at the first differing letter, then run Kahn's algorithm.",
        "Reconstruct Itinerary: sort destinations (a `std::multiset` or sorted vector, popping from the smallest), run DFS, append a node on return, then reverse.",
        "Bridges: DFS recording `disc` and `low`, skip the edge back to the parent, and mark `(u, v)` when `low[v] > disc[u]`."
      ],
      watch: "In Alien Dictionary, a longer word before its own prefix (`abc` before `ab`) is invalid, and a result shorter than the number of distinct letters means a cycle. Itinerary must be built in reverse. Recursive DFS on a graph with 10⁵ nodes can overflow the stack, so consider an explicit stack. For bridges, a parallel edge between the same two nodes is not a bridge, so skip the parent edge by edge id, not by node.",
      cost: "O(V + E) time for each, plus sorting for the itinerary",
      problems: ["alien-dictionary", "reconstruct-itinerary", "critical-connections-in-a-network", "course-schedule-ii"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["shortest-path-in-binary-matrix", "minimum-cost-to-make-at-least-one-valid-path-in-a-grid", "min-cost-to-connect-all-points"],
    ["cheapest-flights-within-k-stops", "network-delay-time"],
    ["network-delay-time", "path-with-minimum-effort", "swim-in-rising-water"],
    ["path-with-minimum-effort", "path-with-maximum-probability", "number-of-ways-to-arrive-at-destination"]
  ]
};
