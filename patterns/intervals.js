// Patterns tab for Intervals. See patterns/README.md for the format.
// Figure builders: each one runs the algorithm and records a frame as it goes.
const chips = (label, v, extra) => ({ type: 'set', label, v: [...v], ...extra });
const str = ([a, b]) => `[${a}, ${b}]`;
const line = (label, v, max, extra) => ({ type: 'intervals', label, v: v.map(x => [...x]), min: 0, max, ...extra });

function conceptFig() {
  const f = (a, b, say, text) => ({ say, rows: [line('a on top, b below', [[...a, 'a ' + str(a)], [...b, 'b ' + str(b)]], 12), { type: 'text', text }] });
  return { title: 'How two intervals can sit', frames: [
    f([1, 4], [6, 9], 'a ends before b starts. They do not overlap.', 'no overlap'),
    f([1, 6], [4, 9], 'b starts before a ends. They share the part from 4 to 6.', 'overlap: 4 to 6'),
    f([1, 9], [3, 6], 'b lies completely inside a.', 'overlap: 3 to 6'),
    f([1, 4], [4, 9], 'They touch at 4. Whether that counts as overlapping depends on the problem.', 'touching at 4') ] };
}

function mergeFig() {
  const iv = [[8, 10], [1, 3], [2, 6], [15, 18]].sort((a, b) => a[0] - b[0]), out = [], frames = [];
  const push = (say, i) => frames.push({ say, rows: [
    line('input, sorted by start', iv, 20, i < 0 ? {} : { hl: [i] }),
    out.length ? line('merged so far', out, 20, { done: out.map((_, k) => k) }) : chips('merged so far', []) ] });
  push('Sort by start first. Input was [8, 10], [1, 3], [2, 6], [15, 18].', -1);
  iv.forEach((x, i) => {
    const last = out[out.length - 1];
    if (last && x[0] <= last[1]) { const old = str(last); last[1] = Math.max(last[1], x[1]); push(`${str(x)} starts at ${x[0]}, inside ${old}. Stretch it to ${str(last)}.`, i); }
    else { out.push([...x]); push(last ? `${str(x)} starts after ${last[1]}, so it starts a new block.` : `Keep the first one, ${str(x)}.`, i); }
  });
  return { title: 'Merge Intervals', frames };
}

function keepFig() {
  const iv = [[1, 2], [2, 3], [3, 4], [1, 3]].sort((a, b) => a[1] - b[1]), kept = [], out = [], frames = [];
  let end = -Infinity;
  const push = (say, i) => frames.push({ say, rows: [
    line('sorted by end (teal kept, faded removed)', iv, 5, { done: [...kept], dim: [...out], hl: i < 0 || kept.includes(i) || out.includes(i) ? [] : [i] }),
    { type: 'text', text: `end of last kept = ${end === -Infinity ? 'none' : end}, removed = ${out.length}` } ] });
  push('Input [1, 2], [2, 3], [3, 4], [1, 3], sorted by end time.', -1);
  iv.forEach((x, i) => {
    if (x[0] >= end) { kept.push(i); const was = end; end = x[1]; push(was === -Infinity ? `Keep ${str(x)}: it ends first.` : `${str(x)} starts at ${x[0]}, not before ${was}. Keep it.`, i); }
    else { out.push(i); push(`${str(x)} starts at ${x[0]}, before ${end}. It clashes, so remove it.`, i); }
  });
  return { title: 'Non-overlapping Intervals', frames };
}

function heapFig() {
  const iv = [[0, 30], [5, 10], [15, 20]], ends = [], frames = [];
  const push = (say, i) => frames.push({ say, rows: [
    line('meetings, sorted by start', iv, 30, { hl: i < 0 ? [] : [i] }),
    chips('min-heap: end time of each room in use', ends) ] });
  push('No rooms yet.', -1);
  iv.forEach(([s, e], i) => {
    let say;
    if (ends.length && ends[0] <= s) say = `At time ${s} the room that frees first ended at ${ends.shift()}. Reuse it until ${e}.`;
    else say = ends.length ? `At time ${s} the earliest room frees at ${ends[0]}, too late. Open another room until ${e}.` : `Open a room until ${e}.`;
    ends.push(e); ends.sort((a, b) => a - b);
    push(say, i);
  });
  push(`The heap holds ${ends.length} end times, so ${ends.length} rooms are needed.`, -1);
  return { title: 'Meeting Rooms II: [0, 30], [5, 10], [15, 20]', frames };
}

function sweepFig() {
  const iv = [[1, 5], [2, 7], [5, 9], [8, 10]], frames = [];
  const ev = iv.flatMap(([s, e]) => [[s, 1], [e, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let n = 0, best = 0;
  const open = new Set();
  const push = (say, k) => frames.push({ say, rows: [
    line('intervals', iv, 11, { hl: [...open] }),
    { type: 'array', label: 'events: time and +1 (start) or -1 (end)', v: ev.map(([t, d]) => `${t}:${d > 0 ? '+1' : '-1'}`), hl: k < 0 ? [] : [k] },
    { type: 'text', text: `active = ${n}, most so far = ${best}` } ] });
  push('Cut every interval into a start event and an end event, then sort by time.', -1);
  ev.forEach(([t, d], k) => {
    n += d; best = Math.max(best, n);
    const i = iv.findIndex(x => x[d > 0 ? 0 : 1] === t);
    if (d > 0) open.add(i); else open.delete(i);
    push(d > 0 ? `Time ${t}: one starts.` : `Time ${t}: one ends.${ev[k + 1] && ev[k + 1][0] === t ? ' At equal times ends go first, so touching does not count.' : ''}`, k);
  });
  return { title: 'Most intervals active at once', frames };
}

function insertFig() {
  const iv = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], out = [], frames = [];
  let add = [4, 8];
  const push = (say, i) => frames.push({ say, rows: [
    line('existing list', iv, 17, { hl: i < 0 ? [] : [i] }),
    line('new interval', [add], 17, { hl2: [0] }),
    out.length ? line('output', out, 17, { done: out.map((_, k) => k) }) : chips('output', []) ] });
  push('Insert [4, 8] into a sorted list with no overlaps.', -1);
  let i = 0;
  for (; i < iv.length && iv[i][1] < add[0]; i++) { out.push(iv[i]); push(`${str(iv[i])} ends before ${add[0]}. Copy it.`, i); }
  for (; i < iv.length && iv[i][0] <= add[1]; i++) { const old = str(add); add = [Math.min(add[0], iv[i][0]), Math.max(add[1], iv[i][1])]; push(`${str(iv[i])} overlaps. The new interval ${old === str(add) ? 'already covers it, so it stays' : 'grows to'} ${str(add)}.`, i); }
  out.push(add); push(`Nothing else overlaps. Add ${str(add)} to the output.`, -1);
  for (; i < iv.length; i++) { out.push(iv[i]); push(`Copy the rest: ${str(iv[i])}.`, i); }
  return { title: 'Insert Interval', frames };
}

function crossFig() {
  const a = [[0, 2], [5, 10], [13, 23]], b = [[1, 5], [8, 12], [15, 24]], out = [], frames = [];
  const push = (say, i, j) => frames.push({ say, rows: [
    line('list a', a, 25, { hl: i < a.length ? [i] : [] }),
    line('list b', b, 25, { hl2: j < b.length ? [j] : [] }),
    out.length ? line('intersections', out, 25, { done: out.map((_, k) => k) }) : chips('intersections', []) ] });
  push('Both lists are sorted. One pointer on each.', 0, 0);
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    const lo = Math.max(a[i][0], b[j][0]), hi = Math.min(a[i][1], b[j][1]), x = str(a[i]), y = str(b[j]);
    if (lo <= hi) out.push([lo, hi]);
    const first = a[i][1] < b[j][1];
    push(`${x} and ${y}: ${lo <= hi ? `they share ${str([lo, hi])}` : 'no overlap'}. ${first ? x : y} ends first, so move past it.`, i, j);
    if (first) i++; else j++;
  }
  return { title: 'Interval List Intersections', frames };
}

function bookFig() {
  const book = [], frames = [];
  const push = (say, ask, state) => frames.push({ say, rows: [
    line('request', [ask], 50, state),
    book.length ? line('calendar, kept sorted by start', book, 50, { done: book.map((_, k) => k) }) : chips('calendar, kept sorted by start', []) ] });
  for (const [s, e] of [[10, 20], [30, 40], [15, 25], [20, 30]]) {
    let k = book.findIndex(x => x[0] >= s); if (k < 0) k = book.length;
    const next = book[k], prev = book[k - 1];
    if (next && next[0] < e) push(`Book ${str([s, e])}? The next booking ${str(next)} starts before ${e}. Reject.`, [s, e], { dim: [0] });
    else if (prev && prev[1] > s) push(`Book ${str([s, e])}? The booking before it, ${str(prev)}, ends after ${s}. Reject.`, [s, e], { dim: [0] });
    else { push(`Book ${str([s, e])}? Only its two neighbors need checking, and neither clashes. Accept.`, [s, e], { hl: [0] }); book.splice(k, 0, [s, e]); }
  }
  push(`Three were accepted. A booking may start exactly where another ends.`, [20, 30], { hl: [] });
  return { title: 'My Calendar: book one at a time', frames };
}

module.exports = {
  concept: {
    text: [
      "An interval is a stretch with a start and an end, such as a meeting from 9 to 10. It is written `[start, end]`. Picture each one as a bar on a number line.",
      "Two intervals overlap when each one starts before the other ends. Problems ask you to join overlapping bars, remove clashes, or count how many cover the same moment.",
      "The main technique is sorting. Once the bars are in order, you walk along the line from left to right and only need to remember a little about what you have passed.",
    ],
    fig: conceptFig()
  },
  intro: "Interval problems give pairs of start and end values and ask what overlaps, what merges, or how many are active at once. Usually you sort first, then choose the right sort key and the right comparison at the edges. The patterns differ in the sort key and in what you carry along the scan.",
  patterns: [
    {
      name: "Sort by start, then merge or compare neighbors",
      idea: "Line the intervals up by when they begin. Then each new one can only clash with the block you are currently building. Either stretch that block or close it and start the next.",
      fig: mergeFig(),
      when: "“Merge overlapping intervals”, “can a person attend all meetings”, “remove intervals covered by another”, “summarize ranges”. The result depends on neighbors that overlap or touch.",
      why: "After sorting by start, the current merged block has the furthest end of anything seen so far. So each new interval only needs comparing with it. This replaces checking all pairs, which is O(n²), with one pass after an O(n log n) sort.",
      how: [
        "Sort by start. Start with the first interval as the current one.",
        "For each next interval, if `next.start <= cur.end`, extend with `cur.end = max(cur.end, next.end)`. Otherwise, output `cur` and start a new one.",
        "Push the last interval after the loop."
      ],
      watch: "Take the `max` of the ends: a later interval can be fully inside the current one. Decide whether touching ends merge: `[1, 2]` and `[2, 3]` merge in Merge Intervals (use `<=`) but are separate meetings in Meeting Rooms (use `<`). Sorting by `a[0] - b[0]` can overflow, so compare with `<`. For Remove Covered Intervals, sort by start ascending and end descending.",
      cost: "O(n log n) time, O(n) space for the output",
      problems: ["merge-intervals", "meeting-rooms", "remove-covered-intervals", "summary-ranges"]
    },
    {
      name: "Keep the most: sort by end",
      idea: "You want to keep as many non-clashing intervals as possible. Always prefer the one that finishes soonest, because it leaves the most free time after it. Skip anything that starts before your last pick finishes.",
      fig: keepFig(),
      code: "Keep the most: sort by end",
      when: "Choose the largest set of non-overlapping intervals, or the fewest to remove or to cover: “non-overlapping intervals”, “burst balloons with the fewest arrows”, “longest chain of pairs”, “maximum number of meetings in one room”.",
      why: "Among the intervals that fit, the one ending first leaves the most room. Swapping it into any best answer never makes that answer smaller (this is called an exchange argument). So one pass by end time is enough, and the number removed is `n - kept`.",
      how: [
        "Sort by end.",
        "Keep a variable `end`, the end of the last kept interval. Start it at the smallest possible value.",
        "For each interval, if `start >= end`, keep it and set `end = its end`. Otherwise, count it as removed or skipped."
      ],
      watch: "The sort key is the end, not the start. Touching ends such as `[1, 2]` and `[2, 3]` do not conflict here, so the test is `>=`. For arrows, balloons that share only an endpoint can still be burst by one arrow, so the test is `>` for starting a new arrow. Use `long long` or a very small initial value so the first interval is always kept.",
      cost: "O(n log n) time, O(1) extra space after sorting",
      problems: ["non-overlapping-intervals", "minimum-number-of-arrows-to-burst-balloons", "maximum-length-of-pair-chain"]
    },
    {
      name: "How many at once: heap of end times",
      idea: "Think of assigning meetings to rooms in the order they start. If the room that empties soonest is already free, reuse it. If not, open a new room. A min-heap keeps the soonest end time on top.",
      fig: heapFig(),
      code: "How many at once: heap of end times",
      when: "The question is how many resources are needed, or how many intervals are active at the same moment: “minimum number of meeting rooms”, “can the car carry all passengers”, “the smallest interval that contains each query”.",
      why: "Intervals are handled in start order, and the heap holds the end time of every room in use, so its top is the room that frees first. If even that one is busy, all of them are. The heap's largest size is the number of rooms.",
      how: [
        "Sort the intervals by start and keep a min-heap of end times.",
        "For each interval, pop the top if `top <= start`, because that room is free. Push the new end.",
        "The answer is the heap size at the end, or the maximum size over time when you pop more than one."
      ],
      watch: "A room whose end equals the new start is free, so the comparison is `<=`. Use `std::greater<>` so the earliest end is on top. For Minimum Interval to Include Each Query, sort the queries too, push intervals whose start is at most the query, pop those that end before it, and the top by size is the answer. For queries answered out of order, store the original index.",
      cost: "O(n log n) time, O(n) space",
      problems: ["meeting-rooms-ii", "car-pooling", "minimum-interval-to-include-each-query"]
    },
    {
      name: "Sweep line over events",
      idea: "Forget which interval is which. Walk along the timeline, add one when something starts and subtract one when something ends. The highest count you reach is the answer.",
      fig: sweepFig(),
      when: "You only need the maximum overlap or a running count, not which intervals overlap: “meeting rooms II”, “car pooling”, “maximum number of concurrent users”, “booking conflicts”.",
      why: "Each interval adds one at its start and removes one at its end. Sorting these events and keeping a running count gives the peak overlap. No heap is needed. For small coordinate ranges, a difference array (store the change at each time, then take running sums) does it in O(n + range).",
      how: [
        "Turn each interval into two events, `(start, +1)` and `(end, -1)`.",
        "Sort the events by time. At equal times, process the `-1` before the `+1` if touching intervals do not overlap.",
        "Walk through them with a running sum and keep the maximum."
      ],
      watch: "The tie-break at equal times is the whole question: it encodes whether touching ends overlap. For Car Pooling, the capacity check happens after each `+` event with passenger counts, not just `+1`. With bounded coordinates, `diff[start] += x; diff[end] -= x` and a prefix sum is simpler and linear.",
      cost: "O(n log n) time, or O(n + range) with a difference array",
      problems: ["meeting-rooms-ii", "car-pooling", "meeting-rooms"]
    },
    {
      name: "Insert into sorted intervals",
      idea: "The list is already in order. Copy everything that ends before the new interval, swallow everything that touches it into one bigger interval, then copy the rest.",
      fig: insertFig(),
      code: "Insert into sorted intervals",
      when: "The list is already sorted and non-overlapping, and one new interval arrives: “insert interval”, “add a range to a calendar”, or an “update the list” step you want to do in one pass.",
      why: "The sorted order splits the list into three parts: intervals that end before the new one starts, intervals that overlap it, and the rest. Only the middle part changes, and it collapses into one interval. So one scan is enough and no sort is needed.",
      how: [
        "Copy intervals while `iv.end < new.start`.",
        "While `iv.start <= new.end`, merge it into the new interval with `min` of the starts and `max` of the ends.",
        "Push the merged interval, then copy the remaining intervals."
      ],
      watch: "Use `<` for the first phase and `<=` for the second, so touching intervals merge. Push the merged interval even if nothing overlapped. A binary search finds the first phase boundary in O(log n), but the output copy still costs O(n).",
      cost: "O(n) time, O(n) space for the output",
      problems: ["insert-interval", "merge-intervals"]
    },
    {
      name: "Intersect two sorted lists",
      idea: "You have two tidy lists and want the times that are in both. Compare one interval from each, record what they share, and move on from whichever finishes first.",
      fig: crossFig(),
      when: "Two lists of sorted, non-overlapping intervals must be combined: “interval list intersections”, “free time shared by two schedules”.",
      why: "Both lists are sorted, so you only compare the current interval from each. Their shared part is `[max(starts), min(ends)]`, when that is not empty. The interval that ends first cannot overlap anything later in the other list, so its pointer moves.",
      how: [
        "Use two pointers `i` and `j`, one per list.",
        "Compute `lo = max(a[i].start, b[j].start)` and `hi = min(a[i].end, b[j].end)`. If `lo <= hi`, record `[lo, hi]`.",
        "Advance the pointer of the interval with the smaller end."
      ],
      watch: "Closed endpoints mean a single shared point such as `[3, 3]` counts as an intersection, so test `lo <= hi`. If the lists are not sorted or not disjoint, sort or merge them first. Advance exactly one pointer per step, or you skip answers.",
      cost: "O(m + n) time, O(1) extra space",
      problems: ["interval-list-intersections", "insert-interval"]
    },
    {
      name: "An ordered map of disjoint intervals",
      idea: "Bookings arrive one by one and you must answer at once. Keep the accepted ones in sorted order, none overlapping. A new one can then only clash with the booking just before or just after it.",
      fig: bookFig(),
      when: "Intervals arrive online and must be checked or merged immediately: “my calendar”, “data stream as disjoint intervals”, “range module”.",
      why: "A `std::map` keyed by start stays sorted, and `lower_bound` (first entry not before a key) finds a new interval's neighbors in O(log n). Only the previous and next entries can overlap it. A sorted vector would need O(n) per insert.",
      how: [
        "Keep `std::map<int, int>` from start to end, with disjoint intervals.",
        "For a new `[s, e)`, find `it = lower_bound(s)`. Check that the next entry starts at or after `e`, and that the previous entry ends at or before `s`.",
        "Insert it, or for a merging structure, erase the neighbors that touch and insert one combined interval."
      ],
      watch: "Decide whether ends are half-open: calendar problems use `[start, end)`, which is why a booking that starts at another's end is allowed. Guard `std::prev(it)` with a check that `it != begin()`. Deleting while iterating needs the iterator returned by `erase`.",
      cost: "O(log n) per operation",
      problems: ["my-calendar-i", "data-stream-as-disjoint-intervals"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["meeting-rooms", "merge-intervals", "my-calendar-i"],
    ["merge-intervals", "non-overlapping-intervals", "meeting-rooms-ii"],
    ["merge-intervals", "non-overlapping-intervals", "minimum-number-of-arrows-to-burst-balloons"],
    ["merge-intervals", "meeting-rooms-ii", "non-overlapping-intervals"]
  ]
};
