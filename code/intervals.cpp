#include "common.h"
//@ brute
std::vector<std::vector<int>> mergeNaive(std::vector<std::vector<int>> iv) {
    for (bool changed = true; changed; ) {
        changed = false;
        for (std::size_t i = 0; i < iv.size() && !changed; ++i)
            for (std::size_t j = i + 1; j < iv.size() && !changed; ++j)
                if (iv[i][0] <= iv[j][1] && iv[j][0] <= iv[i][1]) {
                    iv[i] = {std::min(iv[i][0], iv[j][0]),
                             std::max(iv[i][1], iv[j][1])};
                    iv.erase(iv.begin() + j);
                    changed = true;        // start over
                }
    }
    return iv;
}
//@ end
//@ example
//: `std::vector` compares lexicographically, so the default sort orders by start, then end. No comparator is needed. Taking the input by value lets us sort without surprising the caller.
std::vector<std::vector<int>> merge(std::vector<std::vector<int>> iv) {
    std::sort(iv.begin(), iv.end());
    std::vector<std::vector<int>> out;
//: After sorting, every interval already handled starts no later than `cur`. So `cur` can only touch the last merged one, and a single comparison replaces the search through all pairs.
//: When extending, take the larger end. `[1, 10]` followed by `[2, 3]` must stay `[1, 10]`, so assigning `cur[1]` directly is wrong.
    for (auto& cur : iv) {
        if (!out.empty() && cur[0] <= out.back()[1])
            out.back()[1] = std::max(out.back()[1], cur[1]);
        else
            out.push_back(std::move(cur));
    }
    return out;
}
//@ end
//@ pattern Keep the most: sort by end
//: Non-overlapping Intervals. The interval that ends first leaves the most room for the rest, so keeping it is always safe. Count what you keep; the answer is the number left over.
int eraseOverlapIntervals(std::vector<std::vector<int>> iv) {
    std::ranges::sort(iv, {}, [](const auto& v) { return v[1]; });
    int kept = 0;
    long long end = std::numeric_limits<long long>::min();
    for (const auto& v : iv)
        if (v[0] >= end) { ++kept; end = v[1]; }
    return static_cast<int>(std::ssize(iv)) - kept;
}
//@ end
//@ pattern How many at once: heap of end times
//: Meeting Rooms II. Process meetings by start. The top of the min-heap is the room that frees up first: if it is free, reuse it, otherwise open another. The heap's final size is the number of rooms.
int minMeetingRooms(std::vector<std::vector<int>> iv) {
    std::sort(iv.begin(), iv.end());
    std::priority_queue<int, std::vector<int>, std::greater<>> ends;
    for (const auto& v : iv) {
        if (!ends.empty() && ends.top() <= v[0]) ends.pop();
        ends.push(v[1]);
    }
    return std::ssize(ends);
}
//@ end
//@ pattern Insert into sorted intervals
//: No sort is needed, so this is O(n). Three phases: copy what ends before the new interval, absorb what overlaps it, copy the rest.
std::vector<std::vector<int>> insertInterval(
        const std::vector<std::vector<int>>& iv, std::vector<int> add) {
    std::vector<std::vector<int>> out;
    auto it = iv.begin();
    while (it != iv.end() && (*it)[1] < add[0]) out.push_back(*it++);
    for (; it != iv.end() && (*it)[0] <= add[1]; ++it)
        add = {std::min(add[0], (*it)[0]), std::max(add[1], (*it)[1])};
    out.push_back(std::move(add));
    out.insert(out.end(), it, iv.end());
    return out;
}
//@ end
//@ syntax Comparison with operator<=>
//: Defaulting `<=>` (C++20) generates all six comparisons, member by member in declaration order. `std::sort`, `std::set` and `std::map` then work on your type with no comparator.
struct Interval {
    int start, end;
    auto operator<=>(const Interval&) const = default;
};
//: A named struct also reads better than `v[0]` and `v[1]`. It avoids one heap allocation per interval, which a `std::vector<int>` of two elements costs.
bool overlaps(const Interval& a, const Interval& b) {
    return a.start < b.end && b.start < a.end;   // touching doesn't count
}
//@ end
int main() {
    assert((merge({{8,10},{1,3},{2,6},{15,18}}) == std::vector<std::vector<int>>{{1,6},{8,10},{15,18}}));
    auto gen = [](int n, int m) { std::vector<std::vector<int>> v; while (n--) { int a = rnd(0, m); v.push_back({a, a + rnd(1, 4)}); } return v; };
    for (int t = 0; t < 300; t++) { auto v = gen(rnd(1, 8), 20); auto a = mergeNaive(v); std::sort(a.begin(), a.end()); assert(a == merge(v)); int p = 0; for (int x = 0; x < 30; x++) { int c = 0; for (auto& i : v) c += i[0] <= x && x < i[1]; p = std::max(p, c); } assert(p == minMeetingRooms(v)); auto add = gen(1, 20)[0]; auto w = v; w.push_back(add); assert(insertInterval(merge(v), add) == merge(w)); }
    assert(eraseOverlapIntervals({{1,2},{2,3},{3,4},{1,3}}) == 1);
    assert((Interval{1, 2} < Interval{1, 3}) && !overlaps({1, 2}, {2, 3}) && overlaps({1, 5}, {2, 3}));
    { auto v = gen(2000, 12000); bench("2,000 intervals", [&] { return mergeNaive(v).size(); }, [&] { return merge(v).size(); }); }
    {
//@ syntax std::sort comparators
//: A comparator answers “must a come before b?” and has to be a strict weak ordering. In particular, `cmp(x, x)` must be false. Writing `<=` is undefined behavior, and in practice it can read out of bounds and crash.
std::vector<std::pair<int, int>> iv{{1, 4}, {5, 8}, {1, 9}};
std::sort(iv.begin(), iv.end(), [](const auto& a, const auto& b) {
    if (a.first != b.first) return a.first < b.first;
    return a.second > b.second;         // ties: longer one first
});                                     // {1,9}, {1,4}, {5,8}
//: To sort by several fields in the same direction, compare tuples of references. It is short and hard to get wrong.
std::sort(iv.begin(), iv.end(), [](const auto& a, const auto& b) {
    return std::tie(a.second, a.first) < std::tie(b.second, b.first);
});                                     // by end: {1,4}, {5,8}, {1,9}
//@ end
    assert(iv[0].second == 4 && iv[2].second == 9);
    }
    {
//@ syntax std::map as a sweep line
//: Record +1 at each start and -1 at each end. The map keeps times sorted and combines events at the same moment, so a meeting that ends at 10 and one that starts at 10 never count together.
std::vector<std::pair<int, int>> meetings{{0, 30}, {5, 10}, {10, 20}};
std::map<int, int> delta;
for (const auto& [s, e] : meetings) { ++delta[s]; --delta[e]; }
//: The running sum is the number of active intervals. The same scan answers “when is it busiest?” and “is anything active at time t?”
int active = 0, peak = 0;
for (const auto& [time, d] : delta)
    peak = std::max(peak, active += d); // 2
//@ end
    assert(peak == 2);
    }
}
