// Patterns tab for Greedy. See patterns/README.md for the format.
// Figure builders: each one runs the algorithm and records a frame as it goes.
const chips = (label, v, extra) => ({ type: 'set', label, v: [...v], ...extra });
const span = (a, b) => [...Array(Math.max(0, b - a + 1)).keys()].map(i => i + a);

function conceptFig() {
  const coins = [25, 10, 5, 1], taken = [], frames = [];
  let left = 41;
  const push = (say, i) => frames.push({ say, rows: [
    { type: 'array', label: 'coin values', v: coins, hl: i < 0 ? [] : [i] }, chips('taken', taken), { type: 'text', text: `still to pay: ${left}` } ] });
  push('Pay 41 with as few coins as you can.', -1);
  coins.forEach((c, i) => { while (left >= c) { left -= c; taken.push(c); push(`The biggest coin that fits is ${c}. Take it and never reconsider.`, i); } });
  push(`Done with ${taken.length} coins. With these coin values, that is the best possible.`, -1);
  return { title: 'Greedy change for 41', frames };
}

function kadaneFig() {
  const a = [-2, 1, -3, 4, -1, 2, 1, -5, 4], frames = [];
  let run = 0, start = 0, best = -Infinity, range = [];
  a.forEach((x, i) => {
    const restart = i === 0 || x >= run + x;
    if (restart) { run = x; start = i; } else run += x;
    if (run > best) { best = run; range = span(start, i); }
    frames.push({ say: i === 0 ? `Start a run with ${x}.` : restart ? `The old run adds nothing, so start again at ${x}.` : `Extend the run with ${x}.`, rows: [
      { type: 'array', label: 'blue = current run', v: a, index: true, hl: span(start, i) },
      { type: 'text', text: `run = ${run}, best = ${best}` } ] });
  });
  frames.push({ say: `The best run sums to ${best}.`, rows: [{ type: 'array', label: 'blue = current run', v: a, index: true, done: range }, { type: 'text', text: `best = ${best}` }] });
  return { title: 'Maximum Subarray with Kadane', frames };
}

function reachFig() {
  const a = [2, 3, 1, 1, 4], frames = [];
  let reach = 0;
  const push = (say, i) => frames.push({ say, rows: [
    { type: 'array', label: 'longest jump from each index (teal = reachable)', v: a, index: true, done: span(0, Math.min(reach, a.length - 1)), hl: i < 0 ? [] : [i] },
    { type: 'text', text: `reach = ${reach}` } ] });
  push('Start at index 0.', -1);
  for (let i = 0; i < a.length && i <= reach; i++) {
    const old = reach; reach = Math.max(reach, i + a[i]);
    push(reach > old ? `From index ${i} you can get to ${i} + ${a[i]} = ${reach}. The reach moves right.` : `From index ${i}: ${i} + ${a[i]} = ${i + a[i]}, no further than before.`, i);
    if (reach >= a.length - 1) break;
  }
  push('The reach covers the last index, so the answer is true.', -1);
  return { title: 'Jump Game on [2, 3, 1, 1, 4]', frames };
}

function gasFig() {
  const gas = [1, 2, 3, 4, 5], cost = [3, 4, 5, 1, 2], frames = [];
  let tank = 0, total = 0, start = 0;
  const push = (say, i) => frames.push({ say, rows: [
    { type: 'array', label: 'gas minus cost at each station', v: gas.map((g, k) => g - cost[k]), index: true, ptr: { start }, hl: i < 0 ? [] : [i] },
    { type: 'text', text: `tank = ${tank}, total = ${total}` } ] });
  push('Each number is what you gain or lose at that station. Try starting at station 0.', -1);
  for (let i = 0; i < gas.length; i++) {
    const d = gas[i] - cost[i]; tank += d; total += d;
    if (tank < 0) { const t = tank; start = i + 1; tank = 0; push(`After station ${i} the tank would be ${t}. No start up to here works, so try station ${start}.`, i); }
    else push(`Station ${i}: the tank is ${tank}, still fine.`, i);
  }
  push(`The total is ${total}, not negative, so starting at station ${start} goes all the way round.`, -1);
  return { title: 'Gas Station', frames };
}

function cookieFig() {
  const kids = [1, 2, 3], cookies = [1, 1, 2, 4], frames = [], fed = [], used = [], waste = [];
  let i = 0;
  const push = (say, j) => frames.push({ say, rows: [
    { type: 'array', label: 'smallest size each child accepts', v: kids, done: [...fed], hl: i < kids.length ? [i] : [] },
    { type: 'array', label: 'cookie sizes', v: cookies, done: [...used], dim: [...waste], hl2: j < 0 || used.includes(j) || waste.includes(j) ? [] : [j] },
    { type: 'text', text: `children fed = ${fed.length}` } ] });
  push('Both lists are sorted.', -1);
  for (let j = 0; j < cookies.length && i < kids.length; j++) {
    const c = cookies[j];
    if (c >= kids[i]) { fed.push(i); used.push(j); const k = kids[i]; i++; push(`Cookie ${c} is big enough for the child who needs ${k}. Give it.`, j); }
    else { waste.push(j); push(`Cookie ${c} is too small for the child who needs ${kids[i]}, and everyone after needs more. Drop it.`, j); }
  }
  return { title: 'Assign Cookies', frames };
}

function labelFig() {
  const s = 'ababcbacdefe', frames = [], last = {}, sizes = [];
  [...s].forEach((c, i) => last[c] = i);
  let start = 0, end = 0;
  const push = (say, i) => frames.push({ say, rows: [
    { type: 'array', label: 'letters (blue = open part, teal = closed)', v: [...s], index: true, done: span(0, start - 1), hl: span(start, i), ptr: { end } },
    chips('part sizes', sizes) ] });
  [...s].forEach((c, i) => {
    const old = end; end = Math.max(end, last[c]);
    if (i === start) push(`A new part starts with "${c}", which last appears at ${last[c]}. It must reach that far.`, i);
    else if (end > old && i !== end) push(`"${c}" last appears at ${last[c]}, so the part must stretch to ${end}.`, i);
    if (i === end) { sizes.push(end - start + 1); start = i + 1; push(`Index ${i} is the end: no letter inside appears later. Cut.`, i); }
  });
  return { title: 'Partition Labels on "ababcbacdefe"', frames };
}

function handFig() {
  const hand = [1, 2, 3, 6, 2, 3, 4, 7, 8], k = 3, count = new Map(), groups = [], frames = [];
  for (const x of [...hand].sort((a, b) => a - b)) count.set(x, (count.get(x) || 0) + 1);
  const push = say => frames.push({ say, rows: [
    chips('value × how many are left', [...count].map(([v, c]) => `${v} × ${c}`)),
    chips('groups', groups, { done: groups.map((_, i) => i) }) ] });
  push('Count the cards. We need groups of 3 consecutive values.');
  while (count.size) {
    const x = Math.min(...count.keys()), g = [];
    for (let v = x; v < x + k; v++) { g.push(v); count.set(v, count.get(v) - 1); if (!count.get(v)) count.delete(v); }
    groups.push(g.join(' '));
    push(`The smallest card left is ${x}. It can only start a group, so use ${g.join(', ')}.`);
  }
  push('Every card was used, so the answer is true.');
  return { title: 'Hand of Straights: groups of 3', frames };
}

function trapFig() {
  const coins = [1, 3, 4], frames = [], taken = [];
  let left = 6;
  const row = (say, v, text) => frames.push({ say, rows: [chips('coins taken', v), { type: 'text', text }] });
  row('Coins are 1, 3 and 4. Pay 6.', [], 'left = 6');
  while (left) { const c = Math.max(...coins.filter(x => x <= left)); taken.push(c); left -= c; row(`Greedy takes the biggest coin that fits: ${c}.`, taken, `left = ${left}`); }
  row('Greedy used 3 coins. But two 3s also make 6, so greedy is wrong here.', [3, 3], 'best = 2 coins');
  return { title: 'Where greedy fails', frames };
}

module.exports = {
  concept: {
    text: [
      "A greedy method builds an answer one step at a time. At every step it takes whatever looks best right now, and it never goes back to change it.",
      "Making change is the everyday example: hand over the biggest coin that still fits, then repeat. It is fast and short to write, because no other combinations are tried.",
      "The catch is that the best-looking step is not always part of the best answer. So a greedy solution needs a reason why its choice can never hurt.",
    ],
    fig: conceptFig()
  },
  intro: "A greedy solution commits to one choice at each step and never undoes it. That is only correct when you can argue the choice cannot hurt: an exchange argument, or a fact that one number keeps track of. The patterns differ in what that number is (a running sum, a farthest reach, a fuel balance) or in what you sort by before choosing.",
  patterns: [
    {
      name: "Kadane: extend or restart",
      idea: "You want the stretch of neighboring numbers with the biggest sum. Walk along keeping a running total. If the total from before is below zero, it only drags you down, so drop it and start fresh here.",
      fig: kadaneFig(),
      code: "Kadane: extend or restart",
      when: "You want the best contiguous run of an array, and the array has negative values so a plain sliding window does not apply. Typical wording: “maximum subarray sum”, “best sum of a circular subarray”, “longest zig-zag run”.",
      why: "A run ending at `i` is either the run ending at `i - 1` plus `nums[i]`, or just `nums[i]`. A negative earlier sum only lowers every run that goes through it, so dropping it is safe. That turns an O(n²) scan over all start points into one pass with one number.",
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
      idea: "Each position says how far you may jump from it. You don't need to plan the jumps. Just remember the farthest position you could get to so far.",
      fig: reachFig(),
      when: "You move along indices and each position grants a range of places you can go next: “can you reach the last index”, “minimum number of jumps”. The reachable set has no holes, so it is described by its right edge.",
      why: "From `i` you can land anywhere up to `i + nums[i]`, so the reachable positions form one unbroken block from 0. Its right edge replaces a whole DP array (a table of yes/no per position). For minimum jumps, each jump count covers the next block, like a level in BFS.",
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
      idea: "You drive around a ring of gas stations. Keep count of the fuel in the tank. When it would drop below zero, give up on that starting point and start again just after the place you failed.",
      fig: gasFig(),
      code: "Restart after a failure",
      when: "A single scan keeps a balance (fuel, money, open brackets) and the question is where to start, or whether the balance ever becomes impossible. Typical wording: “complete the circuit”, “can you give correct change”, “can this string with wildcards be balanced”.",
      why: "If a trip from `start` first fails at `i`, every station in between fails too. You reached each with fuel of at least 0 and still ran out, so starting there is no better. Skipping them all makes the scan linear. If the total of `gas - cost` is not negative, the last candidate works, because the later surplus covers the earlier shortfall.",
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
      idea: "Put things in order first, so the obvious choice is at the front. Then walk through once, pairing or picking. For example, give the smallest cookie that works to the least hungry child.",
      fig: cookieFig(),
      when: "Order is free, and after sorting the best next choice is obvious: pair the smallest with the smallest, finish the earliest-ending job first, serve the closest threat first. Typical wording: “maximum number of”, “minimum number of arrows”, “assign each to at most one”.",
      why: "The proof is an exchange argument: take a best answer that differs from your rule, swap in your choice, and show the result is no worse. For intervals, the one ending earliest leaves the most room for the rest. Sorting costs O(n log n), and the choosing is one pass.",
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
      idea: "You cut a string into parts so that no letter appears in two parts. A part has to reach the last copy of every letter in it. Once you arrive at that point, cut right away.",
      fig: labelFig(),
      code: "Close a segment as late as needed",
      when: "You must cut a sequence into as many (or as few) pieces as possible, where each piece has to contain everything its members force it to contain. Typical wording: “partition so that each letter appears in at most one part”, “merge overlapping ranges”.",
      why: "Each letter forces its part to stretch to that letter's last position, so keep the furthest one. When the scan reaches it, nothing inside points further, so the cut is valid. Cutting earlier would split a letter across parts, so this gives the most parts.",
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
      idea: "Items repeat, so keep a count of each value in sorted order. Always deal with the smallest (or largest) one left, and lower the counts as you use them.",
      fig: handFig(),
      when: "You repeatedly take the smallest or largest remaining item and the items repeat, so a plain array would need re-sorting after each removal. Typical wording: “split into groups of k consecutive values”, “make all frequencies unique”, “rearrange so that no two equal are adjacent”.",
      why: "The smallest value left can only be the start of a group, since nothing smaller remains to come before it, so that choice is forced. A `std::map` from value to count stays in order and lets you erase a key when its count hits zero. A heap fits when you only ever need the top.",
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
      idea: "Sometimes the best first step leads to a worse total. Then you must compare several choices, usually with dynamic programming (DP), which solves each smaller case once and reuses it. Test a greedy rule on tiny inputs before trusting it.",
      fig: trapFig(),
      when: "Any problem where “take the best now” sounds natural but the choices interact. Coin change with arbitrary denominations, knapsack with weights and any problem where picking an item uses up a shared budget are the classic traps.",
      why: "Greedy works for some coin sets, such as 1, 5, 10, 25, but not in general, so you need DP unless you can prove the structure. A real greedy argument names a fact that stays true at every step, or an exchange step. DP also helps find greedies: if its state collapses to one number, as in Jump Game, that number is the greedy.",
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
