#include "common.h"
//@ brute
int coinChangeNaive(const std::vector<int>& coins, int amount) {
    if (amount == 0) return 0;
    int best = -1;
    for (int c : coins) {
        if (c > amount) continue;
        const int rest = coinChangeNaive(coins, amount - c);   // again and again
        if (rest >= 0 && (best < 0 || rest + 1 < best)) best = rest + 1;
    }
    return best;
}
//@ end
//@ example
//: `dp[a]` is the fewest coins that make exactly `a`. No answer can exceed `amount` coins, so `amount + 1` works as infinity. Unlike the largest `int`, you can add 1 to it without overflow.
int coinChange(const std::vector<int>& coins, int amount) {
    const int inf = amount + 1;
    std::vector<int> dp(amount + 1, inf);
    dp[0] = 0;                             // zero coins make zero
//: Go through the amounts in increasing order, so every `dp[a - c]` is final before it is read. The last coin must be one of `coins`; try each and keep the best.
    for (int a = 1; a <= amount; ++a)
        for (int c : coins)
            if (c <= a) dp[a] = std::min(dp[a], dp[a - c] + 1);
//: If the value is still infinity, the amount can't be made.
    return dp[amount] == inf ? -1 : dp[amount];
}
//@ end
//@ pattern Take it or skip it, in O(1) space
//: House Robber. `take` and `skip` are the best totals with and without the last house. Only the previous step matters, so two variables replace the array.
int rob(const std::vector<int>& nums) {
    int skip = 0, take = 0;
    for (int x : nums)
        skip = std::max(skip, std::exchange(take, skip + x));
    return std::max(skip, take);
}
//@ end
//@ pattern Track the min as well as the max
//: Maximum Product Subarray. A negative number turns the smallest product into the largest, so carry both. `std::minmax` with an initializer list returns the two values by copy, which makes it safe to assign back.
int maxProduct(const std::vector<int>& nums) {
    int best = nums[0], lo = 1, hi = 1;
    for (int x : nums) {
        std::tie(lo, hi) = std::minmax({x, lo * x, hi * x});
        best = std::max(best, hi);
    }
    return best;
}
//@ end
//@ pattern Longest increasing subsequence in O(n log n)
//: `tails[k]` is the smallest value that can end an increasing run of length k + 1. It stays sorted, so binary search finds where `x` goes. Its length is the answer, but its contents aren't necessarily a real subsequence. For non-decreasing runs, use `std::upper_bound`.
int lengthOfLIS(const std::vector<int>& nums) {
    std::vector<int> tails;
    for (int x : nums) {
        const auto it = std::lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return std::ssize(tails);
}
//@ end
//@ pattern Which positions can I reach?
//: Word Break. `ok[i]` says the first `i` characters can be split. Limiting the inner loop to the longest word keeps it fast. Here a `std::set` with `std::less<>` accepts a `std::string_view` key, so no substring is allocated.
bool wordBreak(std::string_view s, const std::set<std::string, std::less<>>& dict) {
    std::size_t longest = 0;
    for (const auto& w : dict) longest = std::max(longest, w.size());
    std::vector<char> ok(s.size() + 1, 0);
    ok[0] = 1;
    for (std::size_t i = 0; i < s.size(); ++i) {
        if (!ok[i]) continue;
        for (std::size_t len = 1; len <= longest && i + len <= s.size(); ++len)
            if (dict.contains(s.substr(i, len))) ok[i + len] = 1;
    }
    return ok[s.size()];
}
//@ end
int main() {
    assert(coinChange({1,2,5}, 11) == 3 && coinChange({2}, 3) == -1 && coinChange({2}, 0) == 0);
    for (int t = 0; t < 300; t++) { auto c = rndv(rnd(1, 3), 1, 7); int a = rnd(0, 14); assert(coinChange(c, a) == coinChangeNaive(c, a));
        auto v = rndv(rnd(1, 10), 0, 9); int b = 0; for (int m = 0; m < 1 << v.size(); m++) if (!(m & m >> 1)) { int s = 0; for (size_t i = 0; i < v.size(); i++) if (m >> i & 1) s += v[i]; b = std::max(b, s); } assert(rob(v) == b);
        auto w = rndv(rnd(1, 9), -4, 4); int p = -99; for (size_t i = 0; i < w.size(); i++) { int q = 1; for (size_t j = i; j < w.size(); j++) { q *= w[j]; if (q > p || p == -99) p = std::max(p == -99 ? q : p, q); } } assert(maxProduct(w) == p); }
    assert(lengthOfLIS({10,9,2,5,3,7,101,18}) == 4);
    assert(wordBreak("leetcode", {"leet", "code"}) && !wordBreak("catsandog", {"cats","dog","sand","and","cat"}));
    { std::vector<int> c{1,2,5}; bench("coins 1, 2, 5 and amount 35", [&] { return coinChangeNaive(c, 35); }, [&] { return coinChange(c, 35); }); }
    {
//@ syntax Memo tables
//: If states are numbered 0 to n, a vector is the fastest memo. Use a value that can't be an answer, such as -1, for “not computed”. Use a hash map only when the states are sparse.
const int n = 50;
std::vector<long long> memo(n + 1, -1);
//: Bind a reference to the slot once and write through it. This is safe because the vector never resizes. With `std::unordered_map`, references also survive inserts, but iterators may not.
std::function<long long(int)> ways = [&](int i) -> long long {
    if (i <= 1) return 1;
    auto& slot = memo[i];
    if (slot != -1) return slot;
    return slot = ways(i - 1) + ways(i - 2);
};
long long answer = ways(n);             // 20365011074
//@ end
    assert(answer == 20365011074LL);
    }
    {
//@ syntax Infinity and overflow
//: `std::numeric_limits<int>::max()` is the typed form of `INT_MAX`. Adding 1 to it is signed overflow, which is undefined behavior, not a guaranteed wraparound. Use a smaller infinity if you will add to it.
constexpr int kMax = std::numeric_limits<int>::max();    // 2147483647
constexpr int kInf = 1'000'000'000;     // kInf + kInf still fits in int
//: `std::numeric_limits<double>::min()` is a trap: it is the smallest positive normal value. For the most negative value, use `lowest()`.
constexpr double kLowest = std::numeric_limits<double>::lowest();
//@ end
    static_assert(kMax == 2147483647 && kInf + kInf > 0 && kLowest < 0);
    }
    {
//@ syntax Rolling state
//: When `dp[i]` depends on only the last few values, drop the array. `std::exchange(a, b)` assigns `b` to `a` and returns the old `a`. Its arguments are evaluated first, so this steps Fibonacci correctly.
int prev = 0, cur = 1;
for (int i = 0; i < 5; ++i)
    prev = std::exchange(cur, prev + cur);               // cur: 1 2 3 5 8
//: The same with a structured tuple assignment. The right side is fully built before anything is assigned.
int a = 0, b = 1;
for (int i = 0; i < 5; ++i)
    std::tie(a, b) = std::make_tuple(b, a + b);          // b is 8
//@ end
    assert(cur == 8 && b == 8 && prev == 5);
    }
}
