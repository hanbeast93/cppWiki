#include "common.h"
//@ brute
bool canJumpNaive(const std::vector<int>& nums) {
    const int n = std::ssize(nums);
    std::vector<char> reachable(n, 0);
    reachable[0] = 1;
    for (int i = 1; i < n; ++i)
        for (int j = 0; j < i; ++j)        // who can jump to i?
            if (reachable[j] && j + nums[j] >= i) { reachable[i] = 1; break; }
    return reachable[n - 1];
}
//@ end
//@ example
//: The reachable indices always form one block that starts at 0. If you can reach index 7, you can reach everything before it by jumping less far. So one number, the right edge, replaces the whole array.
bool canJump(const std::vector<int>& nums) {
    int reach = 0;
    for (int i = 0; i < std::ssize(nums); ++i) {
//: If `i` is beyond the edge, no earlier index can get here, and no later one can either.
        if (i > reach) return false;
        reach = std::max(reach, i + nums[i]);
    }
    return true;
}
//@ end
//@ pattern Kadane: extend or restart
//: At each element, either extend the current run or start again here. A negative running sum can only hurt what follows, so dropping it is always safe. `best` starts at the first element because the array may be all negative.
int maxSubArray(const std::vector<int>& nums) {
    int best = nums[0], run = 0;
    for (int x : nums) {
        run = std::max(run + x, x);
        best = std::max(best, run);
    }
    return best;
}
//@ end
//@ pattern Restart after a failure
//: Gas Station. If a trip from `start` runs dry at `i`, then every station between them fails too: you arrived at each with fuel to spare and still ran out. So skip them all. If the total is not negative, the last candidate must work.
int canCompleteCircuit(const std::vector<int>& gas, const std::vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < std::ssize(gas); ++i) {
        const int diff = gas[i] - cost[i];
        total += diff;
        tank += diff;
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total >= 0 ? start : -1;
}
//@ end
//@ pattern Close a segment as late as needed
//: Partition Labels. First record the last position of each letter. While scanning, the segment must stretch to the furthest last position seen. When the scan reaches that point, cut.
std::vector<int> partitionLabels(std::string_view s) {
    std::array<int, 26> last{};
    for (int i = 0; i < std::ssize(s); ++i) last[s[i] - 'a'] = i;
    std::vector<int> sizes;
    int start = 0, end = 0;
    for (int i = 0; i < std::ssize(s); ++i) {
        end = std::max(end, last[s[i] - 'a']);
        if (i == end) { sizes.push_back(end - start + 1); start = i + 1; }
    }
    return sizes;
}
//@ end
int main() {
    assert(canJump({2,3,1,1,4}) && !canJump({3,2,1,0,4}));
    for (int t = 0; t < 500; t++) { auto v = rndv(rnd(1, 10), 0, 3); assert(canJump(v) == canJumpNaive(v)); auto g = rndv(5, 0, 6), c = rndv(5, 0, 6); bool any = false; int r = canCompleteCircuit(g, c); for (int s = 0; s < 5; s++) { int k = 0; bool ok = true; for (int i = 0; i < 5; i++) { k += g[(s + i) % 5] - c[(s + i) % 5]; ok &= k >= 0; } any |= ok; if (s == r) assert(ok); } assert(any == (r >= 0)); }
    assert(maxSubArray({-2,1,-3,4,-1,2,1,-5,4}) == 6 && maxSubArray({-3,-1}) == -1);
    assert((partitionLabels("ababcbacadefegdehijhklij") == std::vector<int>{9,7,8}));
    { std::vector<int> v(30000, 1); bench("30,000 jumps of length 1", [&] { return canJumpNaive(v); }, [&] { return canJump(v); }); }
    {
//@ syntax Extremes and clamping
//: `std::max` takes two arguments of exactly the same type, so `std::max(0, v.size())` doesn't compile. Name the type or cast. For more than two values, pass a braced list.
std::vector<int> v{4, -1, 6};
auto longest = std::max<std::size_t>(2, v.size());       // 3
int top = std::max({4, 9, 2});          // 9
//: `std::max` returns a reference to one of its arguments. Binding `const auto&` to `std::max(a, b + 1)` can leave a dangling reference to a temporary, so store the result by value.
//: `std::minmax_element` returns a pair of iterators from one pass. `std::clamp` limits a value to a range.
auto [lo, hi] = std::minmax_element(v.begin(), v.end()); // *lo -1, *hi 6
int limited = std::clamp(15, 0, 10);    // 10
//@ end
    assert(longest == 3 && top == 9 && *lo == -1 && *hi == 6 && limited == 10);
    }
    {
//@ syntax std::accumulate and the type of the sum
//: The sum has the type of the initial value, not of the elements. Passing `0` adds in `int` and can overflow, even if you store the result in a `long long`. Pass `0LL`.
std::vector<int> big{2'000'000'000, 2'000'000'000};
long long total = std::accumulate(big.begin(), big.end(), 0LL);
//: `std::partial_sum` writes running totals. Give the output vector its size first, or use `std::back_inserter`.
std::vector<int> v{1, 2, 3};
std::vector<int> prefix;
std::partial_sum(v.begin(), v.end(), std::back_inserter(prefix));   // {1, 3, 6}
//@ end
    assert(total == 4000000000LL && prefix.back() == 6);
    }
    {
//@ syntax std::map as a sorted counter
//: Many greedy solutions repeatedly take the smallest or largest remaining item. A map gives you both ends, and unlike a heap it can also remove any key. Erase a key once its count reaches zero.
std::map<int, int> count;
for (int x : {3, 1, 2, 3}) ++count[x];
auto smallest = count.begin();          // {1, 1}
if (--smallest->second == 0) count.erase(smallest);
int largest = std::prev(count.end())->first;             // 3
//@ end
    assert(count.size() == 2 && largest == 3);
    }
}
