// Patterns tab for Trees. See patterns/README.md for the format.
// Figure helpers: each one runs the algorithm and records a frame per step.
// Trees are arrays in level order: the children of index i are 2i+1 and 2i+2.
const present = (t, i) => i < t.length && t[i] != null;

function conceptFig() {
  const v = [8, 3, 10, 1, 6, null, 14], frames = [];
  const add = (say, extra) => frames.push({ say, rows: [{ type: 'tree', v, ...extra }] });
  add('The top node, 8, is the root.', { hl: [0] });
  add('8 is the parent of 3 and 10. They are its left child and right child.', { hl: [0], hl2: [1, 2] });
  add('Nodes with no children are leaves: 1, 6 and 14.', { done: [3, 4, 6] });
  add('A node with everything below it is a subtree. This is the left subtree of the root, itself a small tree.', { hl: [1, 3, 4], dim: [0, 2, 6] });
  add('This tree is also a binary search tree: smaller values are on the left, larger ones on the right. To find 6: it is below 8, go left.', { hl: [0] });
  add('6 is above 3, go right.', { hl: [1], dim: [2, 6, 3] });
  add('Found 6 after looking at only 3 nodes.', { done: [4], dim: [2, 6, 3] });
  return { title: 'Parts of a tree, then searching for 6', frames };
}

function diameterFig() {
  const v = [1, 2, 3, 4, 5], h = [], done = [], frames = [];
  let best = 0;
  const add = (say, extra) => frames.push({ say, rows: [
    { type: 'tree', v, done: [...done], ...extra },
    { type: 'set', label: 'height returned', v: v.map((x, i) => x + ' → ' + (h[i] ?? '?')) },
    { type: 'text', text: 'best path = ' + best + ' edges' }] });
  add('The diameter is the longest path between any two nodes, counted in edges (lines). Children answer first.', {});
  (function go(i) {
    if (!present(v, i)) return 0;
    const l = go(2 * i + 1), r = go(2 * i + 2);
    best = Math.max(best, l + r); h[i] = 1 + Math.max(l, r);
    add('Node ' + v[i] + ': left height ' + l + ', right height ' + r + '. A path bending here has ' + l + ' + ' + r + ' = ' + (l + r) + ' edges. Return height ' + h[i] + '.', { hl: [i] });
    done.push(i);
    return h[i];
  })(0);
  return { title: 'Diameter of the tree 1, 2, 3, 4, 5', frames };
}

function goodFig() {
  const v = [3, 1, 4, 3, null, 1, 5], good = [], bad = [], frames = [];
  const add = (say, extra) => frames.push({ say, rows: [
    { type: 'tree', v, done: [...good], dim: [...bad], ...extra },
    { type: 'text', text: 'good nodes = ' + good.length }] });
  add('A node is "good" if no node above it is larger. Each parent hands its child the largest value seen so far.', {});
  (function go(i, max) {
    if (!present(v, i)) return;
    const ok = v[i] >= max;
    (ok ? good : bad).push(i);
    add('Node ' + v[i] + ': largest above is ' + (max === -Infinity ? 'nothing' : max) + ', so it is ' + (ok ? '' : 'not ') + 'good. Its children receive ' + Math.max(max, v[i]) + '.', { hl: [i] });
    go(2 * i + 1, Math.max(max, v[i])); go(2 * i + 2, Math.max(max, v[i]));
  })(0, -Infinity);
  return { title: 'Count good nodes in 3, 1, 4, 3, _, 1, 5', frames };
}

function bfsFig() {
  const v = [1, 2, 3, 4, null, 5, 6], q = [0], seen = [], out = [], frames = [];
  const add = (say, extra) => frames.push({ say, rows: [
    { type: 'tree', v, done: [...seen], ...extra },
    { type: 'queue', label: 'queue (front on the left)', v: q.map(i => v[i]) },
    { type: 'text', text: 'levels so far: ' + (out.map(l => '[' + l.join(', ') + ']').join(' ') || 'none') }] });
  add('Put the root in the queue.', {});
  while (q.length) {
    const width = q.length, level = [], at = [...q];
    for (let k = 0; k < width; k++) {
      const i = q.shift(); level.push(v[i]); seen.push(i);
      for (const c of [2 * i + 1, 2 * i + 2]) if (present(v, c)) q.push(c);
    }
    out.push(level);
    add('The queue held ' + width + ' node' + (width > 1 ? 's' : '') + ', so this level is ' + level.join(', ') + '. Take them out and add their children at the back.', { hl: at });
  }
  return { title: 'Level by level over 1, 2, 3, 4, _, 5, 6', frames };
}

function boundsFig() {
  const v = [5, 1, 7, null, null, 4, 8], ok = [], frames = [];
  const add = (say, extra) => frames.push({ say, rows: [{ type: 'tree', v, done: [...ok], ...extra }] });
  add('Is this a valid binary search tree? 4 is smaller than its parent 7, so a parent-only check would say yes.', {});
  const fmt = x => x === null ? 'no limit' : x;
  (function go(i, lo, hi) {
    if (!present(v, i)) return true;
    const good = (lo === null || v[i] > lo) && (hi === null || v[i] < hi);
    add('Node ' + v[i] + ' must be above ' + fmt(lo) + ' and below ' + fmt(hi) + (good ? '. It is.' : '. It is not, because it sits right of the root 5. The tree is invalid.'), good ? { hl: [i] } : { hl2: [i] });
    if (!good) return false;
    ok.push(i);
    return go(2 * i + 1, lo, v[i]) && go(2 * i + 2, v[i], hi);
  })(0, null, null);
  return { title: 'Checking the bounds in 5, 1, 7, _, _, 4, 8', frames };
}

function inorderFig() {
  const v = [5, 3, 7, 2, 4], stack = [], out = [], visited = [], frames = [];
  let k = 3;
  const add = (say, extra) => frames.push({ say, rows: [
    { type: 'tree', v, done: [...visited], ...extra },
    { type: 'stack', label: 'stack (top on the right)', v: stack.map(i => v[i]) },
    { type: 'text', text: 'visited in order: ' + (out.join(', ') || 'none') }] });
  add('Find the 3rd smallest value. Start at the root with an empty stack.', { hl: [0] });
  for (let i = 0; present(v, i) || stack.length; i = 2 * i + 2) {
    if (present(v, i)) {
      const pushed = [];
      for (; present(v, i); i = 2 * i + 1) { stack.push(i); pushed.push(v[i]); }
      add('Go left as far as possible, saving each node: ' + pushed.join(', ') + '.', {});
    }
    i = stack.pop(); out.push(v[i]); visited.push(i);
    k--;
    add('Take the top node, ' + v[i] + '. It is next in sorted order.' + (k ? (present(v, 2 * i + 2) ? ' Then turn to its right child.' : ' It has no right child.') : ' It is the 3rd, so stop.'), { hl: [i] });
    if (!k) break;
  }
  return { title: '3rd smallest in the search tree 5, 3, 7, 2, 4', frames };
}

function buildFig() {
  const pre = [3, 9, 20, 15, 7], ino = [9, 3, 15, 20, 7], tree = Array(7).fill(null), frames = [];
  let p = 0;
  (function go(at, lo, hi) {
    if (lo > hi) return;
    const root = pre[p], m = ino.indexOf(root);
    tree[at] = root;
    const span = (a, b) => ino.slice(a, b + 1).join(', ') || 'nothing';
    frames.push({ say: 'Next in preorder is ' + root + '. In inorder, its left subtree is ' + span(lo, m - 1) + ' and its right subtree is ' + span(m + 1, hi) + '.', rows: [
      { type: 'array', label: 'preorder', v: pre, hl: [p], done: pre.map((_, i) => i).slice(0, p) },
      { type: 'array', label: 'inorder', v: ino, hl: [m], hl2: ino.map((_, i) => i).filter(i => i >= lo && i <= hi && i !== m) },
      { type: 'tree', v: [...tree], hl: [at] }] });
    p++;
    go(2 * at + 1, lo, m - 1); go(2 * at + 2, m + 1, hi);
  })(0, 0, ino.length - 1);
  return { title: 'Rebuild from preorder 3, 9, 20, 15, 7 and inorder 9, 3, 15, 20, 7', frames };
}

module.exports = {
  concept: {
    text: [
      "A tree is made of nodes joined from top to bottom. It starts at one node, the root. Each node can have children, and in a binary tree there are at most two, called left and right.",
      "Think of folders on a computer: a folder holds smaller folders, and each of those is again a folder. So every part of a tree is itself a tree, and one function can call itself on each child. That is recursion.",
      "A traversal means visiting every node in some order. Depth-first goes all the way down one branch before the next. Breadth-first visits one level at a time."
    ],
    fig: conceptFig()
  },
  intro: "A tree problem is almost always a traversal plus one decision: what each node passes on. It can pass a fact up to its parent, a limit down to its children, or just its level. The base case is nearly always a null pointer (a missing child).",
  patterns: [
    {
      name: "Return a fact from each subtree",
      idea: "Ask each child for a small answer, then combine the two into your own. A leaf's children are empty, so their answer is obvious, and results build upward from the bottom. It fits any question where a node's answer depends on what is below it.",
      fig: diameterFig(),
      when: "The answer for a node is computed from the answers of its two children: height, balance, diameter, “can these two trees be equal”, best path sum, “rob or skip this node”. Wording: “maximum depth”, “is it balanced”, “longest path”, “maximum path sum”.",
      why: "Postorder means both children are handled before the node, so their results are ready when needed. Each node is processed once, so it is O(n). Recomputing the height at every node, as a naive diameter or balance check does, costs O(n²) on a one-sided tree.",
      how: [
        "Finish the sentence “this function returns…” before you write code. The return value is what the parent needs.",
        "If the answer is something else (the diameter, the best path), keep it in a variable passed by reference, and update it at each node.",
        "Base case: a null node returns the neutral value (0 for height, 0 for a path gain).",
        "Combine: for Diameter, update `best = max(best, l + r)` and return `1 + max(l, r)`."
      ],
      watch: "The value you return and the value you track differ: the parent can extend only one side of a path, but the best path through a node may use both. In Maximum Path Sum, replace a negative child gain with 0 using `std::max(0, gain)`. Start the best at the smallest `int`, not 0, since all values can be negative. For House Robber III, return a pair `{rob, skip}` so each node is solved once.",
      cost: "O(n) time, O(h) stack for tree height h",
      problems: ["maximum-depth-of-binary-tree", "balanced-binary-tree", "diameter-of-binary-tree", "binary-tree-maximum-path-sum", "house-robber-iii", "invert-binary-tree"]
    },
    {
      name: "Pass context down from the root",
      idea: "Carry a note with you as you walk down from the root. Each node reads the note, updates it, and hands it to its children. It fits questions about the path from the root to a node.",
      fig: goodFig(),
      when: "What a node should do depends on the path above it: the sum so far, the number of nodes seen, the largest value on the path, the string of choices that led here. Wording: “root-to-leaf path with sum”, “count good nodes”, “all paths”, “numbers formed by paths”.",
      why: "Preorder means the node is handled before its children, so each one receives what its ancestors (the nodes above it) learned, without searching upward. Every node is visited once, so it is O(n). If the note is shared and changeable, such as a path vector, undo your change before returning.",
      how: [
        "Add parameters for the context: `int sum`, `int maxSoFar`, or a `std::vector<int>& path`.",
        "At a node, update the context, then test the goal. For “leaf” goals check `!n->left && !n->right`.",
        "Pass the updated context to both children. For a shared mutable path, `push_back` before recursing and `pop_back` after.",
        "Combine the children's counts, or collect the results into an output vector."
      ],
      watch: "A null child is not a leaf. In Path Sum, a node with one child is not a leaf, so testing sum at a null node gives the wrong answer for it. In Sum Root to Leaf Numbers, build the number as `cur * 10 + val` and pass it down by value. Copying the path vector at each call is O(n²) on a deep tree. Share one vector and undo each change.",
      cost: "O(n) time, O(h) stack",
      problems: ["path-sum", "count-good-nodes-in-binary-tree", "sum-root-to-leaf-numbers", "binary-tree-paths", "time-needed-to-inform-all-employees"]
    },
    {
      name: "Level-order BFS",
      idea: "Visit the tree one level at a time, top to bottom. A queue (first in, first out) holds the nodes waiting their turn: take one out, put its children in at the back. It fits anything asked per level, or the nearest node with some property.",
      fig: bfsFig(),
      code: "Level-order BFS",
      when: "The answer is organized by depth: “level by level”, “right side view”, “zigzag”, “shallowest node that…”, “the leftmost value in the last row”. BFS also answers “nearest” questions, since it reaches nodes in order of distance from the root.",
      why: "The queue releases nodes in order of depth. Reading `q.size()` at the start of a level tells you how many nodes belong to it, because nodes added during the loop belong to the next level. Each node enters and leaves once, so it is O(n).",
      how: [
        "Push the root if it is not null.",
        "While the queue is not empty, read `width = q.size()` once.",
        "Pop exactly `width` nodes, doing the per-level work, and push their non-null children.",
        "For a right-side view take the last node of each level. For a zigzag reverse every other level."
      ],
      watch: "Do not use `q.size()` in the loop condition: the queue grows while you loop, and levels get mixed. Handle a null root before the loop. For Maximum Width of Binary Tree, number the children of node `i` as `2i` and `2i + 1`; the numbers grow fast, so subtract the first number of each level and use `unsigned long long`. For Check Completeness, push null children too and make sure no node follows the first null.",
      cost: "O(n) time, O(w) space for the widest level w",
      problems: ["binary-tree-level-order-traversal", "binary-tree-right-side-view", "binary-tree-zigzag-level-order-traversal", "maximum-width-of-binary-tree", "check-completeness-of-a-binary-tree", "find-bottom-left-tree-value"]
    },
    {
      name: "Pass bounds down",
      idea: "In a binary search tree (BST), each step down narrows the range of values allowed there. Give each child that range. A node outside its range breaks the tree, even if it looks fine next to its parent.",
      fig: boundsFig(),
      code: "Pass bounds down",
      when: "A rule about a BST must hold between a node and its far-away ancestors: “is this a valid BST”, “trim the tree to the range [low, high]”. A related idea is to steer by the BST order: “lowest common ancestor in a BST”, “insert a value”.",
      why: "In a BST, every node in the left subtree is smaller than the node, not only the left child. So pass down the open interval the node must lie in. Each node is checked once, so validation is O(n). When you only need to find one position or ancestor, the order lets you skip a whole subtree at each step, so it costs O(h), where h is the tree height.",
      how: [
        "Pass `lo` and `hi` to the recursive call. Use null pointers (or `std::optional`) for “no limit”.",
        "Reject the node if `val <= lo` or `val >= hi`.",
        "For the left child the new upper bound is the node's value. For the right child the new lower bound is the node's value.",
        "For LCA in a BST, walk down: if both values are smaller go left, if both are larger go right, else the current node is the answer."
      ],
      watch: "Do not use `INT_MIN` and `INT_MAX` as the initial bounds. A node may hold exactly that value and be wrongly rejected, which is why the code uses null pointers. Decide with the interviewer whether duplicates are allowed; the strict `<=` and `>=` above forbid them. When trimming, the result of the recursive call replaces the child pointer, so assign it back.",
      cost: "O(n) time for validation and trimming, O(h) for a search or insert",
      problems: ["validate-binary-search-tree", "trim-a-binary-search-tree", "lowest-common-ancestor-of-a-binary-search-tree", "insert-into-a-binary-search-tree", "delete-node-in-a-bst"]
    },
    {
      name: "Iterative inorder",
      idea: "In a binary search tree, visiting left, then the node, then right gives the values in sorted order. Do that with your own stack (last in, first out) instead of recursion. Then you can pause after any value, for example at the kth one.",
      fig: inorderFig(),
      code: "Iterative inorder",
      when: "You need the nodes of a BST in sorted order, or the kth one, or you need a tree traversal that cannot recurse: very deep trees, or an iterator that produces one node per call. Wording: “kth smallest”, “BST iterator”, “minimum difference between nodes”, “convert to a greater tree”.",
      why: "The stack holds the nodes you passed and still have to visit. That makes the walk resumable and avoids overflowing the call stack on a tree of depth 10^5 or more. Stopping at the kth node costs O(h + k), where h is the tree height.",
      how: [
        "Go left as far as possible, pushing each node.",
        "Pop a node and visit it. This is the next in sorted order.",
        "Move to its right child and repeat.",
        "For a descending order (Convert BST to Greater Tree) swap the roles of left and right."
      ],
      watch: "The loop must continue while the current node is not null or the stack is not empty. An iterator class with `next()` and `hasNext()` keeps the stack between calls, which makes the space O(h) rather than O(n). For minimum difference between nodes, keep the previous value and compare only neighbors, since sorted order guarantees the minimum difference is between adjacent values.",
      cost: "O(n) time (O(h + k) to find the kth), O(h) space",
      problems: ["kth-smallest-element-in-a-bst", "binary-search-tree-iterator", "binary-tree-inorder-traversal", "minimum-distance-between-bst-nodes", "convert-bst-to-greater-tree"]
    },
    {
      name: "Build or encode a tree from a traversal",
      idea: "A traversal is a flat list of the values, and with the right extra information you can turn it back into the tree. Preorder (node first) tells you which value is the root. Inorder (node in the middle) tells you which values go left and which go right.",
      fig: buildFig(),
      when: "A tree has to be rebuilt from its traversals or written to a string and read back: “construct from preorder and inorder”, “serialize and deserialize”, “find duplicate subtrees”, “is this a subtree of that one”.",
      why: "Each root splits both lists, and the recursion uses up the preorder list from left to right. Preorder that also records each missing child describes a tree on its own. Writing each subtree as a string or id then lets a hash map find equal subtrees.",
      how: [
        "Build a map from value to inorder index so that finding the root's position is O(1).",
        "Take the next preorder value as the root, then recurse on the left range first (preorder order), then the right range.",
        "For serialization, write `val,` for a node and `#,` for null in preorder, and read tokens back in the same order.",
        "For duplicate subtrees, serialize each subtree in postorder and count the strings in a map."
      ],
      watch: "Without the map each root search costs O(n), giving O(n²) in total. Values must be unique for the inorder map to work. Build the left subtree before the right one: that is the order of the sequence. Preorder alone is not enough without null markers, and inorder alone never is. Long serialized strings make the duplicate-subtree map O(n²) in the worst case, so assign small integer ids to subtrees instead.",
      cost: "O(n) time with an index map, O(n) space",
      problems: ["construct-binary-tree-from-preorder-and-inorder-traversal", "construct-binary-tree-from-inorder-and-postorder-traversal", "serialize-and-deserialize-binary-tree", "find-duplicate-subtrees", "subtree-of-another-tree"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["diameter-of-binary-tree", "binary-tree-maximum-path-sum", "house-robber-iii"],
    ["balanced-binary-tree", "diameter-of-binary-tree"],
    ["binary-tree-inorder-traversal", "kth-smallest-element-in-a-bst", "binary-search-tree-iterator"],
    ["validate-binary-search-tree", "trim-a-binary-search-tree"]
  ]
};
