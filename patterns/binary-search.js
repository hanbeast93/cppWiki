// Patterns tab for Binary Search. See patterns/README.md for the format.
// Figures are built by running each algorithm, so the pictures match the code.
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
// pointer set for l, m, r; positions outside the array by one are allowed
const lmr = (l, m, r) => ({ l, m, r });
const outside = (a, l, r) => [...range(0, l), ...range(r + 1, a.length)];

function closedFig(title, a, target, intro) {
  const frames = [];
  let l = 0, r = a.length - 1;
  const frame = (say, ptr, extra = {}) => frames.push({ say, rows: [
    { type: "array", v: a, index: true, ptr, dim: outside(a, l, r), ...extra },
    { type: "text", text: "looking for " + target }] });
  frame(intro, { l, r });
  while (l <= r) {
    const m = l + Math.floor((r - l) / 2);
    if (a[m] === target) { frame("The middle is " + a[m] + ". Found it at index " + m + ".", lmr(l, m, r), { done: [m] }); return { title, frames }; }
    const less = a[m] < target;
    frame("The middle is " + a[m] + ", " + (less ? "too small. Throw it away, along with everything to its left." : "too big. Throw it away, along with everything to its right."), lmr(l, m, r), { hl: [m] });
    if (less) l = m + 1; else r = m - 1;
  }
  frame("`l` has passed `r`, so nothing is left to check. " + target + " is not there.", { l, r });
  return { title, frames };
}

function lowerBoundFig() {
  const a = [1, 2, 4, 4, 4, 7, 9], x = 4, frames = [];
  let lo = 0, hi = a.length;
  const frame = (say, ptr, extra = {}) => frames.push({ say, rows: [
    { type: "array", v: a, index: true, ptr, dim: [...range(0, lo), ...range(hi + 1, a.length)], ...extra }] });
  frame("Find the first value that is at least 4. `hi` starts one past the end, meaning “there may be none”.", { lo, hi });
  while (lo < hi) {
    const m = lo + Math.floor((hi - lo) / 2), works = a[m] >= x;
    frame("The middle is " + a[m] + ". " + (works ? "It is at least 4, so it may be the answer, but an earlier one may exist: `hi = mid`." : "It is below 4, so the answer is further right: `lo = mid + 1`."), { lo, mid: m, hi }, { hl: [m] });
    if (works) hi = m; else lo = m + 1;
  }
  frame("`lo` and `hi` meet at index " + lo + ". That is the first 4.", { lo, hi }, { done: [lo], dim: range(0, lo) });
  return { title: "First position with a value of at least 4", frames };
}

function kokoFig() {
  const piles = [3, 6, 7, 11], h = 8, speeds = range(1, 12), frames = [];
  let lo = 1, hi = Math.max(...piles);
  const known = new Map();
  const frame = (say, extra = {}) => frames.push({ say, rows: [
    { type: "array", label: "possible speeds", v: speeds, ptr: { lo: lo - 1, hi: hi - 1 }, dim: speeds.filter(s => s < lo || s > hi).map(s => s - 1), ...extra },
    { type: "set", label: "speeds tested → hours needed", v: [...known].map(([s, t]) => s + " → " + t + "h") }] });
  frame("Piles are [3, 6, 7, 11] and there are 8 hours. The speed is somewhere from 1 to 11.");
  while (lo < hi) {
    const m = lo + Math.floor((hi - lo) / 2), hours = piles.reduce((s, p) => s + Math.ceil(p / m), 0), ok = hours <= h;
    known.set(m, hours);
    frame("Try speed " + m + ": it takes " + hours + " hours. " + (ok ? "Fast enough, so look for a slower one: `hi = " + m + "`." : "Too slow, so every speed up to " + m + " is out: `lo = " + (m + 1) + "`."), { hl: [m - 1] });
    if (ok) hi = m; else lo = m + 1;
  }
  frame("Only speed " + lo + " is left. It is the slowest speed that works.", { done: [lo - 1] });
  return { title: "Koko Eating Bananas: binary search over speeds", frames };
}

function rotatedFig() {
  const a = [4, 5, 6, 7, 0, 1, 2], target = 1, frames = [];
  let l = 0, r = a.length - 1;
  const frame = (say, ptr, extra = {}) => frames.push({ say, rows: [
    { type: "array", v: a, index: true, ptr, dim: outside(a, l, r), ...extra },
    { type: "text", text: "looking for " + target }] });
  frame("The sorted array was rotated: it climbs to 7, drops, then climbs again.", { l, r });
  while (l <= r) {
    const m = l + Math.floor((r - l) / 2);
    if (a[m] === target) { frame("The middle is " + target + ". Found it at index " + m + ".", lmr(l, m, r), { done: [m] }); break; }
    const leftSorted = a[l] <= a[m], half = leftSorted ? range(l, m + 1) : range(m, r + 1);
    const inHalf = leftSorted ? a[l] <= target && target < a[m] : a[m] < target && target <= a[r];
    const goLeft = leftSorted ? inHalf : !inHalf;
    frame("The " + (leftSorted ? "left" : "right") + " half runs in order from " + a[half[0]] + " to " + a[half[half.length - 1]] + ". " + target + (inHalf ? " is inside that range, so keep this half." : " is outside it, so keep the other half."), lmr(l, m, r), { hl: [m], hl2: half.filter(i => i !== m) });
    if (goLeft) r = m - 1; else l = m + 1;
  }
  return { title: "Search for 1 in [4, 5, 6, 7, 0, 1, 2]", frames };
}

function timeFig() {
  const times = [2, 5, 9, 14], values = ["red", "blue", "green", "gold"], t = 10, frames = [];
  let lo = 0, hi = times.length;
  const frame = (say, ptr, extra = {}) => frames.push({ say, rows: [
    { type: "array", label: "times, already in order", v: times, index: true, ptr, ...extra },
    { type: "array", label: "value set at that time", v: values, ...(extra.done ? { done: extra.done } : {}) }] });
  frame("What was the value at time " + t + "? First find the first time later than " + t + ".", { lo, hi });
  while (lo < hi) {
    const m = lo + Math.floor((hi - lo) / 2), later = times[m] > t;
    frame("Time " + times[m] + (later ? " is later than " + t + ", so `hi = mid`." : " is not later than " + t + ", so `lo = mid + 1`."), { lo, mid: m, hi }, { hl: [m] });
    if (later) hi = m; else lo = m + 1;
  }
  frame("The first later time is at index " + lo + ". Step back one: time " + times[lo - 1] + " holds " + values[lo - 1] + ".", { lo }, { done: [lo - 1] });
  return { title: "Time Based Key-Value Store: the value at time 10", frames };
}

function peakFig() {
  const a = [1, 2, 3, 5, 7, 6, 4], frames = [];
  let lo = 0, hi = a.length - 1;
  const frame = (say, ptr, extra = {}) => frames.push({ say, rows: [{ type: "array", v: a, index: true, ptr, dim: outside(a, lo, hi), ...extra }] });
  while (lo < hi) {
    const m = lo + Math.floor((hi - lo) / 2), up = a[m] < a[m + 1];
    frame(a[m] + " then " + a[m + 1] + ": the ground goes " + (up ? "up, so a peak lies to the right." : "down, so a peak is here or to the left."), { lo, mid: m, hi }, { hl: [m], hl2: [m + 1] });
    if (up) lo = m + 1; else hi = m;
  }
  frame("One position is left. " + a[lo] + " is higher than both neighbors: a peak.", { lo, hi }, { done: [lo] });
  return { title: "Find a peak in [1, 2, 3, 5, 7, 6, 4]", frames };
}

module.exports = {
  concept: {
    text: [
      "Think of a guessing game. I pick a number from 1 to 100, and after each guess I say “higher” or “lower”. You would guess 50 first, because either answer removes half of the numbers.",
      "Binary search does the same in a sorted array. Look at the middle element. If it is too small, the answer can only be to its right; if it is too big, only to its left. Then repeat on the half that is left.",
      "Halving is very fast. About 20 looks are enough for a million elements, where checking one by one may need a million."
    ],
    fig: closedFig("Finding 23 in a sorted array", [2, 5, 8, 12, 16, 23, 38, 56, 72], 23, "The values are sorted. `l` and `r` mark the part that may still hold 23.")
  },
  intro: "Binary search needs one thing: a test on the middle position that tells you which half cannot contain the answer. A sorted array is the obvious case. The idea also works on rotated arrays, on a range of possible answers, and on any yes/no test that changes from no to yes only once. The patterns differ in the test and in the loop style (`l <= r`, or `lo < hi` with `hi = mid`).",
  patterns: [
    {
      name: "Exact match on a closed range",
      idea: "You look for one specific value in sorted data. Check the middle: either it is the value, or you know which side to drop. Stop when you find it or when nothing is left.",
      fig: closedFig("Exact match: looking for 10, which is absent", [1, 3, 5, 7, 9, 11, 13], 10, "`l` and `r` are the first and last positions that could hold 10."),
      code: "Exact match on a closed range",
      when: "The data is sorted and you need to know whether a value exists, or at which index, and any match is acceptable. Wording: “find the target”, “return -1 if absent”, or a 2D matrix that is sorted row by row and also across rows.",
      why: "If `a[m] < target`, everything at or before `m` is too small, so each step removes half: O(log n) instead of O(n). In `[l, r]` both ends are still candidates. So both updates step past `m`, and an empty range (`l > r`) means no match.",
      how: [
        "Set `l = 0` and `r = n - 1`. The invariant is that the target, if present, is in `[l, r]`.",
        "While `l <= r`, take `m = l + (r - l) / 2`.",
        "Return `m` on a match. Otherwise set `l = m + 1` or `r = m - 1`.",
        "If the loop ends, the value is absent."
      ],
      watch: "Compute the middle as `l + (r - l) / 2`: `(l + r) / 2` overflows `int` when both are near 2^30. Use a signed `r`, because `std::size(a) - 1` on an empty vector wraps around to a huge unsigned value, so `std::ssize` is safer. For a matrix with `R` rows and `C` columns, treat it as one array of `R * C` elements and map `m` to `a[m / C][m % C]`. This only works if each row's first value is larger than the previous row's last.",
      cost: "O(log n) time, O(1) space",
      problems: ["binary-search", "search-a-2d-matrix", "guess-number-higher-or-lower"]
    },
    {
      name: "First position that works (lower bound)",
      idea: "Here you want the first position where something becomes true, not just any match. Think of a line of answers: no, no, no, yes, yes. When you land on a yes, remember that the first yes is there or earlier, and keep searching.",
      fig: lowerBoundFig(),
      when: "You want the leftmost (or rightmost) index where something becomes true: the insert position, the first and last position of a value, the first bad version, the count of elements less than x. Wording: “smallest index such that…”, “where would it be inserted”.",
      why: "A predicate is a yes/no test. If it is false for a first part of the array and true for the rest, there is exactly one boundary. Keep `mid` when it passes (`hi = mid`) and drop it when it fails (`lo = mid + 1`): the answer stays in `[lo, hi]`, which always shrinks. `std::lower_bound` does this, and `upper_bound` moves past elements `<=` x.",
      how: [
        "Start with `lo = 0` and `hi = n`. Use `n` rather than `n - 1` when “past the end” is a valid answer.",
        "While `lo < hi`, take `mid = lo + (hi - lo) / 2`.",
        "If `a[mid] >= target` (the predicate holds), set `hi = mid`. Otherwise set `lo = mid + 1`.",
        "At the end `lo == hi` is the answer. Check `lo < n && a[lo] == target` if you also need to know the value is present."
      ],
      watch: "Never write `lo = mid` with a round-down `mid`: with two elements the range never shrinks. If you must, round up with `lo + (hi - lo + 1) / 2`. For the last position of a value, take `upper_bound(x) - 1`, or search for the first position of `x + 1` and step back. Find First and Last Position needs both bounds, and either may be missing.",
      cost: "O(log n) time, O(1) space",
      problems: ["search-insert-position", "find-first-and-last-position-of-element-in-sorted-array", "find-k-closest-elements"]
    },
    {
      name: "Binary search on the answer",
      idea: "Sometimes there is no array to search. But you are asked for a number, and you can test any guess. If a guess works and all bigger guesses work too, binary search over the guesses themselves.",
      fig: kokoFig(),
      when: "The answer is a number in a known range, and you can write a function `feasible(x)` that answers “is x enough?” in O(n), where larger x never makes it harder (or never easier). Wording: “minimum speed”, “smallest capacity”, “minimize the maximum”, “maximize the minimum”.",
      why: "Monotonic means that once `feasible(x)` is true, it stays true for every larger x. So you search for the first true value. For a range of size R that costs O(n log R), against O(n R) for trying every value. You only need to check a guess, not construct the best answer.",
      how: [
        "Pick bounds that surely contain the answer. For Koko, `lo = 1` and `hi = max(piles)`. For shipping, `lo = max(weights)` and `hi = sum(weights)`.",
        "Write `feasible(x)` as its own function with a greedy or counting loop.",
        "Run the first-true template: `hi = mid` if `feasible(mid)`, else `lo = mid + 1`.",
        "For “maximize”, flip the test or search on the negation, and take care with the rounding of `mid`."
      ],
      watch: "Prove monotonicity before you code. Use `long long` in the feasibility sum (Koko's hours, shipping totals) and in `x * x` for square roots. Rounding up the division is `(p + x - 1) / x`. Bounds that are too tight give a wrong answer without any crash, so test the smallest and largest valid inputs. A `double` search needs a fixed iteration count, not `lo != hi`.",
      cost: "O(n log R) time, O(1) space",
      problems: ["koko-eating-bananas", "capacity-to-ship-packages-within-d-days", "split-array-largest-sum", "minimize-the-maximum-difference-of-pairs", "maximum-number-of-removable-characters", "sqrtx", "arranging-coins"]
    },
    {
      name: "Rotated array: one half is always sorted",
      idea: "A rotated array is a sorted array whose front part was moved to the back. Cut it in the middle, and at least one of the two halves is still in order. Check whether your value falls inside that tidy half.",
      fig: rotatedFig(),
      code: "Rotated array: one half is always sorted",
      when: "A sorted array was rotated at an unknown pivot, and you must search it or find its minimum in O(log n). Wording: “sorted array rotated at some pivot”, “find the minimum in a rotated sorted array”.",
      why: "The array has only one drop (the pivot), so it can be in only one half. If `a[l] <= a[m]`, the left half is sorted, and two comparisons tell you whether the target is in it. For the minimum: if `a[m] > a[r]`, the drop is to the right of `m`.",
      how: [
        "Take `m` and find the sorted half by comparing `a[l]` with `a[m]`.",
        "If the target is within that half's value range, search it, else search the other half.",
        "For the minimum: if `a[m] > a[r]`, set `l = m + 1`; otherwise set `r = m`. Loop while `l < r`.",
        "Return `a[l]` for the minimum."
      ],
      watch: "Use `<=` in `a[l] <= a[m]` because `l` can equal `m`. These algorithms assume distinct values. With duplicates (Search in Rotated Sorted Array II), if `a[l] == a[m] == a[r]` you cannot tell which half is sorted, so shrink with `++l` and `--r`. The worst case is then O(n), and you should say so. Compare with `a[r]` and not `a[l]` when finding the minimum, because comparing with `a[l]` fails on an array that is not rotated.",
      cost: "O(log n) time, O(1) space (O(n) worst case with duplicates)",
      problems: ["find-minimum-in-rotated-sorted-array", "search-in-rotated-sorted-array", "search-in-rotated-sorted-array-ii"]
    },
    {
      name: "Binary search a sorted structure you build",
      idea: "You build a list that stays sorted, such as records added in time order. Later questions like “what was the latest record before 10?” can jump through it by halving instead of reading all of it.",
      fig: timeFig(),
      when: "The data is not given as one sorted array, but you can keep sorted records per key, or sort once up front, then answer many queries: “value at or before time t”, “pick an index with weighted probability”, “how many potions are strong enough for each spell”.",
      why: "Timestamps in a key-value store, snapshot ids and prefix sums are all sorted by construction, since they are appended in order. Each query becomes one `std::lower_bound` or `std::upper_bound` in O(log n), not a scan.",
      how: [
        "Decide what is sorted: timestamps per key, a prefix-sum array, a sorted copy of the potions.",
        "Translate the query into “first element not less than x” (`lower_bound`) or “first element greater than x” (`upper_bound`).",
        "For “latest entry at or before t”, take `upper_bound(t)` and step back one, after checking it is not `begin()`.",
        "For random weighted pick, pick `r` in `[1, total]` and take the first prefix sum that is at least `r`."
      ],
      watch: "Stepping back from `begin()` is undefined behavior, so test it first. The comparator for `lower_bound` takes `(element, value)`, and for `upper_bound` takes `(value, element)`. For Successful Pairs, the minimum potion is `ceil(success / spell)`; compute it in `long long`, because `spell * potion` can exceed `int`. Calling the free `std::lower_bound` on a `std::set` compiles but is O(n), so use the member function.",
      cost: "O(log n) per query, plus the cost of building the structure",
      problems: ["time-based-key-value-store", "snapshot-array", "random-pick-with-weight", "successful-pairs-of-spells-and-potions", "search-suggestions-system"]
    },
    {
      name: "Compare with a neighbor to pick a side",
      idea: "A peak is an element higher than its neighbors. You do not need sorted data to find one. Look at the slope at the middle and walk uphill: there must be a top in that direction.",
      fig: peakFig(),
      when: "The array is not sorted overall, but a local fact still points to one side: there is a peak somewhere, or pairs are matched up except for one element. The task usually asks for O(log n).",
      why: "In Find Peak Element, the positions outside the array count as lower than any element. So if `a[m] < a[m + 1]`, climbing to the right must end in a peak. In Single Element in a Sorted Array, pairs before the single element start at even indices, and pairs after it start at odd ones. So looking at where the pair around `m` starts tells you which side the single one is on.",
      how: [
        "Find the fact that is true on one side and false on the other (a rising slope, parity of the pair).",
        "Use `lo < hi` and compare `a[mid]` with `a[mid + 1]`. Since `mid < hi`, `mid + 1` is always valid.",
        "Keep `mid` on the side the fact points to (`lo = mid + 1` or `hi = mid`).",
        "For Median of Two Sorted Arrays, binary search the cut in the shorter array, and compare the elements next to both cuts."
      ],
      watch: "Argue why the discarded half cannot hold the answer, since it is not a sorted-order argument. Indexing `a[mid + 1]` is safe only with `mid < hi`. Median of Two Sorted Arrays is O(log min(m, n)); search the shorter array and use `INT_MIN` and `INT_MAX` as sentinels for the empty sides of a cut. Parity tricks differ by problem, so test the smallest arrays, such as a single element.",
      cost: "O(log n) time, O(1) space",
      problems: ["find-peak-element", "single-element-in-a-sorted-array", "median-of-two-sorted-arrays"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["binary-search", "search-insert-position", "koko-eating-bananas"],
    ["find-first-and-last-position-of-element-in-sorted-array", "koko-eating-bananas", "find-minimum-in-rotated-sorted-array"],
    ["find-minimum-in-rotated-sorted-array", "sqrtx", "arranging-coins"],
    ["search-insert-position", "find-minimum-in-rotated-sorted-array", "search-in-rotated-sorted-array"]
  ]
};
