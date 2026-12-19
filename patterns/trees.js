// Patterns tab for Trees. See patterns/README.md for the format.
module.exports = {
  intro: "A tree problem is almost always a traversal plus a decision about what each node passes to its neighbors: a fact up to its parent, a constraint down to its children, or just its level. The patterns differ in the direction of that information and in the traversal order. The base case is nearly always a null pointer.",
  patterns: [
    {
      name: "Return a fact from each subtree",
      when: "The answer for a node is computed from the answers of its two children: height, balance, diameter, “can these two trees be equal”, best path sum, “rob or skip this node”. Wording: “maximum depth”, “is it balanced”, “longest path”, “maximum path sum”.",
      why: "Postorder visits both children before the node, so each node's result is ready when its parent asks for it. Each node is processed once, so the total is O(n). Computing the height again at every node, as a naive diameter or balance check does, costs O(n²) on a one-sided tree.",
      how: [
        "Finish the sentence “this function returns…” before you write code. The return value is what the parent needs.",
        "If the answer is something else (the diameter, the best path), keep it in a variable passed by reference, and update it at each node.",
        "Base case: a null node returns the neutral value (0 for height, 0 for a path gain).",
        "Combine: for Diameter, update `best = max(best, l + r)` and return `1 + max(l, r)`."
      ],
      watch: "The value you return and the value you track are different: the parent can extend only one side of a path, but the best path through a node may use both. In Maximum Path Sum, clamp each child's gain to 0 with `std::max(0, gain)`, because a negative branch is better skipped, and initialize the best to the smallest `int`, not 0, since all values can be negative. For House Robber III, return a pair `{rob, skip}` so that each node is solved once, instead of memoizing a map.",
      cost: "O(n) time, O(h) stack for tree height h",
      problems: ["maximum-depth-of-binary-tree", "balanced-binary-tree", "diameter-of-binary-tree", "binary-tree-maximum-path-sum", "house-robber-iii", "invert-binary-tree"]
    },
    {
      name: "Pass context down from the root",
      when: "What a node should do depends on the path above it: the sum so far, the number of nodes seen, the largest value on the path, the string of choices that led here. Wording: “root-to-leaf path with sum”, “count good nodes”, “all paths”, “numbers formed by paths”.",
      why: "Preorder gives each node the context of all its ancestors, with no search upward. The node updates the context and gives it to both children. Every node is visited once, so it is O(n). If the context is mutable (a path vector), you must undo your change before returning.",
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
      code: "Level-order BFS",
      when: "The answer is organized by depth: “level by level”, “right side view”, “zigzag”, “shallowest node that…”, “the leftmost value in the last row”. BFS also answers “nearest” questions, since it reaches nodes in order of distance from the root.",
      why: "A queue of the current frontier processes nodes in order of depth. Reading `q.size()` at the start of each level tells you how many nodes belong to it, because the nodes added during the loop belong to the next one. Every node is enqueued and dequeued once, so it is O(n).",
      how: [
        "Push the root if it is not null.",
        "While the queue is not empty, read `width = q.size()` once.",
        "Pop exactly `width` nodes, doing the per-level work, and push their non-null children.",
        "For a right-side view take the last node of each level. For a zigzag reverse every other level."
      ],
      watch: "Do not test `q.size()` in the loop condition, since the queue grows while you loop and levels get mixed. Handle the null root before the loop. For Maximum Width of a Binary Tree, number the nodes `2i` and `2i + 1`; indices grow exponentially on a deep tree, so subtract the first index of the level (and use `unsigned long long`). For Check Completeness, push null children too and make sure no node appears after the first null.",
      cost: "O(n) time, O(w) space for the widest level w",
      problems: ["binary-tree-level-order-traversal", "binary-tree-right-side-view", "binary-tree-zigzag-level-order-traversal", "maximum-width-of-binary-tree", "check-completeness-of-a-binary-tree", "find-bottom-left-tree-value"]
    },
    {
      name: "Pass bounds down",
      code: "Pass bounds down",
      when: "A rule about a BST must hold between a node and its far-away ancestors: “is this a valid BST”, “trim the tree to the range [low, high]”. A related idea is to steer by the BST order: “lowest common ancestor in a BST”, “insert a value”.",
      why: "In a BST every node in the left subtree is smaller than the node, not only the left child. Checking a node against its children misses a violation deeper in the tree. The fix is to pass down the open interval the node must lie in. Each step narrows it, so the work is O(n). When you only need to find a position or an ancestor, the order lets you discard a whole subtree at each step, so the cost is O(h).",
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
      code: "Iterative inorder",
      when: "You need the nodes of a BST in sorted order, or the kth one, or you need a tree traversal that cannot recurse: very deep trees, or an iterator that produces one node per call. Wording: “kth smallest”, “BST iterator”, “minimum difference between nodes”, “convert to a greater tree”.",
      why: "Inorder on a BST visits the keys in increasing order, and an explicit stack holds the path to the current node. That makes the traversal resumable and removes the risk of overflowing the call stack on a tree of depth 10^5 or more. You can stop at the kth node without visiting the rest, so the cost is O(h + k).",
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
      when: "A tree has to be rebuilt from its traversals or written to a string and read back: “construct from preorder and inorder”, “serialize and deserialize”, “find duplicate subtrees”, “is this a subtree of that one”.",
      why: "Preorder gives the root first. Inorder shows how many nodes belong to the left subtree: everything before the root's position. So each root splits both sequences, and the recursion consumes the preorder sequence left to right. Preorder with an explicit null marker uniquely describes a tree on its own, and encoding each subtree as a string or id lets you detect equal subtrees with a hash map.",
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
