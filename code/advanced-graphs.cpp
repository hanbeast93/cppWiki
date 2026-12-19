#include "common.h"
//@ brute
int networkDelayNaive(const std::vector<std::vector<int>>& times, int n, int k) {
    const int inf = 1'000'000'000;
    std::vector<int> dist(n + 1, inf);
    dist[k] = 0;
    for (bool changed = true; changed; ) { // relax every edge until stable
        changed = false;
        for (const auto& t : times)
            if (dist[t[0]] + t[2] < dist[t[1]]) {
                dist[t[1]] = dist[t[0]] + t[2];
                changed = true;
            }
    }
    const int worst = *std::max_element(dist.begin() + 1, dist.end());
    return worst == inf ? -1 : worst;
}
//@ end
//@ example
//: Build an adjacency list so that each node knows its outgoing edges. Nodes are numbered from 1, so allocate `n + 1` and ignore index 0.
int networkDelayTime(const std::vector<std::vector<int>>& times, int n, int k) {
    std::vector<std::vector<std::pair<int, int>>> adj(n + 1);
    for (const auto& t : times) adj[t[0]].emplace_back(t[1], t[2]);
//: The heap holds `{distance, node}`, in that order, because pairs compare `first` first. `std::greater<>` puts the closest node on top.
    constexpr int inf = std::numeric_limits<int>::max();
    using State = std::pair<int, int>;
    std::vector<int> dist(n + 1, inf);
    std::priority_queue<State, std::vector<State>, std::greater<>> pq;
    dist[k] = 0;
    pq.emplace(0, k);
//: A node can be in the heap several times, because `std::priority_queue` can't lower a key. Only the entry that matches `dist[u]` is current. Without this check the result is still right, but outdated entries scan their edges again.
    while (!pq.empty()) {
        const auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
//: `d` is always finite, so `d + w` can't overflow the way `inf + w` would.
        for (const auto& [v, w] : adj[u])
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.emplace(dist[v], v);
            }
    }
    const int worst = *std::max_element(dist.begin() + 1, dist.end());
    return worst == inf ? -1 : worst;
}
//@ end
//@ pattern Union-find
//: Answers “are these connected?” as edges arrive. Path halving in `find` and union by size each keep the trees shallow. Together they make operations effectively constant, formally O(α(n)). `unite` returns false when the edge would close a cycle.
class DSU {
    std::vector<int> parent_, size_;

public:
    explicit DSU(int n) : parent_(n), size_(n, 1) {
        std::iota(parent_.begin(), parent_.end(), 0);
    }
    int find(int x) {
        while (parent_[x] != x)
            x = parent_[x] = parent_[parent_[x]];
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (size_[a] < size_[b]) std::swap(a, b);
        parent_[b] = a;
        size_[a] += size_[b];
        return true;
    }
};
//@ end
//@ pattern Minimum spanning tree with Prim
//: Min Cost to Connect All Points. The graph is complete, so it has about n²/2 edges. The array version of Prim is O(n²) with no edge list, which beats sorting all edges for Kruskal. For sparse graphs, prefer Kruskal with union-find.
int minCostConnectPoints(const std::vector<std::vector<int>>& p) {
    const int n = std::ssize(p);
    std::vector<int> cost(n, std::numeric_limits<int>::max());
    std::vector<char> done(n, 0);
    cost[0] = 0;
    int total = 0;
    for (int step = 0; step < n; ++step) {
        int u = -1;
        for (int i = 0; i < n; ++i)
            if (!done[i] && (u == -1 || cost[i] < cost[u])) u = i;
        done[u] = 1;
        total += cost[u];
        for (int v = 0; v < n; ++v)
            cost[v] = std::min(cost[v],
                std::abs(p[u][0] - p[v][0]) + std::abs(p[u][1] - p[v][1]));
    }
    return total;
}
//@ end
//@ pattern A limit on the number of edges
//: Cheapest Flights Within K Stops. Dijkstra settles a node at its cheapest cost, even if that used up too many flights. Bellman-Ford with a copy per round solves it: after round i, `dist` covers routes of at most i flights.
int findCheapestPrice(int n, const std::vector<std::vector<int>>& flights,
                      int src, int dst, int k) {
    const int inf = 1'000'000'000;
    std::vector<int> dist(n, inf);
    dist[src] = 0;
    for (int round = 0; round <= k; ++round) {   // k stops = k + 1 flights
        auto next = dist;
        for (const auto& f : flights)
            next[f[1]] = std::min(next[f[1]], dist[f[0]] + f[2]);
        dist = std::move(next);
    }
    return dist[dst] >= inf ? -1 : dist[dst];
}
//@ end
int main() {
    { std::vector<std::vector<int>> t{{1,2,4},{1,3,1},{3,2,2}}; assert(networkDelayTime(t, 3, 1) == 3 && networkDelayTime(t, 3, 2) == -1); }
    for (int t = 0; t < 500; t++) { int n = rnd(1, 6); std::vector<std::vector<int>> e; for (int i = rnd(0, 12); i--; ) e.push_back({rnd(1, n), rnd(1, n), rnd(0, 9)}); int k = rnd(1, n); assert(networkDelayTime(e, n, k) == networkDelayNaive(e, n, k)); }
    { DSU d(4); assert(d.unite(0, 1) && d.unite(2, 3) && d.unite(0, 3) && !d.unite(1, 2) && d.find(1) == d.find(2)); }
    assert(minCostConnectPoints({{0,0},{2,2},{3,10},{5,2},{7,0}}) == 20);
    { std::vector<std::vector<int>> f{{0,1,100},{1,2,100},{0,2,500}}; assert(findCheapestPrice(3, f, 0, 2, 1) == 200 && findCheapestPrice(3, f, 0, 2, 0) == 500 && findCheapestPrice(3, f, 2, 0, 1) == -1); }
    { std::vector<std::vector<int>> e; for (int i = 1999; i >= 1; i--) e.push_back({i, i + 1, 1}); bench("a chain of 2,000 nodes, edges listed backward", [&] { return networkDelayNaive(e, 2000, 1); }, [&] { return networkDelayTime(e, 2000, 1); }); }
    {
//@ syntax Heap states for Dijkstra
//: Put the priority first and let `std::tuple` or `std::pair` supply the ordering. Use an alias, because the type has to appear twice.
using State = std::tuple<int, int, int>;                 // {cost, row, col}
std::priority_queue<State, std::vector<State>, std::greater<>> pq;
pq.emplace(0, 2, 3);
const auto [cost, r, c] = pq.top();     // copies
pq.pop();
//: Don't write `const auto& [cost, r, c] = pq.top();` and then call `pop()`. The names would refer to an element that no longer exists.
//@ end
    assert(cost == 0 && r == 2 && c == 3);
    }
    {
//@ syntax std::set as an updatable priority queue
//: A set can remove any element, so it supports a true decrease-key: erase the old pair, insert the new one. The set holds at most V entries instead of E. It is usually slower in practice, because every insert allocates a node.
std::vector<int> dist{0, 9};
std::set<std::pair<int, int>> open{{0, 0}, {9, 1}};
open.erase({dist[1], 1});
dist[1] = 4;
open.insert({dist[1], 1});
//: `extract` (C++17) removes an element and hands you its node. `begin()` is the minimum.
auto node = open.extract(open.begin());
int closest = node.value().second;      // node 0
//@ end
    assert(closest == 0 && open.size() == 1 && open.begin()->first == 4);
    }
    {
//@ syntax Edge lists and std::iota
//: Kruskal needs edges sorted by weight. `std::array<int, 3>` with the weight first sorts correctly by default, is contiguous in memory and supports structured bindings.
std::vector<std::array<int, 3>> edges{{9, 0, 2}, {1, 0, 1}};   // {w, u, v}
std::sort(edges.begin(), edges.end());
const auto [w, u, v] = edges.front();   // 1, 0, 1
//: `std::iota` fills a range with increasing values. It sets up union-find parents, and also index arrays that you then sort by some other data.
std::vector<int> order(3);
std::iota(order.begin(), order.end(), 0);                // {0, 1, 2}
std::vector<int> score{5, 9, 7};
std::ranges::sort(order, std::greater<>{}, [&](int i) { return score[i]; });
//@ end
    assert(w == 1 && u == 0 && v == 1 && (order == std::vector<int>{1, 2, 0}));
    }
}
