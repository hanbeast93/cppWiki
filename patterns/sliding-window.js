// Patterns tab for Sliding Window. See patterns/README.md for the format.
module.exports = {
  intro: "A sliding window turns “try every contiguous range” (O(n²) ranges, each costing O(n) to evaluate) into one pass, because both edges only move right and the window's state is updated incrementally. The patterns differ in how the window is allowed to change: fixed size, grow-then-shrink for the longest, shrink-while-valid for the shortest, or a window that must also report its maximum.",
  patterns: [
    {
      name: "Longest valid window",
      code: "Longest valid window",
      when: "You want the longest contiguous substring or subarray that satisfies a rule, and the rule gets harder to satisfy as the window grows. Wording: “longest substring with at most k distinct characters”, “at most k replacements”, “at most k zeros flipped”, “no repeated characters”.",
      why: "If a window is valid, every sub-window of it is valid too. So when a window becomes invalid, moving `l` right can only help, and nothing to the left of the new `l` will ever matter. Each element is added once and removed at most once, so the work is O(n) even with a loop inside the loop.",
      how: [
        "Extend `r` by one and add `a[r]` to the window's state (a count array, a sum, a distinct counter).",
        "While the window is invalid, remove `a[l]` from the state and increase `l`.",
        "Now the window is valid, so record `r - l + 1` in the best answer.",
        "For Longest Repeating Character Replacement, the validity test is `length - maxCount <= k`."
      ],
      watch: "Record after shrinking, not before. The length is `r - l + 1`: both ends are inclusive. In the replacement problem `maxCount` may be stale after the window shrinks. That is safe, because the answer can only grow when a larger count appears. Minimum Operations to Reduce X to Zero becomes this pattern if you look for the longest subarray whose sum is `total - x`; it needs non-negative numbers.",
      cost: "O(n) time, O(k) space for the window state (O(1) for a fixed alphabet)",
      problems: ["longest-repeating-character-replacement", "max-consecutive-ones-iii", "fruit-into-baskets", "frequency-of-the-most-frequent-element", "minimum-operations-to-reduce-x-to-zero", "maximum-number-of-visible-points"]
    },
    {
      name: "Shortest valid window",
      code: "Shortest valid window",
      when: "You want the shortest contiguous range that reaches a goal, and the goal gets easier to meet as the window grows: “smallest subarray with sum at least target”, “smallest substring containing all of these letters”.",
      why: "Once the window is valid, removing from the left is the only way to find something shorter, so you shrink while it stays valid. Every shorter valid window that ends at `r` is found during that shrink. For positive numbers the sum drops each time `l` moves, so this is monotonic, and each index is touched twice at most.",
      how: [
        "Extend `r` and add `a[r]` to the state.",
        "While the window is still valid, record `r - l + 1`, then remove `a[l]` and increase `l`.",
        "For Minimum Window Substring, keep a `need` count per character and a `missing` counter that drops when a needed character is covered.",
        "Return the best, or the “none found” value (0 or an empty string) if it was never updated."
      ],
      watch: "Record inside the shrink loop, while the window is still valid. If the array has negative numbers the sum no longer drops when `l` moves, and the method fails: use prefix sums with a deque or an ordered structure instead. In Minimum Window Substring, update `missing` only when a count crosses zero, and keep the start index and length, copying the substring once at the end.",
      cost: "O(n) time, O(alphabet) space",
      problems: ["minimum-size-subarray-sum", "minimum-window-substring"]
    },
    {
      name: "Fixed-size window",
      when: "The window length `k` is given: “subarray of size k”, “every substring of length k”, “is any permutation of s1 inside s2”, “all anagrams of p”. Sometimes the length is implied, as with the two strings of equal length in Permutation in String.",
      why: "Moving from one window to the next adds one element and drops one, so you can update the state in O(1) instead of recomputing it in O(k). That makes the total O(n) instead of O(n k). For anagram checks the state is a 26-entry count array, which compares in constant time.",
      how: [
        "Build the state for the first `k` elements, or add elements until `r - l + 1 == k`.",
        "Add `a[r]` and remove `a[r - k]`.",
        "Compare or record the state for the current window.",
        "For a time window (Design Hit Counter), keep a queue of timestamps and pop those that are too old instead."
      ],
      watch: "The first window is a special case, since there is nothing to remove yet. The last start index is `n - k`; if `k > n` return early. Compare two counter arrays with `==` for `std::array`. For averages keep an `int` sum only if it cannot overflow: with values up to 10^4 and 10^5 elements it is fine, but `long long` costs nothing.",
      cost: "O(n) time, O(1) to O(k) space",
      problems: ["maximum-average-subarray-i", "contains-duplicate-ii", "permutation-in-string", "find-all-anagrams-in-a-string", "maximum-number-of-vowels-in-a-substring-of-given-length", "design-hit-counter"]
    },
    {
      name: "Jump the left edge",
      when: "A window must never contain a repeat, or you want the best difference between a later and an earlier element. Wording: “longest substring without repeating characters”, “buy low, sell high once”, “duplicate within distance k”.",
      why: "When the new element conflicts with something inside the window, you do not need to remove elements one at a time. You can move `l` directly to the position that resolves the conflict: just past the earlier copy of the character, or to the new lowest price. The state stays correct because everything between is already known.",
      how: [
        "Store the last index of each character (or the lowest price so far).",
        "When the new element collides, set `l = std::max(l, last[c] + 1)`.",
        "Update the last index, then record `r - l + 1`.",
        "For Best Time to Buy and Sell Stock, `l` jumps to `r` whenever `price[r]` is lower than the buy price."
      ],
      watch: "Use `std::max` when jumping: the earlier copy may be outside the window already, and `l` must never move backward. Index a byte array with `unsigned char`, since a plain `char` above 127 can be negative. Initialize the last-seen array with -1, not 0, because 0 is a valid index.",
      cost: "O(n) time, O(alphabet) space",
      problems: ["longest-substring-without-repeating-characters", "best-time-to-buy-and-sell-stock"]
    },
    {
      name: "Count windows: at most k minus at most k - 1",
      when: "You must count subarrays (not find the longest) with a property such as “exactly k odd numbers”, “product less than k” or “exactly k distinct values”.",
      why: "For a property that is easy to maintain as “at most”, every right end `r` has a window `[l, r]` whose every suffix is valid, so it adds `r - l + 1` subarrays at once. Exactly k is then `atMost(k) - atMost(k - 1)`, which turns a hard exact-count window into two easy ones.",
      how: [
        "Write `atMost(k)`: grow `r`, shrink `l` while the window has more than `k` of the thing.",
        "Add `r - l + 1` to the count after each shrink.",
        "For “exactly k”, return `atMost(k) - atMost(k - 1)`.",
        "For a product bound, shrink while the product is `>= k` and handle `k <= 1` separately."
      ],
      watch: "The count can exceed `int` for long arrays, so use `long long` for the total. The `atMost` trick works only for conditions that stay true when you shrink the window. Subarray Product Less Than K needs positive numbers, and a product can overflow if it is kept as `int`.",
      cost: "O(n) time, O(1) to O(k) space",
      problems: ["count-number-of-nice-subarrays", "subarray-product-less-than-k"]
    },
    {
      name: "Window maximum with a monotonic deque",
      code: "Window maximum with a monotonic deque",
      when: "A fixed or sliding window needs its maximum or minimum at every step, and the window is too large to rescan. Wording: “maximum of each window of size k”, “longest subarray where the maximum minus the minimum stays within a limit”.",
      why: "A new element makes every smaller element behind it useless: those are older and smaller, so they can never be a window maximum again. Keeping only a decreasing run of indices means the front is always the maximum. Each index enters and leaves once, so the total is O(n), compared with O(n k) for a rescan and O(n log k) for a multiset.",
      how: [
        "Keep a `std::deque<int>` of indices whose values are decreasing from front to back.",
        "Pop the front if it is no longer inside the window (`front == i - k`).",
        "Pop from the back while `a[back] <= a[i]`, then push `i`.",
        "Once `i >= k - 1`, the answer for this window is `a[front]`."
      ],
      watch: "Store indices, not values, so you can tell when the front has expired. Check `empty()` before every `front()` or `back()`; both are undefined behavior on an empty deque. For the median the deque is not enough, because you need order statistics: use two multisets (or a multiset and an iterator) and rebalance, which costs O(n log k).",
      cost: "O(n) time, O(k) space",
      problems: ["sliding-window-maximum", "sliding-window-median"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["longest-repeating-character-replacement", "minimum-size-subarray-sum", "minimum-window-substring"],
    ["minimum-size-subarray-sum", "subarray-sum-equals-k", "minimum-operations-to-reduce-x-to-zero"],
    ["longest-substring-without-repeating-characters", "max-consecutive-ones-iii"],
    ["maximum-average-subarray-i", "permutation-in-string", "find-all-anagrams-in-a-string"]
  ]
};
