// Patterns tab for Math & Geometry. See patterns/README.md for the format.
module.exports = {
  intro: "These problems rarely need a clever data structure. They need a careful simulation, an identity that removes a loop, or a few lines of geometry done with integers. The common risks are overflow, off-by-one at the edges of a matrix, and floating-point equality. The patterns below split into matrix moves, digit arithmetic, number tricks, and geometry on points.",
  patterns: [
    {
      name: "Rotate and flip a matrix in place",
      code: "Rotate in place: transpose, then mirror",
      when: "An n × n grid must be turned or flipped without a second grid. Typical wording: “rotate the image by 90 degrees”, “in place”, “mirror”, “transpose”. Rotation of a grid is also the core of turning a map or an occupancy grid to a new heading in robotics code.",
      why: "A 90° clockwise turn maps cell `(r, c)` to `(c, n - 1 - r)`. That is the same as a transpose, which swaps `(r, c)` with `(c, r)`, followed by reversing each row. Each step is a simple swap loop, so you avoid reasoning about four cells moving at once. Counterclockwise is reverse the rows first, then transpose, and 180° is two reversals.",
      how: [
        "Transpose: for `r` in `0..n-1` and `c` in `r + 1..n-1`, swap `m[r][c]` and `m[c][r]`.",
        "Reverse every row with `std::reverse`.",
        "If the rotation is by 180°, skip the transpose: reverse the order of the rows and also each row."
      ],
      watch: "Start the inner loop at `r + 1`. Starting at 0 swaps every pair twice and returns the original. This works only for square matrices: a rectangular matrix needs a new output of size `cols × rows`, with the same mapping `(r, c) -> (c, rows - 1 - r)`. State the direction explicitly, since clockwise and counterclockwise differ by which step comes first.",
      cost: "O(n²) time, O(1) extra space",
      problems: ["rotate-image", "rotate-array"]
    },
    {
      name: "Walk a grid with a direction table",
      code: "Spiral: walk, turn, shrink",
      when: "You visit or fill a matrix in a pattern that turns at the boundary, or a robot moves by headings. Typical wording: “spiral order”, “fill in a spiral”, “robot follows instructions, does it loop”.",
      why: "Headings are four vectors `{0,1}, {1,0}, {0,-1}, {-1,0}` in clockwise order, so turning right is `d = (d + 1) % 4` and turning left is `(d + 3) % 4`. For a spiral, the length of each leg shrinks in a known sequence (`cols`, `rows - 1`, `cols - 1`, ...), so the loop needs no boundary checks. For Robot Bounded in Circle, run the instructions once: if the robot is back at the origin, or it no longer faces north, repeating the cycle returns it to the origin within 4 rounds.",
      how: [
        "Store the four directions in an array and keep `d` as an index into it.",
        "Spiral: for each leg, step `steps[d % 2]` times, then decrement that counter. Stop when a counter is 0.",
        "Robot: keep `(x, y, d)`, apply the instruction string once, then test `(x, y) == (0, 0) || d != 0`."
      ],
      watch: "Check one row, one column and an empty input before you write the loop: a spiral of a single row must not step into row 1. Do not mix up `(row, col)` with `(x, y)`: moving down increases the row. For `spiral-matrix-ii`, the same walk fills in numbers instead of reading them.",
      cost: "O(rows · cols) time for a spiral, O(length) for the robot",
      problems: ["spiral-matrix", "spiral-matrix-ii", "robot-bounded-in-circle", "shift-2d-grid"]
    },
    {
      name: "Store extra state inside the matrix",
      when: "The update of each cell depends on its neighbours or on the row and column, and the statement asks for O(1) extra space. Typical wording: “set the entire row and column to zero”, “update all cells at the same time”, “in place”.",
      why: "If you write the result directly, later cells read already-changed values. Two fixes avoid a copy. Use part of the matrix as scratch space: the first row and column hold the flags for the others. Or encode the old and the new state in one integer, such as bit 0 for old and bit 1 for new, so that every read can still see the old value and a final pass shifts the new state down.",
      how: [
        "Set matrix zeroes: first record whether the first row and column themselves contain a zero. Then use them as flags for the rest.",
        "Game of Life: for each cell count live neighbours using only the old bit `value & 1`, and set the new bit `value |= 2` if the rule makes it live.",
        "Finish with a pass that moves the result into place, such as `value >>= 1`, and then apply the flags to the first row and column last."
      ],
      watch: "Handle the first row and column last. If you zero them early, the flags are lost. Count neighbours from the old bit only, or half of the updates see new values. The extra-space-free trick makes the code harder to read, so explain the simple O(m + n) version first and then the O(1) one.",
      cost: "O(m · n) time, O(1) extra space",
      problems: ["set-matrix-zeroes", "game-of-life"]
    },
    {
      name: "Digits by hand: carry arithmetic",
      when: "The numbers are too large for `int`, or arrive as strings or digit arrays. Typical wording: “plus one”, “multiply two numbers given as strings”, “column title”, “integer to Roman”, “add binary”.",
      why: "Schoolbook arithmetic is already an algorithm: process digits from the least significant end, keep a carry, and the result length is bounded. For multiplication, digit `i` of `a` times digit `j` of `b` lands at position `i + j + 1` of an array of length `m + n`, so the products can be accumulated without a second pass. The whole job is O(m · n), and no big-integer type is needed.",
      how: [
        "Walk from the last digit to the first, with `carry` starting at 0.",
        "Compute `sum = digitA + digitB + carry`, store `sum % base`, and set `carry = sum / base`.",
        "After the loop, add any leftover carry, strip leading zeros (but keep a single “0”), and reverse if you built the result backward."
      ],
      watch: "Plus One needs a new leading 1 only when every digit was 9. `c - '0'` converts a character to its value and `'0' + d` back, which needs a cast to `char`. Column titles are bijective base 26 (there is no zero digit), so subtract 1 before each `% 26`. Roman numerals work greedily on a fixed table of values from large to small, including the 900, 400, 90, 40, 9 and 4 entries.",
      cost: "O(length) for add, O(m · n) for multiply",
      problems: ["plus-one", "multiply-strings", "add-binary", "excel-sheet-column-title", "integer-to-roman", "roman-to-integer"]
    },
    {
      name: "Fast exponentiation and number identities",
      when: "A power, a root or a divisibility question has a huge input, or a loop would repeat the same step n times. Typical wording: “compute x to the power n”, “greatest common divisor”, “count the odd numbers in a range”, “is it a palindrome without a string”.",
      why: "Write the exponent in binary: `x^10` is `x^2 · x^8`. Squaring `x` each step and multiplying it into the result when the current bit is 1 needs only about `log2(n)` multiplications instead of `n`. The same halving idea makes `std::gcd` take O(log n) steps with Euclid's rule. Closed forms, like `(high + 1) / 2 - low / 2` for odd numbers in `[low, high]`, remove the loop altogether.",
      how: [
        "Convert the exponent to `long long` first. If it is negative, invert `x` and negate the exponent.",
        "Loop while the exponent is positive: if the low bit is set, multiply it into `result`; then square `x` and halve the exponent.",
        "For gcd, use `std::gcd` (C++17) or loop with `a % b`. For a palindrome number, reverse only the lower half of the digits."
      ],
      watch: "`-n` is undefined behaviour when `n` is `INT_MIN`, so widen before you negate. `a * b` with two `int` values overflows before it is widened, so cast one operand. `std::lcm(a, b)` can overflow even when both inputs fit, so use a wide type. Do not use `std::pow` or `std::sqrt` for exact integer answers: a result like 2.9999999 truncates to 2.",
      cost: "O(log n) time, O(1) space",
      problems: ["powx-n", "sqrtx", "greatest-common-divisor-of-strings", "count-odd-numbers-in-an-interval-range", "palindrome-number", "reverse-integer"]
    },
    {
      name: "Cycle detection on numbers",
      code: "Cycle detection on numbers",
      when: "A process maps a number to the next one and you ask whether it ends at a target or loops forever. Typical wording: “replace the number by the sum of the squares of its digits, repeat”.",
      why: "A function on a finite set of values must eventually repeat a value. For a number with up to 10 digits the digit-square sum is at most `10 · 81 = 810`, so the sequence enters a small range and either reaches 1 or cycles. Fast and slow pointers find the cycle in O(1) space, just as on a linked list, while a hash set would use O(cycle length) memory.",
      how: [
        "Define `next(n)` as the sum of the squares of the digits.",
        "Advance `slow` one step and `fast` two steps per round.",
        "Stop if `fast` reaches 1 (happy), or if `slow == fast` without having reached 1 (a cycle)."
      ],
      watch: "Check for 1 before you compare the pointers, since 1 maps to itself and would also look like a cycle. A hash set of seen values is just as correct and easier to explain, so offer it first and then show the O(1) space version.",
      cost: "O(log n) per step and a bounded number of steps, O(1) space",
      problems: ["happy-number", "find-the-duplicate-number"]
    },
    {
      name: "Points, lines and distances with integers",
      when: "The input is points, and you must count shapes, lines or distances: “maximum points on a line”, “count squares”, “best meeting point”, “angle between clock hands”. This is the geometry that robotics and autonomous-driving problems tend to reduce to.",
      why: "Exact answers come from integer arithmetic. A line through two points is described by its direction `(dx, dy)`. Dividing both by `std::gcd(|dx|, |dy|)` and fixing the sign (for example `dx > 0`, or `dx == 0` and `dy > 0`) gives a unique key, so equal slopes collide in a hash map without division or doubles. A square is fixed by one diagonal, with `|dx| == |dy| != 0`, and its two other corners are then known. Manhattan distance splits by axis, so the meeting point minimising it is the median of the x values and the median of the y values, chosen independently.",
      how: [
        "Max points on a line: for each anchor, count `{dy / g, dx / g}` keys over the other points, and take the biggest count plus the anchor.",
        "Detect squares: store a count of each point. For a query point, loop over stored points as the diagonal and multiply the counts of the two other corners.",
        "Meeting point: collect the rows and the columns of all people, sort each, take the middle element, and sum the distances to it. For angles, use `hour = 30 * (h % 12) + 0.5 * m`, `minute = 6 * m`, then take `min(d, 360 - d)` of the absolute difference."
      ],
      watch: "Never use the double slope `dy / dx`: it divides by zero for vertical lines and different fractions can round to the same double. Handle duplicate points explicitly if the statement allows them. A cross product, `(b - a) × (c - a) == 0`, is the integer test for three collinear points. Compare any floating-point angle against a tolerance, not with `==`. Cross products of coordinates up to 10⁵ can need `long long`.",
      cost: "Lines O(n²) time and O(n) space, Detect Squares O(n) per query, Meeting point O(n log n)",
      problems: ["max-points-on-a-line", "detect-squares", "best-meeting-point", "angle-between-hands-of-a-clock", "minimum-area-rectangle"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["powx-n", "sqrtx", "multiply-strings"],
    ["powx-n", "reverse-integer", "palindrome-number"],
    ["rotate-image", "spiral-matrix", "set-matrix-zeroes"],
    ["spiral-matrix", "shift-2d-grid", "matrix-diagonal-sum"]
  ]
};
