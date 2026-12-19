// Patterns tab for 1-D Dynamic Programming. See patterns/README.md for the format.
module.exports = {
  intro: "A 1-D DP problem has a brute-force recursion that meets the same arguments again and again. You name the state in one sentence, such as “the best answer using the first `i` items”, and compute it from earlier states, so each state is solved once. The patterns differ in what the state means and which earlier states it reads.",
  patterns: [
    {
      name: "Count ways: look back a fixed distance",
      when: "“How many ways to reach step n”, “how many ways to decode this string”, “count the valid splits”, where each step comes from one or two fixed earlier positions.",
      why: "The number of ways to reach position `i` is the sum of the ways to reach each position that can move to `i`. Each earlier count is reused, so the exponential recursion becomes a loop of n steps. When only the last two or three values matter, three variables replace the array.",
      how: [
        "Say it: `dp[i]` is the number of ways to cover the first `i` items. Set `dp[0] = 1` for the empty prefix.",
        "Add the contribution of each legal last move: `dp[i] += dp[i - 1]` if a single step is valid, `dp[i] += dp[i - 2]` if a double step is valid.",
        "Return `dp[n]`. Roll the array into variables when the lookback is fixed."
      ],
      watch: "Check the validity conditions per move, not only the base cases: in Decode Ways, `'0'` alone is invalid and `\"06\"` is not 6, while two digits must be between 10 and 26. Counts can overflow `int`, so read the statement for a modulus or use `long long`. Make the base cases explicit for `n = 0` and `n = 1`.",
      cost: "O(n) time, O(1) space after rolling",
      problems: ["climbing-stairs", "n-th-tribonacci-number", "decode-ways", "count-ways-to-build-good-strings", "check-if-there-is-a-valid-partition-for-the-array"]
    },
    {
      name: "Take it or skip it",
      code: "Take it or skip it, in O(1) space",
      when: "Choosing items in a line where choosing one blocks its neighbors or a range ahead: “house robber”, “houses in a circle”, “earn points but skip the next elements”, “pick rides without overlap”.",
      why: "At item `i` you either skip it, keeping the best of the prefix, or take it and add its value to the best answer that is compatible with taking it. The best of the two options is the best answer for the prefix. Only the previous step or two matters, so constant space is enough.",
      how: [
        "Define `skip` and `take` as the best totals for the prefix with the last item unused or used.",
        "For each item, compute the new `skip` as `max(skip, take)` and the new `take` as the old `skip` plus the item value.",
        "Return `max(skip, take)`. For the circle, run it twice, once without the first house and once without the last, and take the larger."
      ],
      watch: "Update both variables from the old values: assign `take` and `skip` in the right order, or use `std::exchange` as in the code. If the block is longer than one step (“skip the next `brainpower` questions”), go backward from the end with `dp[i] = max(dp[i + 1], value + dp[i + k + 1])`. Delete and Earn turns into House Robber after summing by value.",
      cost: "O(n) time, O(1) space",
      problems: ["house-robber", "house-robber-ii", "delete-and-earn", "solving-questions-with-brainpower", "maximum-earnings-from-taxi"]
    },
    {
      name: "Track the min as well as the max",
      code: "Track the min as well as the max",
      when: "A best subarray or run where a sign change or a bound can flip which value is best: “maximum product subarray”, “maximum sum subarray”, “maximum circular subarray”.",
      why: "A negative number turns the smallest product into the largest, so the best product ending at `i` can come from the smallest product ending at `i - 1`. Carrying both extremes covers each case. For sums, the best sum ending at `i` is the item alone or the item plus the best sum ending before it (Kadane's algorithm).",
      how: [
        "Let `hi` and `lo` be the largest and smallest values for a subarray ending at the current item.",
        "For the new item `x`, take the max and the min of `x`, `lo * x` and `hi * x`. For sums, `hi = max(x, hi + x)`.",
        "Update the global answer with `hi` at every step."
      ],
      watch: "Compute the new `hi` and `lo` from the old pair together, which is why the code uses `std::minmax` on a snapshot. A zero resets both, and `x` alone handles it. For the circular sum, the answer is the larger of the best normal subarray and the total minus the smallest subarray, with an all-negative array as a special case.",
      cost: "O(n) time, O(1) space",
      problems: ["maximum-product-subarray", "maximum-subarray", "maximum-sum-circular-subarray"]
    },
    {
      name: "Longest increasing subsequence",
      code: "Longest increasing subsequence in O(n log n)",
      when: "The longest chain in a sequence under an ordering, not necessarily adjacent: “longest increasing subsequence”, “how many longest ones”, “box stacking by sorted size”, “best team with no conflicts”.",
      why: "The simple state is `dp[i]`, the length of the best chain that ends at `i`, computed from all earlier `j` with `a[j] < a[i]`, which is O(n²). The faster version keeps `tails[k]`, the smallest end value of any increasing run of length `k + 1`. It stays sorted, so binary search finds where each value goes.",
      how: [
        "O(n²): `dp[i] = 1 + max(dp[j])` over `j < i` with `a[j] < a[i]`. The answer is the maximum of `dp`.",
        "O(n log n): for each `x`, find the first element in `tails` that is `>= x` with `std::lower_bound`. Replace it, or append `x` if there is none.",
        "The size of `tails` is the length. When the problem needs the length at each position, use the index of the replaced slot plus one."
      ],
      watch: "Use `std::lower_bound` for a strictly increasing run and `std::upper_bound` for a non-decreasing one. `tails` is not itself a valid subsequence, only its length is meaningful. Counting the number of longest runs needs the O(n²) form with a count array. Sort first when the second dimension is an extra constraint, as in Best Team with no Conflicts.",
      cost: "O(n log n) time, O(n) space; O(n²) for the plain version",
      problems: ["longest-increasing-subsequence", "number-of-longest-increasing-subsequence", "best-team-with-no-conflicts", "find-the-longest-valid-obstacle-course-at-each-position"]
    },
    {
      name: "Which positions can I reach?",
      code: "Which positions can I reach?",
      when: "A yes or no question about splitting or reaching: “can the string be segmented into dictionary words”, “can you reach the last index”, “is there a valid partition”.",
      why: "A prefix can be built if some shorter buildable prefix is followed by one more legal piece. So `ok[i]` depends only on earlier `ok` values, and each of the n + 1 states is computed once. Plain recursion without memory tries the same suffix many times and is exponential.",
      how: [
        "Say it: `ok[i]` is true if the first `i` characters (or positions) can be built. Set `ok[0] = true`.",
        "From every `i` where `ok[i]` is true, try each legal piece of length `len` and set `ok[i + len] = true` (a forward fill), or check the pieces ending at `i` (a backward pull).",
        "Return `ok[n]`."
      ],
      watch: "Limit the piece length to the longest dictionary word, or the loop is O(n²) lookups of substrings. Avoid building a `std::string` for each candidate: a `std::string_view` and a set with a transparent comparator avoid the allocation. For Jump Game, a greedy running maximum is simpler, but the DP shows the idea.",
      cost: "O(n · maxLen) lookups, O(n) space",
      problems: ["word-break", "concatenated-words", "jump-game", "jump-game-vii"]
    },
    {
      name: "Min or count with coin-style choices",
      when: "A target amount is built from reusable or single-use items: “fewest coins for an amount”, “number of ways to make the sum”, “perfect squares”, “can the array be split into two equal sums”.",
      why: "The last item used leaves a smaller amount, which is the same problem again. So `dp[a]` is the best over `dp[a - item] + 1` for each item that fits. Each amount is solved once, which turns a branching recursion into O(amount · items).",
      how: [
        "Say it: `dp[a]` is the fewest items (or the number of ways) to make exactly `a`. Set `dp[0] = 0` for a minimum or `1` for a count.",
        "For each amount `a` from 1 to the target, try each item `c <= a` and combine with `dp[a - c]`.",
        "Return `dp[target]`, and treat an unreachable amount as the sentinel you started with."
      ],
      watch: "Use a sentinel like `amount + 1` for “impossible”, not `INT_MAX`, which overflows when you add one. For counting, the loop order decides the answer: items outside and amounts inside counts combinations, while amounts outside counts ordered sequences (Combination Sum IV). For a 0/1 choice (each item once), iterate amounts downward.",
      cost: "O(amount · items) time, O(amount) space",
      problems: ["coin-change", "perfect-squares", "combination-sum-iv", "coin-change-ii", "partition-equal-subset-sum", "integer-break"]
    },
    {
      name: "Expand around a center",
      when: "Palindromic substrings of a string: “longest palindromic substring”, “count the palindromic substrings”.",
      why: "Every palindrome has a center, either a character or the gap between two. Growing outward while the two ends match finds every palindrome around that center. There are 2n - 1 centers, each growing at most n steps, which is O(n²) with O(1) space. The 2-D table has the same time but costs O(n²) space.",
      how: [
        "For each `i`, expand from `(i, i)` for odd lengths and from `(i, i + 1)` for even lengths.",
        "While both ends are in range and equal, move them outward. Each step is a palindrome, so count it or update the longest.",
        "Return the best range, or the count."
      ],
      watch: "Do both parities, or you miss every even palindrome. Keep the start index and the length, then call `substr` once at the end. If the problem needs O(n), Manacher's algorithm exists, but it is rarely expected.",
      cost: "O(n²) time, O(1) space",
      problems: ["longest-palindromic-substring", "palindromic-substrings"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["coin-change", "house-robber", "decode-ways"],
    ["climbing-stairs", "coin-change", "house-robber"],
    ["word-break", "decode-ways", "coin-change"],
    ["decode-ways", "coin-change", "word-break"]
  ]
};
