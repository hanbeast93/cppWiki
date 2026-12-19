// Patterns tab for Heap / Priority Queue. See patterns/README.md for the format.
module.exports = {
  intro: "Heap problems repeatedly need the best item among a changing set: the largest so far, the next ready task, the smallest head of several lists. A heap gives you that item in O(1) and lets you insert or remove in O(log n), so you never re-sort. The patterns differ in what the heap holds and what is allowed to leave it.",
  patterns: [
    {
      name: "Keep the k best with a size-k heap",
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
      code: "Merge k sorted sources",
      when: "Several lists or streams are each sorted, and you need the combined order or the next smallest across all of them: “merge k sorted lists”, “the k most recent items from many users”, “smallest pair sums”.",
      why: "The next output item must be the head of one of the k sources. The heap holds exactly one candidate per source, so the smallest is on top. After popping it, the only new candidate is its successor in the same source. The heap never exceeds k items, so N items in total cost O(N log k).",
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
      code: "Two heaps for a running median",
      when: "A middle value or a split point must be read while data arrives: “median from a data stream”, “median of a sliding window”.",
      why: "The median depends only on the largest value of the lower half and the smallest value of the upper half. A max-heap for the lower half and a min-heap for the upper half expose exactly those two values. Keeping every element of the lower half at or below every element of the upper half, and the sizes within one of each other, keeps the median at the tops.",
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
      when: "Each item has two attributes, one that gates whether it may be used and one that decides how good it is: “maximum profit with capital limits”, “choose k workers”, “subsequence score = sum × min”, “process tasks by enqueue time, then by shortest duration”.",
      why: "Sorting by the gating key means everything seen so far is allowed. A heap then picks the best of the allowed items by the second key. Without the sort, you would search all items again for every pick.",
      how: [
        "Sort the items by the gating key (capital, enqueue time, or a multiplier in descending order).",
        "Advance a pointer through the sorted list, and push each newly allowed item into the heap, keyed by the other attribute.",
        "Pop the best, or, for the “k items with the best sum” variants, keep a size-k heap and update the running sum when you pop."
      ],
      watch: "Decide which key is the minimum or maximum that applies to the chosen set: sorting by the constraint descending makes the current item the minimum. If the heap is empty and items remain, time must jump to the next gate value, not tick forward. Use `long long` for sums of products.",
      cost: "O(n log n) time, O(n) space",
      problems: ["ipo", "maximum-subsequence-score", "maximum-performance-of-a-team", "single-threaded-cpu"]
    },
    {
      name: "Simulate time with a cooldown",
      code: "Simulate time with a cooldown",
      when: "Tasks become available again after a delay, or resources are busy for a while: “task scheduler with cooldown n”, “assign tasks to servers”, “rearrange so no two equal letters touch”.",
      why: "At each step you want the most urgent ready item, which the heap gives you. Items that have just been used are not ready, so they wait in a queue ordered by the time they come back. Moving them back into the heap when their time arrives keeps the heap holding only valid choices.",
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
      when: "A greedy rule says “repeat: pick the largest, smallest or cheapest remaining, act on it, put back what is left”: “smash the two heaviest stones”, “refuel at the biggest station you passed”, “reserve the smallest free seat”.",
      why: "The greedy choice only needs to see the current extreme, and the heap keeps that extreme on top while the set changes. Pop, transform, push is O(log n), so n rounds cost O(n log n). Sorting again after each change would be O(n² log n).",
      how: [
        "Put all candidates in the heap, or push them lazily as they become reachable.",
        "Pop the extreme, apply the rule, and push back whatever remains.",
        "Stop when the goal is met or the heap is empty. An empty heap before the goal often means “impossible”."
      ],
      watch: "Prove the greedy choice before you code it: with refueling, you only buy the biggest tank you already passed once you are stuck. Do not modify an element inside the heap, since `priority_queue` has no decrease-key. Pop it and push a new one. For Minimize Deviation, track the current minimum next to the heap, because the heap only exposes the maximum.",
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
