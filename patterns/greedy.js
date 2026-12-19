// Patterns tab for Greedy. See patterns/README.md for the format.
module.exports = {
  intro: "A greedy solution commits to one choice at each step and never undoes it. That is only correct when you can argue that the choice cannot hurt: an exchange argument, or an invariant that a single number keeps. Most patterns here differ in what that number is (a running sum, a farthest reach, a fuel balance) or in what you sort by before choosing.",
  patterns: [
    {
      name: "Kadane: extend or restart",
      code: "Kadane: extend or restart",
      when: "You want the best contiguous run of an array, and the array has negative values so a plain sliding window does not apply. Typical wording: “maximum subarray sum”, “best sum of a circular subarray”, “longest zig-zag run”.",
      why: "A run ending at `i` is either the run ending at `i - 1` plus `nums[i]`, or just `nums[i]`. If the earlier run has a negative sum, it can only lower every run that continues through it, so dropping it is safe. That turns an O(n²) scan over all start points into one pass with one number.",
      how: [
        "Keep `run`, the best sum of a subarray that ends at the current index, and `best`, the best seen so far.",
        "At each element set `run = max(nums[i], run + nums[i])`, then `best = max(best, run)`.",
        "For a circular array, the answer is the larger of the plain maximum and `total - minimumSubarray`."
      ],
      watch: "Start `best` at `nums[0]`, not at 0: with all-negative input the right answer is the least negative element, and 0 would mean an empty subarray. In the circular case, if every element is negative then `total - minimum` is the empty selection, so return the plain maximum. Use `long long` if sums can exceed `int`.",
      cost: "O(n) time, O(1) space",
      problems: ["maximum-subarray", "maximum-sum-circular-subarray", "longest-turbulent-subarray", "best-time-to-buy-and-sell-stock", "maximum-product-subarray"]
    },
    {
      name: "Track the farthest reach",
      when: "You move along indices and each position grants a range of places you can go next: “can you reach the last index”, “minimum number of jumps”. The reachable set has no holes, so it is described by its right edge.",
      why: "From `i` you can land anywhere up to `i + nums[i]`, so the reachable indices form one block starting at 0. One number, the maximum of `i + nums[i]` over that block, replaces the whole DP array. For minimum jumps, a jump count is the same as a BFS level, and the levels are consecutive blocks you can walk with two edges.",
      how: [
        "Scan with `i` and a `reach` variable. If `i > reach`, nothing earlier could land here, so return false.",
        "Update `reach = max(reach, i + nums[i])` at every index.",
        "For Jump Game II, keep `curEnd` (end of the current level) and `farthest`. When `i` reaches `curEnd`, add one jump and set `curEnd = farthest`."
      ],
      watch: "In Jump Game II, stop the loop before the last index, otherwise you count one extra jump when `curEnd` equals `n - 1`. Handle `n == 1` (zero jumps). Check `i > reach` before using index `i`, not after.",
      cost: "O(n) time, O(1) space",
      problems: ["jump-game", "jump-game-ii", "jump-game-vii"]
    },
    {
      name: "Running balance and restart",
      code: "Restart after a failure",
      when: "A single scan keeps a balance (fuel, money, open brackets) and the question is where to start, or whether the balance ever becomes impossible. Typical wording: “complete the circuit”, “can you give correct change”, “can this string with wildcards be balanced”.",
      why: "In Gas Station, if a trip from `start` first fails at `i`, every station between them also fails: you arrived at each with a balance of at least 0 and still ran out later, so starting there is no better. Skipping them all and restarting at `i + 1` makes the scan linear. If the total of `gas - cost` is not negative, the last candidate must work, since the earlier failed stretch is a deficit that the final stretch covers.",
      how: [
        "Track the running balance for the current candidate and the total over the whole array.",
        "When the candidate's balance goes negative, reset it to 0 and make the next index the candidate.",
        "At the end, return the candidate if the total is not negative, otherwise report impossible."
      ],
      watch: "The “skip everything in between” step is the claim you must be able to prove, so say it aloud. For wildcard brackets (Valid Parenthesis String), track a range `[lo, hi]` of possible open counts rather than one number, and clamp `lo` at 0. For Lemonade Change, spend the $10 before $5s on a $20, because $5s are the only bills that give change for every case.",
      cost: "O(n) time, O(1) space",
      problems: ["gas-station", "lemonade-change", "valid-parenthesis-string", "minimize-maximum-of-array"]
    },
    {
      name: "Sort, then take or match in order",
      when: "Order is free, and after sorting the best next choice is obvious: pair the smallest with the smallest, finish the earliest-ending job first, serve the closest threat first. Typical wording: “maximum number of”, “minimum number of arrows”, “assign each to at most one”.",
      why: "The proof is an exchange argument. Take an optimal answer that disagrees with your rule at the first step, swap its choice for yours, and show the result is no worse. For intervals, choosing the one that ends earliest leaves the most room for the rest. Sorting costs O(n log n), and the choice after that is a single pass.",
      how: [
        "Pick the sort key that makes the first choice safe: end time for intervals, size for matching, time-to-arrive for threats.",
        "Walk the sorted data with one or two pointers, taking each item if it fits the rule.",
        "State the exchange argument in one sentence before you code."
      ],
      watch: "The key matters: sorting intervals by start time gives the wrong answer for “maximum non-overlapping”, while sorting by end time is right. Touching intervals (`end == start`) may or may not overlap, so read the statement. Pair-chain and arrow problems differ from each other by that one comparison.",
      cost: "O(n log n) time, O(1) to O(n) extra space",
      problems: ["assign-cookies", "boats-to-save-people", "two-city-scheduling", "maximum-length-of-pair-chain", "minimum-number-of-arrows-to-burst-balloons", "non-overlapping-intervals", "eliminate-maximum-number-of-monsters"]
    },
    {
      name: "Close a segment as late as needed",
      code: "Close a segment as late as needed",
      when: "You must cut a sequence into as many (or as few) pieces as possible, where each piece has to contain everything its members force it to contain. Typical wording: “partition so that each letter appears in at most one part”, “merge overlapping ranges”.",
      why: "Every character forces its segment to stretch to that character's last occurrence. While scanning, keep the furthest such position. When the scan index reaches it, nothing inside the segment points further, so cutting here is valid, and cutting any earlier would split a letter across parts. Cutting at the earliest valid point also gives the most parts.",
      how: [
        "Precompute the last index of every symbol in one pass, using an array of 26 for lowercase letters.",
        "Scan, keeping `end = max(end, last[s[i]])` for the current segment.",
        "When `i == end`, record the segment length and start the next segment."
      ],
      watch: "Compute `last` over the whole string before the main scan, since the scan needs future information. For `merge-intervals`, the same idea is “extend `end` while the next start is `<= end`”, and the input has to be sorted by start first.",
      cost: "O(n) time, O(1) space for a fixed alphabet",
      problems: ["partition-labels", "merge-intervals"]
    },
    {
      name: "Greedy on counts with a sorted counter",
      when: "You repeatedly take the smallest or largest remaining item and the items repeat, so a plain array would need re-sorting after each removal. Typical wording: “split into groups of k consecutive values”, “make all frequencies unique”, “rearrange so that no two equal are adjacent”.",
      why: "Taking the smallest remaining value first is forced: it can only be the start of a group, because nothing smaller is left to precede it. A `std::map` of value to count keeps order and lets you erase a key when its count reaches zero. A heap is the right tool when you only ever need the top and never need to remove a key from the middle.",
      how: [
        "Count the values into a `std::map<int, int>` (or sort and count).",
        "Take `begin()`, the smallest key, and try to build the whole group `x, x + 1, ..., x + k - 1`.",
        "Decrement each count and erase keys that hit zero. If a needed value is missing, report failure."
      ],
      watch: "Check `n % k != 0` first, since it settles the answer immediately. Never erase from a map while holding an iterator to the erased element. For the unique-frequencies problem, lower each duplicate count until it is unused or reaches 0, and keep the used counts in a `std::set`.",
      cost: "O(n log n) time, O(n) space",
      problems: ["hand-of-straights", "divide-array-in-sets-of-k-consecutive-numbers", "minimum-deletions-to-make-character-frequencies-unique", "reorganize-string", "task-scheduler", "dota2-senate"]
    },
    {
      name: "When greedy is not valid: prove it or use DP",
      when: "Any problem where “take the best now” sounds natural but the choices interact. Coin change with arbitrary denominations, knapsack with weights and any problem where picking an item uses up a shared budget are the classic traps.",
      why: "Counterexample for Coin Change: coins `{1, 3, 4}` and amount 6. Greedy takes 4, then 1, then 1, which is 3 coins, but 3 + 3 is 2 coins. Greedy works for some denomination sets (like 1, 5, 10, 25) but not in general, so you need DP unless you can prove the structure. A real greedy argument has a stated invariant or exchange step. A DP also gives the proof for free: if the state collapses to one number, as in Jump Game, you have found the greedy.",
      how: [
        "Write the greedy rule down, then spend half a minute searching for a counterexample with 3 or 4 small numbers.",
        "If it breaks, set up the DP with the state that failed to fit in one number.",
        "If it holds, state the exchange argument, or collapse the DP state to show the greedy is a shortcut of it."
      ],
      watch: "Interviewers often ask “why is this correct?” right after a greedy solution. Saying “it passed my examples” is not an answer. Also remember that sorting is not what makes a solution greedy: the commitment to choices you never revisit is.",
      cost: "Depends on the problem: greedy is usually O(n) or O(n log n), the DP fallback O(n · amount) or more",
      problems: ["coin-change", "jump-game", "partition-equal-subset-sum", "longest-increasing-subsequence", "candy"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["minimum-number-of-arrows-to-burst-balloons", "non-overlapping-intervals", "assign-cookies", "gas-station"],
    ["coin-change", "two-city-scheduling", "lemonade-change"],
    ["jump-game", "jump-game-ii", "maximum-subarray"],
    ["maximum-subarray", "maximum-sum-circular-subarray", "best-time-to-buy-and-sell-stock"]
  ]
};
