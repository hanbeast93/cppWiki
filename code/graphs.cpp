#include "common.h"
//@ brute
int orangesRottingNaive(std::vector<std::vector<int>> g) {
    const int rows = std::ssize(g), cols = std::ssize(g[0]);
    auto rotten = [&](int r, int c) {
        return r >= 0 && c >= 0 && r < rows && c < cols && g[r][c] == 2;
    };
    for (int minutes = 0; ; ++minutes) {
        auto next = g;                     // copy and rescan every minute
        bool changed = false, fresh = false;
        for (int r = 0; r < rows; ++r)
            for (int c = 0; c < cols; ++c) {
                if (g[r][c] != 1) continue;
                fresh = true;
                if (rotten(r + 1, c) || rotten(r - 1, c)
                    || rotten(r, c + 1) || rotten(r, c - 1)) {
                    next[r][c] = 2;
                    changed = true;
                }
            }
        if (!changed) return fresh ? -1 : minutes;
        g = std::move(next);
    }
}
//@ end
//@ example
//: Load every rotten orange before starting. This is what makes it multi-source BFS: all of them are at distance 0, as if one hidden source pointed to each. Counting the fresh ones lets you detect oranges that are never reached.
int orangesRotting(std::vector<std::vector<int>> g) {
    const int rows = std::ssize(g), cols = std::ssize(g[0]);
    std::queue<std::pair<int, int>> q;
    int fresh = 0, minutes = 0;
    for (int r = 0; r < rows; ++r)
        for (int c = 0; c < cols; ++c) {
            if (g[r][c] == 2) q.emplace(r, c);
            if (g[r][c] == 1) ++fresh;
        }
//: One pass of the outer loop is one minute. Testing `fresh > 0` prevents an off-by-one: without it, the last wave, which infects nothing, would count as an extra minute.
    constexpr std::array<std::pair<int, int>, 4> dirs{{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}};
    while (!q.empty() && fresh > 0) {
        ++minutes;
        for (auto wave = q.size(); wave > 0; --wave) {
            const auto [r, c] = q.front();
            q.pop();
//: Mark the orange when you push it, not when you pop it. Otherwise two neighbors can both queue the same cell, and `fresh` is decremented twice.
            for (const auto& [dr, dc] : dirs) {
                const int nr = r + dr, nc = c + dc;
                if (nr < 0 || nc < 0 || nr >= rows || nc >= cols
                    || g[nr][nc] != 1) continue;
                g[nr][nc] = 2;
                --fresh;
                q.emplace(nr, nc);
            }
        }
    }
    return fresh == 0 ? minutes : -1;
}
//@ end
//@ pattern Flood fill with DFS
//: Number of Islands. Each time the scan meets land, count one island and sink all of it. The bounds test comes first, and `||` stops there, so the grid is never read out of range.
void sink(std::vector<std::vector<char>>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= std::ssize(g) || c >= std::ssize(g[0])
        || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c);
    sink(g, r, c + 1); sink(g, r, c - 1);
}
int numIslands(std::vector<std::vector<char>> g) {
    int islands = 0;
    for (int r = 0; r < std::ssize(g); ++r)
        for (int c = 0; c < std::ssize(g[0]); ++c)
            if (g[r][c] == '1') { ++islands; sink(g, r, c); }
    return islands;
}
//@ end
//@ pattern Topological sort with Kahn's algorithm
//: Repeatedly take a node with no unmet prerequisites. If the order ends up shorter than `n`, the remaining nodes depend on each other in a cycle. So one algorithm solves both Course Schedule problems.
std::vector<int> findOrder(int n, const std::vector<std::vector<int>>& prereqs) {
    std::vector<std::vector<int>> adj(n);
    std::vector<int> indegree(n, 0), order;
    for (const auto& p : prereqs) {        // p[1] comes before p[0]
        adj[p[1]].push_back(p[0]);
        ++indegree[p[0]];
    }
    for (int i = 0; i < n; ++i)
        if (indegree[i] == 0) order.push_back(i);
    for (int head = 0; head < std::ssize(order); ++head)   // order is the queue
        for (int v : adj[order[head]])
            if (--indegree[v] == 0) order.push_back(v);
    if (std::ssize(order) < n) order.clear();
    return order;
}
//@ end
//@ pattern Clone with a map from old to new
//: Register the copy before visiting the neighbors. If you do it afterward, a cycle recurses forever. `try_emplace` does one lookup and says whether the node is new.
struct GNode {
    int val;
    std::vector<GNode*> neighbors;
};
GNode* cloneGraph(const GNode* n, std::unordered_map<const GNode*, GNode*>& copies) {
    if (!n) return nullptr;
    const auto [it, isNew] = copies.try_emplace(n, nullptr);
    if (!isNew) return it->second;
    GNode* copy = it->second = new GNode{n->val, {}};
    for (const GNode* nb : n->neighbors)
        copy->neighbors.push_back(cloneGraph(nb, copies));
    return copy;
}
//@ end
int main() {
    assert(orangesRotting({{2,1,1},{1,1,0},{0,1,1}}) == 4 && orangesRotting({{0,2}}) == 0 && orangesRotting({{1,0,2}}) == -1);
    for (int t = 0; t < 500; t++) { std::vector<std::vector<int>> g(rnd(1, 5)); int w = rnd(1, 5); for (auto& r : g) { r = rndv(w, 0, 7); for (int& x : r) x = x > 2 ? 1 : x; } assert(orangesRotting(g) == orangesRottingNaive(g)); }
    assert(numIslands({{'1','1','0'},{'0','0','0'},{'0','1','1'}}) == 2);
    assert((findOrder(3, {{1,0},{2,1}}) == std::vector<int>{0,1,2}) && findOrder(2, {{1,0},{0,1}}).empty());
    { GNode a{1, {}}, b{2, {&a}}; a.neighbors = {&b}; std::unordered_map<const GNode*, GNode*> m; auto c = cloneGraph(&a, m); assert(c != &a && c->neighbors[0]->neighbors[0] == c && m.size() == 2); for (auto& [o, n] : m) delete n; }
    { std::vector<std::vector<int>> g(300, std::vector<int>(300, 1)); g[0][0] = 2; bench("a 300 × 300 grid", [&] { return orangesRottingNaive(g); }, [&] { return orangesRotting(g); }); }
    {
//@ syntax Adjacency lists
//: With nodes numbered 0 to n - 1, a vector of vectors is the standard representation: O(V + E) memory and fast neighbor scans. For an undirected edge, add both directions.
const int n = 4;
std::vector<std::pair<int, int>> edges{{0, 1}, {1, 2}};
std::vector<std::vector<int>> adj(n);
for (const auto& [u, v] : edges) {
    adj[u].push_back(v);
    adj[v].push_back(u);
}
//: With weights, store `{neighbor, weight}`. When nodes are strings, use a map. Remember that `operator[]` adds a node if you query one that has no entry.
std::vector<std::vector<std::pair<int, int>>> weighted(n);
weighted[0].emplace_back(1, 7);
std::unordered_map<std::string, std::vector<std::string>> flights;
flights["JFK"].push_back("ATL");
//: For a large graph that doesn't change, compressed sparse row (CSR) packs all neighbors into one vector. The neighbors of `u` are `to[start[u]]` up to `to[start[u + 1]]`, with no separate allocation per node.
std::vector<int> start{0, 1, 3, 4, 4};  // for the graph above
std::vector<int> to{1, 0, 2, 1};
//@ end
    assert(adj[1].size() == 2 && weighted[0].size() == 1 && flights.size() == 1); for (int u = 0; u < n; u++) assert(std::vector<int>(to.begin() + start[u], to.begin() + start[u + 1]) == adj[u]);
    }
    {
//@ syntax Grids, directions and visited state
//: Keep the direction table `constexpr`. The extra pair of braces is needed because `std::array` is an aggregate that wraps a built-in array. Structured bindings keep the loop readable.
constexpr std::array<std::pair<int, int>, 4> dirs{{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}};
const int rows = 3, cols = 4;
int inside = 0;
for (const auto& [dr, dc] : dirs) {
    const int r = 0 + dr, c = 1 + dc;
    if (r >= 0 && r < rows && c >= 0 && c < cols) ++inside;
}                                       // 3 neighbors of cell (0, 1)
//: Flatten a cell to `r * cols + c`. One vector of flags replaces a set of pairs, which would need O(log n) comparisons, or a custom hash. Reverse it with `/` and `%`.
std::vector<char> seen(rows * cols, 0);
const int id = 2 * cols + 3;            // cell (2, 3)
seen[id] = 1;
int row = id / cols, col = id % cols;   // 2 and 3
//@ end
    assert(inside == 3 && row == 2 && col == 3 && seen[11]);
    }
    {
//@ syntax std::queue for BFS
//: Store the distance in its own vector, with -1 meaning “not visited”. One structure then does two jobs. In an unweighted graph, the first visit is the shortest.
std::vector<std::vector<int>> adj{{1}, {0, 2}, {1}, {}};
std::vector<int> dist(adj.size(), -1);
std::queue<int> q;
dist[0] = 0;
q.push(0);
while (!q.empty()) {
    const int u = q.front();
    q.pop();
    for (int v : adj[u]) {
        if (dist[v] != -1) continue;
        dist[v] = dist[u] + 1;
        q.push(v);
    }
}                                       // dist is {0, 1, 2, -1}
//@ end
    assert((dist == std::vector<int>{0, 1, 2, -1}));
    }
}
