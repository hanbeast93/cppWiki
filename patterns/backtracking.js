// Patterns tab for Backtracking. See patterns/README.md for the format.
// Figure builders: each one runs the search and records a frame as it goes.
const list = a => '[' + a.join(', ') + ']';
const chips = (label, v, extra) => ({ type: 'set', label, v: [...v], ...extra });

function conceptFig() {
  const a = [1, 2], frames = [], path = [], out = [], done = [];
  const nodes = [[300, 30, '·'], [160, 120, '1'], [440, 120, '–'], [90, 220, '2'], [230, 220, '–'], [370, 220, '2'], [510, 220, '–']];
  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
  const push = (at, say) => frames.push({ say, rows: [
    { type: 'graph', label: 'tree of choices: left takes the number, right leaves it', nodes, edges, hl: [at], done: done.filter(x => x !== at), hlEdges: edges.map((_, i) => i).filter(i => onWay(edges[i][1], at)) },
    { type: 'stack', label: 'path (what we have chosen)', v: [...path] },
    chips('answers', out)] });
  const onWay = (child, at) => { for (let n = at; n; n = (n - 1) >> 1) if (n === child) return true; return false; };
  const go = (i, at) => {
    if (i === a.length) { out.push(list(path)); push(at, `Every number has been decided. Record a copy of ${list(path)}.`); done.push(at); return; }
    path.push(a[i]);
    push(2 * at + 1, `Choose: take ${a[i]}.`);
    go(i + 1, 2 * at + 1);
    path.pop();
    push(2 * at + 2, `Undo ${a[i]} (go back up), then try the other choice: leave ${a[i]} out.`);
    go(i + 1, 2 * at + 2);
  };
  push(0, 'Start with nothing chosen. We want every subset of `[1, 2]`.');
  go(0, 0);
  return { title: 'All subsets of [1, 2]: choose, explore, un-choose', frames };
}

function subsetsFig(a, title, skip) {
  const frames = [], path = [], out = [];
  const push = (i, say, extra) => frames.push({ say, rows: [
    { type: 'array', label: 'a (sorted)', v: a, index: true, ...(i < 0 ? {} : { hl: [i] }), ...extra },
    { type: 'stack', label: 'path', v: [...path] },
    chips('answers', out, out.length ? { hl: [out.length - 1] } : {})] });
  const go = (start, last) => {
    out.push(list(path));
    push(last, path.length ? `Take ${a[last]} (index ${last}). Record ${list(path)}. The next choice starts at index ${start}.` : 'Record the empty set. Choices start at index 0.');
    for (let i = start; i < a.length; i++) {
      if (skip && i > start && a[i] === a[i - 1]) {
        push(i, `With path ${list(path)}, index ${i} holds ${a[i]}, the same value just tried at index ${i - 1}. Skip it, or we repeat the same sets.`, { hl: [], dim: [i] });
        continue;
      }
      path.push(a[i]);
      go(i + 1, i);
      path.pop();
    }
  };
  go(0, -1);
  return { title, frames };
}

function permFig() {
  const a = [1, 2, 3], frames = [], out = [];
  const push = (say, k, hl) => frames.push({ say, rows: [
    { type: 'array', label: 'a (left of k is fixed)', v: [...a], index: true, ptr: { k }, done: [...Array(k).keys()], hl },
    chips('answers', out)] });
  const go = k => {
    if (k === a.length) { out.push(a.join('')); push(`All positions are fixed. Record ${list(a)}.`, k, []); return; }
    for (let i = k; i < a.length; i++) {
      [a[k], a[i]] = [a[i], a[k]];
      if (k === 0) push(i === 0 ? 'Position 0: keep 1 there.' : `Position 0: swap index 0 and ${i}, so ${a[0]} goes first. (The earlier swaps were undone.)`, 1, [0]);
      go(k + 1);
      [a[k], a[i]] = [a[i], a[k]];
    }
  };
  push('Start. Choose which number goes in position 0.', 0, []);
  go(0);
  push('Every swap has been undone, so the array is back to its start. 3! = 6 orderings.', 0, []);
  return { title: 'All permutations of [1, 2, 3] by swapping', frames };
}

function wordFig() {
  const b = [['A', 'B', 'C'], ['B', 'X', 'X']], word = 'ABC', frames = [], path = [];
  const push = (say, extra) => frames.push({ say, rows: [
    { type: 'grid', label: 'board (# = used on this path)', v: b.map(r => [...r]), hl: [...path], ...extra },
    { type: 'text', text: `matched: "${word.slice(0, path.length)}" of "${word}"` }] });
  const go = (r, c, k) => {
    if (k === word.length) return true;
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] !== word[k]) return false;
    const saved = b[r][c]; b[r][c] = '#'; path.push([r, c]);
    push(`Row ${r}, column ${c} is \`${saved}\`, letter ${k + 1} of the word. Mark it.`);
    const ok = k + 1 === word.length || go(r + 1, c, k + 1) || go(r - 1, c, k + 1) || go(r, c + 1, k + 1) || go(r, c - 1, k + 1);
    path.pop(); b[r][c] = saved;
    if (!ok) push(`No neighbor of row ${r}, column ${c} is \`${word[k + 1]}\`. Dead end: unmark it and go back.`, { hl2: [[r, c]] });
    return ok;
  };
  push('Look for "ABC". Neighbors are tried in the order down, up, right, left.');
  go(0, 0, 0);
  push('All three letters matched, so the answer is true. The marks were removed on the way out.', { done: [[0, 0], [0, 1], [0, 2]] });
  return { title: 'Word Search for "ABC" on a 2 x 3 board', frames };
}

function queensFig() {
  const n = 4, cols = [], frames = [];
  const attacked = (r, c) => cols.some((q, i) => q === c || Math.abs(q - c) === r - i);
  const push = (say, row, extra) => {
    const v = [...Array(n)].map((_, r) => [...Array(n)].map((_, c) => cols[r] === c ? 'Q' : ''));
    const dim = [];
    if (row < n) for (let c = 0; c < n; c++) if (attacked(row, c)) dim.push([row, c]);
    frames.push({ say, rows: [{ type: 'grid', label: 'board (faded = attacked square in the next row)', v, dim, hl: cols.map((c, r) => [r, c]), ...extra }] });
  };
  const go = r => {
    if (r === n) return true;
    for (let c = 0; c < n; c++) {
      if (attacked(r, c)) continue;
      cols.push(c);
      push(`Row ${r}: put a queen in column ${c}.`, r + 1);
      if (go(r + 1)) return true;
      cols.pop();
    }
    push(`Row ${r} has no safe square left to try. Go back and move the queen in row ${r - 1}.`, r);
    return false;
  };
  push('Place one queen per row. No two may share a column or a diagonal.', 0);
  go(0);
  push('All 4 queens are placed. This is the first solution.', n, { hl: [], done: cols.map((c, r) => [r, c]) });
  return { title: 'N-Queens with n = 4, up to the first solution', frames };
}

function cutFig() {
  const s = 'aab', frames = [], path = [], out = [];
  const push = (say, lo, hi, state) => frames.push({ say, rows: [
    { type: 'array', label: 's', v: [...s], index: true, done: [...Array(lo).keys()], [state]: [...Array(hi - lo + 1).keys()].map(x => x + lo) },
    { type: 'stack', label: 'pieces so far', v: [...path] },
    chips('answers', out)] });
  const go = start => {
    if (start === s.length) { out.push(path.join(' | ')); push(`The whole string is used. Record ${path.join(' | ')}.`, s.length, s.length - 1, 'hl'); return; }
    for (let end = start; end < s.length; end++) {
      const piece = s.slice(start, end + 1);
      if (piece !== [...piece].reverse().join('')) { push(`"${piece}" is not a palindrome. Don't go deeper.`, start, end, 'dim'); continue; }
      path.push(piece);
      push(`Cut off "${piece}", a palindrome. Now split what is left.`, start, end, 'hl');
      go(end + 1);
      path.pop();
    }
  };
  go(0);
  return { title: 'Palindrome Partitioning of "aab"', frames };
}

function bucketFig() {
  const items = [6, 5, 3, 2, 2, 2], target = 10, sums = [0, 0], in_ = [[], []], frames = [];
  const push = (say, i, extra) => frames.push({ say, rows: [
    { type: 'array', label: 'items, largest first', v: items, done: [...Array(i).keys()], hl: i < items.length ? [i] : [] },
    { type: 'set', label: `buckets (each must reach ${target})`, v: sums.map((s, b) => `bucket ${b + 1}: ${in_[b].join(' + ') || '0'} = ${s}`), ...extra }] });
  const go = i => {
    if (i === items.length) return true;
    const seen = new Set(), x = items[i];
    for (let b = 0; b < sums.length; b++) {
      if (sums[b] + x > target || seen.has(sums[b])) continue;
      seen.add(sums[b]);
      sums[b] += x; in_[b].push(x);
      push(`Put ${x} in bucket ${b + 1}.`, i + 1, { hl: [b] });
      if (go(i + 1)) return true;
      sums[b] -= x; in_[b].pop();
    }
    push(`${x} has no bucket left to try. Go back and move an earlier item.`, i, {});
    return false;
  };
  push('Total is 20, so two buckets of 10 each.', 0, {});
  go(0);
  push('Every item is placed and both buckets hold 10.', items.length, { done: [0, 1] });
  return { title: 'Split [6, 5, 3, 2, 2, 2] into 2 groups of sum 10', frames };
}

module.exports = {
  concept: {
    text: [
      "Some problems ask for every possible answer: every subset, every ordering, every way to place pieces. You can't write one loop for that, because the number of nested loops would depend on the input size.",
      "Backtracking builds one answer a step at a time. At each step you choose something, explore everything that can follow by calling the same function again (recursion), then undo the choice and try the next one.",
      "Picture it as a tree. The top is the empty answer, each branch is one choice, and each path downward is a partial answer. The code walks this tree like a maze: go down a corridor, and when it ends, walk back to the last fork.",
    ],
    fig: conceptFig()
  },
  intro: "Backtracking problems ask for every arrangement that satisfies a rule, or for one that does. You build the answer one choice at a time, recurse, and undo the choice so the next one starts clean. The patterns differ in what a choice is (include an item, place it, take a step, make a cut) and in how you avoid duplicates and dead ends.",
  patterns: [
    {
      name: "Include or skip from a start index",
      idea: "Use this to list groups of items where order doesn't matter. Each call adds one more item to the group. To avoid building the same group twice, it only picks items that come after the last one picked. That position is the start index.",
      fig: subsetsFig([1, 2, 3], 'Subsets of [1, 2, 3] with a start index', false),
      when: "“Return all subsets”, “all combinations of k numbers”, “combinations that add up to the target”, “pick a subset that satisfies a rule”. The order of the chosen items does not matter, so `[1, 2]` and `[2, 1]` are the same answer.",
      why: "A `start` index means each recursive call may only choose items after the last chosen one. So every subset is built exactly once, with its indexes in increasing order. You never have to filter out reorderings of the same set.",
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
      idea: "The input has repeated values, such as two 2s. Choosing the first 2 or the second 2 at the same step gives identical results. Sort first so equal values are neighbors, then try each distinct value only once per step.",
      fig: subsetsFig([1, 2, 2], 'Subsets II on [1, 2, 2]', true),
      code: "Subsets, skipping duplicate choices",
      when: "The same shape as subsets or combinations, but the input contains repeated values and the answer must not contain the same set twice: “subsets II”, “combination sum II”, “permutations II”.",
      why: "Sorting puts equal values side by side. One call of the function picks the next item of the path; call that one depth. If the second of two equal values is picked first at some depth, it builds sets that the first one already built, so skip it. Equal values may still follow each other down one path, which is how `[1, 1, 2]` is built.",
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
      idea: "A permutation is one ordering of all the items. Fill the positions from left to right. For the current position, let each remaining item take a turn there by swapping it in, fill the rest, then swap it back.",
      fig: permFig(),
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
      idea: "You trace a path through a grid, one neighboring cell at a time, and may not step on a cell twice. Mark each cell as you step on it. When you step back off, remove the mark, so another path can use that cell.",
      fig: wordFig(),
      code: "Grid path: mark, recurse, unmark",
      when: "A path through a grid or graph must not reuse a cell, and you need to know whether one exists or to list all of them: “word search”, “unique paths that visit every cell”, “cover the room”.",
      why: "Which cells are used depends on the path you are on right now. Marking on entry and unmarking on exit keeps the marks equal to that path. A `visited` record that is never cleared would block cells that a different path could still use.",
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
      idea: "Put queens down one row at a time on a chess board. Before placing, check that no earlier queen attacks the square. Keep a short record of which columns and diagonals are taken, so the check is instant.",
      fig: queensFig(),
      code: "Constraint sets: N-Queens",
      when: "Items are placed one per row (or per step) under conflict rules: N-Queens, Sudoku, “place k pieces so none attack”. The test for a conflict must be fast because it runs at every node.",
      why: "Each queen blocks one column and two diagonals. A bit mask is a number whose bits each mean yes or no. Keeping the blocked lines in bit masks or boolean arrays makes the test O(1), with no scan of earlier rows. Stopping at the first conflict also skips every board below that choice (pruning).",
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
      idea: "You split a string into pieces. The choice at each step is where the next piece ends. Check that the piece is allowed, then split the rest of the string the same way.",
      fig: cutFig(),
      when: "The answer splits a string into pieces that must each be valid, or picks one option for each position: “palindrome partitioning”, “restore IP addresses”, “phone number letters”, “split into descending consecutive values”.",
      why: "After you fix the first piece, the rest is the same problem on a shorter suffix (the end of the string). Testing a piece before recursing drops a bad branch at its first bad piece.",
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
      idea: "You must deal items into a few groups that each reach the same total. Take one item at a time and try it in each group where it still fits. If a later item has nowhere to go, move an earlier one.",
      fig: bucketFig(),
      when: "Every item must go into one of k groups of a required size: “can the matchsticks form a square”, “partition into k equal-sum subsets”.",
      why: "The choice for each item is which bucket gets it, and a bucket takes it only if it still fits. Large items have the fewest places to go, so trying them first makes failures show up early. Without any pruning, the search tries about k^n assignments.",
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
