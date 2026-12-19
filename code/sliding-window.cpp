#include "common.h"
//@ brute
int longestUniqueNaive(const std::string& s) {
    const int n = std::ssize(s);
    int best = 0;
    for (int l = 0; l < n; ++l) {
        std::unordered_set<char> seen;     // rebuilt for every start
        int r = l;
        while (r < n && seen.insert(s[r]).second) ++r;
        best = std::max(best, r - l);
    }
    return best;
}
//@ end
//@ example
//: Remember the last index of each byte, with -1 for “never seen”. A `std::array` of 256 replaces the hash set. `fill` is needed because `{}` would give 0, and 0 is a valid index.
int lengthOfLongestSubstring(std::string_view s) {
    std::array<int, 256> last;
    last.fill(-1);
    int best = 0, l = 0;
//: Convert to `unsigned char` before indexing. Plain `char` is signed on most desktop compilers, so a byte above 127 would give a negative index.
    for (int r = 0; r < std::ssize(s); ++r) {
        const auto c = static_cast<unsigned char>(s[r]);
//: If `c` is already inside the window, jump `l` past its earlier copy. The `std::max` is essential: the earlier copy may lie left of the window, and `l` must never move back.
        l = std::max(l, last[c] + 1);
        last[c] = r;
        best = std::max(best, r - l + 1);
    }
    return best;
}
//@ end
//@ pattern Longest valid window
//: Grow on the right, shrink only while the window is invalid, then record. Here a window is valid if at most `k` letters need replacing. `top` may go stale when the window shrinks. That is safe, because only a larger `top` can improve the answer.
int characterReplacement(std::string_view s, int k) {
    std::array<int, 26> count{};
    int l = 0, top = 0, best = 0;
    for (int r = 0; r < std::ssize(s); ++r) {
        top = std::max(top, ++count[s[r] - 'A']);
        while (r - l + 1 - top > k) --count[s[l++] - 'A'];
        best = std::max(best, r - l + 1);
    }
    return best;
}
//@ end
//@ pattern Shortest valid window
//: The mirror image: shrink while the window is still valid, and record inside the shrink loop. This version needs positive numbers, so that removing an element always lowers the sum.
int minSubArrayLen(int target, const std::vector<int>& a) {
    int best = std::numeric_limits<int>::max(), l = 0;
    long long sum = 0;
    for (int r = 0; r < std::ssize(a); ++r) {
        sum += a[r];
        while (sum >= target) {
            best = std::min(best, r - l + 1);
            sum -= a[l++];
        }
    }
    return best == std::numeric_limits<int>::max() ? 0 : best;
}
//@ end
//@ pattern Window maximum with a monotonic deque
//: The front is always the maximum. A new element makes every smaller one behind it useless: those are older and smaller, so they can never be the maximum again. Each index enters and leaves once, so the total is O(n).
std::vector<int> maxSlidingWindow(const std::vector<int>& a, int k) {
    std::deque<int> dq;                    // indices, values decreasing
    std::vector<int> out;
    for (int i = 0; i < std::ssize(a); ++i) {
        if (!dq.empty() && dq.front() == i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) out.push_back(a[dq.front()]);
    }
    return out;
}
//@ end
int main() {
    assert(lengthOfLongestSubstring("abba") == 2 && lengthOfLongestSubstring("abcabcbb") == 3 && lengthOfLongestSubstring("") == 0);
    for (int t = 0; t < 500; t++) { std::string s; for (int i = rnd(0, 15); i--; ) s += char('a' + rnd(0, 5)); assert(lengthOfLongestSubstring(s) == longestUniqueNaive(s));
        auto v = rndv(rnd(1, 12), 1, 9); int g = rnd(1, 40), b = 0; for (size_t i = 0; i < v.size(); i++) { int q = 0; for (size_t j = i; j < v.size(); j++) { q += v[j]; if (q >= g && (!b || int(j - i + 1) < b)) b = j - i + 1; } } assert(b == minSubArrayLen(g, v)); }
    assert(characterReplacement("AABABBA", 1) == 4 && characterReplacement("ABAB", 2) == 4);
    assert((maxSlidingWindow({1,3,-1,-3,5,3,6,7}, 3) == std::vector<int>{3,3,5,5,6,7}));
    { std::string s; for (int i = 0; i < 100000; i++) s += char(32 + i % 95); bench("100,000 characters", [&] { return longestUniqueNaive(s); }, [&] { return lengthOfLongestSubstring(s); }); }
    {
//@ syntax std::deque
//: A deque has O(1) `push` and `pop` at both ends plus O(1) indexing. It stores fixed-size blocks and an index of those blocks, so it isn't contiguous. Scans are slower than a vector's, and there is no `data()` or `reserve`.
std::deque<int> dq{1, 2};
dq.push_front(0);                       // {0, 1, 2}
dq.push_back(3);                        // {0, 1, 2, 3}
int middle = dq[2];                     // 2
//: Pushing at either end invalidates iterators but not references to elements. `front`, `back` and the `pop` functions on an empty deque are undefined behavior, so every window loop tests `empty()` first.
dq.pop_front();
dq.pop_back();                          // {1, 2}
//@ end
    assert(middle == 2 && dq.size() == 2);
    }
    {
//@ syntax Window counters
//: Pick the cheapest counter that fits the alphabet. `std::array<int, 26>` for lowercase, `std::array<int, 256>` for bytes, and a map only for wide or sparse keys. Two arrays compare with `==` in constant time.
std::array<int, 26> need{}, have{};
for (char c : std::string{"ab"}) ++need[c - 'a'];
for (char c : std::string{"ba"}) ++have[c - 'a'];
bool anagram = need == have;            // true
//: With a map, `size()` can serve as the number of distinct keys, but only if you erase keys that reach zero.
std::unordered_map<int, int> count{{7, 1}, {8, 2}};
if (auto it = count.find(7); --it->second == 0) count.erase(it);
int distinct = std::ssize(count);       // 1
//@ end
    assert(anagram && distinct == 1);
    }
    {
//@ syntax substr and std::string_view
//: `std::string::substr(pos, len)` takes a length, not an end index, and allocates a copy. Inside a loop that turns O(n) into O(n²). Track the best start and length, then copy once at the end.
std::string s = "sliding";
std::string copy = s.substr(2, 3);      // "idi", O(len)
//: `std::string_view::substr` only adjusts a pointer and a length, so it is O(1). The view must not outlive `s`.
std::string_view view = std::string_view{s}.substr(2, 3);
//@ end
    assert(copy == "idi" && view == copy);
    }
}
