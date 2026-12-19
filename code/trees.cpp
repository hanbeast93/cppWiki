#define OWN_NODES
#include "common.h"
//@ syntax TreeNode and traversal order
//: Recursion over a node has one base case, null. Testing null on entry is simpler than testing each child before the call.
struct TreeNode {
    int val;
    TreeNode* left = nullptr;
    TreeNode* right = nullptr;
};
//: Where you put the work decides the order. Before the calls is preorder: copy, serialize. Between them is inorder: sorted order in a BST. After them is postorder: anything computed from the children, or deleting the tree.
void inorder(const TreeNode* n, std::vector<int>& out) {
    if (!n) return;
    inorder(n->left, out);
    out.push_back(n->val);
    inorder(n->right, out);
}
//@ end
//@ brute
int height(const TreeNode* n) {
    return n ? 1 + std::max(height(n->left), height(n->right)) : 0;
}
int diameterNaive(const TreeNode* root) {
    if (!root) return 0;
    const int through = height(root->left) + height(root->right);
    return std::max({through, diameterNaive(root->left),
                     diameterNaive(root->right)});
}
//@ end
//@ example
//: The helper returns what the parent needs, the height, and updates `best` through a reference. Separating the returned value from the tracked one is the main idea here.
int heightAndBest(const TreeNode* n, int& best) {
    if (!n) return 0;
//: Both children are finished before the node uses them. This is postorder, and it means each height is computed exactly once.
    const int l = heightAndBest(n->left, best);
    const int r = heightAndBest(n->right, best);
//: The longest path that bends at this node uses `l` edges on the left and `r` on the right. The parent can extend only one side, so return the taller one plus this node.
    best = std::max(best, l + r);
    return 1 + std::max(l, r);
}
int diameterOfBinaryTree(const TreeNode* root) {
    int best = 0;
    heightAndBest(root, best);
    return best;
}
//@ end
//@ pattern Level-order BFS
//: Read `q.size()` once, before the inner loop. That number is the width of the current level. The queue grows while you loop, so testing `q.size()` in the condition would mix levels.
std::vector<std::vector<int>> levelOrder(TreeNode* root) {
    std::vector<std::vector<int>> out;
    std::queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        auto& level = out.emplace_back();  // reference to the new row
        for (auto width = q.size(); width > 0; --width) {
            TreeNode* n = q.front();
            q.pop();
            level.push_back(n->val);
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
    }
    return out;
}
//@ end
//@ pattern Pass bounds down
//: Comparing a node only with its children misses violations deeper in the tree. Pass down the open interval the node must lie in. Null pointers mean “no limit”, so no sentinel value can clash with a real one.
bool isValidBST(const TreeNode* n, const int* lo = nullptr,
                const int* hi = nullptr) {
    if (!n) return true;
    if ((lo && n->val <= *lo) || (hi && n->val >= *hi)) return false;
    return isValidBST(n->left, lo, &n->val)
        && isValidBST(n->right, &n->val, hi);
}
//@ end
//@ pattern Iterative inorder
//: The explicit stack replaces the call stack, so a degenerate tree can't overflow it. Go left as far as possible, visit, then turn right. In a BST this yields sorted order, so you can stop at the kth node.
int kthSmallest(const TreeNode* root, int k) {
    std::vector<const TreeNode*> path;
    for (const TreeNode* n = root; n || !path.empty(); n = n->right) {
        for (; n; n = n->left) path.push_back(n);
        n = path.back();
        path.pop_back();
        if (--k == 0) return n->val;
    }
    return -1;                             // fewer than k nodes
}
//@ end
TreeNode* randTree(int n) { if (!n) return nullptr; int l = rnd(0, n - 1); return new TreeNode(rnd(0, 99), randTree(l), randTree(n - 1 - l)); }
void freeTree(TreeNode* n) { if (!n) return; freeTree(n->left); freeTree(n->right); delete n; }
int main() {
    { TreeNode d(4), e(5), b(2, &d, &e), c(3), a(1, &b, &c); assert(diameterOfBinaryTree(&a) == 3 && levelOrder(&a).size() == 3 && levelOrder(nullptr).empty()); std::vector<int> o; inorder(&a, o); assert((o == std::vector<int>{4,2,5,1,3})); assert(kthSmallest(&a, 3) == 5 && kthSmallest(&a, 9) == -1); }
    for (int t = 0; t < 300; t++) { auto r = randTree(rnd(0, 15)); assert(diameterNaive(r) == diameterOfBinaryTree(r)); freeTree(r); }
    { TreeNode x(1), y(std::numeric_limits<int>::max()), z(2, &x, &y); assert(isValidBST(&z)); TreeNode p(3), q(6, &p), s(5, nullptr, &q); assert(!isValidBST(&s)); }
    { TreeNode* r = nullptr; for (int i = 0; i < 10000; i++) r = new TreeNode(i, r); bench("a one-sided tree of 10,000 nodes", [&] { return diameterNaive(r); }, [&] { return diameterOfBinaryTree(r); }); freeTree(r); }
    {
//@ syntax Recursive lambdas
//: A lambda has no name inside its own body, so it can't call itself directly. `std::function` solves that, at the cost of type erasure: an indirect call each time, and possibly a heap allocation. It must capture by reference, since it refers to the variable being initialized.
int calls = 0;
std::function<int(int)> fib = [&](int n) {
    ++calls;
    return n < 2 ? n : fib(n - 1) + fib(n - 2);
};
//: Passing the lambda to itself avoids that cost, and the compiler can inline it. C++23 makes this official with `[](this auto self, int n)`.
auto fast = [](auto&& self, int n) -> int {
    return n < 2 ? n : self(self, n - 1) + self(self, n - 2);
};
int a = fib(10), b = fast(fast, 10);    // both 55
//@ end
    assert(a == 55 && b == 55 && calls > 0);
    }
    {
//@ syntax std::queue
//: An adapter over `std::deque`: push at the back, read and pop at the front. As with `std::stack`, `pop()` returns nothing. Copy the front element before popping, because a reference to it dies with the pop.
std::queue<std::pair<std::string, int>> q;
q.emplace("root", 0);
auto [name, depth] = q.front();         // a copy
q.pop();                                // name is still valid
//@ end
    assert(name == "root" && depth == 0 && q.empty());
    }
    {
//@ syntax std::map and std::set are balanced trees
//: Both keep keys in order, usually as red-black trees, with O(log n) operations. Iteration is an inorder walk. Prefer them to a hash table when you need the minimum, the maximum, neighbors or ranges.
std::map<int, std::string> m{{20, "b"}, {10, "a"}, {30, "c"}};
int smallest = m.begin()->first;        // 10
int largest = m.rbegin()->first;        // 30
m.erase(m.lower_bound(10), m.lower_bound(25));   // drop keys in [10, 25)
//: `std::multiset` allows duplicates. `erase(value)` removes every copy; `erase(iterator)` removes one. Mixing these up is a classic bug.
std::multiset<int> ms{4, 4, 7};
ms.erase(ms.find(4));                   // {4, 7}
//@ end
    assert(smallest == 10 && largest == 30 && m.size() == 1 && ms.size() == 2);
    }
}
