// Patterns tab for Backtracking. See patterns/README.md for the format.
module.exports = {
  intro: "Backtracking problems ask for every arrangement that satisfies some rule, or for one that exists. You build the answer one choice at a time, recurse, and undo the choice so the next sibling starts from a clean state. The patterns differ in what a choice is (include an item, place an item, take a step, make a cut) and how you avoid duplicates and dead ends.",
  patterns: [
    {
      name: "Include or skip from a start index",
      when: "“Return all subsets”, “all combinations of k numbers”, “combinations that add up to the target”, “pick a subset that satisfies a rule”. The order of the chosen items does not matter, so `[1, 2]` and `[2, 1]` are the same answer.",
      why: "Passing a `start` index means each recursive call may only choose items after the last chosen one. Every subset is then generated exactly once, in sorted index order, so you never filter permutations of the same set. The recursion tree has one node per valid partial answer.",
      how: [
        "Write `go(start, path)`. Decide whether the current `path` is itself an answer: record it on entry for subsets, or when it reaches size k or the target sum.",
        "Loop `i` from `start` to the end, push `a[i]`, and recurse with `i + 1` if each item may be used once, or `i` if it may be reused (Combination Sum).",
        "Pop `a[i]` after the call. Stop the loop early when the partial sum already exceeds the target."
      ],
      watch: "The next argument is the whole point: `i + 1` for “once”, `i` for “unlimited”, `0` would regenerate permutations. Subsets of n items number 2^n, so the cost is O(n · 2^n) once you copy each answer. Copy `path` into the result, do not store a reference to it.",
      cost: "O(n · 2^n) for subsets, O(k · C(n, k)) for combinations",
      problems: ["subsets", "combinations", "combination-sum", "maximum-length-of-a-concatenated-string-with-unique-characters"]
    },
    {
      name: "Subsets, skipping duplicate choices",
      code: "Subsets, skipping duplicate choices",
      when: "The same shape as subsets or combinations, but the input contains repeated values and the answer must not contain the same set twice: “subsets II”, “combination sum II”, “permutations II”.",
      why: "If you sort the input, equal values sit next to each other. Choosing the second of two equal values as the first pick at some depth would produce the same set as choosing the first one, so that branch can be skipped. A value may still follow its equal twin down a single path, which is how `[1, 1, 2]` is built.",
      how: [
        "Sort the input.",
        "Inside the loop, skip `i` when `i > start && a[i] == a[i - 1]`. The `i > start` test means “not the first choice at this depth”.",
        "For Permutations II, sort and use a `used` array: skip `a[i]` when `a[i] == a[i - 1]` and `a[i - 1]` is not currently used."
      ],
      watch: "`i > 0` instead of `i > start` is a classic error: it wrongly forbids using two equal values in one path. A `std::set` of results hides the problem but still pays for every duplicate branch. Sorting costs O(n log n), which the recursion dominates.",
      cost: "O(n · 2^n) worst case, with duplicate branches removed",
      problems: ["subsets-ii", "combination-sum-ii", "permutations-ii"]
    },
    {
      name: "Permutations by swapping",
      code: "Permutations by swapping",
      when: "“Return all orderings”, “all permutations”. Every item must be used and the order matters.",
      why: "Positions before `k` are fixed. Swapping each remaining item into position `k` tries every item at that depth, and swapping back restores the array for the next sibling. The array is its own path, so no `used` array is needed, and each of the n! orderings is produced once.",
      how: [
        "Base case: when `k` equals the size, copy the array to the result.",
        "For `i` from `k` to the end, `swap(a[k], a[i])`, recurse with `k + 1`, then swap back.",
        "With a `used` array instead, loop over all items and skip the used ones. That form keeps the original order of choices."
      ],
      watch: "Swap back after the call, in the same place, or later siblings see a changed array. The swap version does not yield results in lexicographic order. With duplicates, swapping creates repeated answers, so use sorting plus `used`, or a per-depth set.",
      cost: "O(n · n!) time, O(n) extra space besides the output",
      problems: ["permutations", "permutations-ii"]
    },
    {
      name: "Grid path: mark, recurse, unmark",
      code: "Grid path: mark, recurse, unmark",
      when: "A path through a grid or graph must not reuse a cell, and you need to know whether one exists or to list all of them: “word search”, “unique paths that visit every cell”, “cover the room”.",
      why: "The set of cells already on the current path is state, and it differs between branches. Marking a cell on entry and unmarking it on exit keeps that state exactly equal to the current path. A global `visited` that is never cleared would block cells that a different path could still use.",
      how: [
        "Check bounds and the cell's content first. If the cell is outside, already marked, or does not match, return false.",
        "Mark the cell, for instance by overwriting it with `'#'`, and try the four neighbors with `||` so the search stops at the first success.",
        "Restore the cell before every return, including the success path."
      ],
      watch: "Restore on every exit, or the caller's board is changed. The search is exponential, about O(cells · 3^L) for a word of length L, because each step after the first has at most three new neighbors. Check the first letter and, for long words, the letter counts before searching.",
      cost: "O(cells · 3^L) time, O(L) recursion depth",
      problems: ["word-search", "word-search-ii", "robot-room-cleaner", "binary-tree-paths"]
    },
    {
      name: "Constraint sets: N-Queens",
      code: "Constraint sets: N-Queens",
      when: "Items are placed one per row (or per step) under conflict rules: N-Queens, Sudoku, “place k pieces so none attack”. The test for a conflict must be fast because it runs at every node.",
      why: "Each placed queen blocks one column and two diagonals. Keeping those blocked sets as bit masks or boolean arrays makes the conflict test O(1) instead of scanning previous rows. Cutting a branch at the first conflict prunes everything below it.",
      how: [
        "Process one row per call. Compute the free columns as `full & ~(cols | diag | anti)`.",
        "For each free bit, place a queen: add it to `cols`, and shift `diag` left and `anti` right by one for the next row.",
        "Pass masks by value, so returning from the call undoes the placement automatically."
      ],
      watch: "Diagonals shift in opposite directions when you move down a row. If the answer must list the boards, also record the column chosen in each row. Without bit masks, three boolean arrays indexed by column, `r - c + n` and `r + c` do the same job for any n, while a 32-bit `unsigned` mask limits n to 32.",
      cost: "Exponential: roughly O(n!) without pruning, far less in practice",
      problems: ["n-queens", "n-queens-ii"]
    },
    {
      name: "Cut a string, or choose per position",
      when: "The answer splits a string into pieces that must each be valid, or picks one option for each position: “palindrome partitioning”, “restore IP addresses”, “phone number letters”, “split into descending consecutive values”.",
      why: "A cut position is the choice. After you commit to the first piece, the rest of the string is the same problem on a shorter suffix. Testing each piece before recursing prunes invalid prefixes at once, so a branch dies at the first bad piece.",
      how: [
        "Recurse on `start`, the first index not yet used. If `start` equals the length (and any count rule holds), record the answer.",
        "For each end index, test the piece `s[start..end]`. Skip the rest of the loop when a longer piece cannot become valid (an IP part longer than 3 digits, a part above 255).",
        "Push the piece, recurse with `end + 1`, pop it."
      ],
      watch: "Precompute whether `s[i..j]` is a palindrome with a table if you test it often, which brings the check to O(1). Leading zeros matter for IP parts and numeric splits. For a fixed number of pieces, stop early when too many characters remain or too few are left.",
      cost: "O(n · 2^(n-1)) for palindrome partitioning, bounded by the piece limits elsewhere",
      problems: ["palindrome-partitioning", "restore-ip-addresses", "letter-combinations-of-a-phone-number", "splitting-a-string-into-descending-consecutive-values"]
    },
    {
      name: "Assign items to buckets",
      when: "Every item must go into one of k groups of a required size: “can the matchsticks form a square”, “partition into k equal-sum subsets”.",
      why: "The choice per item is which bucket to put it in, and a bucket can only take it if it still fits. Trying the largest items first makes failures show up early, which prunes most of the tree. Without pruning, the search is k^n.",
      how: [
        "Compute the target per bucket. If the total is not divisible by k, or one item is bigger than the target, return false.",
        "Sort the items in descending order, then place item `i` into each bucket where it fits and recurse on `i + 1`. Undo the addition afterward.",
        "Skip a bucket that has the same current sum as one you already tried, because it leads to the same result."
      ],
      watch: "The “same sum as a previous bucket” skip and the descending sort are what make this pass the limits. An empty bucket that failed once will fail again for the same item, so `break` instead of continuing. Bitmask DP is a stronger solution when n is up to about 16.",
      cost: "O(k^n) worst case, much less with pruning",
      problems: ["matchsticks-to-square", "partition-to-k-equal-sum-subsets"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["combination-sum", "subsets", "permutations"],
    ["word-search", "binary-tree-paths", "n-queens"],
    ["combination-sum", "combination-sum-ii", "partition-to-k-equal-sum-subsets"],
    ["subsets-ii", "combination-sum-ii", "permutations-ii"]
  ]
};
