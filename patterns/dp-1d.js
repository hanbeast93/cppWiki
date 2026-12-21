// Patterns tab for 1-D Dynamic Programming. See patterns/README.md for the format.

const range = n => Array.from({ length: n }, (_, i) => i);
const blank = a => a.map(x => (x == null ? '' : x));

// climbing stairs (1 or 2 steps): the recursion tree repeats calls, a table does not
function conceptFig() {
  const calls = [4, 3, 2, 2, 1, 1, 0, 1, 0];           // level order of ways(4)
  const dp = Array(5).fill(null);
  const rows = (tree, arr) => [
    { type: 'tree', label: 'plain recursion', v: calls, ...tree },
    { type: 'array', label: 'table: ways(i)', v: blank(dp), index: true, ...arr }
  ];
  const where = k => range(calls.length).filter(i => calls[i] === k);
  const frames = [
    { say: 'You climb 1 or 2 steps at a time. To count the ways up 4 steps, `ways(4)` asks for `ways(3)` and `ways(2)`, and they ask further down. Each circle is one call.', rows: rows({ hl: [0] }, {}) },
    { say: '`ways(2)` is called twice (blue). The second call repeats all the work of the first.', rows: rows({ hl: where(2) }, {}) },
    { say: '`ways(1)` is called three times. With more steps, the repeats grow exponentially.', rows: rows({ hl: where(1) }, {}) }
  ];
  dp[0] = 1; dp[1] = 1;
  frames.push({ say: 'Dynamic programming stores each answer once. Start with the smallest: there is 1 way to climb 0 steps and 1 way to climb 1 step.', rows: rows({}, { hl: [0, 1] }) });
  for (let i = 2; i <= 4; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
    frames.push({ say: `\`ways(${i}) = ways(${i - 1}) + ways(${i - 2}) = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}\`. Both values are already in the table.`, rows: rows({}, { hl: [i], hl2: [i - 1, i - 2] }) });
  }
  return { title: 'Climbing Stairs with 4 steps: repeated calls, then a table', frames };
}

function decodeFig() {
  const s = '11106', n = s.length, dp = Array(n + 1).fill(null);
  const rows = (a, b) => [
    { type: 'array', label: 'digits', v: [...s], index: true, ...a },
    { type: 'array', label: 'dp[i]: ways to decode the first i digits', v: blank(dp), index: true, ...b }
  ];
  dp[0] = 1;
  const frames = [{ say: 'Letters are coded 1 to 26 (A to Z). The empty start of the string can be read in exactly 1 way.', rows: rows({}, { hl: [0] }) }];
  for (let i = 1; i <= n; i++) {
    const one = s[i - 1] !== '0';
    const two = i >= 2 && +s.slice(i - 2, i) >= 10 && +s.slice(i - 2, i) <= 26;
    dp[i] = (one ? dp[i - 1] : 0) + (two ? dp[i - 2] : 0);
    const a = one ? `\`${s[i - 1]}\` alone is a letter: add ${dp[i - 1]}.` : '`0` alone is not a letter: add nothing.';
    const b = i < 2 ? '' : two ? ` The pair \`${s.slice(i - 2, i)}\` is a letter: add ${dp[i - 2]}.` : ` The pair \`${s.slice(i - 2, i)}\` is not a letter.`;
    frames.push({ say: `${a}${b} So \`dp[${i}] = ${dp[i]}\`.`, rows: rows({ hl: [i - 1], hl2: two ? [i - 2] : [] }, { hl: [i], hl2: [...(one ? [i - 1] : []), ...(two ? [i - 2] : [])] }) });
  }
  return { title: 'Decode Ways on "11106"', frames };
}

function robFig() {
  const v = [2, 7, 9, 3, 1];
  let skip = 0, take = 0;
  const rows = a => [
    { type: 'array', label: 'money in each house', v, index: true, ...a },
    { type: 'set', label: 'best total so far', v: [`skip (last house not robbed) = ${skip}`, `take (last house robbed) = ${take}`] }
  ];
  const frames = [{ say: 'You may not rob two neighbouring houses. Before the first house, both totals are 0.', rows: rows({}) }];
  v.forEach((x, i) => {
    const s = skip, t = take;
    take = s + x; skip = Math.max(s, t);
    frames.push({ say: `House ${x}. Take it: old skip + ${x} = ${take}. Skip it: max(${s}, ${t}) = ${skip}.`, rows: rows({ hl: [i], done: range(i) }) });
  });
  frames.push({ say: `The answer is max(${skip}, ${take}) = ${Math.max(skip, take)}, from houses 2, 9 and 1.`, rows: rows({ done: [0, 2, 4] }) });
  return { title: 'House Robber on [2, 7, 9, 3, 1]', frames };
}

function productFig() {
  const v = [2, 3, -2, 4, -1];
  let lo = 1, hi = 1, best = v[0];
  const rows = a => [
    { type: 'array', label: 'nums', v, index: true, ...a },
    { type: 'set', label: 'products of runs ending here', v: [`lo (smallest) = ${lo}`, `hi (largest) = ${hi}`, `best = ${best}`] }
  ];
  const frames = [{ say: 'We want the largest product of neighbouring numbers. Start with `lo = hi = 1`.', rows: rows({}) }];
  v.forEach((x, i) => {
    const c = [x, lo * x, hi * x];
    lo = Math.min(...c); hi = Math.max(...c); best = Math.max(best, hi);
    frames.push({ say: `x = ${x}. The choices are x alone = ${c[0]}, old lo · x = ${c[1]}, old hi · x = ${c[2]}. Keep the smallest (${lo}) and the largest (${hi}).`, rows: rows({ hl: [i] }) });
  });
  frames.push({ say: `The last -1 turned the very negative \`lo\` into the answer: ${best}.`, rows: rows({ done: range(v.length) }) });
  return { title: 'Maximum Product Subarray on [2, 3, -2, 4, -1]', frames };
}

function lisFig() {
  const v = [10, 9, 2, 5, 3, 7, 101, 18];
  const tails = [];
  const rows = (a, b) => [
    { type: 'array', label: 'nums', v, index: true, ...a },
    { type: 'array', label: 'tails[k]: smallest end of a rising run of length k + 1', v: [...tails], ...b }
  ];
  const frames = [{ say: '`tails` starts empty. Each number either replaces one entry or is added at the end.', rows: rows({}, {}) }];
  v.forEach((x, i) => {
    let k = tails.findIndex(t => t >= x);
    let say;
    if (k < 0) { k = tails.length; tails.push(x); say = `${x} is larger than every tail, so add it. A run of length ${k + 1} now exists.`; }
    else { say = `${x} replaces ${tails[k]}, the first tail that is at least ${x}. A run of length ${k + 1} can now end lower.`; tails[k] = x; }
    frames.push({ say, rows: rows({ hl: [i] }, { hl: [k] }) });
  });
  frames.push({ say: `\`tails\` has ${tails.length} entries, so the longest increasing subsequence has length ${tails.length}.`, rows: rows({}, { done: range(tails.length) }) });
  return { title: 'Longest Increasing Subsequence of [10, 9, 2, 5, 3, 7, 101, 18]', frames };
}

function wordFig() {
  const s = 'catsanddog', words = ['cat', 'cats', 'and', 'sand', 'dog'];
  const ok = Array(s.length + 1).fill(false);
  ok[0] = true;
  const rows = (a, b) => [
    { type: 'array', label: 'string', v: [...s, ''], index: true, ...a },
    { type: 'array', label: 'ok[i]: the first i letters can be split', v: ok.map(x => (x ? 'T' : '·')), index: true, ...b },
    { type: 'set', label: 'dictionary', v: words }
  ];
  const frames = [{ say: '`ok[0]` is true: the empty start needs no words.', rows: rows({}, { hl: [0] }) }];
  for (let i = 0; i < s.length; i++) {
    if (!ok[i]) continue;
    const fit = words.filter(w => s.startsWith(w, i));
    fit.forEach(w => (ok[i + w.length] = true));
    frames.push({ say: `Position ${i} is reachable. Words that start here: ${fit.map(w => `\`${w}\` (mark ${i + w.length})`).join(', ') || 'none'}.`, rows: rows({ ptr: { i } }, { hl: [i], hl2: fit.map(w => i + w.length) }) });
  }
  frames.push({ say: `\`ok[${s.length}]\` is ${ok[s.length]}, so the whole string can be split. Positions that were never marked were skipped.`, rows: rows({}, { done: range(ok.length).filter(i => ok[i]) }) });
  return { title: 'Word Break on "catsanddog"', frames };
}

function coinFig() {
  const coins = [1, 3, 4], amount = 6;
  const dp = Array(amount + 1).fill(null);
  dp[0] = 0;
  const rows = a => [
    { type: 'set', label: 'coins', v: coins.map(String) },
    { type: 'array', label: 'dp[a]: fewest coins that make a', v: blank(dp), index: true, ...a }
  ];
  const frames = [{ say: 'Making amount 0 takes 0 coins.', rows: rows({ hl: [0] }) }];
  for (let a = 1; a <= amount; a++) {
    const use = coins.filter(c => c <= a);
    dp[a] = Math.min(...use.map(c => dp[a - c] + 1));
    frames.push({ say: `Amount ${a}. The last coin is ${use.map(c => `${c} (dp[${a - c}] + 1 = ${dp[a - c] + 1})`).join(' or ')}. The fewest is ${dp[a]}.`, rows: rows({ hl: [a], hl2: use.map(c => a - c) }) });
  }
  frames.push({ say: `The answer is ${dp[amount]} (3 + 3). Taking the largest coin first would give 4 + 1 + 1, which is 3 coins.`, rows: rows({ done: [amount] }) });
  return { title: 'Coin Change: coins [1, 3, 4], amount 6', frames };
}

function centerFig() {
  const s = 'cabbad';
  let best = [0, 1];
  const rows = a => [
    { type: 'array', label: 'string', v: [...s], index: true, ...a },
    { type: 'text', label: 'longest so far', text: `"${s.slice(best[0], best[0] + best[1])}"` }
  ];
  const frames = [];
  for (let c = 0; c < 2 * s.length - 1; c++) {
    let l = Math.floor(c / 2), r = l + (c % 2);
    const centre = c % 2 ? `the gap between index ${l} and ${r}` : `the letter \`${s[l]}\` at index ${l}`;
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
    const len = r - l - 1;
    if (len > best[1]) best = [l + 1, len];
    frames.push({ say: `Center: ${centre}. ${len ? `Grow while both ends match: we get \`${s.slice(l + 1, r)}\`.` : 'The two letters differ, so there is no palindrome here.'}`, rows: rows({ hl: range(len).map(i => l + 1 + i), ptr: { L: l, R: r } }) });
  }
  frames.push({ say: `All ${2 * s.length - 1} centers are done. The longest palindrome is \`${s.slice(best[0], best[0] + best[1])}\`.`, rows: rows({ done: range(best[1]).map(i => best[0] + i) }) });
  return { title: 'Longest palindrome in "cabbad" (L and R are the first ends that fail)', frames };
}

module.exports = {
  concept: {
    text: [
      "Dynamic programming (DP) means: solve small versions of a problem first, save each answer, and build bigger answers from the saved ones. A saved version of the problem is called a state. “1-D” means one number is enough to name a state, such as the step you are standing on.",
      "Start with recursion, a function that calls itself on smaller inputs. In DP problems it often asks the same question many times. Saving the answer turns that repeated work into a single lookup.",
      "There are two styles. Memoization keeps the recursion and remembers each result. A table, often named `dp`, is filled by a loop from the smallest state upward. The rule that computes one entry from earlier ones is called the recurrence."
    ],
    fig: conceptFig()
  },
  intro: "The brute-force recursion for these problems asks the same question again and again. Say in one sentence what a state means, such as “the best answer using the first `i` items”. Then compute each state once from earlier states. The patterns differ in what a state means and which earlier states it reads.",
  patterns: [
    {
      name: "Count ways: look back a fixed distance",
      idea: "You want the number of different ways to get to the end. Look at the very last move: it could only have started from one or two places just before. Add up the number of ways to reach those places. Do this from the start toward the end.",
      fig: decodeFig(),
      when: "“How many ways to reach step n”, “how many ways to decode this string”, “count the valid splits”. Each step comes from one or two fixed earlier positions.",
      why: "Every way to reach position `i` ends with exactly one last move, so adding the counts of the starting points counts each way once. Each earlier count is reused. That turns an exponential recursion into a loop of n steps. If you only need the last two or three values, three variables replace the array.",
      how: [
        "Say it: `dp[i]` is the number of ways to cover the first `i` items. Set `dp[0] = 1`, one way to cover nothing.",
        "Add each legal last move: `dp[i] += dp[i - 1]` if a single step is valid, `dp[i] += dp[i - 2]` if a double step is valid.",
        "Return `dp[n]`. If you only look back a fixed distance, keep just those variables."
      ],
      watch: "Check that each move is valid, not only the base cases (the smallest inputs). In Decode Ways, `'0'` alone is invalid, `\"06\"` is not 6, and two digits must be between 10 and 26. Counts can overflow `int`, so look for a modulus in the statement or use `long long`. Handle `n = 0` and `n = 1` explicitly.",
      cost: "O(n) time, O(1) space after rolling",
      problems: ["climbing-stairs", "n-th-tribonacci-number", "decode-ways", "count-ways-to-build-good-strings", "check-if-there-is-a-valid-partition-for-the-array"]
    },
    {
      name: "Take it or skip it",
      idea: "Walk along a line of items. At each one you have two choices: use it or leave it. Using it rules out its neighbour. Remember the best total for both choices, then move to the next item.",
      fig: robFig(),
      code: "Take it or skip it, in O(1) space",
      when: "You choose items in a line, and choosing one blocks its neighbours or a range ahead. Examples: “house robber”, “houses in a circle”, “earn points but skip the next elements”, “pick rides without overlap”.",
      why: "A prefix is the first few items. The best answer for a prefix either skips its last item or takes it. Skipping keeps the best of the shorter prefix. Taking adds the value to the best total that allows it. Only the last step or two matters, so constant space is enough.",
      how: [
        "Keep `skip` and `take`: the best totals with the last item unused or used.",
        "For each item, the new `skip` is `max(skip, take)` and the new `take` is the old `skip` plus the item value.",
        "Return `max(skip, take)`. For a circle, run it twice (without the first house, then without the last) and take the larger."
      ],
      watch: "Both new values must come from the old ones, so update in the right order or use `std::exchange` as in the code. If taking an item blocks more than one step (“skip the next `k` questions”), go backward from the end: `dp[i] = max(dp[i + 1], value + dp[i + k + 1])`. Delete and Earn becomes House Robber after you add up the points for each value.",
      cost: "O(n) time, O(1) space",
      problems: ["house-robber", "house-robber-ii", "delete-and-earn", "solving-questions-with-brainpower", "maximum-earnings-from-taxi"]
    },
    {
      name: "Track the min as well as the max",
      idea: "You want the best unbroken run of numbers. For each position, remember the largest and the smallest result of a run that ends there. The smallest matters because a negative number can flip it into the largest. Then check whether the new largest beats the best so far.",
      fig: productFig(),
      code: "Track the min as well as the max",
      when: "You want the best subarray (a contiguous slice of the array), and a sign change can flip which value is best. Examples: “maximum product subarray”, “maximum sum subarray”, “maximum circular subarray”.",
      why: "A run ending at `i` is either `x` alone or `x` added on to a run ending at `i - 1`. Multiplying by a negative number swaps large and small, so the old smallest can produce the new largest. Keeping both covers every case. For sums, the maximum alone is enough (Kadane's algorithm).",
      how: [
        "Let `hi` and `lo` be the largest and smallest results for a subarray ending at the current item.",
        "For a new item `x`, take the max and min of `x`, `lo * x` and `hi * x`. For sums, `hi = max(x, hi + x)`.",
        "Update the global answer with `hi` at every step."
      ],
      watch: "Compute the new `hi` and `lo` from the old pair together, which is why the code uses `std::minmax` with both old values. A zero resets both, and the choice “`x` alone” handles the restart. For the circular sum, take the larger of the best normal subarray and the total minus the smallest subarray. An all-negative array is a special case.",
      cost: "O(n) time, O(1) space",
      problems: ["maximum-product-subarray", "maximum-subarray", "maximum-sum-circular-subarray"]
    },
    {
      name: "Longest increasing subsequence",
      idea: "A subsequence keeps the original order but may skip elements. You want the longest one that keeps going up. The trick: for each length, remember only the smallest number that such a chain can end with. A small ending is the easiest to extend.",
      fig: lisFig(),
      code: "Longest increasing subsequence in O(n log n)",
      when: "You want the longest chain under an ordering, and the chain need not be adjacent. Examples: “longest increasing subsequence”, “how many longest ones”, “stack boxes sorted by size”, “best team with no conflicts”.",
      why: "The simple state is `dp[i]`, the best chain that ends at `i`, found by checking all earlier `j` with `a[j] < a[i]`. That is O(n²). The faster version keeps `tails[k]`, the smallest end value of any increasing chain of length `k + 1`. `tails` stays sorted, so binary search finds where each value goes.",
      how: [
        "O(n²): `dp[i] = 1 + max(dp[j])` over `j < i` with `a[j] < a[i]`, or 1 if there is none. The answer is the maximum of `dp`.",
        "O(n log n): for each `x`, find the first element in `tails` that is `>= x` with `std::lower_bound`. Replace it, or append `x` if there is none.",
        "The size of `tails` is the length. If you need the length at each position, use the index of the written slot plus one."
      ],
      watch: "Use `std::lower_bound` for a strictly increasing chain and `std::upper_bound` for a non-decreasing one. `tails` is not itself a real subsequence, only its length means something. Counting the longest chains needs the O(n²) form with a count array. When there is a second condition, sort first, as in Best Team with no Conflicts.",
      cost: "O(n log n) time, O(n) space; O(n²) for the plain version",
      problems: ["longest-increasing-subsequence", "number-of-longest-increasing-subsequence", "best-team-with-no-conflicts", "find-the-longest-valid-obstacle-course-at-each-position"]
    },
    {
      name: "Which positions can I reach?",
      idea: "The question is yes or no: can you get all the way to the end? Mark every position you can get to. Start at position 0, and from each marked position mark wherever one legal move lands. At the end, check whether the last position is marked.",
      fig: wordFig(),
      code: "Which positions can I reach?",
      when: "A yes or no question about splitting or reaching: “can the string be cut into dictionary words”, “can you reach the last index”, “is there a valid partition”.",
      why: "A prefix can be built if a shorter buildable prefix is followed by one legal piece. So `ok[i]` depends only on earlier `ok` values, and each of the n + 1 states is computed once. Plain recursion without memory tries the same suffix many times and is exponential.",
      how: [
        "Say it: `ok[i]` is true if the first `i` characters (or positions) can be built. Set `ok[0] = true`.",
        "From every `i` where `ok[i]` is true, try each legal piece of length `len` and set `ok[i + len] = true`. Or go the other way and check the pieces that end at `i`.",
        "Return `ok[n]`."
      ],
      watch: "Limit the piece length to the longest dictionary word, or you do O(n²) substring lookups. Do not build a new `std::string` for each candidate: a `std::string_view` with a set that uses `std::less<>` avoids the allocation. For Jump Game, a greedy “farthest reachable index” is simpler, but the DP shows the idea.",
      cost: "O(n · maxLen) lookups, O(n) space",
      problems: ["word-break", "concatenated-words", "jump-game", "jump-game-vii"]
    },
    {
      name: "Min or count with coin-style choices",
      idea: "You must build a target number out of pieces, such as coins. Solve every smaller amount first. For each amount, try each piece as the last one used. What is left over is a smaller amount you have already solved.",
      fig: coinFig(),
      when: "A target amount is built from reusable or single-use items: “fewest coins for an amount”, “number of ways to make the sum”, “perfect squares”, “can the array be split into two equal sums”.",
      why: "Removing the last item leaves a smaller amount, which is the same problem again. So a minimum is the best of `dp[a - item] + 1` over the items that fit. Each amount is solved once, which turns a branching recursion into O(amount · items).",
      how: [
        "Say it: `dp[a]` is the fewest items (or the number of ways) to make exactly `a`. Set `dp[0] = 0` for a minimum or `1` for a count.",
        "For each amount `a` from 1 to the target, try each item `c <= a` and combine with `dp[a - c]`.",
        "Return `dp[target]`. If it still holds the starting “impossible” value, report that."
      ],
      watch: "Mark “impossible” with something like `amount + 1`, not `INT_MAX`, which overflows when you add 1. For counting, loop order matters: items outside counts combinations (order ignored), amounts outside counts ordered sequences (Combination Sum IV). If each item can be used only once, loop over items outside and amounts downward.",
      cost: "O(amount · items) time, O(amount) space",
      problems: ["coin-change", "perfect-squares", "combination-sum-iv", "coin-change-ii", "partition-equal-subset-sum", "integer-break"]
    },
    {
      name: "Expand around a center",
      idea: "A palindrome reads the same forward and backward, so it is a mirror around its middle. Pick each possible middle. Step outward one letter on both sides for as long as the two letters match.",
      fig: centerFig(),
      when: "The question is about palindromic substrings (unbroken pieces of a string): “longest palindromic substring”, “count the palindromic substrings”.",
      why: "Every palindrome has a center, either a letter or the gap between two letters. Growing from all 2n - 1 centers therefore finds every palindrome. Each center grows at most about n/2 steps, so the total is O(n²) time with O(1) space. A 2-D DP table takes the same time but O(n²) space.",
      how: [
        "For each `i`, expand from `(i, i)` for odd lengths and from `(i, i + 1)` for even lengths.",
        "While both ends are in range and equal, move them outward. Each step is a palindrome, so count it or update the longest.",
        "Return the best range, or the count."
      ],
      watch: "Try both odd and even centers, or you miss every even-length palindrome. Keep the start index and length, and call `substr` once at the end. Manacher's algorithm does it in O(n), but it is rarely expected.",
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
