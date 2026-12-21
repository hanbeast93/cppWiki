// Patterns tab for Graphs. See patterns/README.md for the format.
// Figure builders: each one runs the algorithm and records a frame as it goes.
const chips = (label, v, extra) => ({ type: 'set', label, v: [...v], ...extra });
const copy = g => g.map(r => [...r]);
const around = (g, r, c) => [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < g.length && y < g[0].length);

function conceptFig() {
  const nodes = [[60, 120, 'A'], [180, 50, 'B'], [180, 190, 'C'], [320, 50, 'D'], [440, 120, 'E']];
  const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
  const adj = nodes.map(() => []);
  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const name = i => nodes[i][2], frames = [];
  const dist = [0], queue = [0], done = [];
  const push = (say, hl, hl2, hlEdges) => frames.push({ say, rows: [
    { type: 'graph', nodes, edges, hl, hl2, done: [...done], hlEdges },
    { type: 'queue', label: 'waiting line (front on the left)', v: queue.map(name) },
    chips('distance from A', dist.map((d, i) => d === undefined ? `${name(i)}: ?` : `${name(i)}: ${d}`).concat(nodes.slice(dist.length).map(n => n[2] + ': ?'))) ] });
  push('Circles are nodes and lines are edges. Start at A and ask how many steps each other node is away.', [0], [], []);
  while (queue.length) {
    const u = queue.shift(), found = [], used = [];
    for (const v of adj[u]) if (dist[v] === undefined) { dist[v] = dist[u] + 1; queue.push(v); found.push(v); used.push(edges.findIndex(([a, b]) => (a === u && b === v) || (a === v && b === u))); }
    done.push(u);
    push(found.length ? `Visit ${name(u)}. New neighbors: ${found.map(name).join(" and ")}. Steps from A: ${dist[found[0]]}. Put them in the line.` : `Visit ${name(u)}. All its neighbors are already known, so nothing is added.`, [u], found, used);
  }
  return { title: 'Visiting a small graph nearest-first (BFS from A)', frames };
}

function floodFig() {
  const g = [['1', '1', '0', '0'], ['1', '0', '0', '1'], ['0', '0', '1', '1']], frames = [], seen = [];
  let count = 0;
  const push = (say, hl) => frames.push({ say, rows: [
    { type: 'grid', label: '1 = land, 0 = water (0s written over visited land)', v: copy(g), hl, done: [...seen] },
    { type: 'text', text: `islands = ${count}` }] });
  push('Scan the grid row by row, looking for land.', []);
  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) if (g[r][c] === '1') {
    count++;
    push(`Found unvisited land at row ${r}, column ${c}. Count island ${count}.`, [[r, c]]);
    const cells = [];
    const sink = (x, y) => { if (g[x][y] !== '1') return; g[x][y] = '0'; cells.push([x, y]); seen.push([x, y]); for (const [i, j] of around(g, x, y)) sink(i, j); };
    sink(r, c);
    push(`Spread from there to every touching land cell and overwrite it with 0, so it is never counted again (${cells.length} cells).`, []);
  }
  push(`The scan is finished: ${count} islands.`, []);
  return { title: 'Number of Islands on a 3 x 4 grid', frames };
}

function bfsFig() {
  const g = [['.', '.', '.'], ['#', '#', '.'], ['.', '.', '.'], ['.', '#', '.']], frames = [];
  const v = copy(g); v[0][0] = 0;
  let level = [[0, 0]], d = 0; const seen = [[0, 0]];
  const push = say => frames.push({ say, rows: [{ type: 'grid', label: '# = wall, numbers = steps from the top left', v: copy(v), hl: [...level], done: seen.filter(s => !level.includes(s)), hl2: [[3, 2]] }] });
  push('Start at the top left with 0 steps. The goal is the bottom right (amber until reached).');
  while (level.length && v[3][2] === '.') {
    const next = []; d++;
    for (const [r, c] of level) for (const [x, y] of around(g, r, c)) if (v[x][y] === '.') { v[x][y] = d; next.push([x, y]); seen.push([x, y]); }
    level = next;
    push(`Step ${d}: every newly reached cell gets the number ${d}.`);
  }
  frames.push({ say: `The goal was first reached at ${v[3][2]} steps, so that is the shortest route.`, rows: [{ type: 'grid', label: '# = wall, numbers = steps from the top left', v: copy(v), hl: [], done: [[3, 2]], hl2: [] }] });
  return { title: 'BFS for the shortest path on a 4 x 3 grid', frames };
}

function rotFig() {
  const g = [[2, 1, 1], [1, 1, 0], [0, 1, 1]], frames = [];
  let level = [[0, 0]], fresh = 6, minute = 0;
  const push = say => frames.push({ say, rows: [
    { type: 'grid', label: '2 = rotten, 1 = fresh, 0 = empty', v: copy(g), hl: [...level] },
    { type: 'text', text: `minute ${minute}, fresh left: ${fresh}` }] });
  push('Every rotten orange goes in the queue before the first minute. Here there is one.');
  while (fresh) {
    const next = [];
    for (const [r, c] of level) for (const [x, y] of around(g, r, c)) if (g[x][y] === 1) { g[x][y] = 2; fresh--; next.push([x, y]); }
    if (!next.length) break;
    level = next; minute++;
    push(`Minute ${minute}: only last minute's rotten oranges can spread. Newly rotten: ${next.length}.`);
  }
  return { title: 'Rotting Oranges: 211 / 110 / 011', frames };
}

function kahnFig() {
  const names = ['0', '1', '2', '3', '4'];
  const nodes = [[60, 60, '0'], [60, 200, '1'], [220, 130, '2'], [380, 60, '3'], [380, 200, '4']];
  const edges = [[0, 2], [1, 2], [2, 3], [2, 4], [3, 4]];
  const deg = [0, 0, 0, 0, 0]; for (const [, b] of edges) deg[b]++;
  const order = [], gone = [], frames = [];
  const queue = deg.map((d, i) => d ? -1 : i).filter(i => i >= 0);
  const push = (say, hl) => frames.push({ say, rows: [
    { type: 'graph', label: 'arrow a → b means "take a before b"', nodes, edges, directed: true, hl, done: [...order.filter(x => !hl.includes(x))], dimEdges: [...gone] },
    chips('courses still waiting on', deg.map((d, i) => `${i}: ${d}`)),
    { type: 'queue', label: 'ready to take', v: queue.map(i => names[i]) },
    chips('order', order.map(i => names[i])) ] });
  push('Count the arrows pointing into each course. Courses 0 and 1 have none, so they are ready.', []);
  while (queue.length) {
    const u = queue.shift(), freed = [];
    order.push(u);
    edges.forEach(([a, b], i) => { if (a === u) { gone.push(i); if (--deg[b] === 0) { queue.push(b); freed.push(b); } } });
    push(`Take course ${u} and remove its arrows.${freed.length ? ` Course ${freed.join(' and ')} now has no requirements left.` : ''}`, [u]);
  }
  push('All 5 courses are in the order, so there is no cycle.', []);
  return { title: 'Course Schedule with 5 courses', frames };
}

function cloneFig() {
  const nodes = [[70, 60, '1'], [200, 60, '2'], [135, 170, '3'], [360, 60, "1'"], [490, 60, "2'"], [425, 170, "3'"]];
  const base = [[0, 1], [1, 2], [2, 0]];
  const adj = [[1], [2], [0]];
  const made = [], links = [], map = [], frames = [], done = [];
  const push = (say, hl) => frames.push({ say, rows: [
    { type: 'graph', label: 'original on the left, copy on the right (faded = not built yet)', nodes, edges: [...base, ...links], directed: true, hl, hl2: hl.map(i => i + 3).filter(i => made.includes(i)), dim: [3, 4, 5].filter(i => !made.includes(i)), done: [...done] },
    chips('map: original → copy', map) ] });
  push('The arrows form a cycle: 1 → 2 → 3 → 1. Copy it starting at node 1.', [0]);
  const go = u => {
    if (made.includes(u + 3)) return;
    made.push(u + 3); map.push(`${u + 1} → ${u + 1}'`);
    push(`Make ${u + 1}' and put it in the map before looking at neighbors.`, [u]);
    for (const v of adj[u]) {
      const known = made.includes(v + 3);
      go(v);
      links.push([u + 3, v + 3]);
      push(known ? `Node ${v + 1} is already in the map. Link ${u + 1}' to ${v + 1}' and do not visit it again.` : `Link ${u + 1}' to ${v + 1}'.`, [u]);
    }
  };
  go(0);
  return { title: 'Clone Graph with a 3-node cycle', frames };
}

function unionFig() {
  const nodes = [[60, 60, '0'], [200, 60, '1'], [340, 60, '2'], [130, 180, '3'], [270, 180, '4']];
  const edges = [[0, 1], [3, 4], [1, 2], [2, 0], [2, 4]];
  const parent = [0, 1, 2, 3, 4], size = [1, 1, 1, 1, 1], frames = [], added = [], extra = [];
  let groups = 5;
  const find = x => parent[x] === x ? x : find(parent[x]);
  const push = (say, i) => frames.push({ say, rows: [
    { type: 'graph', nodes, edges, hl: i === undefined ? [] : edges[i], dimEdges: edges.map((_, k) => k).filter(k => !added.includes(k) && k !== i), hlEdges: [...added] },
    { type: 'array', label: 'parent of node 0, 1, 2, ...', v: [...parent], index: true },
    { type: 'text', text: `groups = ${groups}` }] });
  push('At first every node is its own group and its own parent (faded lines have not arrived).');
  edges.forEach(([a, b], i) => {
    let x = find(a), y = find(b);
    if (x === y) return push(`Edge ${a}-${b}: both already lead to root ${x}. This edge closes a cycle.`, i);
    if (size[x] < size[y]) [x, y] = [y, x];
    parent[y] = x; size[x] += size[y]; groups--; added.push(i);
    push(`Edge ${a}-${b}: roots ${x} and ${y} differ. Make ${x} the parent of ${y}.`, i);
  });
  return { title: 'Union-find as five edges arrive', frames };
}

function stateFig() {
  const g = [['S', '#', 'E'], ['.', '#', '.'], ['.', '.', '.']], frames = [];
  const solve = k => {
    let q = [[0, 0, k, []]]; const seen = new Set([`0,0,${k}`]);
    for (let d = 0; q.length; d++) {
      const next = [];
      for (const [r, c, left, path] of q) {
        if (r === 0 && c === 2) return { d, path: [...path, [r, c]], left };
        for (const [x, y] of around(g, r, c)) {
          const l = left - (g[x][y] === '#');
          if (l < 0 || seen.has(`${x},${y},${l}`)) continue;
          seen.add(`${x},${y},${l}`); next.push([x, y, l, [...path, [r, c]]]);
        }
      }
      q = next;
    }
  };
  const push = (say, path, i, left) => frames.push({ say, rows: [
    { type: 'grid', label: 'S start, E exit, # wall', v: copy(g), hl: [path[i]], done: path.slice(0, i) },
    { type: 'text', text: `state = (row ${path[i][0]}, col ${path[i][1]}, walls you may still break: ${left})` }] });
  const none = solve(0), one = solve(1);
  push(`Breaking no wall, the shortest route to E takes ${none.d} steps.`, none.path, none.path.length - 1, 0);
  push('Now you may break 1 wall. The state is the cell plus how many breaks are left.', one.path, 0, 1);
  let left = 1;
  one.path.slice(1).forEach(([r, c], i) => {
    const wall = g[r][c] === '#'; if (wall) left--;
    push(wall ? `Step ${i + 1}: break this wall. The same cell with 1 break left would be a different state.` : `Step ${i + 1}: walk on.`, one.path, i + 1, left);
  });
  frames.push({ say: `With one break the exit is ${one.d} steps away instead of ${none.d}.`, rows: [
    { type: 'grid', label: 'S start, E exit, # wall', v: copy(g), done: one.path }, { type: 'text', text: `answer = ${one.d}` }] });
  return { title: 'Shortest path when you may break 1 wall', frames };
}

module.exports = {
  concept: {
    text: [
      "A graph is a set of things and the links between them. The things are called nodes (cities, courses, grid cells) and the links are called edges (roads, requirements, touching sides). An edge may go one way (directed) or both ways (undirected).",
      "A node's neighbors are the nodes one edge away. Code usually stores a list of neighbors for each node, called an adjacency list. A grid needs no list: the neighbors of a cell are the cells above, below, left and right.",
      "There are two basic ways to walk a graph. Depth-first search (DFS) follows one trail as far as it goes, then backs up. Breadth-first search (BFS) spreads out in rings: all nodes 1 step away, then all nodes 2 steps away. Both remember where they have been, so they don't go in circles.",
    ],
    fig: conceptFig()
  },
  intro: "Graph problems come as a grid, a list of edges, or a set of states linked by rules. Each time you decide what a node is, what its neighbors are, and which walk fits the question: DFS for “which cells are connected”, BFS for “fewest steps”, counting incoming edges for “what order”. The patterns differ in the walk and in what you remember about visited nodes.",
  patterns: [
    {
      name: "Flood fill with DFS",
      idea: "To find a region, start at one cell and keep moving to touching cells of the same kind until there are none left, like spilling paint. Every time you have to start a new spill, you have found another region.",
      fig: floodFig(),
      code: "Flood fill with DFS",
      when: "A grid has regions to count, measure, or recolor: “number of islands”, “largest area”, “fill from this cell”, “surrounded regions”, “sub-islands”. Anything that asks which cells are connected, not how far.",
      why: "DFS from one cell reaches every cell of its connected region and no other. Marking visited cells means each cell is worked on only once, so the whole job is O(rows · cols). The number of fills you start is the number of regions.",
      how: [
        "Scan every cell. When you meet unvisited land, start one fill and count a region.",
        "In the fill, test bounds first, then the cell value, then mark it (overwrite the cell, or use a `seen` array) before recursing into the four neighbors.",
        "For measuring, return `1 + sum of the four calls`. For “closed” or “enclave” questions, also track whether the fill touched the border."
      ],
      watch: "Put the bounds test first, joined with `||`, so the grid is never read out of range. Overwriting the grid saves memory but destroys the input, so pass by value or ask first. A recursive DFS over about a million cells can overflow the stack, so switch to BFS or an explicit stack.",
      cost: "O(rows · cols) time, O(rows · cols) recursion depth in the worst case",
      problems: ["flood-fill", "number-of-islands", "max-area-of-island", "island-perimeter", "count-sub-islands", "number-of-closed-islands"]
    },
    {
      name: "BFS for the fewest steps",
      idea: "To find the fewest moves, try everything one move away, then everything two moves away, and so on. The first time you touch the goal, you got there in the fewest moves. A waiting line (queue) keeps the cells in that order.",
      fig: bfsFig(),
      when: "Every move costs the same and the question is the shortest route or the number of rounds: “minimum moves”, “shortest path in a binary matrix”, “snakes and ladders”, “knight moves”, “open the lock”, “minutes until everything rots”.",
      why: "BFS finishes everything at distance d before anything at distance d + 1. So the first time you reach a node is by a shortest path. DFS gives no such promise and would have to try every path.",
      how: [
        "Put the start (or all starts) in a `std::queue` with distance 0, and mark it visited.",
        "Pop a node, try each neighbor, and for each unvisited one mark it visited right now and push it with distance + 1. Return as soon as you pop or push the target.",
        "Process level by level, with a size counter per round, when the answer is a count of rounds."
      ],
      watch: "Mark nodes when you push them, not when you pop them. Otherwise one node can be queued many times, and counters go wrong or the time blows up. This works only when every edge has the same cost: with weights, use Dijkstra. Check the start itself against the target and against any blocked-cell rule.",
      cost: "O(V + E) time, O(V) space; for a grid, O(rows · cols)",
      problems: ["shortest-path-in-binary-matrix", "snakes-and-ladders", "open-the-lock", "minimum-knight-moves", "word-ladder"]
    },
    {
      name: "Start from the answer: multi-source and reversed searches",
      idea: "Sometimes many cells are starting points, such as all the rotten oranges. Put them all in the queue at once and spread from them together. Sometimes it is also easier to search backward from the goal than forward from every cell.",
      fig: rotFig(),
      when: "You need the distance from each cell to its nearest source, or the set of cells that can reach a destination: “rotting oranges”, “walls and gates”, “as far from land as possible”, “Pacific Atlantic water flow”, “surrounded regions”.",
      why: "One search per cell costs O(cells²). One search that starts from all sources, each at distance 0, gives every cell its nearest source in a single pass. Reversing works too: instead of asking where water from each cell can flow, start at the ocean and climb.",
      how: [
        "Push every source into the queue before the loop starts, each with distance 0, and mark them all visited.",
        "Run a normal BFS. The first time a cell is reached, its distance is the distance to the nearest source.",
        "For reachability, run a flood fill or BFS from the border or targets with the move rule reversed (go to cells that are equal or higher, for example). Combine the two results with an AND."
      ],
      watch: "Count what is left to reach (fresh oranges) so you can return -1 when something is unreachable. In Rotting Oranges the answer is the number of levels processed after the first, so be careful not to count one extra round. Reverse the move rule exactly: “flows downhill” becomes “climbs uphill or level”.",
      cost: "O(rows · cols) time, O(rows · cols) space",
      problems: ["rotting-oranges", "walls-and-gates", "as-far-from-land-as-possible", "pacific-atlantic-water-flow", "shortest-bridge", "number-of-enclaves"]
    },
    {
      name: "Topological sort with Kahn's algorithm",
      idea: "Some tasks must wait for others, like courses with prerequisites. Do any task that is waiting for nothing, cross it off, and see which tasks that frees up. If tasks remain but none is free, they are waiting on each other in a circle.",
      fig: kahnFig(),
      code: "Topological sort with Kahn's algorithm",
      when: "Directed edges mean “must come before”: course prerequisites, build order, task dependencies, “is there a valid order”, “detect a cycle in a directed graph”, “which nodes never reach a cycle”.",
      why: "The in-degree of a node is the number of arrows into it, which is the number of unmet prerequisites. A node with in-degree 0 can safely go next, and removing it may free others. If the order ends up shorter than n, the leftover nodes wait on a cycle. So one algorithm answers both “is it possible” and “in what order”.",
      how: [
        "Build the adjacency list and the in-degree of each node.",
        "Queue every node with in-degree 0. Pop one, append it to the order, and decrement the in-degree of each dependent, queueing it when it reaches 0.",
        "If the order has fewer than n nodes, there is a cycle."
      ],
      watch: "The edge direction depends on the statement: `[a, b]` meaning “take b before a” gives an edge `b → a`. Multiple valid orders may exist, so do not assume a unique answer. For Eventual Safe States, run it on the reversed graph. For Largest Color Value, update a per-color count along the order.",
      cost: "O(V + E) time, O(V + E) space",
      problems: ["course-schedule", "course-schedule-ii", "find-eventual-safe-states", "largest-color-value-in-a-directed-graph"]
    },
    {
      name: "Traverse a general graph with a visited map",
      idea: "When links can loop back, you must remember which nodes you have already handled, or you walk in circles. When copying a graph, remember for each original node which copy you made. Then later links can point to that same copy.",
      fig: cloneFig(),
      code: "Clone with a map from old to new",
      when: "The graph is an adjacency list, a set of pointers, or implied by a rule (two bombs are connected when one reaches the other): “clone a graph”, “path exists”, “is it bipartite”, “evaluate division”, “reorder routes”. There may be cycles.",
      why: "Without a visited record, a cycle makes DFS or BFS loop forever. A set (or a map from old node to new node, for cloning) answers “have I been here” in O(1), so each node and edge is handled once. For cloning, the map also holds the copy that every later edge must point to.",
      how: [
        "Choose what is stored: a `std::vector<char>` for visited, a color per node for bipartite checks, or `unordered_map` from old to new.",
        "Register the node before visiting its neighbors, so a cycle finds it already present.",
        "For each neighbor, recurse or push it if it is new. When cloning, push the neighbor's copy onto the new node's list."
      ],
      watch: "Insert into the map before recursing, not after, or cycles never end. `try_emplace` does the lookup once and tells you whether the node is new. Edges can be directed or undirected, so add both directions when building an undirected adjacency list. For Reorder Routes, store the direction on each edge.",
      cost: "O(V + E) time, O(V) space",
      problems: ["clone-graph", "find-if-path-exists-in-graph", "is-graph-bipartite", "evaluate-division", "reorder-routes-to-make-all-paths-lead-to-the-city-zero", "detonate-the-maximum-bombs"]
    },
    {
      name: "Union-find for connectivity",
      idea: "Each group picks one member as its representative, called the root. Every node points toward its root. Two nodes are connected if they reach the same root, and joining two groups just points one root at the other.",
      fig: unionFig(),
      when: "You only need to know which nodes are in the same component, edges arrive one at a time, or you want to detect the edge that closes a cycle: “redundant connection”, “number of components”, “is this a valid tree”, “merge accounts”, “count islands as land is added”.",
      why: "Union-find answers “are these connected?” and “connect these” in near-constant time (averaged over many calls), and it keeps the group count as it goes. DFS would have to search again after every change. An edge whose two ends already share a root closes a cycle.",
      how: [
        "Keep `parent[i]` with `parent[i] = i` at the start, and merge by size or rank.",
        "`find` follows parents to the root with path compression. `unite` joins two roots and reduces the component count when they differ.",
        "Read the answer: the edge where `unite` fails is the redundant one, the count is the number of components, and a tree has exactly n - 1 edges and one component."
      ],
      watch: "Compare roots, not the raw nodes. Use iterative `find` or path halving if the chain could be deep. It cannot give paths or distances, only connectivity, so use BFS when the question is “how far”. Number of Islands II maps `(r, c)` to `r * cols + c` and merges with already-land neighbors.",
      cost: "O((V + E) · α(V)) time, close to O(V + E); O(V) space",
      problems: ["redundant-connection", "number-of-connected-components-in-an-undirected-graph", "graph-valid-tree", "accounts-merge", "number-of-islands-ii"]
    },
    {
      name: "BFS over states, not cells",
      idea: "Sometimes standing on a cell is not the whole story. You may also care how many walls you can still break, or which color edge you used last. Treat each combination as its own node, then run ordinary BFS.",
      fig: stateFig(),
      when: "Where you are is not enough to describe the situation, or the graph is implicit: “walls you may break at most k times”, “alternate edge colors”, “change one letter at a time”, “lock combinations”.",
      why: "A state is everything that decides what you can do next, such as your cell plus your removals left. States are nodes and legal moves are edges, so the first arrival is still the shortest. The visited set must use the whole state. Otherwise you loop forever or throw away better options.",
      how: [
        "Define the state, for example `(row, col, kLeft)` or `(node, lastColor)`, and encode it as a tuple, a number, or a string.",
        "Generate the neighbors from the rules, with edges implicit: for Word Ladder, change each letter or use wildcard buckets such as `h*t`.",
        "Mark each state visited when pushing, and stop at the first state that satisfies the goal."
      ],
      watch: "Size the visited array by the state space (rows · cols · (k + 1)), not by the grid. If the number of states is huge, the answer may need pruning or a better model. In Word Ladder, remove words from the dictionary set when you reach them, as an easy visited check.",
      cost: "O(states · moves per state)",
      problems: ["shortest-path-in-a-grid-with-obstacles-elimination", "shortest-path-with-alternating-colors", "word-ladder", "open-the-lock"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["rotting-oranges", "shortest-path-in-binary-matrix", "word-ladder"],
    ["walls-and-gates", "pacific-atlantic-water-flow", "as-far-from-land-as-possible"],
    ["flood-fill", "number-of-islands", "max-area-of-island"],
    ["number-of-islands", "max-area-of-island", "surrounded-regions"]
  ]
};
