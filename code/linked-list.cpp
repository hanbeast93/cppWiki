#define OWN_NODES
#include "common.h"
//@ syntax Nodes and pointers to pointers
//: The node LeetCode gives you. The constructor allows `new ListNode(1, rest)`. A raw `next` pointer expresses no ownership, so someone has to delete the nodes.
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};
//: A `ListNode**` points at the link itself: first the head pointer, then each node's `next`. Removing the head is no longer a special case, because you always rewrite the link that leads to the node.
ListNode* removeAll(ListNode* head, int target) {
    ListNode** link = &head;
    while (*link) {
        if ((*link)->val == target) {
            ListNode* dead = *link;
            *link = dead->next;
            delete dead;
        } else {
            link = &(*link)->next;
        }
    }
    return head;
}
//@ end
//@ brute
class LRUCacheNaive {
    std::size_t cap_;
    std::vector<std::pair<int, int>> items_;   // least recent first

public:
    explicit LRUCacheNaive(int capacity) : cap_(capacity) {}
    int get(int key) {
        for (std::size_t i = 0; i < items_.size(); ++i)
            if (items_[i].first == key) {
                auto item = items_[i];
                items_.erase(items_.begin() + i);   // shifts everything
                items_.push_back(item);
                return item.second;
            }
        return -1;
    }
    void put(int key, int value) {
        if (get(key) != -1) { items_.back().second = value; return; }
        if (items_.size() == cap_) items_.erase(items_.begin());
        items_.emplace_back(key, value);
    }
};
//@ end
//@ example
//: The list holds the entries, most recent first. The map stores list iterators, so a key leads straight to its node. The key is kept in the node as well: when you evict the tail, you need it to erase the map entry.
class LRUCache {
    using Entry = std::pair<int, int>;     // {key, value}
    std::size_t cap_;
    std::list<Entry> order_;
    std::unordered_map<int, std::list<Entry>::iterator> index_;

public:
    explicit LRUCache(int capacity) : cap_(capacity) {}
//: `splice` relinks the node to the front in O(1) without copying or allocating. The stored iterator stays valid, because the node itself doesn't move in memory.
    int get(int key) {
        const auto it = index_.find(key);
        if (it == index_.end()) return -1;
        order_.splice(order_.begin(), order_, it->second);
        return it->second->second;
    }
//: Updating an existing key also counts as using it, so it moves to the front.
    void put(int key, int value) {
        if (const auto it = index_.find(key); it != index_.end()) {
            it->second->second = value;
            order_.splice(order_.begin(), order_, it->second);
            return;
        }
//: Evict before inserting. Erase the map entry first: once `pop_back` destroys the node, `order_.back().first` no longer gives the right key.
        if (order_.size() == cap_) {
            index_.erase(order_.back().first);
            order_.pop_back();
        }
        order_.emplace_front(key, value);
        index_[key] = order_.begin();
    }
};
//@ end
//@ pattern Reverse in place
//: Three pointers: what is done, the current node and the rest. `std::exchange(a, b)` sets `a` to `b` and returns the old `a`, so save, flip and advance fit on two lines. Be ready to write the long form too.
ListNode* reverseList(ListNode* head) {
    ListNode* done = nullptr;
    while (head) {
        ListNode* rest = std::exchange(head->next, done);
        done = std::exchange(head, rest);
    }
    return done;
}
//@ end
//@ pattern Dummy head
//: A dummy node on the stack removes the “is this the first node?” branch. Nothing needs deleting. Return `dummy.next`, never `&dummy`.
ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
    ListNode dummy;
    ListNode* tail = &dummy;
    while (a && b) {
        ListNode*& smaller = a->val <= b->val ? a : b;   // alias a or b
        tail = tail->next = smaller;
        smaller = smaller->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}
//@ end
//@ pattern Fast and slow pointers
//: `fast` moves two steps for each step of `slow`. If there is a cycle, the gap closes by one each round, so they must meet. Otherwise `slow` stops at the middle. The order of the null checks matters.
bool hasCycle(const ListNode* head) {
    const ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}
//@ end
//@ syntax Owning nodes with std::unique_ptr
//: In your own class, let each node own the next one. `std::move` transfers ownership, and no `delete` is needed.
struct Node {
    int val;
    std::unique_ptr<Node> next;
};
void pushFront(std::unique_ptr<Node>& head, int v) {
    head = std::make_unique<Node>(v, std::move(head));   // C++20
}
//: A good point to raise in an interview: the default destructor is recursive, one stack frame per node, and can overflow on a long list. Clear it with a loop.
void clear(std::unique_ptr<Node>& head) {
    while (head) head = std::move(head->next);
}
//@ end
std::string show(ListNode* h) { std::string s; for (; h; h = h->next) s += std::to_string(h->val); return s; }
void freeList(ListNode* h) { while (h) { auto n = h->next; delete h; h = n; } }
int main() {
    auto l = new ListNode(1, new ListNode(2, new ListNode(3)));
    l = reverseList(l); assert(show(l) == "321"); l = reverseList(l);
    auto m = mergeTwoLists(l, new ListNode(1, new ListNode(4))); assert(show(m) == "11234"); assert(!hasCycle(m));
    m = removeAll(m, 1); assert(show(m) == "234"); auto last = m->next->next; last->next = m; assert(hasCycle(m)); last->next = nullptr; freeList(m);
    { std::unique_ptr<Node> h; for (int i = 0; i < 1000000; i++) pushFront(h, i); assert(h->val == 999999); clear(h); assert(!h); }
    { LRUCache c(2); c.put(1, 10); c.put(2, 20); assert(c.get(1) == 10); c.put(3, 30); assert(c.get(2) == -1 && c.get(3) == 30 && c.get(1) == 10); }
    for (int t = 0; t < 50; t++) { LRUCache a(3); LRUCacheNaive b(3); for (int i = 0; i < 100; i++) { int k = rnd(0, 6); if (rnd(0, 1)) assert(a.get(k) == b.get(k)); else { int v = rnd(0, 99); a.put(k, v); b.put(k, v); } } }
    { auto ops = rndv(50000, 0, 6000); auto run = [&](auto cache) { long long s = 0; for (int k : ops) { if (cache.get(k) == -1) cache.put(k, k); s++; } return s; };
      bench("50,000 lookups, capacity 5,000", [&] { return run(LRUCacheNaive(5000)); }, [&] { return run(LRUCache(5000)); }); }
    {
//@ syntax std::list and splice
//: A doubly linked list of separately allocated nodes. You get O(1) insert and erase anywhere, but no indexing and poor cache behavior. Its real advantage is stability: an iterator stays valid until its own element is erased.
std::list<int> a{1, 2, 3};
auto two = std::next(a.begin());        // O(n) steps in general
a.erase(a.begin());                     // two is still valid
//: `splice(pos, source, it)` relinks the node at `it` in front of `pos`. Nothing is copied or allocated, and no iterators are invalidated. It also works between lists, as LFU Cache needs.
a.splice(a.end(), a, two);              // {3, 2}
std::list<int> b;
b.splice(b.begin(), a, two);            // a is {3}, b is {2}
//: `std::forward_list` is the singly linked version. It saves one pointer per node and offers `insert_after` and `erase_after`, but no `size()`.
std::forward_list<int> f{5, 6};
f.erase_after(f.begin());               // {5}
//@ end
    assert(*two == 2 && b.size() == 1 && a.size() == 1 && f.front() == 5);
    }
}
