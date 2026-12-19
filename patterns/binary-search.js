// Patterns tab for Binary Search. See patterns/README.md for the format.
module.exports = {
  intro: "Binary search needs one thing: a test on the middle position that tells you which half cannot contain the answer. Sorted arrays are the obvious case, but the same idea works on rotated arrays, on a range of possible answers, and on any predicate that flips from false to true once. The patterns differ in what the test is and in which template (`l <= r`, or `lo < hi` with `hi = mid`) fits it.",
  patterns: [
    {
      name: "Exact match on a closed range",
      code: "Exact match on a closed range",
      when: "The data is sorted and you need to know whether a value exists, or at which index, and any match is acceptable. Wording: “find the target”, “return -1 if absent”, or a 2D matrix that is sorted row by row and also across rows.",
      why: "Each comparison with `a[m]` removes half of the range: if `a[m] < target`, then everything at or before `m` is too small. That gives O(log n) steps instead of O(n). In the closed form `[l, r]` both ends are candidates, so both updates step past `m` and an empty range (`l > r`) means no match.",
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
      when: "You want the leftmost (or rightmost) index where something becomes true: the insert position, the first and last position of a value, the first bad version, the count of elements less than x. Wording: “smallest index such that…”, “where would it be inserted”.",
      why: "When the predicate is false for a prefix and true for the rest, the boundary is unique and binary search finds it. Keeping `mid` when it works (`hi = mid`) and discarding it when it fails (`lo = mid + 1`) keeps the answer inside `[lo, hi]` and shrinks the range every iteration. This is what `std::lower_bound` does, and `upper_bound` is the same with `<=` in the test.",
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
      when: "The answer is a number in a known range, and you can write a function `feasible(x)` that answers “is x enough?” in O(n), where larger x never makes it harder (or never easier). Wording: “minimum speed”, “smallest capacity”, “minimize the maximum”, “maximize the minimum”.",
      why: "If `feasible` is monotonic, the feasible values form a suffix of the range, so you binary search for its first element. Searching the answer costs O(n log R) for a range of size R. Trying each value costs O(n R). You never have to understand the structure of the optimum, only check a candidate.",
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
      code: "Rotated array: one half is always sorted",
      when: "A sorted array was rotated at an unknown pivot, and you must search it or find its minimum in O(log n). Wording: “sorted array rotated at some pivot”, “find the minimum in a rotated sorted array”.",
      why: "Cutting a rotated array at any `m` leaves at least one half that is in order. If `a[l] <= a[m]`, the left half is sorted, and two comparisons tell you whether the target lies in it. If not, it must be in the other half. For the minimum, compare `a[m]` with `a[r]`: if `a[m] > a[r]`, the pivot is to the right of `m`.",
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
      when: "The array is not sorted overall, but a local fact still points to one side: there is a peak somewhere, or pairs are matched up except for one element. The task usually asks for O(log n).",
      why: "In Find Peak Element, if `a[m] < a[m + 1]`, the ground rises to the right. Going right must reach a peak, because the problem treats the outside of the array as lower than any element, so an upward slope has to end in a peak. So the right half is guaranteed to contain a peak. In Single Element in a Sorted Array, pairs before the single element start at even indices, and pairs after it start at odd indices, so the parity of `m` and its partner shows which side the odd one is on.",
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
