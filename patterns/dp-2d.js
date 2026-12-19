// Patterns tab for 2-D Dynamic Programming. See patterns/README.md for the format.
module.exports = {
  intro: "Every problem here has a state made of two numbers: a position in each of two strings, a row and a column, or an item index and a remaining budget. The cell `dp[i][j]` answers the question for that pair, and the recurrence reads cells that are already filled. The patterns differ in what the two numbers mean and in the loop order that makes the recurrence valid.",
  patterns: [
    {
      name: "Two sequences: align prefixes",
      when: "Two strings or arrays are compared, and the answer for the full inputs depends on the answer for shorter prefixes. Typical wording: “longest common subsequence”, “edit distance”, “is s3 an interleaving of s1 and s2”, “number of distinct subsequences”.",
      why: "Look at the last element of each prefix. Either they are used together (match, or substitute) or at least one is dropped, so the answer is built from three neighbours: `dp[i-1][j-1]`, `dp[i-1][j]`, `dp[i][j-1]`. A brute force over all subsequences is exponential, but there are only `m · n` distinct prefix pairs, and each is solved once.",
      how: [
        "Define `dp[i][j]` for the first `i` characters of `a` and the first `j` of `b`, and allocate `(m + 1) × (n + 1)` so the empty prefix is row 0 and column 0.",
        "Write the recurrence: on a match, `dp[i-1][j-1] + 1` (LCS); otherwise the best of dropping a letter from either side. For edit distance take the minimum of insert, delete and replace, each costing 1.",
        "Fill row by row, left to right. The answer is `dp[m][n]`. Set base rows explicitly where an empty prefix is not 0, as in edit distance, where `dp[i][0] = i`."
      ],
      watch: "Index `i` in the table is character `a[i - 1]`. Off-by-one here is the most common bug, so test the recurrence by hand on a 3 × 3 table first. For a subsequence, letters may be skipped, for a substring they cannot, which changes the recurrence on a mismatch (reset to 0 instead of taking the max). The table can shrink to two rows if each row reads only the previous one.",
      cost: "O(m · n) time, O(m · n) space, or O(min(m, n)) with rolling rows",
      problems: ["longest-common-subsequence", "edit-distance", "distinct-subsequences", "interleaving-string", "longest-palindromic-subsequence", "regular-expression-matching"]
    },
    {
      name: "Grid paths in one row",
      code: "Grid paths in one row",
      when: "You move through a grid with only right and down moves (or similar), and you count paths or find the cheapest one. Typical wording: “number of unique paths”, “minimum path sum”, “largest square of ones”, “paths with obstacles”.",
      why: "A cell can be entered only from above or from the left, so its value depends on just those two neighbours: `dp[r][c] = dp[r-1][c] + dp[r][c-1]` for counting or `grid[r][c] + min(...)` for cost. A recursive solution without memoization re-solves the same cell many times, while the table solves each once. Since row `r` reads only row `r - 1` and its own left cell, a single array is enough.",
      how: [
        "Initialise the first row (and first column) from the boundary rule. For counting paths, all of row 0 is 1.",
        "For each following row, update left to right: `row[c] += row[c - 1]`. Before the update `row[c]` holds the value from above, and `row[c - 1]` has already been updated, so it holds the value from the left.",
        "For obstacles, set the cell to 0 when blocked. For Maximal Square, use `min` of the three neighbours plus 1."
      ],
      watch: "An obstacle at the start or on the first row or column blocks everything after it, so do not initialise the border to 1 blindly. The count can overflow `int` for large grids if the statement does not promise otherwise. Use a second array when the recurrence also needs the up-left cell, as Maximal Square does.",
      cost: "O(rows · cols) time, O(cols) space",
      problems: ["unique-paths", "unique-paths-ii", "minimum-path-sum", "maximal-square", "pascals-triangle"]
    },
    {
      name: "0/1 knapsack: loop the target downward",
      code: "0/1 knapsack: loop the target downward",
      when: "Each item can be used at most once and you must reach, or stay under, a budget. Typical wording: “can the array be split into two equal sums”, “number of ways to assign + or − to reach a target”, “at most m zeros and n ones”.",
      why: "Let `dp[s]` say whether sum `s` is reachable using the items seen so far. Adding item `x` means `dp[s]` becomes true if `dp[s - x]` was true before this item. Going downward in `s` guarantees that `dp[s - x]` still refers to the earlier items. Going upward, `dp[s - x]` may already include `x`, which would use it twice.",
      how: [
        "Reduce the question to a single target. Equal partition needs total `/ 2`. Target Sum needs a subset with sum `(total + target) / 2`.",
        "Set `dp[0] = true` (or 1 when counting) and loop over the items.",
        "For each item, loop `s` from the target down to `x`, and update `dp[s]` from `dp[s - x]`. With two budgets (Ones and Zeroes) use two nested downward loops."
      ],
      watch: "If `total` is odd (or `total + target` is odd or negative) the answer is immediately no, so check this first, and watch the sign of `target`. The loop direction is the one-line difference between 0/1 and unbounded knapsack, and interviewers ask about it. The cost is pseudo-polynomial: O(n · target) is fine when the target is small, but not for sums near 10⁹.",
      cost: "O(n · target) time, O(target) space",
      problems: ["partition-equal-subset-sum", "target-sum", "last-stone-weight-ii", "ones-and-zeroes", "profitable-schemes"]
    },
    {
      name: "Unbounded knapsack: loop the target upward",
      code: "Unbounded knapsack: loop the target upward",
      when: "An item can be used any number of times, and you count ways or find the minimum count to reach a total. Typical wording: “number of ways to make change”, “fewest coins”, “combinations that add up to”.",
      why: "Looping the target upward lets `dp[s - x]` already include `x`, which is exactly the reuse you want. The order of the two loops decides what you count. With items in the outer loop, each combination is counted once, in a fixed item order. With the target outside, the same coins in a different order count as different sequences.",
      how: [
        "Set `dp[0] = 1` for counting, or 0 for a minimum, with infinity elsewhere.",
        "For each coin, loop `s` from `coin` up to the amount.",
        "Update `dp[s] += dp[s - coin]` for counting, or `dp[s] = min(dp[s], dp[s - coin] + 1)` for a minimum."
      ],
      watch: "Combinations and permutations differ only in the loop nesting: Coin Change II has coins outside, Combination Sum IV has the target outside. For the minimum, use a sentinel that cannot overflow when you add 1 to it. When counts can grow past `int`, the statement usually says to return the count modulo something or guarantees a bound.",
      cost: "O(n · amount) time, O(amount) space",
      problems: ["coin-change-ii", "coin-change", "combination-sum-iv"]
    },
    {
      name: "States as a machine",
      when: "The decision at each step depends on a small mode you are in: holding a stock or not, in cooldown, in an increasing or decreasing phase. Typical wording: “with cooldown”, “at most k transactions”, “alternating subsequence”.",
      why: "Instead of a table over positions and history, define one value per mode and write how each mode is reached from the previous day's modes. The history collapses into the mode, so each day costs O(modes). The recurrence stays readable because each line says one transition.",
      how: [
        "List the modes, such as `hold`, `sold`, `rest`, and say what each value means (best profit if the day ends in that mode).",
        "Write each new value from the old ones: `hold' = max(hold, rest - price)`, `sold' = hold + price`, `rest' = max(rest, sold)`.",
        "Update all modes from the old values (use temporaries) and return the best end mode."
      ],
      watch: "Initialise `hold` to a very negative number, but not `INT_MIN`, since subtracting from it overflows. Update the modes from a copy of yesterday's values, or one update reads another that is already new. When the number of transactions `k` is a parameter, the mode gets a second index and the table is truly two-dimensional.",
      cost: "O(n · modes) time, O(modes) space",
      problems: ["best-time-to-buy-and-sell-stock-with-cooldown", "maximum-alternating-subsequence-sum", "flip-string-to-monotone-increasing", "best-time-to-buy-and-sell-stock-ii"]
    },
    {
      name: "Memoized DFS when there is no clear order",
      code: "Memoized DFS when there is no clear order",
      when: "The state graph is a grid or a graph where no simple loop order fills the table, but the moves cannot form a cycle. Typical wording: “longest increasing path”, “number of ways to…” on a dependency structure, game states with two players.",
      why: "A recursive function with a memo computes states in whatever order they are needed, and each state is computed once. In Longest Increasing Path every move goes to a strictly larger value, so cycles are impossible, and a visited set is not needed. The memo itself acts as the visited marker.",
      how: [
        "Write the recursion `f(state)` as if no memo existed, returning the answer for that state.",
        "Add a memo array initialised to a sentinel (0 or -1). Return the stored value if it is set.",
        "Compute from neighbours, store, return. Pass the memo by reference."
      ],
      watch: "Pass the memo by reference: a missing `&` copies the whole table at each call and the solution times out. Recursion depth can reach the number of cells, so on a 200 × 200 grid check for stack limits or write the bottom-up version in sorted order. If the moves can return to a state, memoization is wrong, because a state could depend on itself.",
      cost: "O(states · moves) time, O(states) space",
      problems: ["longest-increasing-path-in-a-matrix", "stone-game", "stone-game-ii"]
    },
    {
      name: "Interval DP",
      when: "The answer for a range `[i, j]` depends on a choice of split point inside it. Typical wording: “burst balloons”, “cost to cut a stick”, “merge stones”, “minimum cost to merge”.",
      why: "Choose the last action in the range, such as the last balloon to burst, rather than the first. Then the two sides are independent subproblems `[i, k - 1]` and `[k + 1, j]`, because the last balloon's neighbours are fixed as the range ends. There are O(n²) ranges and O(n) choices each, so O(n³) in total, instead of trying every ordering.",
      how: [
        "Define `dp[i][j]` for the open or closed range and pad the ends if needed (a 1 on each side of the balloons).",
        "Loop over range length from small to large, so shorter ranges are ready.",
        "For each `k` in the range, set `dp[i][j] = max(dp[i][k] + dp[k][j] + cost(i, k, j))`, or `min` for a cost."
      ],
      watch: "Thinking about the first action usually breaks the independence of the parts. Loop by length, not by `i`, or you read unfilled cells. Count the state space before you start: O(n³) is fine for n up to a few hundred, not for 10⁴.",
      cost: "O(n³) time, O(n²) space",
      problems: ["burst-balloons", "minimum-cost-to-cut-a-stick"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["longest-common-subsequence", "edit-distance", "unique-paths"],
    ["longest-common-subsequence", "edit-distance", "distinct-subsequences"],
    ["longest-increasing-path-in-a-matrix", "stone-game", "stone-game-ii"],
    ["unique-paths", "partition-equal-subset-sum", "coin-change-ii"]
  ]
};
