// Patterns tab for Linked List. See patterns/README.md for the format.
// Figure helpers: each one runs the algorithm and records a frame per step.
const arrows = n => Array(n - 1).fill('>');

function conceptFig() {
  // nodes 0..2 are the list 3, 8, 5; node 3 is the new 7
  const nodes = [[60, 60, '3'], [180, 60, '8'], [300, 60, '5'], [240, 150, '7']];
  const frames = [];
  const add = (say, edges, extra) => frames.push({ say, rows: [{ type: 'graph', directed: true, nodes, edges, ...extra }] });
  const old = [[0, 1], [1, 2]];
  add('Three nodes. Each holds a value and an arrow to the next one. "head" marks the first node.', old, { ptr: { head: 0 }, dim: [3] });
  add('To reach a node you start at the head and follow arrows one by one. Here we walk to 8.', old, { ptr: { head: 0, cur: 1 }, hl: [1], hlEdges: [0], dim: [3] });
  add('We want 7 after 8. Make a new node. Nothing points to it yet.', old, { ptr: { head: 0, cur: 1 }, hl2: [3] });
  add('First point the new node at 5, so the rest of the list is not lost.', [...old, [3, 2]], { ptr: { head: 0, cur: 1 }, hl2: [3], hlEdges: [2] });
  add('Then point 8 at 7. The list is now 3, 8, 7, 5, and no other value had to move.', [[0, 1], [1, 3], [3, 2]], { ptr: { head: 0, cur: 1 }, done: [0, 1, 2, 3] });
  return { title: 'Inserting 7 after 8 in the list 3, 8, 5', frames };
}

function reverseFig() {
  const v = [1, 2, 3, 4], frames = [];
  const add = (k, say) => frames.push({ say, rows: [{ type: 'list', v, links: v.slice(1).map((_, i) => i < k - 1 ? '<' : i === k - 1 ? '-' : '>'), ptr: { done: k - 1, cur: k }, done: v.map((_, i) => i).slice(0, k) }] });
  add(0, 'Nothing is reversed yet: ∅ (no node) is "done", and cur is node 1.');
  for (let k = 1; k <= v.length; k++) add(k, 'Save the node after ' + v[k - 1] + ', turn the arrow of ' + v[k - 1] + ' to point back at ' + (k > 1 ? v[k - 2] : '∅') + ', then move both pointers one step.' + (k === v.length ? ' cur is ∅, so ' + v[k - 1] + ' is the new head.' : ''));
  return { title: 'Reversing the list 1, 2, 3, 4', frames };
}

function dummyFig() {
  const a = [1, 4, 6], b = [2, 3], out = ['dummy'], frames = [];
  let i = 0, j = 0;
  const used = n => Array.from({ length: n }, (_, k) => k);
  const add = say => frames.push({ say, rows: [
    { type: 'list', label: 'list a', v: a, ptr: { a: i }, dim: used(i) },
    { type: 'list', label: 'list b', v: b, ptr: { b: j }, dim: used(j) },
    { type: 'list', label: 'result', v: [...out], ptr: { tail: out.length - 1 }, hl2: [0] }] });
  add('Start the result with a dummy: a throwaway node, so there is always a node to attach to.');
  while (i < a.length && j < b.length) {
    const fromA = a[i] <= b[j], x = fromA ? a[i] : b[j], say = a[i] + ' against ' + b[j] + ': ' + x + ' is smaller. Attach it after tail and advance in list ' + (fromA ? 'a.' : 'b.');
    out.push(x); if (fromA) i++; else j++;
    add(say);
  }
  const rest = i < a.length ? a.slice(i) : b.slice(j);
  out.push(...rest); i = a.length; j = b.length;
  add('One list is used up. Attach the remainder (' + rest.join(', ') + ') in one step. The answer starts after the dummy.');
  return { title: 'Merging the sorted lists 1, 4, 6 and 2, 3', frames };
}

function cycleFig() {
  const nodes = [[40, 60, '1'], [130, 60, '2'], [230, 60, '3'], [340, 60, '4'], [285, 150, '5']];
  const next = [1, 2, 3, 4, 2], edges = next.map((t, i) => [i, t]), frames = [];
  const add = (slow, fast, say, extra) => frames.push({ say, rows: [{ type: 'graph', directed: true, nodes, edges, ptr: { slow, fast }, ...extra }] });
  let s = 0, f = 0;
  add(s, f, 'The last node, 5, points back to 3, so there is a loop. slow and fast both start at 1.');
  do { s = next[s]; f = next[next[f]]; add(s, f, 'slow moves 1 step to ' + (s + 1) + ', fast moves 2 steps to ' + (f + 1) + '.' + (s === f ? ' They meet, so there is a cycle.' : ''), s === f ? { hl: [s] } : {}); } while (s !== f);
  s = 0;
  add(s, f, 'To find where the loop starts, send slow back to 1. Now both move 1 step at a time.');
  while (s !== f) { s = next[s]; f = next[f]; add(s, f, 'slow is at ' + (s + 1) + ', fast is at ' + (f + 1) + '.' + (s === f ? ' They meet at the first node of the loop.' : ''), s === f ? { done: [s] } : {}); }
  return { title: 'Cycle in 1 → 2 → 3 → 4 → 5 → back to 3', frames };
}

function gapFig() {
  const v = ['dummy', 1, 2, 3, 4, 5], n = 2, frames = [];
  let lead = 0, follow = 0;
  const add = (say, extra) => frames.push({ say, rows: [{ type: 'list', v, links: arrows(v.length), ptr: { follow, lead }, ...extra }] });
  add('Remove the 2nd node from the end. Both pointers start on a dummy node placed before the head.');
  for (let k = 0; k < n; k++) lead++;
  add('Move lead ' + n + ' steps ahead. The gap is now ' + n + '.');
  while (lead < v.length - 1) { lead++; follow++; add('Move both one step. The gap stays ' + n + '.'); }
  add('lead is on the last node, so follow is just before the node to remove.', { hl: [follow + 1] });
  add('Point follow.next past ' + v[follow + 1] + '. The list is now 1, 2, 3, 5.', { dim: [follow + 1], done: [follow] });
  return { title: 'Remove the 2nd node from the end of 1, 2, 3, 4, 5', frames };
}

function reorderFig() {
  const all = [1, 2, 3, 4, 5], frames = [];
  let first = [...all], second = [], out = [];
  const add = (say, extra = {}) => frames.push({ say, rows: [
    { type: 'array', label: 'first half', v: [...first], ...extra },
    { type: 'array', label: 'second half', v: [...second] },
    { type: 'array', label: 'result', v: [...out] }] });
  let s = 0, f = 0;
  while (f + 1 < all.length && f + 2 < all.length) { s++; f += 2; }
  add('Fast and slow pointers find the middle node, ' + all[s] + '.', { hl: [s] });
  second = first.splice(s + 1);
  add('Cut after the middle. Now there are two separate lists.');
  second.reverse();
  add('Reverse the second half, so its first node is the old last node.');
  while (first.length) {
    const a = first.shift(), b = second.shift();
    out.push(a); if (b !== undefined) out.push(b);
    add(b === undefined ? 'Only ' + a + ' is left: append it. Done.' : 'Take ' + a + ' from the first half, then ' + b + ' from the second.');
  }
  return { title: 'Reorder 1, 2, 3, 4, 5 into 1, 5, 2, 4, 3', frames };
}

function lruFig() {
  const cap = 2, frames = [];
  let order = [];
  const add = (say, extra = {}) => frames.push({ say, rows: [
    { type: 'array', label: 'list, most recent first (key:value)', v: order.map(([k, x]) => k + ':' + x), ...extra },
    { type: 'set', label: 'map: key → its node', v: order.map(([k]) => k).sort().map(k => k + ' → node ' + k) }] });
  add('An empty cache that holds 2 entries.');
  const put = (k, x) => {
    let say = 'put(' + k + ', ' + x + '): ';
    if (order.length === cap) { const [old] = order.pop(); say += 'the cache is full, so remove the tail, key ' + old + ', from the list and the map. Then '; }
    order.unshift([k, x]); add(say + 'add the new node at the front.', { hl: [0] });
  };
  const get = k => {
    const i = order.findIndex(e => e[0] === k);
    if (i < 0) return add('get(' + k + '): the map has no such key. Return -1.');
    const [e] = order.splice(i, 1); order.unshift(e);
    add('get(' + k + '): the map leads straight to the node. Move it to the front and return ' + e[1] + '.', { done: [0] });
  };
  put(1, 10); put(2, 20); get(1); put(3, 30); get(2);
  return { title: 'LRU cache of size 2', frames };
}

module.exports = {
  concept: {
    text: [
      "A linked list stores a sequence as separate little boxes called nodes. Each node holds one value and a pointer (an arrow) to the next node. The first node is the head, and the last node points to null, meaning \"nothing\".",
      "Think of a treasure hunt where each clue only tells you where the next one is. You cannot jump to the fifth clue: you have to follow the first four.",
      "The payoff is cheap editing. To insert or remove a node you only redirect a couple of arrows, while an array would have to shift every later element."
    ],
    fig: conceptFig()
  },
  intro: "Because you cannot jump to a position, these problems are solved by walking the list with a few well-chosen pointers, or by using a map to jump to a node. The patterns differ in what the pointers mean. Most bugs come from writing pointers in the wrong order.",
  patterns: [
    {
      name: "Reverse in place",
      idea: "Turn every arrow around, one node at a time. Before you turn an arrow, remember where it used to point, or you cannot reach the rest of the list. No new list is built, so this works whenever a problem needs some part of a list in backward order.",
      fig: reverseFig(),
      code: "Reverse in place",
      when: "You must reverse a whole list, a sub-range, or groups of k nodes, or the problem needs the second half read backward. Wording: “reverse the list”, “reverse nodes between positions left and right”, “reverse every k nodes”, “swap nodes in pairs”.",
      why: "You only need three pointers: the reversed part (`done`), the current node (`cur`) and the rest. Each node is visited once and its `next` changes once, so it is O(n) time and O(1) space. A recursive version also works but uses O(n) stack, which can overflow on a long list.",
      how: [
        "Save `rest = cur->next` before you overwrite anything.",
        "Point `cur->next` at `done`, then move `done = cur` and `cur = rest`.",
        "For a sub-range or a group of k, find the node before the range and the node after it, reverse exactly that many nodes, then reconnect the two ends.",
        "Use a dummy head when the range may start at the first node."
      ],
      watch: "If you write `cur->next = done` before saving `rest`, you lose the rest of the list. In Reverse Nodes in k-Group, first check that k nodes remain, and leave them alone if not. In Reverse Linked List II, save the node before the range first: the old first node becomes the last one and must link to what follows. Draw the arrows before you code.",
      cost: "O(n) time, O(1) space",
      problems: ["reverse-linked-list", "reverse-linked-list-ii", "swap-nodes-in-pairs", "reverse-nodes-in-k-group"]
    },
    {
      name: "Dummy head",
      idea: "Put a throwaway node in front of the list before you start. Then every real node has a node before it, and the first one needs no special code. At the end the answer is whatever follows the throwaway node.",
      fig: dummyFig(),
      code: "Dummy head",
      when: "You build a new list, or you delete or insert nodes, and the head itself might change. Wording: “merge two sorted lists”, “remove all nodes with value x”, “remove duplicates”, “partition around x”, “add two numbers”.",
      why: "Without a dummy the first node is a special case: the first append sets `head`, and every later one sets `prev->next`. With a dummy, one piece of code covers all cases.",
      how: [
        "Create `ListNode dummy;` and a `tail` pointer to it.",
        "Append nodes by `tail->next = node; tail = node;`, or unlink a node by `prev->next = prev->next->next`.",
        "After the loop, attach whatever remains (`tail->next = a ? a : b`) and, if you built from the end of two lists, end the new list with `nullptr`.",
        "Return `dummy.next`."
      ],
      watch: "Return `dummy.next`, never `&dummy`: the dummy is a local variable and disappears. When you move original nodes into a new list, set the last `tail->next = nullptr`, or an old link can create a cycle (Partition List does this with two chains). Merge K Sorted Lists repeats the merge step using a `std::priority_queue` (a heap) of nodes, in O(N log k) for N total nodes.",
      cost: "O(n) time, O(1) extra space",
      problems: ["merge-two-sorted-lists", "remove-linked-list-elements", "remove-duplicates-from-sorted-list", "partition-list", "add-two-numbers", "merge-k-sorted-lists"]
    },
    {
      name: "Fast and slow pointers",
      idea: "Walk the list with two pointers, one moving twice as fast as the other. If the list ends, the slow one is halfway when the fast one finishes. If the list loops, the fast one comes around and catches the slow one, like runners on a track.",
      fig: cycleFig(),
      code: "Fast and slow pointers",
      when: "You need the middle of a list, to know if it has a cycle, or the start of a cycle, without knowing the length. The same idea applies to a sequence defined by a function, such as `next = a[i]`.",
      why: "When `fast` reaches the end, `slow` has gone half as far, so it is at the middle. In a cycle the gap between them shrinks by exactly one node per round, so they must meet. After the meeting, send one pointer back to the head and move both one step at a time: they meet again at the first node of the cycle.",
      how: [
        "Start both pointers at `head`.",
        "Loop `while (fast && fast->next)`. Move `slow` by one and `fast` by two.",
        "If `slow == fast`, there is a cycle. For the entrance, set `slow = head` and advance both by one until they meet.",
        "If the loop ends, the list has no cycle, and `slow` is the middle (the second middle for an even length)."
      ],
      watch: "Write `fast && fast->next` in that order: `&&` stops early, and the reverse order crashes on an empty list. For even lengths, decide whether you want the first or second middle, and test on two nodes. Find the Duplicate Number treats the array as a list where `i` points to `a[i]`; this works because there are `n + 1` values in `[1, n]`, and the array is not changed.",
      cost: "O(n) time, O(1) space",
      problems: ["linked-list-cycle", "middle-of-the-linked-list", "find-the-duplicate-number", "palindrome-linked-list"]
    },
    {
      name: "Keep a gap between two pointers",
      idea: "To count from the end without knowing the length, send one pointer a few steps ahead first. Then move both together. When the front one hits the end, the back one is exactly that many steps behind it.",
      fig: gapFig(),
      when: "The target is measured from the end of the list, or two lists must be aligned by their ends: “remove the nth node from the end”, “kth node from the end”, “rotate the list by k”, “where do two lists intersect”.",
      why: "With `lead` kept `n` nodes ahead, `follow` is `n` nodes behind the end when `lead` gets there. That takes one pass and no length. For two lists that share a tail, walk `a` then `b`, and `b` then `a`: both pointers travel `lenA + lenB`, so they reach the shared node together, or both reach `nullptr`.",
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
      idea: "Some problems pair the front of a list with the back, which a one-way list cannot do directly. Cut the list in half and turn the second half around. Now you can walk both halves side by side from their starts.",
      fig: reorderFig(),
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
      idea: "A list is slow to search but fast to rearrange. A hash map is fast to search but has no order. Keep both, with the map pointing at the list nodes, and you can find an item and move it instantly. An iterator is a handle to one node, and `splice` moves that node by changing arrows only.",
      fig: lruFig(),
      when: "You need O(1) access to arbitrary nodes by key, or O(1) reordering after a lookup: caches with eviction, copying a list with extra pointers, designs that remove from the middle.",
      why: "The map takes you straight to the node, and a doubly linked list (arrows both ways) removes or moves it in O(1) without shifting anything. Together they give O(1) `get` and `put` in LRU Cache. For Copy List With Random Pointer, a map from each old node to its copy lets you set `random` in a second pass without searching.",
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
