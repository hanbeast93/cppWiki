// Patterns tab for Two Pointers. See patterns/README.md for the format.
// Figures are built by running each algorithm, so the pictures match the code.
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

function reverseFig() {
  const a = [1, 2, 3, 4, 5], frames = [];
  let l = 0, r = a.length - 1;
  const frame = (say, extra) => frames.push({ say, rows: [{ type: "array", v: [...a], index: true, ptr: { l, r }, ...extra }] });
  frame("Two pointers are just two indices. Here `l` starts at the left end and `r` at the right end.", { hl: [l, r] });
  while (l < r) {
    [a[l], a[r]] = [a[r], a[l]];
    frame("Swap the values at `l` and `r`. These two boxes are now finished.", { done: [...range(0, l + 1), ...range(r, a.length)] });
    l++; r--;
    frame(l < r ? "Move both pointers one step inward." : "The pointers meet, so the array is reversed. Only two swaps were needed.", l < r ? { hl: [l, r], done: [...range(0, l), ...range(r + 1, a.length)] } : { done: range(0, a.length) });
  }
  return { title: "Reversing [1, 2, 3, 4, 5] with two pointers", frames };
}

function squeezeFig() {
  const a = [1, 3, 4, 6, 8, 11], target = 10, frames = [];
  let l = 0, r = a.length - 1;
  while (l < r) {
    const sum = a[l] + a[r], hit = sum === target;
    frames.push({ say: a[l] + " + " + a[r] + " = " + sum + (hit ? ". That is the target." : sum < target ? ", too small. Even the largest partner is not enough for " + a[l] + ", so move `l` right." : ", too big. Even the smallest partner is too much for " + a[r] + ", so move `r` left."), rows: [
      { type: "array", v: a, ptr: { l, r }, [hit ? "done" : "hl"]: [l, r], dim: [...range(0, l), ...range(r + 1, a.length)] }] });
    if (hit) break;
    if (sum < target) l++; else r--;
  }
  return { title: "Two Sum II on [1, 3, 4, 6, 8, 11] with target 10", frames };
}

function writerFig() {
  const a = [1, 1, 2, 2, 2, 3], frames = [];
  let write = 0;
  const frame = (say, r) => frames.push({ say, rows: [
    { type: "array", v: [...a], ptr: r < a.length ? { w: write, r } : { w: write }, done: range(0, write), ...(r < a.length ? { hl: [r] } : {}) }] });
  for (let r = 0; r < a.length; r++) {
    const x = a[r];
    if (write === 0 || x !== a[write - 1]) {
      const at = write;
      a[write++] = x;
      frame("The reader finds a new value, " + x + ". The writer copies it to index " + at + " and steps forward.", r);
    } else frame("The reader sees " + x + " again. It is already kept, so only the reader moves on.", r);
  }
  frames.push({ say: "The first " + write + " boxes are the answer. Whatever is behind them is leftover.", rows: [
    { type: "array", v: [...a], ptr: { w: write }, done: range(0, write), dim: range(write, a.length) }] });
  return { title: "Remove duplicates from [1, 1, 2, 2, 2, 3] in place", frames };
}

function waterFig() {
  const h = [3, 7, 2, 5, 4, 6], frames = [];
  let l = 0, r = h.length - 1, best = 0;
  while (l < r) {
    const area = (r - l) * Math.min(h[l], h[r]);
    best = Math.max(best, area);
    const move = h[l] < h[r] ? "l" : "r";
    frames.push({ say: "Width " + (r - l) + " times height " + Math.min(h[l], h[r]) + " = " + area + ". The wall at `" + move + "` is the shorter one, so move it.", rows: [
      { type: "array", label: "wall heights", v: h, ptr: { l, r }, hl: [l, r], hl2: [move === "l" ? l : r], dim: [...range(0, l), ...range(r + 1, h.length)] },
      { type: "text", text: "best area = " + best }] });
    if (move === "l") l++; else r--;
  }
  frames.push({ say: "The pointers meet. The best area is " + best + ".", rows: [
    { type: "array", label: "wall heights", v: h, ptr: { l, r }, dim: range(0, h.length) },
    { type: "text", text: "best area = " + best }] });
  // hl2 wins over hl only if it is not also listed there
  for (const f of frames) if (f.rows[0].hl) f.rows[0].hl = f.rows[0].hl.filter(i => !f.rows[0].hl2.includes(i));
  return { title: "Container With Most Water on heights [3, 7, 2, 5, 4, 6]", frames };
}

function threeSumFig() {
  const a = [-4, -1, -1, 0, 1, 2], found = [], frames = [];
  for (let i = 0; i < a.length - 2; i++) {
    let l = i + 1, r = a.length - 1;
    const frame = (say, state = "hl") => frames.push({ say, rows: [
      { type: "array", label: "sorted", v: a, ptr: l < r ? { i, l, r } : { i }, hl2: [i], ...(l < r ? { [state]: [l, r] } : {}), dim: range(0, i) },
      { type: "set", label: "triplets", v: found.map(t => "[" + t.join(", ") + "]") }] });
    if (i > 0 && a[i] === a[i - 1]) { l = r = i; frame("The anchor " + a[i] + " is the same as the previous one. Skip it."); continue; }
    if (a[i] > 0) break;
    if (i === 0) { frame("Anchor " + a[i] + ": even the two largest values give only " + (a[i] + a[a.length - 2] + a[a.length - 1]) + ". No match."); continue; }
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum === 0) {
        found.push([a[i], a[l], a[r]]);
        frame(a[i] + " + " + a[l] + " + " + a[r] + " = 0. Record it, then move both pointers.", "done");
        l++; r--;
        while (l < r && a[l] === a[l - 1]) l++;
      } else {
        frame("The sum is " + sum + ". Move `" + (sum < 0 ? "l" : "r") + "`.");
        if (sum < 0) l++; else r--;
      }
    }
  }
  return { title: "3Sum on the sorted array [-4, -1, -1, 0, 1, 2]", frames };
}

function flagFig() {
  const a = [2, 0, 2, 1, 1, 0], frames = [];
  let lo = 0, mid = 0, hi = a.length - 1;
  const frame = say => frames.push({ say, rows: [{ type: "array", v: [...a], ptr: { lo, mid, hi }, done: [...range(0, lo), ...range(hi + 1, a.length)], hl2: range(lo, mid), ...(mid <= hi ? { hl: [mid] } : {}) }] });
  frame("Goal: all 0s on the left, 1s in the middle, 2s on the right. `mid` looks at one value at a time.");
  while (mid <= hi) {
    let say;
    if (a[mid] === 0) { [a[lo], a[mid]] = [a[mid], a[lo]]; lo++; mid++; say = "`mid` saw a 0: swap it down to `lo`, then advance both."; }
    else if (a[mid] === 1) { mid++; say = "`mid` saw a 1: it belongs in the middle, so just advance."; }
    else { [a[mid], a[hi]] = [a[hi], a[mid]]; hi--; say = "`mid` saw a 2: swap it to `hi` and move `hi` left. `mid` stays, to check the new value."; }
    frame(say);
  }
  frames[frames.length - 1].say += " Nothing is left unchecked.";
  return { title: "Sort Colors on [2, 0, 2, 1, 1, 0]", frames };
}

function mergeFig() {
  const a = [1, 4, 7, "", "", ""], b = [2, 5, 6], frames = [];
  let i = 2, j = b.length - 1, w = a.length - 1;
  const frame = (say, extra = {}) => frames.push({ say, rows: [
    { type: "array", label: "first array, with room at the end", v: [...a], ptr: w >= 0 ? { i, w } : { i }, done: range(w + 1, a.length), ...extra },
    { type: "array", label: "second array", v: b, ptr: { j }, dim: range(j + 1, b.length) }] });
  frame("Start at the last real value of each array. `w` is the last free box.");
  while (j >= 0) {
    const fromA = i >= 0 && a[i] > b[j], x = fromA ? a[i] : b[j];
    a[w] = x;
    if (fromA) i--; else j--;
    w--;
    frame(x + " is the larger of the two, so write it at the back and step left.");
  }
  frames[frames.length - 1].say = "2 goes in last and the second array is used up. The 1 left in the first is already in place.";
  frames[frames.length - 1].rows[0].done = range(0, a.length);
  return { title: "Merge [1, 4, 7] and [2, 5, 6] from the back", frames };
}

module.exports = {
  concept: {
    text: [
      "A pointer here is not a C++ memory address. It is just an index, a note that says “I am looking at this box”. Two pointers means keeping two such notes and moving them by simple rules.",
      "Checking every pair of elements with two nested loops takes about n²/2 steps. With two pointers, each one only moves forward in its own direction, so together they take at most about n steps.",
      "The pointers can start at opposite ends and walk toward each other, like two people closing a gap. Or both can start on the left, one running ahead of the other."
    ],
    fig: reverseFig()
  },
  intro: "Two-pointer problems replace a nested loop over pairs with two indices that each move in one direction only, so there are O(n) moves in total. The patterns differ in how the pointers relate: they close in from opposite ends, follow each other, or split the array into regions. A pointer may only move when you can show that the candidates it skips cannot be the answer.",
  patterns: [
    {
      name: "Squeeze from both ends",
      idea: "In a sorted row, put one pointer on the smallest value and one on the largest. Look at the pair. It tells you which end is useless, so you step that pointer inward.",
      fig: squeezeFig(),
      code: "Squeeze from both ends",
      when: "The input is sorted (or you may sort it) and the question is about a pair, or about a sequence that must read the same from both ends. Typical wording: “two numbers that add up to target in a sorted array”, “is it a palindrome”, “at most two people per boat”.",
      why: "If `a[l] + a[r]` is too small, `a[l]` is too small with every remaining partner, so raise `l`. If it is too big, `a[r]` is too big with every remaining partner, so lower `r`. Each comparison discards one element: at most n - 1 steps instead of n²/2 pairs.",
      how: [
        "Set `l = 0` and `r = n - 1`.",
        "Compare the pair, or the two characters, and decide which side is ruled out.",
        "Move that pointer inward and repeat while `l < r`.",
        "For palindrome variants, skip characters that don't count (non-alphanumeric) before each comparison, and bounds-check inside those skip loops."
      ],
      watch: "The input must really be sorted, or the discard argument is false. Use `l < r` when the pointers must name two different elements, and `l <= r` only if one element may stand alone. For Valid Palindrome II, on the first mismatch try skipping `l` or skipping `r`, and check the rest of the range with the plain version. That is still O(n), because you branch only once.",
      cost: "O(n) time after sorting, O(1) space",
      problems: ["two-sum-ii-input-array-is-sorted", "valid-palindrome", "valid-palindrome-ii", "reverse-string", "boats-to-save-people"]
    },
    {
      name: "Slow writer, fast reader",
      idea: "You clean up an array inside the same array. One pointer reads every value. The other marks where the next value you keep should be written, and it only moves when you keep one.",
      fig: writerFig(),
      code: "Slow writer, fast reader",
      when: "You must rewrite an array or string in place with O(1) extra space: remove a value, remove duplicates, move zeros to the end, compress runs. The output is a filtered or transformed copy of the input, and you return its new length.",
      why: "The reader `r` visits every input element once. The writer `w` marks where the next output element goes, and `w <= r` always holds. So `w` never overwrites something the reader has not yet looked at. Everything before `w` is the finished answer.",
      how: [
        "Start with `w = 0` and loop `r` over the whole input.",
        "If `a[r]` belongs in the output, write `a[w++] = a[r]`.",
        "After the loop, `w` is the new length. Shrink the container if the problem wants it, with `erase(begin() + w, end())`.",
        "For “keep at most 2 copies” compare with `a[w - 2]` instead of `a[w - 1]`."
      ],
      watch: "When the input is sorted, compare the candidate with the last element written (`a[w - 1]`), not with `a[r - 1]`. For Move Zeroes you must still fill the tail with zeros, or swap instead of copy. In String Compression the written count digits can take several characters, so check that the writer cannot pass the reader.",
      cost: "O(n) time, O(1) space",
      problems: ["move-zeroes", "remove-duplicates-from-sorted-array", "remove-duplicates-from-sorted-array-ii", "string-compression"]
    },
    {
      name: "Move the side that limits you",
      idea: "Two walls hold water, and the shorter one decides how high the water can stand. Start with the widest pair. Then give up on the shorter wall and try the next one inward.",
      fig: waterFig(),
      code: "Move the side that limits you",
      when: "A value is bounded by the smaller of two ends, and you want the best over all pairs. Container With Most Water (area = width times the shorter wall) and Trapping Rain Water (water level = the smaller of the maximums on both sides) are the classic cases.",
      why: "The area of a pair is `min(h[l], h[r]) * (r - l)`. Keeping the shorter wall and moving the other makes the width smaller, and the height cannot grow past the shorter wall. So the shorter wall has no better partner left, and you can drop it. In Trapping Rain Water, the side with the smaller maximum so far already knows its water level, because the other side is at least as high.",
      how: [
        "Place the pointers at both ends and track the quantity you need (best area, `leftMax`, `rightMax`).",
        "Compute the answer for the pair, or for the limiting side.",
        "Move the pointer on the limiting (shorter or lower) side inward.",
        "Stop when the pointers meet."
      ],
      watch: "Moving the wrong side is a correct-looking bug that only shows on some inputs, so state the argument out loud. When heights are equal, moving either side is fine. In Trapping Rain Water, update the maximum before adding water at that index, so a negative contribution cannot happen. Use `long long` for areas if heights and widths can both reach 10^5 or more.",
      cost: "O(n) time, O(1) space",
      problems: ["container-with-most-water", "trapping-rain-water", "number-of-subsequences-that-satisfy-the-given-sum-condition"]
    },
    {
      name: "Fix one element, squeeze the rest",
      idea: "Looking for three numbers is hard, but looking for two is easy. Pick the first number, then search the rest of the sorted array for the other two with a squeeze. Repeat for each choice of first number.",
      fig: threeSumFig(),
      when: "You need triplets or quadruplets with a given sum, with no repeated tuples in the answer. Wording: “find all unique triplets that sum to zero”, “four numbers that add up to target”.",
      why: "Fixing one element reduces 3Sum to many Two Sum problems on a sorted range, each solved in O(n) by squeezing. That gives O(n²) instead of O(n³). 4Sum fixes two elements and gives O(n³). Sorting also puts equal values next to each other, so duplicates can be skipped rather than filtered with a set.",
      how: [
        "Sort the array.",
        "Loop `i` over the anchor, skipping a value equal to the previous anchor.",
        "Squeeze `l = i + 1` and `r = n - 1` toward the target `-a[i]`.",
        "On a match, record the tuple, move both pointers, and skip over copies of the value just used."
      ],
      watch: "Skip duplicates after recording a match, not before, or tuples such as `[-1, -1, 2]` are lost. Compare the anchor with `a[i - 1]`, not `a[i + 1]`, for the same reason. In 4Sum the partial sums can overflow `int`, so use `long long`. If the answer needs the original indices, sorting destroys them, and a hash map is the better tool.",
      cost: "O(n²) time for 3Sum, O(n³) for 4Sum, O(1) extra space beyond sorting",
      problems: ["3sum", "4sum", "two-sum-ii-input-array-is-sorted"]
    },
    {
      name: "Partition with three pointers",
      idea: "You sort items of three kinds in one walk, like dealing cards into a left, middle and right pile inside one array. Each card you pick up is swapped toward the end it belongs to.",
      fig: flagFig(),
      when: "Elements fall into a few categories and you must group them in place in one pass: colors 0, 1, 2, “negatives first”, or anything smaller than a pivot on the left and larger on the right. This is the Dutch national flag problem.",
      why: "The pointers split the array into four zones: low values, middle values, not yet looked at, and high values. Each step sorts exactly one unknown element, so the unknown zone always shrinks. That gives one pass and no counting array.",
      how: [
        "Keep `lo = 0`, `mid = 0` and `hi = n - 1`. The zone `[mid, hi]` is unclassified.",
        "If `a[mid]` is the low value, swap it with `a[lo]` and advance both `lo` and `mid`.",
        "If it is the middle value, just advance `mid`.",
        "If it is the high value, swap it with `a[hi]` and decrement `hi` only."
      ],
      watch: "After swapping with `hi`, do not advance `mid`: the element that arrived from the right has not been looked at yet. Loop while `mid <= hi`, not `mid < hi`, or the last unknown element is skipped. A two-pass counting sort is also acceptable if the interviewer does not ask for one pass.",
      cost: "O(n) time, O(1) space",
      problems: ["sort-colors", "move-zeroes"]
    },
    {
      name: "Merge two sequences, filling from the back",
      idea: "You combine two sorted rows into one. Take the bigger of the two last values and place it in the last free spot, then repeat moving left. Filling from the back means you never cover a value you still need.",
      fig: mergeFig(),
      when: "Two sorted inputs must be combined, or a transformation of a sorted array (such as squaring) has to come out sorted again. A destination with spare room at its end, as in Merge Sorted Array, is a strong hint.",
      why: "Merging from the front would overwrite elements you have not read. From the back, the write position is always at or to the right of the unread values. For squares of a sorted array, the largest square is at one of the two ends, so squeeze from both ends and fill the output from the back.",
      how: [
        "Put one pointer at the last real element of each input, and the write index at the last slot of the output.",
        "Compare the two candidates, write the larger at the write index, and move that pointer and the write index back.",
        "When one input runs out, copy the rest of the other. If it was the destination's own input, the rest is already in place."
      ],
      watch: "Use signed indices for the pointers, since an unsigned `i` that is decremented past 0 wraps around. In Merge Sorted Array only the second input needs copying when the first runs out first. When merging two interval lists with a pointer per list, advance the one that ends first.",
      cost: "O(n + m) time, O(1) extra space (O(n) for the new output in Squares of a Sorted Array)",
      problems: ["merge-sorted-array", "squares-of-a-sorted-array", "interval-list-intersections", "merge-strings-alternately"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["two-sum-ii-input-array-is-sorted", "container-with-most-water", "boats-to-save-people"],
    ["valid-palindrome", "reverse-string", "3sum"],
    ["two-sum", "number-of-subsequences-that-satisfy-the-given-sum-condition"],
    ["3sum", "4sum"]
  ]
};
