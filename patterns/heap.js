// Patterns tab for Heap / Priority Queue. See patterns/README.md for the format.
// Figure helpers: each one runs the algorithm and records a frame per step.
// A JS array kept sorted stands in for a heap: the first item is the top.
const asc = (a, b) => a - b, desc = (a, b) => b - a;

function conceptFig() {
  const h = [2, 5, 3, 9, 8], frames = [];
  const add = (say, hl = [], extra = {}) => frames.push({ say, rows: [
    { type: 'tree', v: Array.from({ length: 6 }, (_, i) => h[i] ?? null), hl, ...extra },
    { type: 'array', label: 'how it is stored', v: [...h], hl, index: true }] });
  add('A min-heap: every parent is less than or equal to its children, so the smallest value, 2, is at the top.');
  h.push(1);
  add('Push 1: put it in the next free spot at the bottom.', [h.length - 1]);
  for (let i = h.length - 1; i > 0;) {
    const p = (i - 1) >> 1; if (h[p] <= h[i]) break;
    const parent = h[p];
    [h[p], h[i]] = [h[i], h[p]]; i = p;
    add('1 is smaller than its parent ' + parent + ', so they swap.', [i]);
  }
  add('Pop takes the top, 1. To fill the hole, the last value moves to the top.', [0]);
  h[0] = h.pop();
  add('Now ' + h[0] + ' is on top, but it may be too big for that place.', [0]);
  for (let i = 0; 2 * i + 1 < h.length;) {
    let c = 2 * i + 1; if (c + 1 < h.length && h[c + 1] < h[c]) c++;
    if (h[i] <= h[c]) break;
    [h[i], h[c]] = [h[c], h[i]];
    add('Swap ' + h[c] + ' with its smaller child, ' + h[i] + '.', [c]);
    i = c;
  }
  add('The rule holds again, and the next smallest value, ' + h[0] + ', is on top. Each push or pop moved along one path only.', [], { done: [0] });
  return { title: 'Push 1, then pop, on a min-heap', frames };
}

function kBestFig() {
  const nums = [3, 2, 1, 5, 6, 4], k = 3, h = [], frames = [];
  const add = (i, say) => frames.push({ say, rows: [
    { type: 'array', label: 'numbers', v: nums, hl: [i] },
    { type: 'set', label: 'min-heap, top first', v: [...h], hl: [0] }] });
  nums.forEach((x, i) => {
    let say;
    if (h.length < k) { h.push(x); say = 'Room left: keep ' + x + '.'; }
    else if (x > h[0]) { say = x + ' beats the top ' + h[0] + ', the weakest keeper. Swap them.'; h[0] = x; }
    else say = x + ' does not beat the top ' + h[0] + '. Skip it.';
    h.sort(asc); add(i, say);
  });
  frames.at(-1).say += ' The 3rd largest is the top: ' + h[0] + '.';
  return { title: '3rd largest of 3, 2, 1, 5, 6, 4', frames };
}

function mergeFig() {
  const lists = [[1, 4, 7], [2, 5], [3, 6]], pos = lists.map(() => 0), out = [], frames = [];
  const heap = () => lists.map((l, k) => [l[pos[k]], k]).filter(e => e[0] !== undefined).sort((a, b) => a[0] - b[0]);
  const add = say => frames.push({ say, rows: [
    ...lists.map((l, k) => ({ type: 'array', label: 'list ' + 'ABC'[k], v: l, ptr: { head: pos[k] }, dim: l.map((_, i) => i).slice(0, pos[k]) })),
    { type: 'set', label: 'heap: one head per list, smallest first', v: heap().map(([x, k]) => x + ' from ' + 'ABC'[k]) },
    { type: 'array', label: 'output', v: [...out] }] });
  add('Put the first value of each list in the heap.');
  while (heap().length) {
    const [x, k] = heap()[0];
    out.push(x); pos[k]++;
    add('Pop ' + x + ' and output it. ' + (pos[k] < lists[k].length ? 'Push the next value from list ' + 'ABC'[k] + ', ' + lists[k][pos[k]] + '.' : 'List ' + 'ABC'[k] + ' is used up.'));
  }
  return { title: 'Merging 1,4,7 and 2,5 and 3,6', frames };
}

function medianFig() {
  const nums = [5, 2, 8, 1, 9], low = [], high = [], frames = [];
  nums.forEach((x, i) => {
    low.push(x); low.sort(desc);
    high.push(low.shift()); high.sort(asc);
    if (high.length > low.length) { low.push(high.shift()); low.sort(desc); }
    const med = low.length > high.length ? low[0] : (low[0] + high[0]) / 2;
    frames.push({ say: 'Add ' + x + ' and rebalance. ' + (low.length > high.length ? 'low has one extra, so the median is its top.' : 'The halves are equal in size, so average the two tops.'), rows: [
      { type: 'array', label: 'stream', v: nums, hl: [i], done: nums.map((_, j) => j).slice(0, i) },
      { type: 'set', label: 'low half (max-heap, top first)', v: [...low], hl: [0] },
      { type: 'set', label: 'high half (min-heap, top first)', v: [...high], hl2: high.length ? [0] : [] },
      { type: 'text', text: 'median = ' + med }] });
  });
  return { title: 'Running median of 5, 2, 8, 1, 9', frames };
}

function capitalFig() {
  const items = [[0, 1], [1, 2], [1, 3]], h = [], frames = [];
  let money = 0, next = 0, picks = 2;
  const add = (say, extra = {}) => frames.push({ say, rows: [
    { type: 'array', label: 'projects, sorted by money needed', v: items.map(([c, p]) => 'need ' + c + ', gain ' + p), dim: items.map((_, i) => i).slice(0, next), ...extra },
    { type: 'set', label: 'max-heap of unlocked gains', v: [...h] },
    { type: 'text', text: 'money = ' + money + ', picks left = ' + picks }] });
  add('Start with no money. You may do at most 2 projects.');
  while (picks) {
    const from = next;
    while (next < items.length && items[next][0] <= money) h.push(items[next++][1]);
    h.sort(desc);
    add('Push every project you can now afford: ' + (next - from) + ' new.');
    if (!h.length) break;
    const best = h.shift(); money += best; picks--;
    add('Pop the best gain, ' + best + '. Your money grows to ' + money + '.');
  }
  return { title: 'IPO: 2 picks, needs 0, 1, 1 and gains 1, 2, 3', frames };
}

function cooldownFig() {
  const n = 2, ready = [['A', 3], ['B', 3]], cooling = [], line = [], frames = [];
  let time = 0;
  const add = say => frames.push({ say, rows: [
    { type: 'set', label: 'ready (most copies left first)', v: ready.map(([c, k]) => c + ' × ' + k) },
    { type: 'queue', label: 'cooling (front on the left)', v: cooling.map(([c, k, at]) => c + ' × ' + k + ', ready at ' + at) },
    { type: 'array', label: 'schedule by time', v: [...line], index: true }] });
  add('Tasks A A A B B B. The same letter must wait 2 time units before running again.');
  while (ready.length || cooling.length) {
    let note = '';
    if (!ready.length && cooling[0][2] > time) { note = 'Nothing was ready, so the clock jumps to ' + cooling[0][2] + ' (idle). '; while (time < cooling[0][2]) { line.push('idle'); time++; } }
    while (cooling.length && cooling[0][2] <= time) { const [c, k] = cooling.shift(); ready.push([c, k]); }
    ready.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const [c, k] = ready.shift();
    line.push(c); time++;
    if (k > 1) cooling.push([c, k - 1, time + n]);
    add(note + 'Run ' + c + '. ' + (k > 1 ? (k - 1) + ' left, so it cools until time ' + (time + n) + '.' : 'That was its last copy.'));
  }
  frames.at(-1).say += ' Total time: ' + time + '.';
  return { title: 'Task Scheduler: AAABBB with cooldown 2', frames };
}

function stonesFig() {
  const h = [2, 7, 4, 1, 8, 1].sort(desc), frames = [];
  const add = (say, extra) => frames.push({ say, rows: [{ type: 'set', label: 'max-heap, top first', v: [...h], ...extra }] });
  add('Smash the two heaviest stones until at most one is left.', {});
  while (h.length > 1) {
    const a = h.shift(), b = h.shift();
    if (a !== b) { h.push(a - b); h.sort(desc); }
    add('Pop ' + a + ' and ' + b + '. ' + (a === b ? 'They are equal, so both vanish.' : 'Push back the difference, ' + (a - b) + '.'), {});
  }
  frames.at(-1).say += ' The last stone weighs ' + (h[0] ?? 0) + '.';
  return { title: 'Last Stone Weight: 2, 7, 4, 1, 8, 1', frames };
}

module.exports = {
  concept: {
    text: [
      "A heap is a container that always knows its smallest item (a min-heap) or its largest (a max-heap). You can add an item, or remove that top item, quickly, even when there are many items. In C++ it is called `std::priority_queue`.",
      "Think of an emergency room: the most urgent patient is seen next, whenever they arrived. The others wait, and nobody bothers to keep them fully in order.",
      "Inside, it is a binary tree (each node has up to two children) stored in a plain array. The one rule is that a parent comes before its children, so only the top is guaranteed to be the best."
    ],
    fig: conceptFig()
  },
  intro: "Heap problems repeatedly need the best item in a changing set: the largest so far, the next ready task, the smallest head of several lists. Looking at the top is O(1), and adding or removing is O(log n), so you never re-sort. The patterns differ in what the heap holds and what may leave it.",
  patterns: [
    {
      name: "Keep the k best with a size-k heap",
      idea: "To find the k largest, keep a shortlist of only k items. The smallest on the list is the one to beat, so keep it on top. A newcomer either replaces it or is ignored.",
      fig: kBestFig(),
      when: "“Kth largest”, “top k”, “k closest”, “k most frequent”, especially on a stream or when k is much smaller than n.",
      why: "You only ever need the k best seen so far. A heap of exactly k items keeps the weakest of them on top, so a new value either beats the top and replaces it, or is discarded. Each element costs O(log k), instead of O(log n) for a full sort or heap.",
      how: [
        "Pick the heap that keeps the weakest keeper on top. For k largest, that is a min-heap: `std::priority_queue<int, std::vector<int>, std::greater<>>`.",
        "Push each element. If the size exceeds k, pop the top.",
        "At the end, the top is the kth largest, and the heap holds the top k in no particular order."
      ],
      watch: "`std::priority_queue` is a max-heap by default, so the k largest need `std::greater<>`. For k closest points, compare squared distances and keep the farthest on top. If all the data fits in memory and you need one answer, `std::nth_element` is O(n) on average, so name it.",
      cost: "O(n log k) time, O(k) space",
      problems: ["kth-largest-element-in-a-stream", "kth-largest-element-in-an-array", "k-closest-points-to-origin", "top-k-frequent-elements", "find-the-kth-largest-integer-in-the-array"]
    },
    {
      name: "Merge k sorted sources",
      idea: "You have several lists, each already sorted, and want one sorted output. The next value must be at the front of one of them. Keep just those front values in a heap, take the smallest, and bring in the value behind it.",
      fig: mergeFig(),
      code: "Merge k sorted sources",
      when: "Several lists or streams are each sorted, and you need the combined order or the next smallest across all of them: “merge k sorted lists”, “the k most recent items from many users”, “smallest pair sums”.",
      why: "The heap holds exactly one candidate per source, so the smallest is on top. After popping it, the only new candidate is the next value from the same source. The heap never exceeds k items, so N items in total cost O(N log k).",
      how: [
        "Push the first element of every non-empty source, with enough information to find its successor (a node pointer, or list index and position).",
        "Pop the smallest, append it to the output, and push its successor if there is one.",
        "Stop when the heap is empty, or when you have produced as many items as were asked for."
      ],
      watch: "Skip empty sources when seeding the heap. The comparator must use `>` to put the smallest on top. Merging pairs of lists one after another costs O(N · k) in the worst case, which is what the heap avoids. In Design Twitter, you only need the newest 10 tweets, so stop after 10 pops.",
      cost: "O(N log k) time, O(k) space",
      problems: ["merge-k-sorted-lists", "design-twitter"]
    },
    {
      name: "Two heaps for a running median",
      idea: "The median is the middle value of the numbers in order. Split the numbers into a smaller half and a larger half, each in its own heap. The middle is then always at the two tops.",
      fig: medianFig(),
      code: "Two heaps for a running median",
      when: "A middle value or a split point must be read while data arrives: “median from a data stream”, “median of a sliding window”.",
      why: "The median depends only on the largest value of the lower half and the smallest value of the upper half. A max-heap below and a min-heap above expose exactly those two. Keep every lower value at or below every upper value, and the sizes within one of each other.",
      how: [
        "Hold the lower half in a max-heap `low`, the upper half in a min-heap `high`.",
        "Push a new number into `low`, move the top of `low` into `high`, then move one back if `high` has become larger.",
        "The median is the top of `low` if the sizes differ, otherwise the average of the two tops."
      ],
      watch: "Add as `double` or `long long` before dividing, because two large `int` values overflow when added. `findMedian` on an empty structure must be excluded by the problem or handled. A sliding-window median also needs deletion, which a plain heap cannot do: use lazy deletion or `std::multiset`.",
      cost: "O(log n) per insert, O(1) per median, O(n) space",
      problems: ["find-median-from-data-stream", "sliding-window-median"]
    },
    {
      name: "Sort by one key, heap for the other",
      idea: "Each item has a condition for using it and a score for how good it is. Sort by the condition, so items unlock in order. Put each unlocked item in a heap and take the best score.",
      fig: capitalFig(),
      when: "Each item has two attributes, one that gates whether it may be used and one that decides how good it is: “maximum profit with capital limits”, “choose k workers”, “subsequence score = sum × min”, “process tasks by enqueue time, then by shortest duration”.",
      why: "After sorting by the condition, you only move forward: each item unlocks once. The heap then picks the best unlocked item by score. Without this, you would search all items again for every pick.",
      how: [
        "Sort the items by the gating key (capital, enqueue time, or a multiplier in descending order).",
        "Advance a pointer through the sorted list, and push each newly allowed item into the heap, keyed by the other attribute.",
        "Pop the best, or, for the “k items with the best sum” variants, keep a size-k heap and update the running sum when you pop."
      ],
      watch: "Check which key sets the limit for the chosen group: if you sort by that key from high to low, the current item holds the group's minimum. If the heap is empty and items remain, jump time forward to the next item instead of ticking. Use `long long` for sums of products.",
      cost: "O(n log n) time, O(n) space",
      problems: ["ipo", "maximum-subsequence-score", "maximum-performance-of-a-team", "single-threaded-cpu"]
    },
    {
      name: "Simulate time with a cooldown",
      idea: "A cooldown is a forced wait before something can be used again. Keep what is usable now in a heap, and what is waiting in a queue. When a wait ends, move the item back to the heap.",
      fig: cooldownFig(),
      code: "Simulate time with a cooldown",
      when: "Tasks become available again after a delay, or resources are busy for a while: “task scheduler with cooldown n”, “assign tasks to servers”, “rearrange so no two equal letters touch”.",
      why: "At each step you want the most urgent ready item, which the heap gives. Used items are not ready, so they wait in a queue in the order they come back. The heap then holds only valid choices.",
      how: [
        "Count the work items and put the ready ones in a max-heap by remaining count (or a min-heap by free time).",
        "Pop one, use it for one unit of time, and, if it still has work left, push it into a cooling queue with its ready time.",
        "Before each pop, move everything from the queue whose ready time has passed back into the heap. If nothing is ready, jump the clock to the next ready time."
      ],
      watch: "Task Scheduler also has a closed form based on the most frequent task, which is worth knowing. When the heap is empty but the queue is not, advance time to the front of the queue instead of looping on empty ticks. For Reorganize String, compare against the last placed letter, not the whole history.",
      cost: "O(T log k) for T time units and k distinct tasks, or O(n log k) with jumps",
      problems: ["task-scheduler", "reorganize-string", "longest-happy-string", "process-tasks-using-servers"]
    },
    {
      name: "Always take the best available",
      idea: "Some problems repeat one move: take the biggest (or smallest) item, do something with it, and put back what is left. A heap hands you that item each time, even as the contents change. A rule that always takes the current best is called greedy.",
      fig: stonesFig(),
      when: "A greedy rule says “repeat: pick the largest, smallest or cheapest remaining, act on it, put back what is left”: “smash the two heaviest stones”, “refuel at the biggest station you passed”, “reserve the smallest free seat”.",
      why: "The greedy choice only needs the current extreme, and the heap keeps it on top while the set changes. Each pop or push is O(log n), so n rounds cost O(n log n). Sorting again after each change would cost O(n² log n).",
      how: [
        "Put all candidates in the heap, or push them lazily as they become reachable.",
        "Pop the extreme, apply the rule, and push back whatever remains.",
        "Stop when the goal is met or the heap is empty. An empty heap before the goal often means “impossible”."
      ],
      watch: "Argue that the greedy choice is right before you code it: with refueling, you take the biggest tank you already passed only once you are stuck. You cannot change an item inside a `std::priority_queue`: pop it and push a new one. For Minimize Deviation, track the current minimum separately, since the heap only shows the maximum.",
      cost: "O(n log n) time, O(n) space",
      problems: ["last-stone-weight", "minimum-number-of-refueling-stops", "seat-reservation-manager", "minimize-deviation-in-array", "reorganize-string"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["kth-largest-element-in-a-stream", "kth-largest-element-in-an-array", "top-k-frequent-elements"],
    ["k-closest-points-to-origin", "merge-k-sorted-lists", "single-threaded-cpu"],
    ["kth-largest-element-in-an-array", "k-closest-points-to-origin"],
    ["last-stone-weight", "seat-reservation-manager", "kth-largest-element-in-a-stream"]
  ]
};
