#include "common.h"
//@ brute
int lcsNaive(std::string_view a, std::string_view b) {
    if (a.empty() || b.empty()) return 0;
    if (a.back() == b.back())
        return 1 + lcsNaive(a.substr(0, a.size() - 1), b.substr(0, b.size() - 1));
    return std::max(lcsNaive(a.substr(0, a.size() - 1), b),
                    lcsNaive(a, b.substr(0, b.size() - 1)));
}
//@ end
//@ example
//: `dp[i][j]` is the answer for the first `i` letters of `a` and the first `j` of `b`. The extra row and column stand for an empty prefix. They are already 0, so the base cases need no code.
int longestCommonSubsequence(std::string_view a, std::string_view b) {
    const int m = std::ssize(a), n = std::ssize(b);
    std::vector<std::vector<int>> dp(m + 1, std::vector<int>(n + 1, 0));
//: Index `i` in the table is letter `a[i - 1]`. If the last letters match, using both is never worse than skipping one, so take the diagonal plus 1.
    for (int i = 1; i <= m; ++i)
        for (int j = 1; j <= n; ++j)
            if (a[i - 1] == b[j - 1])
                dp[i][j] = dp[i - 1][j - 1] + 1;
//: Otherwise at least one of the two last letters isn't used. Try dropping each and keep the better result. Both cells are already filled, because we go row by row, left to right.
            else
                dp[i][j] = std::max(dp[i - 1][j], dp[i][j - 1]);
    return dp[m][n];
}
//@ end
//@ pattern Grid paths in one row
//: Unique Paths. Before the update, `row[c]` still holds the value from above; `row[c - 1]` is already the value from the left. Adding them in place gives the new cell, so one row is enough.
int uniquePaths(int m, int n) {
    std::vector<int> row(n, 1);
    for (int r = 1; r < m; ++r)
        for (int c = 1; c < n; ++c)
            row[c] += row[c - 1];
    return row[n - 1];
}
//@ end
//@ pattern 0/1 knapsack: loop the target downward
//: Partition Equal Subset Sum. Going down, `dp[s - x]` still refers to the previous items, so each number is used at most once. Going up, it could already include `x`.
bool canPartition(const std::vector<int>& nums) {
    const int total = std::accumulate(nums.begin(), nums.end(), 0);
    if (total % 2) return false;
    const int half = total / 2;
    std::vector<char> dp(half + 1, 0);
    dp[0] = 1;
    for (int x : nums)
        for (int s = half; s >= x; --s)
            dp[s] |= dp[s - x];
    return dp[half];
}
//@ end
//@ pattern Unbounded knapsack: loop the target upward
//: Coin Change II. Going up lets a coin be reused. With coins in the outer loop you count combinations. Swap the loops and you count ordered sequences, which is a different problem. Unsigned intermediates may wrap harmlessly; only the final answer must fit.
int change(int amount, const std::vector<int>& coins) {
    std::vector<unsigned> dp(amount + 1, 0);
    dp[0] = 1;
    for (int c : coins)
        for (int a = c; a <= amount; ++a)
            dp[a] += dp[a - c];
    return static_cast<int>(dp[amount]);
}
//@ end
//@ pattern Memoized DFS when there is no clear order
//: Longest Increasing Path in a Matrix. There is no simple loop order, but moves always go uphill, so there are no cycles and recursion with a memo works. No visited set is needed.
int longestFrom(const std::vector<std::vector<int>>& g, int r, int c,
                std::vector<std::vector<int>>& memo) {
    int& best = memo[r][c];
    if (best) return best;
    best = 1;
    const int rows = std::ssize(g), cols = std::ssize(g[0]);
    constexpr std::array<std::pair<int, int>, 4> dirs{{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}};
    for (const auto& [dr, dc] : dirs) {
        const int nr = r + dr, nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && g[nr][nc] > g[r][c])
            best = std::max(best, 1 + longestFrom(g, nr, nc, memo));
    }
    return best;
}
//@ end
int main() {
    assert(longestCommonSubsequence("abcde", "ace") == 3);
    for (int t = 0; t < 300; t++) { std::string a, b; for (int i = rnd(0, 8); i--; ) a += char('a' + rnd(0, 3)); for (int i = rnd(0, 8); i--; ) b += char('a' + rnd(0, 3)); assert(longestCommonSubsequence(a, b) == lcsNaive(a, b)); }
    assert(uniquePaths(3, 7) == 28 && uniquePaths(1, 1) == 1 && uniquePaths(3, 4) == 10);
    assert(canPartition({1,5,11,5}) && !canPartition({1,2,3,5}) && change(5, {1,2,5}) == 4 && change(3, {2}) == 0);
    { std::vector<std::vector<int>> g{{9,9,4},{6,6,8},{2,1,1}}, m(3, std::vector<int>(3)); int b = 0; for (int r = 0; r < 3; r++) for (int c = 0; c < 3; c++) b = std::max(b, longestFrom(g, r, c, m)); assert(b == 4); }
    { std::string a(14, 'a'), b(14, 'b'); bench("two strings of 14 letters with nothing in common", [&] { return lcsNaive(a, b); }, [&] { return longestCommonSubsequence(a, b); }); }
    {
//@ syntax Declaring 2-D tables
//: A vector of vectors is the readable default. The inner vector is a prototype that is copied into each row. Each row is a separate heap block.
const int m = 3, n = 4;
std::vector<std::vector<int>> dp(m, std::vector<int>(n, -1));
//: Since C++17 the compiler can deduce the type, which helps in three dimensions. Use parentheses: with braces you would get a list of two elements, or an error.
std::vector cube(m, std::vector(n, std::vector<int>(2, 0)));
//: A flat vector makes one allocation and keeps neighbors close in memory. That can be noticeably faster on large tables. Wrap the index arithmetic in a lambda to keep it readable.
std::vector<int> flat(m * n, 0);
auto at = [&](int r, int c) -> int& { return flat[r * n + c]; };
at(2, 3) = 7;                           // flat[11]
//@ end
    assert(dp[2][3] == -1 && cube[2][3][1] == 0 && flat[11] == 7);
    }
    {
//@ syntax Two rolling rows
//: If row `i` reads only row `i - 1`, keep two rows. `std::swap` on vectors exchanges internal pointers in O(1), so nothing is copied.
const int n = 4;
std::vector<int> prev(n + 1, 0), cur(n + 1, 0);
for (int i = 1; i <= 3; ++i) {
    for (int j = 1; j <= n; ++j) cur[j] = prev[j] + cur[j - 1] + 1;
    std::swap(prev, cur);
}
//: After the loop the answer is in `prev`, because of the last swap. `cur` now holds old values: if your recurrence doesn't overwrite every cell, clear it with `std::fill` at the start of each row.
int answer = prev[n];                   // 34
//@ end
    assert(answer == 34);
    }
    {
//@ syntax Loop order and the cache
//: Elements of a row are adjacent in memory. Scanning row by row uses each cache line fully. Scanning column by column jumps to a different row each step, which can be several times slower on large tables. If the recurrence allows either order, put columns in the inner loop.
std::vector<std::vector<int>> g(500, std::vector<int>(500, 1));
long long sum = 0;
for (const auto& row : g)               // rows outside
    for (int x : row) sum += x;         // columns inside
//@ end
    assert(sum == 250000);
    }
}
