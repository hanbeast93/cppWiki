#include "common.h"
//@ brute
int findKthLargestNaive(std::vector<int> nums, int k) {
    std::sort(nums.begin(), nums.end(), std::greater<>{});
    return nums[k - 1];                    // sorted n values to read one
}
//@ end
//@ example
//: `std::greater<int>` makes a min-heap. That looks backward for “largest”, but the heap holds the k best values so far, and you need fast access to the weakest of them, since it is the next to go.
int findKthLargest(const std::vector<int>& nums, int k) {
    std::priority_queue<int, std::vector<int>, std::greater<int>> best;
    for (int x : nums) {
        if (std::ssize(best) < k) {
            best.push(x);
//: Once the heap is full, compare with the top before touching it. On random data most values lose this O(1) test, so the O(log k) work is rare.
        } else if (x > best.top()) {
            best.pop();
            best.push(x);
        }
    }
//: The smallest of the k largest values is the kth largest.
    return best.top();
}
//@ end
//@ pattern Merge k sorted sources
//: Keep one candidate per list in a min-heap. Pop the smallest, then push its successor. The heap never holds more than k nodes, so merging N nodes costs O(N log k).
struct LaterNode {
    bool operator()(const ListNode* a, const ListNode* b) const {
        return a->val > b->val;            // smallest value on top
    }
};
ListNode* mergeKLists(const std::vector<ListNode*>& lists) {
    std::priority_queue<ListNode*, std::vector<ListNode*>, LaterNode> pq;
    for (ListNode* n : lists) if (n) pq.push(n);
    ListNode dummy;
    ListNode* tail = &dummy;
    while (!pq.empty()) {
        tail = tail->next = pq.top();
        pq.pop();
        if (tail->next) pq.push(tail->next);
    }
    return dummy.next;
}
//@ end
//@ pattern Two heaps for a running median
//: The lower half sits in a max-heap and the upper half in a min-heap, so the middle values are on the two tops. Passing every new number through `low` and then `high` keeps each element of `low` at or below each element of `high`.
class MedianFinder {
    std::priority_queue<int> low;
    std::priority_queue<int, std::vector<int>, std::greater<int>> high;

public:
    void addNum(int x) {
        low.push(x);
        high.push(low.top());
        low.pop();
        if (high.size() > low.size()) {
            low.push(high.top());
            high.pop();
        }
    }
    double findMedian() const {
        if (low.size() > high.size()) return low.top();
        return (static_cast<double>(low.top()) + high.top()) / 2;
    }
};
//@ end
//@ pattern Simulate time with a cooldown
//: Task Scheduler. The heap holds tasks that are ready, by remaining count. The queue holds cooling tasks with the time they are ready again. When nothing is ready, jump the clock forward instead of ticking.
int leastInterval(const std::vector<char>& tasks, int n) {
    std::array<int, 26> count{};
    for (char t : tasks) ++count[t - 'A'];
    std::priority_queue<int> ready;
    for (int c : count) if (c) ready.push(c);

    std::queue<std::pair<int, int>> cooling;   // {remaining, ready at}
    int time = 0;
    while (!ready.empty() || !cooling.empty()) {
        if (ready.empty()) time = std::max(time, cooling.front().second);
        while (!cooling.empty() && cooling.front().second <= time) {
            ready.push(cooling.front().first);
            cooling.pop();
        }
        const int left = ready.top() - 1;
        ready.pop();
        ++time;
        if (left > 0) cooling.emplace(left, time + n);
    }
    return time;
}
//@ end
int main() {
    assert(findKthLargest({3,2,1,5,6,4}, 2) == 5);
    for (int t = 0; t < 500; t++) { auto v = rndv(rnd(1, 15), -9, 9); int k = rnd(1, v.size()); assert(findKthLargest(v, k) == findKthLargestNaive(v, k)); }
    { ListNode c(7), b(4, &c), a(1, &b), e(5), d(2, &e); auto h = mergeKLists({&a, nullptr, &d}); std::string s; for (; h; h = h->next) s += std::to_string(h->val); assert(s == "12457"); }
    { MedianFinder m; m.addNum(1); m.addNum(2); assert(m.findMedian() == 1.5); m.addNum(3); assert(m.findMedian() == 2); }
    assert(leastInterval({'A','A','A','B','B','B'}, 2) == 8 && leastInterval({'A','C','A','B','D','B'}, 1) == 6 && leastInterval({'A','A','A','B','B','B'}, 0) == 6 && leastInterval({'A','A','A','B','B','B'}, 3) == 10);
    { auto v = rndv(1000000, 0, 1000000000); bench("1,000,000 numbers, k = 10", [&] { return findKthLargestNaive(v, 10); }, [&] { return findKthLargest(v, 10); }); }
    {
//@ syntax std::priority_queue
//: An adapter that keeps a vector in heap order. Its three parameters are element type, container and comparator. The default, `std::less`, puts the largest element on top. To change the comparator you must also spell out the container.
std::priority_queue<int> maxHeap;
std::priority_queue<int, std::vector<int>, std::greater<>> minHeap;
for (int x : {4, 1, 7}) { maxHeap.push(x); minHeap.push(x); }
int hi = maxHeap.top();                 // 7
int lo = minHeap.top();                 // 1
//: Building from a range is O(n), while n pushes cost O(n log n). `top()` returns a const reference: changing an element could break the heap order, so it isn't allowed.
std::vector<int> v{4, 1, 7};
std::priority_queue<int> built(v.begin(), v.end());
//: There is no search, no update and no removal from the middle. The usual workaround is lazy deletion: push the new version and ignore outdated entries when they reach the top.
built.pop();                            // removes 7, returns void
//@ end
    assert(hi == 7 && lo == 1 && built.top() == 4);
    }
    {
//@ syntax Custom comparators
//: The comparator means “a comes out after b”, so it reads backward from `std::sort`. With `a.cost > b.cost`, the cheapest job is on top. It must be a strict weak ordering: `>=` is undefined behavior.
struct Job { int id, cost; };
auto costlier = [](const Job& a, const Job& b) { return a.cost > b.cost; };
std::priority_queue<Job, std::vector<Job>, decltype(costlier)> jobs;
jobs.push({1, 50});
jobs.push({2, 10});
int next = jobs.top().id;               // 2
//: Since C++20, a lambda with no captures can be default-constructed, so you needn't pass it. If it captures anything, or you use an older standard, write `jobs(costlier)`.
//: For simple cases, let `std::pair` do the work: it compares `first`, then `second`. Put the priority first.
using CostNode = std::pair<int, int>;
std::priority_queue<CostNode, std::vector<CostNode>, std::greater<>> pq;
pq.emplace(5, 2);
auto [cost, node] = pq.top();
//@ end
    assert(next == 2 && cost == 5 && node == 2);
    }
    {
//@ syntax Heap algorithms and std::nth_element
//: `std::nth_element` partitions in O(n) on average: position k holds what a full sort would put there, with no larger element before it. It reorders its input. When all the data is in memory, it is often the best answer for “kth”.
std::vector<int> v{3, 2, 1, 5, 6, 4};
std::nth_element(v.begin(), v.begin() + 1, v.end(), std::greater<>{});
int second = v[1];                      // 5: the 2nd largest
//: `std::partial_sort` gives the first k in sorted order in O(n log k).
std::partial_sort(v.begin(), v.begin() + 3, v.end());    // {1, 2, 3, ...}
//: `priority_queue` is built on these functions. Use them directly when you need to see or reuse the underlying vector.
std::make_heap(v.begin(), v.end());     // v.front() is the maximum
std::pop_heap(v.begin(), v.end());      // moves the maximum to the back
int largest = v.back();                 // 6
v.pop_back();
//@ end
    assert(second == 5 && largest == 6 && v.size() == 5);
    }
}
