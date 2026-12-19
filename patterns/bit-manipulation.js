// Patterns tab for Bit Manipulation. See patterns/README.md for the format.
module.exports = {
  intro: "Bit problems treat an integer as a row of independent switches. Most of them fall into a few families: cancel pairs with XOR, peel off the lowest set bit, reason one bit column at a time, or use an integer as a set of up to about 20 items. The C++ details, signed shifts, widths and operator precedence, decide whether a correct idea actually passes.",
  patterns: [
    {
      name: "XOR cancels pairs",
      when: "Everything appears an even number of times except one or two values, or a range should be complete but one value is missing. Typical wording: “every element appears twice except one”, “find the missing number”, “two numbers appear once”. The usual extra condition is O(1) space.",
      why: "XOR is commutative and associative, `x ^ x` is 0 and `x ^ 0` is `x`. So the XOR of the whole array is the XOR of whatever has no partner, wherever the pairs sit. The naive version with a hash set uses O(n) memory for the same answer. For a missing number, XOR the numbers with `0..n`: every present value meets itself, and the missing one is left.",
      how: [
        "Start an accumulator at 0, the identity for XOR, and XOR in every element (and every expected index, if one is missing).",
        "For two unique values, the total is `a ^ b`. Take its lowest set bit, `d = t & -t`, to split the array into numbers with and without that bit set.",
        "XOR each group separately. Each group has exactly one of the two unique values, so each yields one answer."
      ],
      watch: "`t & -t` on `INT_MIN` is fine in two's complement but negating is signed overflow, so cast to `unsigned` or use `long long`. Start the accumulator at 0, not at the first element and also not at 1. XOR hides which element was left over when more than two are unpaired, so check the problem's promise.",
      cost: "O(n) time, O(1) space",
      problems: ["single-number", "missing-number", "single-number-iii"]
    },
    {
      name: "Peel off the lowest set bit",
      when: "You need to count the set bits, test whether a number is a power of two, or compare two numbers by how many bits differ. Typical wording: “number of 1 bits”, “is power of two”, “Hamming distance”.",
      why: "`x & (x - 1)` clears the lowest set bit: subtracting 1 turns that bit into 0 and every zero below it into 1, so the AND wipes out exactly that bit and leaves the rest. A loop that does this runs once per set bit, not once per bit position. A power of two has exactly one set bit, so `x & (x - 1)` is 0, and `x & -x` isolates the lowest bit.",
      how: [
        "Count bits: `while (x) { x &= x - 1; ++count; }`, or `std::popcount(x)` in C++20 on an unsigned value.",
        "Power of two: `n > 0 && (n & (n - 1)) == 0`.",
        "Hamming distance is `std::popcount(x ^ y)`, since XOR marks exactly the differing positions."
      ],
      watch: "Check `n > 0` for power of two, because 0 passes the AND test and negative numbers behave oddly. `std::popcount` needs an unsigned type, so cast an `int` first. Write the parentheses: `n & (n - 1) == 0` parses as `n & ((n - 1) == 0)`. On pre-C++20 compilers `__builtin_popcount` works but is not portable.",
      cost: "O(number of set bits) per value, O(1) with `std::popcount`",
      problems: ["number-of-1-bits", "power-of-two", "hamming-distance", "bitwise-and-of-numbers-range"]
    },
    {
      name: "DP over bits",
      code: "DP over bits",
      when: "You need a per-number bit property for every number from 0 to n, such as the bit count of each. Typical wording: “return an array of the number of 1s for 0 to n”.",
      why: "`i >> 1` is `i` with its last bit removed, and it is smaller than `i`, so its answer is already in the table. The answer for `i` is that value plus the dropped bit, `i & 1`. Calling a popcount loop for each number costs O(n log n), while the table costs O(n).",
      how: [
        "Set `bits[0] = 0`.",
        "For `i` from 1 to n, set `bits[i] = bits[i >> 1] + (i & 1)`.",
        "An equivalent form is `bits[i] = bits[i & (i - 1)] + 1`, which reuses the clear-lowest-bit identity."
      ],
      watch: "The array has size `n + 1`, since both 0 and `n` are included. The recurrence relies on `i >> 1 < i`, so fill in increasing order. Keep `i` non-negative: a signed shift of a negative number behaves differently.",
      cost: "O(n) time, O(n) space",
      problems: ["counting-bits", "gray-code"]
    },
    {
      name: "Add with logic gates",
      code: "Add with logic gates",
      when: "Arithmetic is forbidden, or you need to reverse, add or shift numbers whose width and overflow you control. Typical wording: “add two integers without using + or −”, “reverse the bits”, “reverse a 32-bit integer”.",
      why: "A full adder splits into two parts: XOR gives the sum of each bit without the carry, and `(a & b) << 1` gives the carries, which belong one position higher. Repeating with (sum, carry) until the carry is 0 gives the total, since each round moves the carries at least one position up. In 32 bits it stops after at most 32 rounds.",
      how: [
        "Convert both operands to `unsigned` so shifts and wrap-around are defined.",
        "While `y != 0`: compute `carry = (x & y) << 1`, then `x ^= y`, then `y = carry`.",
        "Convert `x` back to `int`. Since C++20 this conversion is defined as two's complement."
      ],
      watch: "Shifting a negative signed value left is undefined before C++20, and signed overflow always is, so do the work in `unsigned`. For Reverse Bits, read the lowest bit of the input and shift it into the result: `res = (res << 1) | (n & 1); n >>= 1;`, 32 times. Reverse Integer is a different issue: check for overflow before you multiply by 10, not after.",
      cost: "O(width) time, O(1) space",
      problems: ["sum-of-two-integers", "reverse-bits", "reverse-integer", "add-binary"]
    },
    {
      name: "One bit column at a time",
      when: "Pairs or groups interact bit by bit and a total over all pairs is wanted, or a rule repeats with period other than 2. Typical wording: “sum of Hamming distances between all pairs”, “every number appears three times except one”, “minimum flips to make a OR b equal c”.",
      why: "Bit positions do not interact in AND, OR and XOR, so you can solve each of the 32 columns separately and combine the answers. For all pairs, a column with `ones` ones and `zeros` zeros contributes `ones * zeros` differing pairs, which avoids the O(n²) pair loop. For “three times except one”, count the ones in each column modulo 3, and the remainder is that bit of the unique value.",
      how: [
        "Loop over the bit positions `b = 0..31`.",
        "In each, count how many numbers have that bit set, using `(x >> b) & 1` on unsigned values.",
        "Turn the count into a contribution: `ones * zeros`, `count % 3`, or the number of flips needed in that column. Sum or assemble the result."
      ],
      watch: "`ones * zeros` can reach about `n²/4`, which needs `long long` for `n` near 10⁴. Build the result with `1u << b` and keep it unsigned until the end, because setting bit 31 in an `int` is the sign bit. Single Number II can also be done with two state variables, but the per-column count is simpler to explain.",
      cost: "O(32 · n) time, O(1) space",
      problems: ["single-number-ii", "total-hamming-distance", "minimum-flips-to-make-a-or-b-equal-to-c", "maximum-xor-of-two-numbers-in-an-array"]
    },
    {
      name: "A set of up to 20 items in one int",
      code: "A set of up to 20 items in one int",
      when: "The input has at most about 20 items, and the problem asks about subsets, “which items are used”, or an assignment of items to groups. Typical wording: “all subsets”, “partition into k equal-sum subsets”, “visit every node once”.",
      why: "Each integer from 0 to `2^n - 1` is a different subset, and bit `i` says whether item `i` is in it. Masks are cheap to copy, compare and use as array indices, so `dp[mask]` is a natural table of “best result for this set of items”. A hash set of vectors would need far more memory and time for the same states.",
      how: [
        "Loop `mask` from 0 to `(1u << n) - 1` and treat bit `i` as “item `i` is chosen”.",
        "Visit the chosen items with `for (m = mask; m; m &= m - 1)` and `std::countr_zero(m)`, which costs one step per set bit.",
        "For DP over subsets, set `dp[0]` as the empty set and extend `dp[mask]` from `dp[mask without item]` or `dp[mask | (1u << i)]`."
      ],
      watch: "Shift `1u` or `1ULL`, never plain `1`, and never shift by the full width or more, which is undefined. The state count is `2^n`, so n = 20 is about a million but n = 30 is a billion: say that limit out loud. Subsets with duplicate values need sorting and a skip rule, or the masks produce repeated subsets.",
      cost: "O(2ⁿ · n) time for plain enumeration, O(2ⁿ) space for DP tables",
      problems: ["subsets", "subsets-ii", "partition-to-k-equal-sum-subsets"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["reverse-bits", "sum-of-two-integers", "number-of-1-bits"],
    ["power-of-two", "number-of-1-bits", "hamming-distance"],
    ["single-number", "number-of-1-bits", "power-of-two", "missing-number"],
    ["single-number-ii", "total-hamming-distance", "minimum-flips-to-make-a-or-b-equal-to-c"]
  ]
};
