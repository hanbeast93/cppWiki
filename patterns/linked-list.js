// Patterns tab for Linked List. See patterns/README.md for the format.
module.exports = {
  intro: "A linked list gives up random access, so every problem here is solved by walking it once with a few well-chosen pointers, or by using a map to jump to a node directly. The patterns differ in what the pointers mean: the already-reversed part, the tail of the output, a pointer moving twice as fast, or a gap of fixed length. Most bugs are in the order of pointer writes, so each pattern says what to save before you overwrite a link.",
  patterns: [
    {
      name: "Reverse in place",
      code: "Reverse in place",
      when: "You must reverse a whole list, a sub-range, or groups of k nodes, or the problem needs the second half read backward. Wording: “reverse the list”, “reverse nodes between positions left and right”, “reverse every k nodes”, “swap nodes in pairs”.",
      why: "Reversing needs three pointers: the part already reversed (`done`), the current node and the rest. Each node is visited once, and each gets its `next` changed once, so it is O(n) time and O(1) space. A recursive version also works but uses O(n) stack, which can overflow on a long list.",
      how: [
        "Save `rest = cur->next` before you overwrite anything.",
        "Point `cur->next` at `done`, then move `done = cur` and `cur = rest`.",
        "For a sub-range or a group of k, find the node before the range and the node after it, reverse exactly that many nodes, then reconnect the two ends.",
        "Use a dummy head when the range may start at the first node."
      ],
      watch: "If you write `cur->next = done` before saving `rest`, you lose the rest of the list. For Reverse Nodes in k-Group, first check that k nodes remain; if fewer remain, leave them as they are. Reverse Linked List II needs the connection nodes saved before reversing, since the old first node of the range becomes the tail and must be linked to the node after the range. Draw the arrows before you code.",
      cost: "O(n) time, O(1) space",
      problems: ["reverse-linked-list", "reverse-linked-list-ii", "swap-nodes-in-pairs", "reverse-nodes-in-k-group"]
    },
    {
      name: "Dummy head",
      code: "Dummy head",
      when: "You build a new list, or you delete or insert nodes, and the head itself might change. Wording: “merge two sorted lists”, “remove all nodes with value x”, “remove duplicates”, “partition around x”, “add two numbers”.",
      why: "Without a dummy, the first node is a special case: you must set `head` for the first append and `prev->next` for all others. A dummy node placed before the head makes every node have a predecessor, so one code path covers all cases. The result is `dummy.next`.",
      how: [
        "Create `ListNode dummy;` and a `tail` pointer to it.",
        "Append nodes by `tail->next = node; tail = node;`, or unlink a node by `prev->next = prev->next->next`.",
        "After the loop, attach whatever remains (`tail->next = a ? a : b`) and, if you built from the end of two lists, end the new list with `nullptr`.",
        "Return `dummy.next`."
      ],
      watch: "Return `dummy.next`, never `&dummy`; the dummy lives on the stack. When you relink nodes from the original list into a new one, set the final `tail->next = nullptr`, or an old link creates a cycle (Partition List does this with two chains). Merge K Sorted Lists reuses the merge step with a `std::priority_queue` of `{value, node}` pairs, giving O(N log k) for N total nodes.",
      cost: "O(n) time, O(1) extra space",
      problems: ["merge-two-sorted-lists", "remove-linked-list-elements", "remove-duplicates-from-sorted-list", "partition-list", "add-two-numbers", "merge-k-sorted-lists"]
    },
    {
      name: "Fast and slow pointers",
      code: "Fast and slow pointers",
      when: "You need the middle of a list, to know if it has a cycle, or the start of a cycle, without knowing the length. The same idea applies to a sequence defined by a function, such as `next = a[i]`.",
      why: "If `fast` moves two steps for each step of `slow`, `slow` is at the middle when `fast` reaches the end. If there is a cycle, `fast` laps `slow` and the gap closes by exactly one node per round, so they must meet. To find where the cycle starts, reset one pointer to the head after the meeting and move both one step at a time. They meet at the cycle's entrance.",
      how: [
        "Start both pointers at `head`.",
        "Loop `while (fast && fast->next)`. Move `slow` by one and `fast` by two.",
        "If `slow == fast`, there is a cycle. For the entrance, set `slow = head` and advance both by one until they meet.",
        "If the loop ends, the list has no cycle, and `slow` is the middle (the second middle for an even length)."
      ],
      watch: "The order of the null checks matters: `fast && fast->next` is safe because `&&` stops early, and the reverse order crashes on an empty list. For even-length lists, decide which middle you want (the first or the second) and check it on a list of two nodes. In Find the Duplicate Number the array is treated as a linked list `i -> a[i]`; it works because values are in `[1, n]` in `n + 1` slots, and it does not modify the array.",
      cost: "O(n) time, O(1) space",
      problems: ["linked-list-cycle", "middle-of-the-linked-list", "find-the-duplicate-number", "palindrome-linked-list"]
    },
    {
      name: "Keep a gap between two pointers",
      when: "The target is measured from the end of the list, or two lists must be aligned by their ends: “remove the nth node from the end”, “kth node from the end”, “rotate the list by k”, “where do two lists intersect”.",
      why: "If the lead pointer is `n` nodes ahead of the follower, the follower is exactly `n` nodes from the end when the lead reaches it. That gives the answer in one pass and without knowing the length. For intersection, walking `a` then `b`, and `b` then `a`, makes both pointers travel `lenA + lenB`, so they reach the shared node at the same time (or both reach `nullptr`).",
      how: [
        "Advance `lead` by `n` steps.",
        "Move both pointers one step at a time until `lead` is on the last node (or null, depending on your invariant).",
        "The follower is now the node before the one to delete, or the node you were looking for.",
        "For rotation, connect the tail to the head, walk `n - k % n` steps from the head and cut there."
      ],
      watch: "Put a dummy head in front so that removing the first node (when `n` equals the length) is not a special case. Take `k % n` for rotation, and handle an empty list and `k % n == 0`. With the intersection trick, compare pointers (nodes), not values, and make sure it terminates when there is no intersection: both become `nullptr` together.",
      cost: "O(n) time, O(1) space",
      problems: ["remove-nth-node-from-end-of-list", "rotate-list", "swapping-nodes-in-a-linked-list", "intersection-of-two-linked-lists"]
    },
    {
      name: "Split at the middle, then reverse or merge",
      when: "A problem asks for the second half in reverse order, or for interleaving the two ends, or for sorting a list in O(n log n) with O(1) extra space. Wording: “reorder the list as L0, Ln, L1, Ln-1”, “is it a palindrome”, “maximum twin sum”, “sort the list”.",
      why: "Each of these combines the earlier patterns. Fast and slow pointers find the middle, reversing the second half gives you backward access in O(1) space, and a merge or a pairwise comparison finishes the job. Merge sort on a list works well because splitting needs no copy and merging needs no extra memory.",
      how: [
        "Find the middle with fast and slow pointers, and cut the list there (`slow->next = nullptr` after saving the second half).",
        "Reverse the second half, or sort both halves recursively.",
        "Walk both halves together: compare for a palindrome, take turns for reordering, or merge by value for sorting.",
        "Optionally restore the list if the problem forbids modifying the input."
      ],
      watch: "Remember to cut the first half, or the walk will run into the second. For an odd length the middle node belongs to the first half. Merge sort on a list uses O(log n) recursion stack, which is fine, but a pure O(1) space solution needs a bottom-up merge. Say which one you are doing.",
      cost: "O(n) time for reorder and palindrome checks, O(n log n) for sorting",
      problems: ["reorder-list", "palindrome-linked-list", "maximum-twin-sum-of-a-linked-list", "sort-list"]
    },
    {
      name: "Map to nodes, or splice with iterators",
      when: "You need O(1) access to arbitrary nodes by key, or O(1) reordering after a lookup: caches with eviction, copying a list with extra pointers, designs that remove from the middle.",
      why: "A hash map takes you straight to the node, and a doubly linked list moves it or removes it in O(1) without shifting anything. Together they give O(1) `get` and `put` in LRU Cache. For Copy List With Random Pointer, a map from each old node to its copy lets you wire `random` in a second pass, without searching.",
      how: [
        "Keep a `std::list` of entries ordered by recency, and a map from key to list iterator.",
        "On access, `splice` the entry to the front. The iterator stays valid because the node does not move.",
        "On insert when full, erase the map entry for the list's tail before you pop it, then insert the new entry at the front.",
        "To copy a list with random pointers, pass 1 creates a copy of each node and records old to new, pass 2 sets `next` and `random` through the map."
      ],
      watch: "Store the key inside the list node so eviction can erase the map entry. Updating an existing key counts as a use, so it also moves to the front. For LFU Cache keep a list per frequency plus the minimum frequency, and reset it to 1 when you insert a new key. An interleaved-copy trick (copy node after each original) achieves O(1) extra space, but is harder to get right.",
      cost: "O(1) per cache operation, O(n) space; O(n) time for the list copy",
      problems: ["lru-cache", "lfu-cache", "copy-list-with-random-pointer"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["reverse-linked-list", "reverse-linked-list-ii", "reverse-nodes-in-k-group"],
    ["linked-list-cycle", "middle-of-the-linked-list", "remove-nth-node-from-end-of-list"],
    ["remove-linked-list-elements", "remove-duplicates-from-sorted-list", "merge-k-sorted-lists"],
    ["lru-cache", "design-browser-history", "design-circular-queue"]
  ]
};
