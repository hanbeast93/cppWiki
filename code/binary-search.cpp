#include "common.h"
//@ brute
int minEatingSpeedNaive(const std::vector<int>& piles, int h) {
    for (int speed = 1; ; ++speed) {
        long long hours = 0;
        for (int p : piles) hours += (p + speed - 1LL) / speed;
        if (hours <= h) return speed;
    }
}
//@ end
//@ example
//: Write the yes/no question as its own function. `(p + speed - 1) / speed` rounds up without floating point. The `1LL` makes the arithmetic 64-bit, since the total can exceed an `int` at low speeds.
bool canFinish(const std::vector<int>& piles, int h, int speed) {
    long long hours = 0;
    for (int p : piles) hours += (p + speed - 1LL) / speed;
    return hours <= h;
}
//: The range `[lo, hi]` always contains the answer. Speed 1 is the slowest possible. The largest pile is always fast enough, because the problem guarantees `piles.size() <= h`.
int minEatingSpeed(const std::vector<int>& piles, int h) {
    int lo = 1;
    int hi = *std::max_element(piles.begin(), piles.end());
//: If `mid` works, it may be the answer, so keep it with `hi = mid`. If it fails, discard it with `lo = mid + 1`. `mid` rounds down, so it is always below `hi` and the range shrinks every time.
    while (lo < hi) {
        const int mid = lo + (hi - lo) / 2;
        if (canFinish(piles, h, mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;                             // lo == hi: first speed that works
}
//@ end
//@ pattern Exact match on a closed range
//: Use this when any match will do. `[l, r]` is inclusive, so the loop runs while `l <= r`, and both updates step past `m`. An empty range means the target isn't there.
int search(const std::vector<int>& a, int target) {
    int l = 0, r = std::ssize(a) - 1;
    while (l <= r) {
        const int m = l + (r - l) / 2;
        if (a[m] == target) return m;
        if (a[m] < target) l = m + 1;
        else r = m - 1;
    }
    return -1;
}
//@ end
//@ pattern Rotated array: one half is always sorted
//: Find the sorted half by comparing `a[l]` with `a[m]`. You can test whether the target lies in a sorted half with two comparisons. If it doesn't, search the other half. `<=` matters when `l == m`.
int searchRotated(const std::vector<int>& a, int target) {
    int l = 0, r = std::ssize(a) - 1;
    while (l <= r) {
        const int m = l + (r - l) / 2;
        if (a[m] == target) return m;
        if (a[l] <= a[m]) {                // left half is sorted
            if (a[l] <= target && target < a[m]) r = m - 1;
            else l = m + 1;
        } else {                           // right half is sorted
            if (a[m] < target && target <= a[r]) l = m + 1;
            else r = m - 1;
        }
    }
    return -1;
}
//@ end
int main() {
    assert(minEatingSpeed({3,6,7,11}, 8) == 4);
    for (int t = 0; t < 500; t++) { auto v = rndv(rnd(1, 8), 1, 40); int h = std::ssize(v) + rnd(0, 20); assert(minEatingSpeed(v, h) == minEatingSpeedNaive(v, h)); }
    assert(search({-1,0,3,5,9,12}, 9) == 4 && search({-1,0,3,5,9,12}, 2) == -1 && search({}, 1) == -1);
    { std::vector<int> r{4,5,6,7,0,1,2}; for (int i = 0; i < 7; i++) assert(searchRotated(r, r[i]) == i); assert(searchRotated(r, 3) == -1); }
    { auto v = rndv(1000, 1, 1000000); v[0] = 1000000; bench("1,000 piles of up to 1,000,000", [&] { return minEatingSpeedNaive(v, 1005); }, [&] { return minEatingSpeed(v, 1005); }); }
    {
//@ syntax std::lower_bound and std::upper_bound
//: `lower_bound` returns the first element that is not less than the value; `upper_bound` the first that is greater. Together they mark the run of equal elements. The range must already be sorted by the same comparison.
std::vector<int> v{1, 3, 3, 5};
auto lo = std::lower_bound(v.begin(), v.end(), 3);
auto hi = std::upper_bound(v.begin(), v.end(), 3);
//: Subtract iterators to get an index or a count. `lo - v.begin()` is also the position where inserting 3 keeps the vector sorted.
int index = lo - v.begin();             // 1
int copies = hi - lo;                   // 2
//: Either may return `end()`, which you must not dereference. And `lower_bound` finding a position doesn't mean the value is there, so test both conditions.
auto it = std::lower_bound(v.begin(), v.end(), 4);
bool found = it != v.end() && *it == 4;                  // false
//: A custom comparator for `lower_bound` takes `(element, value)`. `upper_bound` takes `(value, element)`. Swapping them is a common compile error when the types differ.
std::vector<std::pair<int, char>> log{{1, 'a'}, {5, 'b'}, {9, 'c'}};
auto at = std::lower_bound(log.begin(), log.end(), 5,
    [](const std::pair<int, char>& e, int t) { return e.first < t; });
//@ end
    assert(index == 1 && copies == 2 && !found && at->second == 'b');
    }
    {
//@ syntax std::partition_point
//: Most binary searches look for the point where a predicate flips from true to false. `std::partition_point` states that directly. The range must have all the true elements first.
std::vector<int> v{2, 4, 6, 7, 9};
auto firstOdd = std::partition_point(v.begin(), v.end(),
    [](int x) { return x % 2 == 0; });
int value = *firstOdd;                  // 7
//@ end
    assert(value == 7);
    }
    {
//@ syntax Searching std::set and std::map
//: Use the member `lower_bound`, which walks the tree in O(log n). The free function `std::lower_bound` compiles too, but set iterators can't jump, so advancing them makes it O(n).
std::set<int> s{10, 20, 30};
auto it = s.lower_bound(15);            // points to 20
//: To find the nearest smaller key, step back once. Check for `begin()` first, since decrementing it is undefined behavior.
int below = it == s.begin() ? -1 : *std::prev(it);       // 10
//: “Latest entry at or before time t” is `upper_bound(t)` followed by one step back. This is the core of Time Based Key-Value Store.
std::map<int, std::string> history{{1, "a"}, {5, "b"}};
auto next = history.upper_bound(4);
std::string latest = next == history.begin() ? "" : std::prev(next)->second;
//@ end
    assert(below == 10 && latest == "a");
    }
}
