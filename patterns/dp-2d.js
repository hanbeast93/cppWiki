// Patterns tab for 2-D Dynamic Programming. See patterns/README.md for the format.

const range = n => Array.from({ length: n }, (_, i) => i);
const table = (r, c, x = '') => range(r).map(() => Array(c).fill(x));
const copy = g => g.map(r => [...r]);

function pathsFig() {
  const R = 3, C = 4, dp = table(R, C);
  const rows = a => [{ type: 'grid', label: 'dp[r][c]: ways to reach this cell', v: copy(dp), rows: ['r0', 'r1', 'r2'], cols: ['c0', 'c1', 'c2', 'c3'], ...a }];
  for (let c = 0; c < C; c++) dp[0][c] = 1;
  for (let r = 0; r < R; r++) dp[r][0] = 1;
  const edge = [...range(C).map(c => [0, c]), [1, 0], [2, 0]];
  const frames = [{ say: 'A robot starts top left and moves only right or down. Along the top row and left column there is just 1 way.', rows: rows({ hl: edge }) }];
  for (let r = 1; r < R; r++) for (let c = 1; c < C; c++) {
    dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
    frames.push({ say: `Cell (${r}, ${c}): from above ${dp[r - 1][c]} + from the left ${dp[r][c - 1]} = ${dp[r][c]}.`, rows: rows({ hl: [[r, c]], hl2: [[r - 1, c], [r, c - 1]] }) });
  }
  frames.push({ say: `The bottom right cell is the answer: ${dp[R - 1][C - 1]} different paths.`, rows: rows({ done: [[R - 1, C - 1]] }) });
  return { title: 'Unique Paths on a 3 × 4 grid: fill a table', frames };
}

function lcsFig() {
  const a = 'abcde', b = 'ace', dp = table(a.length + 1, b.length + 1);
  const rows = x => [{ type: 'grid', label: 'dp[i][j]: common letters of the two prefixes', v: copy(dp), rows: ['–', ...a], cols: ['–', ...b], ...x }];
  for (let j = 0; j <= b.length; j++) dp[0][j] = 0;
  for (let i = 0; i <= a.length; i++) dp[i][0] = 0;
  const frames = [{ say: '`–` is the empty prefix. An empty string shares no letters with anything, so row 0 and column 0 are 0.', rows: rows({}) }];
  for (let i = 1; i <= a.length; i++) {
    const match = [];
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; match.push(j); }
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
    const say = match.length
      ? `Row \`${a[i - 1]}\`: it matches \`${b[match[0] - 1]}\`, so take the diagonal (amber) + 1. The other cells take the larger of above and left.`
      : `Row \`${a[i - 1]}\`: no letter matches, so each cell takes the larger of the cell above and the cell to the left.`;
    frames.push({ say, rows: rows({ hl: range(b.length).map(j => [i, j + 1]), hl2: match.map(j => [i - 1, j - 1]) }) });
  }
  frames.push({ say: `The bottom right cell is the answer: ${dp[a.length][b.length]} (the letters \`ace\`).`, rows: rows({ done: [[a.length, b.length]] }) });
  return { title: 'Longest Common Subsequence of "abcde" and "ace"', frames };
}

function minPathFig() {
  const g = [[1, 3, 1], [1, 5, 1], [4, 2, 1]], row = Array(3).fill('');
  const rows = (cell, idx) => [
    { type: 'grid', label: 'cost of each cell', v: g, ...cell },
    { type: 'array', label: 'the one row we keep: cheapest total', v: [...row], index: true, ...idx }
  ];
  const frames = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = g[r][c];
    let say;
    if (r === 0) { row[c] = x + (c ? row[c - 1] : 0); say = c ? `Top row: only from the left. ${row[c - 1]} + ${x} = ${row[c]}.` : `The start costs ${x}.`; }
    else if (c === 0) { const up = row[0]; row[0] = up + x; say = `Left column: only from above. ${up} + ${x} = ${row[0]}.`; }
    else { const up = row[c], left = row[c - 1]; row[c] = Math.min(up, left) + x; say = `\`row[${c}]\` still holds the value from above (${up}). \`row[${c - 1}]\` is already the left value (${left}). min(${up}, ${left}) + ${x} = ${row[c]}.`; }
    frames.push({ say, rows: rows({ hl: [[r, c]] }, { hl: [c], hl2: c ? [c - 1] : [] }) });
  }
  frames.push({ say: `The last entry is the cheapest path to the bottom right: ${row[2]}.`, rows: rows({}, { done: [2] }) });
  return { title: 'Minimum Path Sum on a 3 × 3 grid with one row', frames };
}

function partitionFig() {
  const nums = [1, 5, 11, 5], half = nums.reduce((a, b) => a + b) / 2;
  const dp = Array(half + 1).fill(false);
  dp[0] = true;
  const rows = (a, b) => [
    { type: 'array', label: 'numbers', v: nums, ...a },
    { type: 'array', label: 'dp[s]: can some numbers add up to s?', v: dp.map(x => (x ? 'T' : '·')), index: true, ...b }
  ];
  const frames = [{ say: `The total is ${2 * half}, so each half must be ${half}. With no numbers, only sum 0 is possible.`, rows: rows({}, { hl: [0] }) }];
  nums.forEach((x, i) => {
    const fresh = [], from = [];
    for (let s = half; s >= x; s--) if (!dp[s] && dp[s - x]) { dp[s] = true; fresh.push(s); from.push(s - x); }
    frames.push({ say: `Add ${x}, going from s = ${half} down to ${x}. ${fresh.length ? `New sums: ${[...fresh].reverse().join(', ')}. Each is ${x} more than a sum we already had (amber).` : 'No new sums appear.'}`, rows: rows({ hl: [i] }, { hl: fresh, hl2: from }) });
  });
  frames.push({ say: `\`dp[${half}]\` is ${dp[half] ? 'true' : 'false'}, so the array splits into two equal halves: [11] and [1, 5, 5].`, rows: rows({}, { done: [half] }) });
  return { title: 'Partition Equal Subset Sum on [1, 5, 11, 5]', frames };
}

function changeFig() {
  const coins = [1, 2, 5], amount = 5;
  const dp = Array(amount + 1).fill(0);
  dp[0] = 1;
  const rows = (a, b) => [
    { type: 'array', label: 'coins (outer loop)', v: coins, ...a },
    { type: 'array', label: 'dp[a]: ways to make amount a', v: [...dp], index: true, ...b }
  ];
  const frames = [{ say: 'There is 1 way to make 0: take nothing.', rows: rows({}, { hl: [0] }) }];
  coins.forEach((c, i) => {
    for (let a = c; a <= amount; a++) {
      const old = dp[a];
      dp[a] += dp[a - c];
      frames.push({ say: `Coin ${c}, amount ${a}: ways without this coin ${old} + ways that use it ${dp[a - c]} = ${dp[a]}.`, rows: rows({ hl: [i] }, { hl: [a], hl2: [a - c] }) });
    }
  });
  frames.push({ say: `${dp[amount]} ways: 5, 2+2+1, 2+1+1+1 and 1+1+1+1+1.`, rows: rows({}, { done: [amount] }) });
  return { title: 'Coin Change II: coins [1, 2, 5], amount 5', frames };
}

function cooldownFig() {
  const prices = [1, 2, 3, 0, 2];
  let hold = -Infinity, sold = -Infinity, rest = 0;
  const num = x => (x === -Infinity ? '-∞' : x);
  const rows = (a, edges) => [
    { type: 'array', label: 'price each day', v: prices, index: true, ...a },
    { type: 'graph', label: 'modes (arrows: buy, sell, cool down)', nodes: [[60, 90, 'rest'], [180, 30, 'hold'], [300, 90, 'sold']], edges: [[0, 1, 'buy'], [1, 2, 'sell'], [2, 0, 'cool']], directed: true, hlEdges: edges },
    { type: 'set', label: 'best profit if today ends in this mode', v: [`hold = ${num(hold)}`, `sold = ${num(sold)}`, `rest = ${num(rest)}`] }
  ];
  const frames = [{ say: 'Each day you are in one mode: `hold` (you own a share), `sold` (you sold today) or `rest` (no share, free to buy). Before day 0 only `rest` is possible.', rows: rows({}, []) }];
  prices.forEach((p, i) => {
    const h = hold, s = sold, r = rest;
    hold = Math.max(h, r - p); sold = h + p; rest = Math.max(r, s);
    const edges = [...(hold !== h ? [0] : []), ...(sold !== -Infinity ? [1] : []), ...(rest !== r ? [2] : [])];
    frames.push({ say: `Price ${p}. hold = max(${num(h)}, ${num(r)} - ${p}) = ${num(hold)}. sold = ${num(h)} + ${p} = ${num(sold)}. rest = max(${num(r)}, ${num(s)}) = ${num(rest)}.`, rows: rows({ hl: [i] }, edges) });
  });
  frames.push({ say: `End without a share: max(${sold}, ${rest}) = ${Math.max(sold, rest)}.`, rows: rows({}, []) });
  return { title: 'Stock with cooldown, prices [1, 2, 3, 0, 2]', frames };
}

function pathFig() {
  const g = [[9, 9, 4], [6, 6, 8], [2, 1, 1]], memo = table(3, 3, 0);
  const rows = (a, b) => [
    { type: 'grid', label: 'heights', v: g, ...a },
    { type: 'grid', label: 'memo: longest uphill path from here (blank = not yet)', v: memo.map(r => r.map(x => x || '')), ...b }
  ];
  const frames = [{ say: 'From each cell, step to a neighbour (up, down, left, right) that is strictly higher. Start a search from every cell.', rows: rows({}, {}) }];
  const go = (r, c) => {
    if (memo[r][c]) return memo[r][c];
    let best = 1;
    const used = [];
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (g[nr]?.[nc] > g[r][c]) { best = Math.max(best, 1 + go(nr, nc)); used.push([nr, nc]); }
    }
    memo[r][c] = best;
    frames.push({ say: used.length ? `Finish ${g[r][c]} at (${r}, ${c}): 1 + the best higher neighbour = ${best}.` : `Finish ${g[r][c]} at (${r}, ${c}): no neighbour is higher, so the path is 1 cell.`, rows: rows({ hl: [[r, c]], hl2: used }, { hl: [[r, c]], hl2: used }) });
    return best;
  };
  let best = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) best = Math.max(best, go(r, c));
  const path = [[2, 1], [2, 0], [1, 0], [0, 0]];
  frames.push({ say: `The largest entry is ${best}: the path 1 → 2 → 6 → 9.`, rows: rows({ done: path }, { done: [[2, 1]] }) });
  return { title: 'Longest Increasing Path in a 3 × 3 matrix', frames };
}

function balloonFig() {
  const v = [1, 3, 1, 5, 8, 1], n = v.length, dp = table(n, n);
  for (let i = 0; i + 1 < n; i++) dp[i][i + 1] = 0;
  const rows = (a, b) => [
    { type: 'array', label: 'balloons, padded with a 1 at each end', v, index: true, ...a },
    { type: 'grid', label: 'dp[i][j]: best coins from bursting everything strictly between i and j', v: copy(dp), rows: range(n), cols: range(n), ...b }
  ];
  const frames = [{ say: 'Bursting a balloon earns left × itself × right. If nothing lies between `i` and `j`, the value is 0.', rows: rows({}, {}) }];
  for (let len = 2; len < n; len++) for (let i = 0; i + len < n; i++) {
    const j = i + len;
    let best = -1, k = 0;
    for (let m = i + 1; m < j; m++) {
      const x = dp[i][m] + dp[m][j] + v[i] * v[m] * v[j];
      if (x > best) { best = x; k = m; }
    }
    dp[i][j] = best;
    frames.push({ say: `Between ${i} and ${j}, the best LAST balloon is index ${k}: ${dp[i][k]} + ${dp[k][j]} + ${v[i]}·${v[k]}·${v[j]} = ${best}.`, rows: rows({ hl: [i, j], hl2: [k] }, { hl: [[i, j]], hl2: [[i, k], [k, j]] }) });
  }
  return { title: 'Burst Balloons on [3, 1, 5, 8]', frames };
}

module.exports = {
  concept: {
    text: [
      "Dynamic programming (DP) means solving small versions of a problem, saving the answers, and building bigger answers from them. In 2-D DP you need two numbers to name one small version. Examples: a row and a column, or how far you are in each of two words.",
      "Two numbers give a table. Each cell holds the answer for one pair, and you write it once. A state is what a cell stands for. The recurrence is the rule that fills a cell from cells that are already filled.",
      "Work in this order: say what `dp[i][j]` means, fill in the easy edges, write the rule for the other cells, and choose a loop order so that every cell you read is ready."
    ],
    fig: pathsFig()
  },
  intro: "Every problem here has a state made of two numbers: positions in two strings, a row and a column, or an item and a remaining budget. The cell `dp[i][j]` answers the question for that pair. The patterns differ in what the two numbers mean and in the loop order that makes the rule valid.",
  patterns: [
    {
      name: "Two sequences: align prefixes",
      idea: "You compare two words. Instead of the whole words, ask about their beginnings: the first `i` letters of one and the first `j` of the other. A beginning like this is called a prefix. Look at the last letter of each and decide: pair them up, or drop one.",
      fig: lcsFig(),
      when: "Two strings or arrays are compared, and the answer for the whole depends on answers for shorter prefixes. Typical wording: “longest common subsequence” (letters in order, gaps allowed), “edit distance”, “is s3 an interleaving of s1 and s2”, “number of distinct subsequences”.",
      why: "The last element of each prefix is either used with the other (match or replace) or at least one is dropped. So each cell needs only three neighbours: `dp[i-1][j-1]`, `dp[i-1][j]`, `dp[i][j-1]`. Trying all subsequences is exponential, but there are only about `m · n` prefix pairs.",
      how: [
        "Define `dp[i][j]` for the first `i` characters of `a` and the first `j` of `b`. Make it `(m + 1) × (n + 1)` so row 0 and column 0 are the empty prefix.",
        "On a match, take `dp[i-1][j-1] + 1` (LCS). Otherwise take the best after dropping a letter from either side. Edit distance takes the minimum of insert, delete and replace, each costing 1.",
        "Fill row by row, left to right. The answer is `dp[m][n]`. Set the edges explicitly when they are not 0, as in edit distance where `dp[i][0] = i`."
      ],
      watch: "Table index `i` is character `a[i - 1]`. This off-by-one is the most common bug, so fill a 3 × 3 table by hand first. A subsequence may skip letters but a substring may not, so for substrings a mismatch resets the cell to 0. If each row reads only the previous row, two rows are enough.",
      cost: "O(m · n) time, O(m · n) space, or O(min(m, n)) with rolling rows",
      problems: ["longest-common-subsequence", "edit-distance", "distinct-subsequences", "interleaving-string", "longest-palindromic-subsequence", "regular-expression-matching"]
    },
    {
      name: "Grid paths in one row",
      idea: "You walk a grid going only right or down. Each cell needs just the cell above and the cell to its left. So you can keep a single row and overwrite it as you go down the grid.",
      fig: minPathFig(),
      code: "Grid paths in one row",
      when: "You move through a grid with only right and down moves (or similar), and you count paths or find the cheapest one. Typical wording: “number of unique paths”, “minimum path sum”, “largest square of ones”, “paths with obstacles”.",
      why: "A cell can be entered only from above or from the left: `dp[r][c] = dp[r-1][c] + dp[r][c-1]` for counting, or `grid[r][c] + min(...)` for cost. Recursion without memory solves the same cell many times. Row `r` reads only row `r - 1` and its own left side, so one array holds everything needed.",
      how: [
        "Fill the first row (and column) from the edge rule. For counting paths, all of row 0 is 1.",
        "For each following row, go left to right: `row[c] += row[c - 1]`. Before the update `row[c]` is the value from above. `row[c - 1]` is already updated, so it is the value from the left.",
        "For obstacles, set blocked cells to 0. For Maximal Square, use the `min` of three neighbours plus 1."
      ],
      watch: "An obstacle on the first row or column blocks everything after it, so do not blindly set the border to 1. The count can overflow `int` on large grids unless the statement promises otherwise. Maximal Square also needs the up-left cell, so save it in a variable before overwriting, or keep two arrays.",
      cost: "O(rows · cols) time, O(cols) space",
      problems: ["unique-paths", "unique-paths-ii", "minimum-path-sum", "maximal-square", "pascals-triangle"]
    },
    {
      name: "0/1 knapsack: loop the target downward",
      idea: "“Knapsack” means choosing items to fill a budget. “0/1” means each item is taken once or not at all. Keep a list of which totals you can make. Add one item at a time, and update the list from the biggest total down.",
      fig: partitionFig(),
      code: "0/1 knapsack: loop the target downward",
      when: "Each item can be used at most once and you must reach, or stay under, a budget. Typical wording: “can the array be split into two equal sums”, “ways to assign + or − to reach a target”, “at most m zeros and n ones”.",
      why: "When you add item `x`, `dp[s]` becomes true if `dp[s - x]` was true before this item. Going downward in `s` means `dp[s - x]` has not been updated yet. Going upward, `dp[s - x]` may already include `x`, which uses it twice.",
      how: [
        "Turn the question into one target. Equal partition needs total `/ 2`. Target Sum needs a subset with sum `(total + target) / 2`.",
        "Set `dp[0] = true` (or 1 when counting) and loop over the items.",
        "For each item, loop `s` from the target down to `x` and update `dp[s]` from `dp[s - x]`. With two budgets (Ones and Zeroes) use two nested downward loops."
      ],
      watch: "For equal partition, an odd total means no at once. For Target Sum, `total + target` must be even and `|target|` at most `total`, or there are 0 ways. The loop direction is the one-line difference from unbounded knapsack. The cost grows with the value of the target (pseudo-polynomial), so it fails for sums near 10⁹.",
      cost: "O(n · target) time, O(target) space",
      problems: ["partition-equal-subset-sum", "target-sum", "last-stone-weight-ii", "ones-and-zeroes", "profitable-schemes"]
    },
    {
      name: "Unbounded knapsack: loop the target upward",
      idea: "Now each item can be used as often as you like. Keep one entry per total, add one kind of item at a time, and go from small totals to big ones. That way a total can build on one that already uses the same item.",
      fig: changeFig(),
      code: "Unbounded knapsack: loop the target upward",
      when: "An item can be used any number of times, and you count ways or find the minimum count to reach a total. Typical wording: “number of ways to make change”, “fewest coins”, “combinations that add up to”.",
      why: "Going upward lets `dp[s - x]` already include `x`, which is the reuse you want. The order of the two loops decides what you count. Items in the outer loop count each combination once. Totals in the outer loop count different orders of the same coins separately.",
      how: [
        "Set `dp[0] = 1` for counting. For a minimum set `dp[0] = 0` and the rest to a large “infinity”.",
        "For each coin, loop `s` from `coin` up to the amount.",
        "Update `dp[s] += dp[s - coin]` for counting, or `dp[s] = min(dp[s], dp[s - coin] + 1)` for a minimum."
      ],
      watch: "Coin Change II puts coins outside (combinations). Combination Sum IV puts the target outside (ordered sequences). For a minimum, pick an infinity that can't overflow when you add 1. If counts can exceed `int`, the statement usually gives a modulus or a bound.",
      cost: "O(n · amount) time, O(amount) space",
      problems: ["coin-change-ii", "coin-change", "combination-sum-iv"]
    },
    {
      name: "States as a machine",
      idea: "At any moment you are in one of a few modes, such as holding a stock or not. For each mode, remember the best result so far. Each new day, work out every mode from yesterday's modes. The second number of the state is the mode.",
      fig: cooldownFig(),
      when: "The choice at each step depends on a small mode you are in: holding a stock or not, in cooldown, going up or down. Typical wording: “with cooldown”, “at most k transactions”, “alternating subsequence”.",
      why: "The mode captures everything about the past that affects the future. So you don't need to remember the history, only the best value per mode. Each day costs O(number of modes), and each line of code is one transition.",
      how: [
        "List the modes, such as `hold`, `sold`, `rest`, and say what each value means: best profit if the day ends in that mode.",
        "Write each new value from the old ones: `hold' = max(hold, rest - price)`, `sold' = hold + price`, `rest' = max(rest, sold)`.",
        "Update all modes from the old values (use temporaries) and return the best end mode."
      ],
      watch: "Start `hold` very negative, but not `INT_MIN`, because subtracting from it overflows. Read only yesterday's values, or one update sees another that is already new. If the number of transactions `k` is an input, it becomes another index on the mode.",
      cost: "O(n · modes) time, O(modes) space",
      problems: ["best-time-to-buy-and-sell-stock-with-cooldown", "maximum-alternating-subsequence-sum", "flip-string-to-monotone-increasing", "best-time-to-buy-and-sell-stock-ii"]
    },
    {
      name: "Memoized DFS when there is no clear order",
      idea: "Sometimes no simple loop fills the table in the right order. Then let recursion find the order: to solve a cell, first solve the cells it depends on. DFS (depth-first search) means following one branch to its end before trying the next. Save each result so it is computed once.",
      fig: pathFig(),
      code: "Memoized DFS when there is no clear order",
      when: "The states form a grid or graph where no simple loop order works, but the moves can never go in a circle. Typical wording: “longest increasing path”, “number of ways to…” over dependencies, two-player game states.",
      why: "A recursive function with a memo (a cache of results) computes states in whatever order they are needed, each only once. In Longest Increasing Path every move goes to a strictly larger value, so there are no cycles and no visited set is needed.",
      how: [
        "Write the recursion `f(state)` as if there were no memo, returning the answer for that state.",
        "Add a memo array filled with a “not computed” value (0 or -1). Return the stored value if it is set.",
        "Compute from the neighbours, store, return. Pass the memo by reference."
      ],
      watch: "Pass the memo by reference: a missing `&` copies the whole table on every call and times out. The recursion can be as deep as the number of cells, so on a 200 × 200 grid consider stack limits or fill the cells bottom-up in sorted order. If moves can return to a state, this method is wrong, because a state would depend on itself.",
      cost: "O(states · moves) time, O(states) space",
      problems: ["longest-increasing-path-in-a-matrix", "stone-game", "stone-game-ii"]
    },
    {
      name: "Interval DP",
      idea: "The state is a stretch of the array, from `i` to `j`. Solve short stretches first. For a longer one, try each position in it as the split point, which breaks it into two shorter stretches you already know.",
      fig: balloonFig(),
      when: "The answer for a range `[i, j]` depends on choosing a split point inside it. Typical wording: “burst balloons”, “cost to cut a stick”, “merge stones”, “minimum cost to merge”.",
      why: "Choose the LAST action in the range, such as the last balloon to burst. Then the two sides are independent, because the balloons at both boundaries stay in place until the end. There are O(n²) ranges with O(n) choices each, so O(n³) instead of trying every order.",
      how: [
        "Define `dp[i][j]` for the range between `i` and `j`, and pad the ends if needed (a 1 on each side of the balloons).",
        "Loop over range length from small to large, so shorter ranges are ready.",
        "For each `k` inside, set `dp[i][j]` to the `max` (or `min`) of `dp[i][k] + dp[k][j] + cost(i, k, j)`."
      ],
      watch: "Choosing the first action usually leaves two parts that still affect each other. A plain upward loop over `i` then `j` reads unfilled cells, so loop by length. O(n³) is fine for a few hundred elements, not for 10⁴.",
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
