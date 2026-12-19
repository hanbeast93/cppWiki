// Patterns tab for Graphs. See patterns/README.md for the format.
module.exports = {
  intro: "Graph problems come as a grid, an edge list, or an implicit graph of states. In every case you decide what a node is, what its neighbors are, and which traversal matches the question: DFS for “which cells are connected”, BFS for “fewest steps”, a degree count for “what order”. The patterns differ in the traversal and in what you remember about visited nodes.",
  patterns: [
    {
      name: "Flood fill with DFS",
      code: "Flood fill with DFS",
      when: "A grid has regions to count, measure, or recolor: “number of islands”, “largest area”, “fill from this cell”, “surrounded regions”, “sub-islands”. Anything that asks which cells are connected, not how far.",
      why: "From one cell, DFS reaches every cell in its connected region and no other. Marking visited cells makes each cell cost O(1) work overall, so the scan plus all fills is O(rows · cols), with no cell visited twice. The count of fills started is the number of regions.",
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
      when: "Every move costs the same and the question is the shortest route or the number of rounds: “minimum moves”, “shortest path in a binary matrix”, “snakes and ladders”, “knight moves”, “open the lock”, “minutes until everything rots”.",
      why: "BFS visits nodes in order of distance: everything at distance d is processed before anything at distance d + 1. So the first time you reach a node is by a shortest path, and the first time you reach the target is the answer. DFS gives no such guarantee and would have to try every path.",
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
      when: "You need the distance from each cell to its nearest source, or the set of cells that can reach a destination: “rotting oranges”, “walls and gates”, “as far from land as possible”, “Pacific Atlantic water flow”, “surrounded regions”.",
      why: "Running one search per cell is O(cells²). Starting one search from all sources at the same time, with every source at distance 0, gives each cell its nearest source in a single pass. Reversing the question works the same way: instead of asking where water from each cell can flow, start from the ocean and climb.",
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
      code: "Topological sort with Kahn's algorithm",
      when: "Directed edges mean “must come before”: course prerequisites, build order, task dependencies, “is there a valid order”, “detect a cycle in a directed graph”, “which nodes never reach a cycle”.",
      why: "A node with no unmet prerequisites can safely go next. Removing it lowers the in-degree of its dependents, which may free more nodes. If the order ends up shorter than n, the nodes left over each wait on another, which is a cycle. So one algorithm answers both existence and the order itself.",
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
      when: "You only need to know which nodes are in the same component, edges arrive one at a time, or you want to detect the edge that closes a cycle: “redundant connection”, “number of components”, “is this a valid tree”, “merge accounts”, “count islands as land is added”.",
      why: "Union-find answers “are these connected?” and “connect these” in near-constant amortized time, and keeps the component count as it goes. DFS would have to rebuild the graph after every change. An edge whose endpoints already share a root closes a cycle.",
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
      when: "Where you are is not enough to describe the situation, or the graph is implicit: “walls you may break at most k times”, “alternate edge colors”, “change one letter at a time”, “lock combinations”.",
      why: "A state is everything that decides what you can do next, such as cell plus removals left. BFS over states is still BFS: states are nodes, legal moves are edges, and the first arrival is the shortest. The visited set must be keyed by the whole state, or you either revisit endlessly or discard better ones.",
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
