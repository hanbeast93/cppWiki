// Patterns tab for Advanced Graphs. See patterns/README.md for the format.
module.exports = {
  intro: "These problems put numbers on the edges. The first question is always what you are optimising: the cheapest path from one node (Dijkstra), the cheapest way to connect everything (a spanning tree), or something about order or structure (topological sort, Euler path, bridges). The patterns differ in what “distance” means and in which cheap shortcut applies, such as unit weights or non-negative weights.",
  patterns: [
    {
      name: "Dijkstra with a priority queue",
      when: "You need the cheapest path from one source in a graph with non-negative weights. Typical wording: “time for a signal to reach every node”, “minimum effort”, “probability of the best path”, “number of shortest paths”. Grids with different costs per cell count as graphs too.",
      why: "The node with the smallest tentative distance cannot be improved later, because any other route to it would pass through nodes that are already at least as far away, plus a non-negative edge. So you settle nodes in increasing order of distance, and each edge is relaxed once. This argument is exactly where negative weights break it.",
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
      when: "The path cost is not a sum of edge weights: it is the largest edge on the path, the product of probabilities, the worst step in a grid, or the time you have to wait before you can move. Typical wording: “minimise the maximum”, “maximum probability”, “minimum effort”.",
      why: "Dijkstra only needs a cost that never improves by extending a path, and an operation to combine a path with an edge that is monotone. `max(d, w)` and `d * p` for probabilities at most 1 both qualify. So the same loop works with a different combine step and, for products, a max-heap. The settled-in-order argument carries over unchanged.",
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
      when: "Every edge costs either 0 or 1, or a grid move is free in one case and costs one in another (follow the arrow, or change it). Typical wording: “minimum number of changes”, “minimum number of obstacles removed”.",
      why: "A deque keeps the frontier sorted by distance without a heap. A zero-cost edge goes to the front, so the node is processed at the same distance as its parent. A one-cost edge goes to the back. At any time the deque holds at most two distinct distance values, so each node's first pop is final, and the whole search is O(V + E).",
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
      code: "A limit on the number of edges",
      when: "A path is only allowed to use at most `k` edges, stops or flights, or a graph has negative edges. Typical wording: “at most k stops”, “cheapest flight within k”, “detect a negative cycle”.",
      why: "Dijkstra settles a node at its cheapest cost, even if that route used up too many edges, and the node cannot come back with a dearer but shorter route. Bellman-Ford relaxes all edges in rounds, and after round `i` the array `dist` holds the best cost among routes of at most `i` edges. Each round must read the previous round's values (a copy), or a route can pick up more edges than allowed in one round.",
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
      code: "Union-find",
      when: "Edges arrive one at a time and you must answer “are these connected?” or “does this edge close a cycle?”, or you must count components while merging. Typical wording: “redundant connection”, “merge accounts”, “is this a valid tree”.",
      why: "Each set is stored as a tree, and its root is the label. `find` follows parents up to the root and `unite` joins two roots. Path halving and union by size keep the trees almost flat, so each operation is O(α(n)), which is below 5 for any realistic input. That is faster than re-running a DFS after every edge.",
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
      code: "Minimum spanning tree with Prim",
      when: "You must connect all nodes at the lowest total cost: “connect all points”, “lay cables”, “keep the graph connected with fewest edges”. The answer is a set of edges, not a path from one source.",
      why: "The cut property: for any split of the nodes into two groups, the cheapest edge crossing the split belongs to some minimum spanning tree. Prim grows one tree and always takes the cheapest edge that leaves it. Kruskal sorts edges and takes each one that joins two different components, using union-find. For a complete graph with about n²/2 edges, array Prim in O(n²) beats sorting the edges. For a sparse graph, Kruskal is simpler.",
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
      when: "The question is about dependency order, using every edge exactly once, or which edge's removal disconnects the graph. Typical wording: “derive the alphabet from a sorted dictionary”, “use every ticket exactly once”, “critical connections”.",
      why: "These are not shortest-path problems, so weights are absent. A topological order exists exactly when the directed graph has no cycle, and Kahn's algorithm finds it by repeatedly removing nodes of in-degree zero. An Euler path uses each edge once, and Hierholzer's algorithm builds it with a DFS that appends nodes after all their edges are used. A bridge is a tree edge `(u, v)` where `low[v] > disc[u]`: nothing below `v` reaches back to `u` or above.",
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
