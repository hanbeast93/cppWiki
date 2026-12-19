#include "common.h"
//@ brute
std::vector<std::vector<int>> threeSumNaive(std::vector<int> a) {
    std::sort(a.begin(), a.end());         // so equal triplets look equal
    std::set<std::vector<int>> found;
    const int n = std::ssize(a);
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)
            for (int k = j + 1; k < n; ++k)
                if (a[i] + a[j] + a[k] == 0) found.insert({a[i], a[j], a[k]});
    return {found.begin(), found.end()};
}
//@ end
//@ example
//: Take the vector by value, because we need to sort and shouldn't reorder the caller's data. The caller can pass `std::move(v)` to avoid the copy.
std::vector<std::vector<int>> threeSum(std::vector<int> a) {
    std::sort(a.begin(), a.end());
    std::vector<std::vector<int>> out;
    const int n = std::ssize(a);
//: Fix the smallest element, `a[i]`. Once it is positive, all three are positive and no triplet can sum to 0, so stop. If it equals the previous anchor, every triplet it could start has been found, so skip it.
    for (int i = 0; i < n - 2 && a[i] <= 0; ++i) {
        if (i > 0 && a[i] == a[i - 1]) continue;
//: The rest is Two Sum on a sorted range with target `-a[i]`. If the sum is too small, only raising `l` can help. If it is too big, only lowering `r` can.
        int l = i + 1, r = n - 1;
        while (l < r) {
            const int sum = a[i] + a[l] + a[r];
            if (sum < 0) ++l;
            else if (sum > 0) --r;
//: On a match, record it and move both pointers. Then step `l` past copies of the value just used. Skipping on one side is enough: with a new `a[l]`, the same triplet can't appear again.
            else {
                out.push_back({a[i], a[l], a[r]});
                ++l; --r;
                while (l < r && a[l] == a[l - 1]) ++l;
            }
        }
    }
    return out;
}
//@ end
//@ pattern Squeeze from both ends
//: The base case: a pair in sorted data. State the invariant aloud: every pair that uses an element outside `[l, r]` has been ruled out. Each comparison discards one element, so the loop runs at most n - 1 times.
std::vector<int> twoSumSorted(const std::vector<int>& a, int target) {
    int l = 0, r = std::ssize(a) - 1;
    while (l < r) {
        const int sum = a[l] + a[r];
        if (sum == target) return {l + 1, r + 1};   // 1-indexed
        if (sum < target) ++l; else --r;
    }
    return {};
}
//@ end
//@ pattern Slow writer, fast reader
//: Compact an array in place. Everything before `write` is final output; the reader scans ahead. This is how `std::unique` and `std::remove_if` work, and why you must still shrink the container afterward.
int removeDuplicates(std::vector<int>& a) {
    int write = 0;
    for (int x : a)
        if (write == 0 || x != a[write - 1]) a[write++] = x;
    return write;                          // new logical length
}
//@ end
//@ pattern Move the side that limits you
//: Container With Most Water. The area is limited by the shorter wall. Moving the taller one can only reduce the width without raising that limit, so discarding the shorter wall is always safe.
int maxArea(const std::vector<int>& h) {
    int l = 0, r = std::ssize(h) - 1, best = 0;
    while (l < r) {
        best = std::max(best, (r - l) * std::min(h[l], h[r]));
        if (h[l] < h[r]) ++l; else --r;
    }
    return best;
}
//@ end
//@ syntax Views: std::string_view and std::span
//: Two-pointer code reads a range without owning it. A `std::string_view` is a pointer and a length, so it accepts a `std::string`, a literal or a slice with no allocation. Pass it by value.
bool isPalindrome(std::string_view s) {
    int l = 0, r = std::ssize(s) - 1;
    while (l < r)
        if (s[l++] != s[r--]) return false;
    return true;
}
//: `std::span` (C++20) is the same idea for contiguous arrays. Neither view extends the lifetime of its data. Returning a view of a local, or keeping one across a reallocation, leaves it dangling.
int sum(std::span<const int> xs) {
    return std::accumulate(xs.begin(), xs.end(), 0);
}
//@ end
int main() {
    assert((threeSum({-1,0,1,2,-1,-4}) == std::vector<std::vector<int>>{{-1,-1,2},{-1,0,1}}));
    for (int t = 0; t < 500; t++) { auto v = rndv(rnd(0, 12), -5, 5); auto a = threeSum(v); std::sort(a.begin(), a.end()); assert(a == threeSumNaive(v)); }
    assert((twoSumSorted({1,3,4,6,9}, 9) == std::vector<int>{2, 4}));
    { std::vector<int> c{1,1,2,3,3}; assert(removeDuplicates(c) == 3 && c[2] == 3); }
    assert(maxArea({1,8,6,2,5,4,8,3,7}) == 49);
    assert(isPalindrome("abba") && !isPalindrome("ab") && isPalindrome("")); { std::vector<int> v{1,2,3}; assert(sum(v) == 6 && sum(std::span(v).subspan(1)) == 5); }
    { auto v = rndv(500, -10000, 10000); bench("500 numbers", [&] { return threeSumNaive(v).size(); }, [&] { return threeSum(v).size(); }); }
    {
//@ syntax Index types and the unsigned trap
//: `size()` returns `std::size_t`, which is unsigned. On an empty vector `v.size() - 1` wraps to a huge number, and `i >= 0` is always true for an unsigned `i`. C++20 `std::ssize` returns a signed size and avoids both problems.
std::vector<int> v;
int r = std::ssize(v) - 1;              // -1, as you'd expect
// auto bad = v.size() - 1;             // 18446744073709551615
//: In `l + r`, two large ints can overflow, which is undefined behavior. `std::midpoint` (C++20) and `l + (r - l) / 2` are both safe.
int m = std::midpoint(10, 20);          // 15
//@ end
    assert(r == -1 && m == 15);
    }
    {
//@ syntax Sort, deduplicate, reverse
//: `std::sort` needs random-access iterators, runs in O(n log n) and isn't stable. Use `std::stable_sort` if equal elements must keep their order. `std::greater<>{}` sorts in descending order.
std::vector<int> v{3, 1, 3, 2, 1};
std::sort(v.begin(), v.end());          // {1, 1, 2, 3, 3}
//: `std::unique` can't shrink a container, because algorithms see only iterators. It moves the unique values forward and returns the new logical end, and `erase` drops the rest. It removes only adjacent duplicates, so sort first.
v.erase(std::unique(v.begin(), v.end()), v.end());   // {1, 2, 3}
//: C++20 ranges versions take the container directly and accept a projection, which often replaces a comparator lambda. This sorts pairs by their second member.
std::vector<std::pair<int, int>> p{{1, 9}, {2, 4}};
std::ranges::sort(p, {}, &std::pair<int, int>::second);  // {2,4}, {1,9}
std::reverse(v.begin(), v.end());       // {3, 2, 1}
//@ end
    assert(v[0] == 3 && v.size() == 3 && p[0].first == 2);
    }
    {
//@ syntax Character tests
//: The `<cctype>` functions take an `int` that must be representable as `unsigned char` or equal `EOF`. A plain `char` may be negative for non-ASCII bytes, which is undefined behavior, so cast first. They also return `int`, not `char` or `bool`.
std::string s = "A man!";
std::string clean;
for (unsigned char c : s)
    if (std::isalnum(c)) clean += static_cast<char>(std::tolower(c));
//@ end
    assert(clean == "aman");
    }
}
