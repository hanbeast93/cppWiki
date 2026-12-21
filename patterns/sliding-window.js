// Patterns tab for Sliding Window. See patterns/README.md for the format.
// Figures are built by running each algorithm, so the pictures match the code.
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

// one frame row: the window is a[l..r]
const windowRow = (v, l, r, state = "hl") => ({ type: "array", v, index: true, ptr: l === r ? { "l r": l } : { l, r }, [state]: range(l, r + 1) });

function slideFig() {
  const a = [4, 2, 7, 1, 3, 5], k = 3, frames = [];
  let sum = 0;
  for (let r = 0; r < a.length; r++) {
    sum += a[r];
    const l = Math.max(0, r - k + 1);
    let say = "Add " + a[r] + " on the right. The window is not full yet.";
    if (r === k - 1) say = "Add " + a[r] + ". The window now has 3 elements, with sum " + sum + ".";
    if (r >= k) { sum -= a[r - k]; say = "Slide: add " + a[r] + " on the right, remove " + a[r - k] + " on the left. The new sum is " + sum + ", with no need to add all three again."; }
    frames.push({ say, rows: [windowRow(a, l, r), { type: "text", text: "window sum = " + sum }] });
  }
  return { title: "A window of 3 sliding over [4, 2, 7, 1, 3, 5]", frames };
}

function replaceFig() {
  const s = [..."AABABBA"], k = 1, count = {}, frames = [];
  let l = 0, top = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    top = Math.max(top, count[s[r]] = (count[s[r]] || 0) + 1);
    let dropped = 0;
    while (r - l + 1 - top > k) { count[s[l++]]--; dropped++; }
    best = Math.max(best, r - l + 1);
    frames.push({ say: "Add " + s[r] + ". " + (dropped ? "The window needed more than 1 change, so drop " + dropped + " letter from the left." : "At most 1 letter needs changing, so the window is fine."), rows: [
      windowRow(s, l, r), { type: "text", text: "length " + (r - l + 1) + ", top count " + top + ", best " + best }] });
  }
  return { title: "Character Replacement on \"AABABBA\" with 1 change", frames };
}

function shortestFig() {
  const a = [2, 3, 1, 2, 4, 3], target = 7, frames = [];
  let l = 0, sum = 0, best = Infinity;
  const frame = (say, r, state) => frames.push({ say, rows: [
    l <= r ? windowRow(a, l, r, state) : { type: "array", v: a, index: true },
    { type: "text", text: "sum = " + sum + ", shortest = " + (best === Infinity ? "none yet" : best) }] });
  for (let r = 0; r < a.length; r++) {
    sum += a[r];
    if (sum < target) frame("Add " + a[r] + ". The sum " + sum + " is below 7, so keep growing.", r);
    while (sum >= target) {
      best = Math.min(best, r - l + 1);
      frame("The sum is " + sum + ", at least 7. Record length " + (r - l + 1) + ", then try without " + a[l] + ".", r, "done");
      sum -= a[l++];
    }
  }
  return { title: "Shortest subarray with sum at least 7 in [2, 3, 1, 2, 4, 3]", frames };
}

function permutationFig() {
  const p = "ab", s = [..."eidbao"], k = p.length, frames = [];
  for (let r = k - 1; r < s.length; r++) {
    const l = r - k + 1, win = s.slice(l, r + 1).join(""), hit = [...win].sort().join("") === p;
    frames.push({ say: "The window holds \"" + win + "\". " + (hit ? "It has exactly one a and one b, so it is a permutation of \"ab\"." : "Its letter counts differ from those of \"ab\". Slide one step."), rows: [
      windowRow(s, l, r, hit ? "done" : "hl"), { type: "set", label: "window counts", v: [...new Set(win)].map(c => c + " → " + [...win].filter(x => x === c).length) }] });
    if (hit) break;
  }
  return { title: "Permutation in String: is some order of \"ab\" inside \"eidbao\"?", frames };
}

function jumpFig() {
  const s = [..."abcbda"], last = new Map(), frames = [];
  let l = 0, best = 0;
  s.forEach((c, r) => {
    const prev = last.has(c) ? last.get(c) : -1;
    let say = c + " is new. The window grows.";
    if (prev >= l) { say = c + " is already in the window at index " + prev + ". Jump `l` straight to " + (prev + 1) + "."; l = prev + 1; }
    else if (prev >= 0) say = "The earlier " + c + " is at index " + prev + ", already left of the window. `l` stays.";
    last.set(c, r);
    best = Math.max(best, r - l + 1);
    frames.push({ say, rows: [windowRow(s, l, r), { type: "set", label: "letter → last index", v: [...last].map(([x, i]) => x + " → " + i) }, { type: "text", text: "best length = " + best }] });
  });
  return { title: "Longest substring without repeats in \"abcbda\"", frames };
}

function countFig() {
  const a = [10, 5, 2, 6], k = 100, frames = [];
  let l = 0, product = 1, total = 0;
  for (let r = 0; r < a.length; r++) {
    product *= a[r];
    while (product >= k) product /= a[l++];
    const added = range(l, r + 1).map(i => "[" + a.slice(i, r + 1).join(", ") + "]");
    total += added.length;
    frames.push({ say: "The window ends at " + a[r] + " and its product is " + product + ". The subarrays ending here are " + added.join(", ") + ": add " + added.length + ".", rows: [
      windowRow(a, l, r), { type: "text", text: "total = " + total }] });
  }
  return { title: "Count subarrays of [10, 5, 2, 6] with product below 100", frames };
}

function dequeFig() {
  const a = [1, 3, -1, -3, 5, 3, 6, 7], k = 3, dq = [], out = [], frames = [];
  for (let i = 0; i < a.length; i++) {
    const notes = [];
    if (dq.length && dq[0] === i - k) notes.push(a[dq.shift()] + " left the window");
    const smaller = [];
    while (dq.length && a[dq[dq.length - 1]] <= a[i]) smaller.push(a[dq.pop()]);
    if (smaller.length) notes.push(a[i] + " removes the smaller " + smaller.join(", "));
    dq.push(i);
    if (i >= k - 1) out.push(a[dq[0]]);
    frames.push({ say: "Read " + a[i] + ". " + (notes.length ? notes.join("; ") + ". " : "") + (i >= k - 1 ? "The front, " + a[dq[0]] + ", is the maximum." : "The window is not full yet."), rows: [
      { type: "array", label: "values", v: a, hl: range(Math.max(0, i - k + 1), i + 1) },
      { type: "queue", label: "deque (front on the left)", v: dq.map(j => a[j]), done: [0] },
      { type: "array", label: "maximum of each window", v: out.length ? [...out] : ["-"] }] });
  }
  return { title: "Sliding Window Maximum: size 3", frames };
}

module.exports = {
  concept: {
    text: [
      "A window is an unbroken stretch of an array or string. It has a left edge `l` and a right edge `r`, and it includes both. Picture a frame that you move over the data from left to right.",
      "When the window moves, most of its content stays the same. So you do not recount everything. You add the element that enters and remove the element that leaves, and keep a running summary, such as a sum or letter counts.",
      "Both edges only move to the right. Each element enters once and leaves at most once, so the whole walk takes about 2n steps, even though there are about n²/2 possible stretches."
    ],
    fig: slideFig()
  },
  intro: "A sliding window turns “try every contiguous range” into one pass. There are O(n²) ranges, and checking each from scratch costs even more. Here both edges only move right, and the window's summary is updated as they move. The patterns differ in how the window may change: fixed size, grow then shrink for the longest, shrink while valid for the shortest, or a window that also reports its maximum.",
  patterns: [
    {
      name: "Longest valid window",
      idea: "You want the longest stretch that obeys a rule. Stretch the window to the right as far as you can. When it breaks the rule, pull in the left edge until it is fine again.",
      fig: replaceFig(),
      code: "Longest valid window",
      when: "You want the longest contiguous substring or subarray that satisfies a rule, and the rule gets harder to satisfy as the window grows. Wording: “longest substring with at most k distinct characters”, “at most k replacements”, “at most k zeros flipped”, “no repeated characters”.",
      why: "In these problems, any piece of a valid window is also valid. So when the window breaks the rule, moving `l` right is the only fix, and dropped elements are never needed again. Each element is added once and removed at most once: O(n), despite the loop inside a loop.",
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
      idea: "You want the shortest stretch that reaches a goal. Grow the window until it gets there. Then trim from the left for as long as it still does, and note the smallest size you saw.",
      fig: shortestFig(),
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
      idea: "When the length is given, the window never changes size. Each step, one element comes in on the right and one goes out on the left. A permutation just means the same letters in any order.",
      fig: permutationFig(),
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
      idea: "Sometimes you can see exactly where the left edge must end up. If a letter repeats, it has to move just past the earlier copy. Remember where things were, and jump there in one move.",
      fig: jumpFig(),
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
      idea: "Here you count stretches instead of measuring one. Once a window ending at some element is valid, every shorter stretch ending there is valid too. So you can add them all at once.",
      fig: countFig(),
      when: "You must count subarrays (not find the longest) with a property such as “exactly k odd numbers”, “product less than k” or “exactly k distinct values”.",
      why: "For an “at most” rule, take the widest valid window `[l, r]`. Every shorter stretch ending at `r` is also valid, so add `r - l + 1` at once. “Exactly k” is then `atMost(k) - atMost(k - 1)`: two easy windows instead of one hard one.",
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
      idea: "You want the largest value in the window after every step. A deque is a line you can change at both ends. Keep in it only values that could still become the maximum, biggest first.",
      fig: dequeFig(),
      code: "Window maximum with a monotonic deque",
      when: "A fixed or sliding window needs its maximum or minimum at every step, and the window is too large to rescan. Wording: “maximum of each window of size k”, “longest subarray where the maximum minus the minimum stays within a limit”.",
      why: "A smaller, older element can never be the maximum once a newer, larger one has arrived, so drop it. What remains goes from large to small, and the front is the maximum. Each index enters and leaves once: O(n), against O(n k) for rescanning and O(n log k) for a `std::multiset`.",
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
