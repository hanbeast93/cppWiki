// Patterns tab for Intervals. See patterns/README.md for the format.
module.exports = {
  intro: "Interval problems give you pairs of start and end values and ask what overlaps, what merges, or how many are active at once. The first step is nearly always to sort, and the second is to pick the right key and the right comparison at the boundary. The patterns differ in which key you sort by and what you carry along the scan.",
  patterns: [
    {
      name: "Sort by start, then merge or compare neighbors",
      when: "“Merge overlapping intervals”, “can a person attend all meetings”, “remove intervals covered by another”, “summarize ranges”. The result depends on neighbors that overlap or touch.",
      why: "After sorting by start, an interval can only overlap the ones right before it. So you track the current merged interval and compare each new one with its end only. This replaces an O(n²) comparison of all pairs with one scan after an O(n log n) sort.",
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
      code: "Keep the most: sort by end",
      when: "Choose the largest set of non-overlapping intervals, or the fewest to remove or to cover: “non-overlapping intervals”, “burst balloons with the fewest arrows”, “longest chain of pairs”, “maximum number of meetings in one room”.",
      why: "Among intervals that fit, the one that ends first leaves the most room for the others, so keeping it is never worse (an exchange argument). A single pass in order of end time then keeps each interval that starts at or after the last kept end. The count removed is `n - kept`.",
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
      code: "How many at once: heap of end times",
      when: "The question is how many resources are needed, or how many intervals are active at the same moment: “minimum number of meeting rooms”, “can the car carry all passengers”, “the smallest interval that contains each query”.",
      why: "Process intervals in order of start. The heap holds the end time of every room currently in use, so its top is the room that frees up first. If that room is free by now, reuse it, otherwise a new room is needed. The heap's largest size is the number of rooms.",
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
      when: "You only need the maximum overlap or a running count, not which intervals overlap: “meeting rooms II”, “car pooling”, “maximum number of concurrent users”, “booking conflicts”.",
      why: "Each interval adds one at its start and removes one at its end. If you sort these events and keep a running count, its maximum is the peak overlap. No heap is needed, and for small ranges a difference array does the same job in O(n + range).",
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
      when: "Two lists of sorted, non-overlapping intervals must be combined: “interval list intersections”, “free time shared by two schedules”.",
      why: "Both lists are sorted, so you only compare the current interval from each. Their intersection is `[max(starts), min(ends)]` when that is not empty. The interval that ends first cannot overlap anything later in the other list, so that pointer advances.",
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
      when: "Intervals arrive online and must be checked or merged immediately: “my calendar”, “data stream as disjoint intervals”, “range module”.",
      why: "A `std::map` keyed by start keeps the intervals sorted and lets `lower_bound` find the neighbors of a new interval in O(log n). Only the previous and next entries can overlap it, so each insert needs just those two checks. A vector would need O(n) per insert.",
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
