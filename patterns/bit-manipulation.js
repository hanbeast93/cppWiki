// Patterns tab for Bit Manipulation. See patterns/README.md for the format.

const range = n => Array.from({ length: n }, (_, i) => i);
const bits = (x, w) => [...x.toString(2).padStart(w, '0')];
const heads = w => range(w).map(i => String(2 ** (w - 1 - i)));   // place values, highest first
const ones = (r, x, w) => bits(x, w).flatMap((b, c) => (b === '1' ? [[r, c]] : []));

function bitsFig() {
  const a = 13, b = 6, w = 5;
  const rows = (label, res, x) => [{ type: 'grid', label: 'bits (the header is what each column is worth)', v: [bits(a, w), bits(b, w), res == null ? Array(w).fill('') : bits(res, w)], rows: ['a = 13', 'b = 6', 'result'], cols: heads(w), ...x }];
  const frames = [
    { say: 'A number is stored as bits, each 0 or 1. 13 is 8 + 4 + 1, so it is written `1101`.', rows: rows('', null, { hl: ones(0, a, w) }) },
    { say: '6 is 4 + 2, written `110`.', rows: rows('', null, { hl: ones(1, b, w) }) }
  ];
  const op = (res, say) => frames.push({ say: `${say} The result is ${res}.`, rows: rows('', res, { hl: ones(2, res, w) }) });
  op(a & b, '`a & b` (AND): 1 where both have a 1.');
  op(a | b, '`a | b` (OR): 1 where at least one has a 1.');
  op(a ^ b, '`a ^ b` (XOR): 1 where the two differ.');
  op(a << 1, '`a << 1`: every bit of `a` moves one place left, which doubles it.');
  op(a >> 1, '`a >> 1`: every bit of `a` moves one place right and the last one falls off, which halves it and rounds down.');
  return { title: 'Bits and the basic operators, using 13 and 6', frames };
}

function xorFig() {
  const v = [5, 3, 5, 7, 3], w = 3;
  let acc = 0;
  const rows = (x, a) => [
    { type: 'array', label: 'nums', v, ...a },
    { type: 'grid', label: 'XOR column by column', v: [x == null ? Array(w).fill('') : bits(x, w), bits(acc, w)], rows: ['x', 'acc'], cols: heads(w), hl: ones(1, acc, w) }
  ];
  const frames = [{ say: 'Start with `acc = 0`.', rows: rows(null, {}) }];
  v.forEach((x, i) => {
    const old = acc;
    acc ^= x;
    frames.push({ say: `\`acc = ${old} ^ ${x} = ${acc}\`. Each bit where \`x\` has a 1 flips.`, rows: rows(x, { hl: [i] }) });
  });
  frames.push({ say: `The two 5s undid each other, and so did the two 3s. Only ${acc} is left.`, rows: rows(null, { done: [3] }) });
  return { title: 'Single Number on [5, 3, 5, 7, 3]', frames };
}

function peelFig() {
  const w = 6;
  let x = 44, count = 0;
  const row = y => (y == null ? Array(w).fill('') : bits(y, w));
  const rows = (a, b, c, hl) => [
    { type: 'grid', label: 'one round of the loop', v: [row(a), row(b), row(c)], rows: ['x', 'x - 1', 'x & (x - 1)'], cols: heads(w), hl },
    { type: 'text', label: 'ones counted', text: `count = ${count}` }
  ];
  const frames = [{ say: `Count the 1 bits of ${x}.`, rows: rows(x, null, null, ones(0, x, w)) }];
  while (x) {
    const y = x & (x - 1), low = x & -x;
    count++;
    frames.push({ say: `${x} - 1 = ${x - 1}: the lowest 1 (worth ${low}) becomes 0 and the zeros below it become 1. The AND keeps ${y}, so exactly one 1 is gone.`, rows: rows(x, x - 1, y, [0, 1, 2].map(r => [r, w - 1 - Math.log2(low)])) });
    x = y;
  }
  frames.push({ say: `x is 0, so the loop stops. There were ${count} ones, found in ${count} rounds.`, rows: rows(0, null, null, []) });
  return { title: 'Counting the 1 bits of 44 with x & (x - 1)', frames };
}

function countFig() {
  const n = 7, dp = Array(n + 1).fill('');
  const rows = (b, hl, hl2) => [
    { type: 'array', label: 'i in binary', v: range(n + 1).map(i => i.toString(2)), index: true, ...b },
    { type: 'array', label: 'bits[i]: number of ones', v: [...dp], index: true, hl, hl2 }
  ];
  dp[0] = 0;
  const frames = [{ say: '0 has no 1 bits.', rows: rows({}, [0]) }];
  for (let i = 1; i <= n; i++) {
    const h = i >> 1;
    dp[i] = dp[h] + (i & 1);
    frames.push({ say: `Drop the last bit of ${i} (\`${i.toString(2)}\`) and you get ${h}. \`bits[${i}] = bits[${h}] + ${i & 1} = ${dp[i]}\`.`, rows: rows({ hl: [i], hl2: [h] }, [i], [h]) });
  }
  return { title: 'Counting Bits for 0 to 7', frames };
}

function addFig() {
  const a = 5, b = 7, w = 4;
  let x = a, y = b;
  const rows = (sum, carry) => [{ type: 'grid', label: 'x holds the sum so far, y the carries still to add', v: [bits(x, w), bits(y, w), sum == null ? Array(w).fill('') : bits(sum, w), carry == null ? Array(w).fill('') : bits(carry, w)], rows: ['x', 'y', 'x ^ y', '(x & y) << 1'], cols: heads(w), hl: [...(sum == null ? [] : ones(2, sum, w)), ...(carry == null ? [] : ones(3, carry, w))] }];
  const frames = [{ say: `Add ${a} and ${b} without using \`+\`.`, rows: rows() }];
  while (y) {
    const sum = x ^ y, carry = (x & y) << 1;
    frames.push({ say: `XOR adds each column and ignores carries: ${sum}. AND finds the columns with two 1s, and the shift moves those carries left: ${carry}.`, rows: rows(sum, carry) });
    x = sum; y = carry;
    frames.push({ say: y ? `Now x = ${x} and y = ${y}. Carries remain, so go again.` : `Now y = 0, no carries are left. The answer is ${x}.`, rows: rows() });
  }
  return { title: 'Sum of Two Integers: 5 + 7', frames };
}

function columnFig() {
  const v = [4, 14, 2], w = 4;
  let total = 0;
  const rows = (c, say) => [
    { type: 'grid', label: 'numbers in binary', v: v.map(x => bits(x, w)), rows: v.map(String), cols: heads(w), hl: c == null ? [] : v.map((_, r) => [r, c]) },
    { type: 'text', label: 'running total', text: `total = ${total}` }
  ];
  const frames = [{ say: 'The Hamming distance of two numbers is the number of columns where they differ. We want the sum over all pairs.', rows: rows() }];
  for (let c = w - 1; c >= 0; c--) {
    const k = v.filter(x => bits(x, w)[c] === '1').length, z = v.length - k;
    total += k * z;
    frames.push({ say: `Column ${heads(w)[c]}: ${k} ${k === 1 ? 'one' : 'ones'} and ${z} ${z === 1 ? 'zero' : 'zeros'}. Each one differs from each zero, so add ${k} · ${z} = ${k * z}.`, rows: rows(c) });
  }
  frames.push({ say: `All columns are done. The answer is ${total}.`, rows: rows() });
  return { title: 'Total Hamming Distance of [4, 14, 2]', frames };
}

function maskFig() {
  const items = ['A', 'B', 'C'];
  const frames = range(1 << items.length).map(mask => {
    const has = range(items.length).filter(i => (mask >> i) & 1);
    return {
      say: `mask = ${mask} is \`${mask.toString(2).padStart(3, '0')}\` in binary, so the subset is {${has.map(i => items[i]).join(', ')}}.`,
      rows: [
        { type: 'array', label: 'items (item i belongs to bit i)', v: items, index: true, hl: has },
        { type: 'grid', label: 'bits of mask', v: [bits(mask, 3)], cols: ['C', 'B', 'A'], hl: ones(0, mask, 3) }
      ]
    };
  });
  return { title: 'All subsets of {A, B, C} as the numbers 0 to 7', frames };
}

module.exports = {
  concept: {
    text: [
      "A computer stores every integer as a row of bits, which are digits that are 0 or 1. From the right, the columns are worth 1, 2, 4, 8 and so on. A bit that is 1 is called set.",
      "Bit operators work on whole rows at once. AND (`&`) keeps a 1 where both numbers have it. OR (`|`) keeps a 1 where either has it. XOR (`^`) gives a 1 where the two differ. Shifts (`<<`, `>>`) slide the row left or right.",
      "Think of an integer as a row of light switches. You can flip one, read one, or use the whole row to record which of a few items are chosen. Each operation takes a single fast step."
    ],
    fig: bitsFig()
  },
  intro: "Bit problems treat an integer as a row of independent switches. Most fall into a few families: cancel pairs with XOR, remove the lowest set bit, work one bit column at a time, or use an integer as a set of up to about 20 items. C++ details (signed shifts, widths, operator precedence) decide whether a correct idea actually passes.",
  patterns: [
    {
      name: "XOR cancels pairs",
      idea: "XOR-ing a number with itself gives 0, and the order does not matter. So XOR everything together, and everything that appears twice disappears. Whatever has no partner is left over.",
      fig: xorFig(),
      when: "Everything appears an even number of times except one or two values, or a range should be complete but one value is missing. Typical wording: “every element appears twice except one”, “find the missing number”, “two numbers appear once”. Usually O(1) extra space is required.",
      why: "XOR can be reordered freely, `x ^ x` is 0 and `x ^ 0` is `x`. So the XOR of the array equals the XOR of the unpaired values, wherever the pairs are. A hash set gives the same answer but uses O(n) memory. For a missing number, XOR the values together with `0..n`: every present value cancels with itself.",
      how: [
        "Start at 0 and XOR in every element (and every expected value `0..n` if one is missing).",
        "With two unique values `a` and `b`, the total `t` is `a ^ b`. `d = t & -t` is its lowest set bit, a column where `a` and `b` differ.",
        "Split the numbers by whether they have bit `d`, and XOR each group. Each group contains one of the two unique values."
      ],
      watch: "In `t & -t`, negating `INT_MIN` in an `int` is signed overflow, so compute it on `unsigned` or `long long`. Start the accumulator at 0. XOR cannot separate three or more unpaired values, so check what the problem promises.",
      cost: "O(n) time, O(1) space",
      problems: ["single-number", "missing-number", "single-number-iii"]
    },
    {
      name: "Peel off the lowest set bit",
      idea: "There is a one-line trick that turns off the rightmost 1 in a number: `x & (x - 1)`. Repeat it until the number is 0 and you have visited each 1 exactly once. It also answers “is there only one 1?”.",
      fig: peelFig(),
      when: "You need to count set bits, test for a power of two, or count how many bits two numbers differ in. Typical wording: “number of 1 bits”, “is power of two”, “Hamming distance” (the number of differing bit positions).",
      why: "Subtracting 1 turns the lowest set bit into 0 and every 0 below it into 1. The AND removes exactly that bit and leaves the higher ones. So the loop runs once per set bit, not once per position. A power of two has exactly one set bit, so `x & (x - 1)` is 0.",
      how: [
        "Count bits: `while (x) { x &= x - 1; ++count; }`, or `std::popcount(x)` (C++20) on an unsigned value.",
        "Power of two: `n > 0 && (n & (n - 1)) == 0`. To isolate the lowest set bit, use `x & -x`.",
        "Hamming distance is `std::popcount(x ^ y)`, since XOR marks exactly the positions that differ."
      ],
      watch: "Check `n > 0` for power of two, because 0 passes the AND test. `std::popcount` needs an unsigned type, so cast an `int` first. Write the parentheses: `n & (n - 1) == 0` means `n & ((n - 1) == 0)`. Before C++20, `__builtin_popcount` works on GCC and Clang but is not portable.",
      cost: "O(number of set bits) per value, O(1) with `std::popcount`",
      problems: ["number-of-1-bits", "power-of-two", "hamming-distance", "bitwise-and-of-numbers-range"]
    },
    {
      name: "DP over bits",
      idea: "You need an answer about bits for every number from 0 to n. Reuse earlier answers: chopping the last bit off a number gives a smaller number you have already solved. Then only that last bit is left to count.",
      fig: countFig(),
      code: "DP over bits",
      when: "You need a bit property for every number from 0 to n, such as the count of ones. Typical wording: “return an array of the number of 1s for 0 to n”.",
      why: "`i >> 1` is `i` with its last bit removed, and it is smaller than `i`, so it is already in the table. The answer for `i` is that value plus the dropped bit, `i & 1`. Counting each number separately costs O(n log n), the table costs O(n).",
      how: [
        "Set `bits[0] = 0`.",
        "For `i` from 1 to n, set `bits[i] = bits[i >> 1] + (i & 1)`.",
        "Another form is `bits[i] = bits[i & (i - 1)] + 1`, which removes the lowest set bit instead."
      ],
      watch: "The array has size `n + 1`, since both 0 and `n` are included. Fill in increasing order, because each entry reads a smaller one. Keep `i` non-negative: shifting a negative number behaves differently.",
      cost: "O(n) time, O(n) space",
      problems: ["counting-bits", "gray-code"]
    },
    {
      name: "Add with logic gates",
      idea: "Add two numbers the way a circuit does. One operator gives the sum of each column while ignoring carries. Another finds where the carries are. Add the carries back in the same way until none are left.",
      fig: addFig(),
      code: "Add with logic gates",
      when: "Arithmetic is forbidden, or you must reverse, add or shift numbers and control width and overflow yourself. Typical wording: “add two integers without using + or −”, “reverse the bits”, “reverse a 32-bit integer”.",
      why: "XOR gives each column's sum without the carry. `(a & b) << 1` gives the carries, one column higher. Sum plus carry still equals the original total. Each round pushes the carries at least one column left, so in 32 bits it stops within about 32 rounds.",
      how: [
        "Convert both numbers to `unsigned`, so shifts and wrap-around are well defined.",
        "While `y != 0`: compute `carry = (x & y) << 1`, then `x ^= y`, then `y = carry`.",
        "Convert `x` back to `int`. Since C++20 this is defined (two's complement, the usual way negative numbers are stored)."
      ],
      watch: "Before C++20, left-shifting a negative value is undefined, and signed overflow always is, so work in `unsigned`. For Reverse Bits, do `res = (res << 1) | (n & 1); n >>= 1;` 32 times. Reverse Integer is different: check for overflow before you multiply by 10, not after.",
      cost: "O(width) time, O(1) space",
      problems: ["sum-of-two-integers", "reverse-bits", "reverse-integer", "add-binary"]
    },
    {
      name: "One bit column at a time",
      idea: "Write all the numbers in binary, one under another. Bit columns don't affect each other, so solve each column on its own and add up the results. A column is just a pile of 0s and 1s, which is easy to count.",
      fig: columnFig(),
      when: "You want a total over all pairs of numbers bit by bit, or a value repeats a number of times other than two. Typical wording: “sum of Hamming distances between all pairs”, “every number appears three times except one”, “minimum flips to make a OR b equal c”.",
      why: "AND, OR and XOR never mix positions, so the 32 columns are independent. In a column with `ones` ones and `zeros` zeros, `ones * zeros` pairs differ, which avoids the O(n²) pair loop. For “three times except one”, the count of ones modulo 3 is that bit of the lone value.",
      how: [
        "Loop over bit positions `b = 0..31`.",
        "Count how many numbers have that bit set, using `(x >> b) & 1` on unsigned values.",
        "Turn the count into a contribution: `ones * zeros`, `count % 3`, or the flips that column needs. Sum or assemble the result."
      ],
      watch: "`ones * zeros` is at most about `n²/4` per column, and the sum over 32 columns can exceed `int`, so use `long long` unless the statement bounds the answer. Build results with `1u << b` and stay unsigned until the end, since bit 31 of an `int` is the sign bit. Single Number II can also use two state variables, but counting columns is easier to explain.",
      cost: "O(32 · n) time, O(1) space",
      problems: ["single-number-ii", "total-hamming-distance", "minimum-flips-to-make-a-or-b-equal-to-c", "maximum-xor-of-two-numbers-in-an-array"]
    },
    {
      name: "A set of up to 20 items in one int",
      idea: "Give each item one bit: 1 means “in the set”, 0 means “not”. Then one integer, called a mask, describes a whole subset. Counting from 0 upward walks through every possible subset.",
      fig: maskFig(),
      code: "A set of up to 20 items in one int",
      when: "There are at most about 20 items, and the question is about subsets, “which items are used”, or assigning items to groups. Typical wording: “all subsets”, “partition into k equal-sum subsets”, “visit every node once”.",
      why: "Each integer from 0 to `2^n - 1` is a different subset. Masks are cheap to copy and compare, and work as array indices, so `dp[mask]` can hold the best result for that set. A hash set of vectors would need far more memory and time.",
      how: [
        "Loop `mask` from 0 to `(1u << n) - 1`. Bit `i` set means item `i` is chosen.",
        "Visit only the chosen items with `for (m = mask; m; m &= m - 1)` and `std::countr_zero(m)` (the index of the lowest set bit).",
        "For DP over subsets, `dp[0]` is the empty set. Build `dp[mask]` from `mask` without one item, or push into `dp[mask | (1u << i)]`."
      ],
      watch: "Shift `1u` or `1ULL`, never plain `1`, and never by the full width or more, which is undefined. There are `2^n` states: n = 20 is about a million, n = 30 is about a billion. Duplicate values need sorting and a skip rule, or you get repeated subsets.",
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
