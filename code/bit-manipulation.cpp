#include "common.h"
//@ brute
int singleNumberNaive(const std::vector<int>& nums) {
    std::unordered_set<int> unpaired;
    for (int x : nums)
        if (!unpaired.insert(x).second) unpaired.erase(x);   // second sighting
    return *unpaired.begin();
}
//@ end
//@ example
//: `x ^ x` is 0, `x ^ 0` is `x`, and the order of operations doesn't matter. So pairs cancel wherever they are in the array, and only the single value remains. The start value must be 0, the identity for XOR.
int singleNumber(const std::vector<int>& nums) {
    int acc = 0;
    for (int x : nums) acc ^= x;
    return acc;
}
//: The same as one expression. `std::bit_xor<>` is the function object for `^`.
int singleNumberFold(const std::vector<int>& nums) {
    return std::accumulate(nums.begin(), nums.end(), 0, std::bit_xor<>{});
}
//@ end
//@ pattern DP over bits
//: Counting Bits. `i >> 1` is `i` without its last bit, and its answer is already known. Add the dropped bit back.
std::vector<int> countBits(int n) {
    std::vector<int> bits(n + 1, 0);
    for (int i = 1; i <= n; ++i) bits[i] = bits[i >> 1] + (i & 1);
    return bits;
}
//@ end
//@ pattern Add with logic gates
//: Sum of Two Integers. XOR adds without carrying, AND finds the positions that carry, and the shift moves them up. Doing it in `unsigned` avoids signed overflow. Converting back to `int` is well defined since C++20.
int getSum(int a, int b) {
    auto x = static_cast<unsigned>(a), y = static_cast<unsigned>(b);
    while (y) {
        const unsigned carry = (x & y) << 1;
        x ^= y;
        y = carry;
    }
    return static_cast<int>(x);
}
//@ end
//@ pattern A set of up to 20 items in one int
//: Each mask from 0 to 2ⁿ - 1 is one subset. Masks compare, copy and hash like any int, so they work well as DP states: `dp[mask]` is the best result for that set of items.
std::vector<std::vector<int>> subsets(const std::vector<int>& nums) {
    const int n = std::ssize(nums);
    std::vector<std::vector<int>> out(1u << n);
    for (unsigned mask = 0; mask < out.size(); ++mask)
        for (unsigned m = mask; m; m &= m - 1)       // visit set bits only
            out[mask].push_back(nums[std::countr_zero(m)]);
    return out;
}
//@ end
int main() {
    assert(singleNumber({4,1,2,1,2}) == 4);
    for (int t = 0; t < 300; t++) { std::set<int> s; for (int i = 0; i < 6; i++) s.insert(rnd(-50, 50)); std::vector<int> v; for (int x : s) { v.push_back(x); v.push_back(x); } v.pop_back(); std::shuffle(v.begin(), v.end(), rng); assert(singleNumber(v) == singleNumberNaive(v) && singleNumber(v) == singleNumberFold(v)); int a = rnd(-1000, 1000), b = rnd(-1000, 1000); assert(getSum(a, b) == a + b); }
    assert((countBits(5) == std::vector<int>{0,1,1,2,1,2})); assert(subsets({1,2,3}).size() == 8 && (subsets({1,2,3})[5] == std::vector<int>{1, 3}));
    { std::vector<int> v; for (int i = 0; i < 500000; i++) { v.push_back(i); v.push_back(i); } v.push_back(-1); std::shuffle(v.begin(), v.end(), rng); bench("1,000,001 numbers", [&] { return singleNumberNaive(v); }, [&] { return singleNumber(v); }); }
    {
//@ syntax Bitwise operators
//: Build a mask with a shift, then combine it. Shift `1u` or `1ULL`, not `1`, for high bits. Shifting by the width of the type or more is undefined behavior, so `1u << 32` is a bug.
unsigned x = 0b10110;                   // 22
const int i = 3;
bool on = (x >> i) & 1;                 // read:   false
x |= (1u << i);                         // set:    0b11110
x &= ~(1u << i);                        // clear:  0b10110
x ^= (1u << i);                         // toggle: 0b11110
//: Two identities do most of the work. `x & (x - 1)` removes the lowest set bit. `x & -x` keeps only that bit.
unsigned lowest = x & -x;               // 0b00010
x &= x - 1;                             // 0b11100
//: Comparison operators bind tighter than `&`, `|` and `^`. `x & 1 == 0` means `x & (1 == 0)`, which is always 0. Always use parentheses.
bool even = (x & 1) == 0;               // true
//@ end
    assert(!on && lowest == 2 && x == 0b11100 && even);
    }
    {
//@ syntax The <bit> header
//: C++20 gives portable names to what used to be compiler builtins. They accept only unsigned types, so cast an `int` first. On common CPUs each compiles to one or a few instructions.
const std::uint32_t u = 40;             // 0b101000
int ones = std::popcount(u);            // 2
int low = std::countr_zero(u);          // 3: index of the lowest set bit
int width = std::bit_width(u);          // 6: bits needed to store u
bool power = std::has_single_bit(u);    // false: not a power of two
//: Before C++20, GCC and Clang offer `__builtin_popcount` and `__builtin_ctz`. Note that `__builtin_ctz(0)` is undefined, while `std::countr_zero(0u)` returns 32.
int none = std::countr_zero(0u);        // 32
//@ end
    assert(ones == 2 && low == 3 && width == 6 && !power && none == 32);
    }
    {
//@ syntax Signed and unsigned shifts
//: `>>` on a negative `int` copies the sign bit, so a loop like `while (n) n >>= 1` never ends. Convert to `std::uint32_t` to shift in zeros. The fixed-width types also make the intent clear.
int n = -8;
int arithmetic = n >> 1;                // -4
std::uint32_t logical = static_cast<std::uint32_t>(n) >> 1;    // 0x7FFFFFFC
//: `std::bitset` prints bits and handles sets wider than 64. Its size is fixed at compile time.
std::string text = std::bitset<8>(22).to_string();      // "00010110"
//@ end
    assert(arithmetic == -4 && logical == 0x7FFFFFFCu && text == "00010110");
    }
}
