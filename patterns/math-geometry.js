// Patterns tab for Math & Geometry. See patterns/README.md for the format.

const range = n => Array.from({ length: n }, (_, i) => i);
const copy = g => g.map(r => [...r]);

function digitsFig() {
  let n = 472;
  const out = [];
  const rows = d => [
    { type: 'text', label: 'what is left', text: `n = ${n}` },
    { type: 'array', label: 'digits taken off, last first', v: [...out], ...d }
  ];
  const frames = [{ say: 'To look at the digits of 472, take them off the right end one at a time.', rows: rows({}) }];
  while (n > 0) {
    const old = n, d = n % 10;
    out.push(d);
    n = Math.floor(n / 10);
    frames.push({ say: `\`${old} % 10 = ${d}\` is the last digit (\`%\` is the remainder). \`${old} / 10 = ${n}\` drops it.`, rows: rows({ hl: [out.length - 1] }) });
  }
  frames.push({ say: 'n is 0, so stop. Three digits took three steps.', rows: rows({ done: range(out.length) }) });
  return { title: 'Taking the digits off 472 with % 10 and / 10', frames };
}

function rotateFig() {
  const m = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
  const rows = hl => [{ type: 'grid', label: 'm', v: copy(m), ...hl }];
  const frames = [{ say: 'Turn this square 90° clockwise. Step 1 is a transpose: mirror across the diagonal. Step 2 reverses each row.', rows: rows({}) }];
  for (let r = 0; r < 3; r++) for (let c = r + 1; c < 3; c++) {
    [m[r][c], m[c][r]] = [m[c][r], m[r][c]];
    frames.push({ say: `Transpose: swap (${r}, ${c}) with (${c}, ${r}).`, rows: rows({ hl: [[r, c], [c, r]] }) });
  }
  m.forEach((row, r) => {
    row.reverse();
    frames.push({ say: `Reverse row ${r}.`, rows: rows({ hl: range(3).map(c => [r, c]) }) });
  });
  frames.push({ say: 'Done: the old left column, bottom to top, is now the top row.', rows: rows({ done: [[0, 0], [0, 1], [0, 2]] }) });
  return { title: 'Rotate Image on a 3 × 3 matrix', frames };
}

function spiralFig() {
  const m = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
  const dirs = [[0, 1, 'right'], [1, 0, 'down'], [0, -1, 'left'], [-1, 0, 'up']];
  const steps = [4, 2], out = [], seen = [];
  const rows = leg => [
    { type: 'grid', label: 'matrix', v: m, hl: leg, done: seen.filter(s => !leg.includes(s)) },
    { type: 'array', label: 'output', v: [...out] }
  ];
  const frames = [{ say: 'Walk a leg, turn right, and walk the next one. Leg lengths: 4 across, then 2 down, and each gets 1 shorter after use.', rows: rows([]) }];
  let r = 0, c = -1;
  for (let d = 0; steps[d % 2] > 0; d++) {
    const [dr, dc, name] = dirs[d % 4], k = steps[d % 2], leg = [];
    for (let i = 0; i < k; i++) { r += dr; c += dc; out.push(m[r][c]); leg.push([r, c]); }
    seen.push(...leg);
    frames.push({ say: `Go ${name} ${k} ${k > 1 ? 'steps' : 'step'}, then shorten the ${d % 2 ? 'down/up' : 'across'} count to ${k - 1}.`, rows: rows(leg) });
    steps[d % 2]--;
  }
  frames.push({ say: 'The next count is 0, so every cell has been visited once.', rows: rows([]) });
  return { title: 'Spiral Matrix on a 3 × 4 grid', frames };
}

function zeroesFig() {
  const m = [[1, 1, 0, 1], [1, 1, 1, 1], [1, 0, 1, 1]];
  const R = m.length, C = m[0].length;
  const row0 = m[0].includes(0), col0 = m.some(r => r[0] === 0);
  const rows = a => [
    { type: 'grid', label: 'matrix', v: copy(m), ...a },
    { type: 'set', label: 'two saved flags', v: [`first row had a 0: ${row0}`, `first column had a 0: ${col0}`] }
  ];
  const top = range(C).map(c => [0, c]), left = range(R).map(r => [r, 0]);
  const frames = [{ say: 'First remember whether the first row and first column already contain a 0, because we are about to write notes into them.', rows: rows({ hl: [...top, ...left.slice(1)] }) }];
  for (let r = 1; r < R; r++) for (let c = 1; c < C; c++) if (m[r][c] === 0) {
    m[r][0] = 0; m[0][c] = 0;
    frames.push({ say: `(${r}, ${c}) is 0. Note it: set the start of row ${r} and the top of column ${c} to 0.`, rows: rows({ hl: [[r, c]], hl2: [[r, 0], [0, c]] }) });
  }
  for (let r = 1; r < R; r++) {
    for (let c = 1; c < C; c++) if (m[r][0] === 0 || m[0][c] === 0) m[r][c] = 0;
    frames.push({ say: `Fill row ${r} (not the first column): a cell becomes 0 if its row note or column note is 0.`, rows: rows({ hl: range(C - 1).map(c => [r, c + 1]), hl2: [[r, 0], ...top.slice(1)] }) });
  }
  if (row0) m[0].fill(0);
  if (col0) m.forEach(r => (r[0] = 0));
  frames.push({ say: `Last, handle the borders. The first row had a 0, so clear it. The first column ${col0 ? 'did too' : 'did not, so its other cells stay'}.`, rows: rows({ hl: top }) });
  return { title: 'Set Matrix Zeroes on a 3 × 4 grid', frames };
}

function multiplyFig() {
  const a = '23', b = '45', res = Array(a.length + b.length).fill(0);
  const rows = (i, j, r) => [
    { type: 'array', label: 'a', v: [...a], index: true, hl: i },
    { type: 'array', label: 'b', v: [...b], index: true, hl: j },
    { type: 'array', label: 'result digits', v: [...res], index: true, ...r }
  ];
  const frames = [{ say: 'Multiply digit by digit, from the right. The result has at most 2 + 2 = 4 digits.', rows: rows([], [], {}) }];
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    const p = +a[i] * +b[j], sum = p + res[i + j + 1];
    res[i + j + 1] = sum % 10;
    res[i + j] += Math.floor(sum / 10);
    frames.push({ say: `${a[i]} · ${b[j]} = ${p}, plus what is at position ${i + j + 1}, makes ${sum}. Keep ${sum % 10} there and add the carry ${Math.floor(sum / 10)} to position ${i + j}.`, rows: rows([i], [j], { hl: [i + j + 1], hl2: [i + j] }) });
  }
  frames.push({ say: `Read the digits, skipping any leading zeros: ${res.join('').replace(/^0+(?=.)/, '')}.`, rows: rows([], [], { done: range(res.length) }) });
  return { title: 'Multiply Strings: "23" × "45"', frames };
}

function powerFig() {
  let x = 3, e = 13, result = 1;
  const rows = () => [{ type: 'set', label: 'state', v: [`exponent e = ${e} (binary ${e.toString(2)})`, `x = ${x}`, `result = ${result}`] }];
  const frames = [{ say: 'Compute 3 to the power 13. Start with `result = 1`.', rows: rows() }];
  while (e > 0) {
    const bit = e & 1;
    if (bit) result *= x;
    const used = x;
    x *= x;
    e >>= 1;
    frames.push({ say: `The last bit is ${bit}: ${bit ? `multiply ${used} into the result` : 'leave the result alone'}. Then square x and drop that bit.`, rows: rows() });
  }
  frames.push({ say: `e is 0. The answer is ${result}, after 4 rounds instead of 13 multiplications.`, rows: rows() });
  return { title: 'Fast power: 3 to the 13', frames };
}

function cycleFig() {
  const next = n => [...String(n)].reduce((s, d) => s + d * d, 0);
  const seq = [2];
  while (!seq.includes(next(seq.at(-1)))) seq.push(next(seq.at(-1)));
  const back = next(seq.at(-1));
  let slow = 2, fast = next(2);
  const rows = x => [
    { type: 'list', label: 'each number leads to the next', v: seq, ...x },
    { type: 'text', label: 'after the last one', text: `${seq.at(-1)} leads back to ${back}` }
  ];
  const at = () => ({ ptr: { slow: seq.indexOf(slow), fast: seq.indexOf(fast) } });
  const frames = [{ say: 'Replace a number by the sum of its squared digits, again and again. Starting at 2, `fast` begins one step ahead of `slow`.', rows: rows(at()) }];
  while (fast !== 1 && slow !== fast) {
    slow = next(slow);
    fast = next(next(fast));
    frames.push({ say: `\`slow\` moves 1 step to ${slow}. \`fast\` moves 2 steps to ${fast}.`, rows: rows(at()) });
  }
  frames.push({ say: `They meet at ${slow} without ever seeing 1, so the sequence loops. 2 is not a happy number.`, rows: rows({ hl: [seq.indexOf(slow)] }) });
  return { title: 'Happy Number on 2: slow and fast pointers', frames };
}

function lineFig() {
  const P = [[4, 1], [1, 1], [3, 2], [5, 3], [2, 3], [1, 4]];
  const name = [...'ABCDEF'];
  const nodes = P.map(([x, y], i) => [40 + 70 * x, 290 - 60 * y, name[i]]);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const count = new Map();
  const rows = (g) => [
    { type: 'graph', label: 'points', nodes, ...g },
    { type: 'set', label: 'how many points share each direction (dy, dx) from A', v: [...count].map(([k, c]) => `${k} → ${c}`) }
  ];
  const frames = [{ say: `Fix point A at (${P[0]}) as the anchor. Every other point lies in some direction from it.`, rows: rows({ hl: [0] }) }];
  for (let i = 1; i < P.length; i++) {
    let dx = P[i][0] - P[0][0], dy = P[i][1] - P[0][1];
    const g = gcd(Math.abs(dx), Math.abs(dy));
    const raw = `dx = ${dx}, dy = ${dy}`;
    dx /= g; dy /= g;
    if (dx < 0 || (dx === 0 && dy < 0)) { dx = -dx; dy = -dy; }
    const key = `(${dy}, ${dx})`;
    count.set(key, (count.get(key) || 0) + 1);
    frames.push({ say: `${name[i]} (${P[i]}): ${raw}. Divided by ${g} and sign-fixed, the key is ${key}.`, rows: rows({ hl: [0], hl2: [i] }) });
  }
  const [bk, bc] = [...count].sort((a, b) => b[1] - a[1])[0];
  const on = [0, ...range(P.length).slice(1).filter(i => -(P[i][0] - P[0][0]) === P[i][1] - P[0][1])];
  frames.push({ say: `Key ${bk} appears ${bc} times, so ${bc} + 1 = ${bc + 1} points lie on one line. Repeat with every point as the anchor and keep the best.`, rows: rows({ done: on }) });
  return { title: 'Max Points on a Line, one anchor (A)', frames };
}

module.exports = {
  concept: {
    text: [
      "These problems are mostly about doing something exactly, with no clever data structure. You follow the rules step by step (this is called simulation), or you find a math shortcut that skips the steps.",
      "Three things come up often. A matrix is a grid, and `m[r][c]` means row `r` and column `c`, both counted from 0. A number's digits can be taken off one at a time. A point is a pair of coordinates `(x, y)`.",
      "Computers hold numbers in a limited size. An `int` stops at about 2.1 billion, and going past it is called overflow. Decimal numbers (floating point) are only approximate. So answers that must be exact are computed with whole numbers."
    ],
    fig: digitsFig()
  },
  intro: "These problems need a careful simulation, a math identity that removes a loop, or a few lines of geometry done with integers. The usual risks are overflow, off-by-one errors at the edges of a matrix, and comparing floating-point numbers with `==`. The patterns cover matrix moves, digit arithmetic, number tricks and geometry on points.",
  patterns: [
    {
      name: "Rotate and flip a matrix in place",
      idea: "A quarter turn of a square grid looks hard, but it is two easy moves. First mirror the grid across its diagonal. Then reverse every row. “In place” means you change the grid itself rather than making a copy.",
      fig: rotateFig(),
      code: "Rotate in place: transpose, then mirror",
      when: "An n × n grid must be turned or flipped without a second grid. Typical wording: “rotate the image by 90 degrees”, “in place”, “mirror”, “transpose”. Robotics code does the same when it turns a map to a new heading.",
      why: "A 90° clockwise turn moves cell `(r, c)` to `(c, n - 1 - r)`. A transpose (swap `(r, c)` with `(c, r)`) followed by reversing each row does exactly that. Each step is a simple swap loop, so you never juggle four cells at once. Counterclockwise is reverse each row first, then transpose.",
      how: [
        "Transpose: for `r` in `0..n-1` and `c` in `r + 1..n-1`, swap `m[r][c]` and `m[c][r]`.",
        "Reverse every row with `std::reverse`.",
        "For 180°, skip the transpose: reverse the order of the rows, then reverse each row."
      ],
      watch: "Start the inner loop at `r + 1`. Starting at 0 swaps every pair twice and changes nothing. This works only for square matrices: a rectangular one needs a new output of size `cols × rows`, with `(r, c) -> (c, rows - 1 - r)`. Check which direction is asked for.",
      cost: "O(n²) time, O(1) extra space",
      problems: ["rotate-image", "rotate-array"]
    },
    {
      name: "Walk a grid with a direction table",
      idea: "Write the four directions, right, down, left, up, in a small list. “Turn right” then means “move to the next entry in the list”. One loop can now walk any path that keeps turning.",
      fig: spiralFig(),
      code: "Spiral: walk, turn, shrink",
      when: "You visit or fill a matrix in a path that turns, or a robot moves by headings (the direction it faces). Typical wording: “spiral order”, “fill in a spiral”, “robot follows instructions, does it loop”.",
      why: "In `(row, col)` form the headings are `{0,1}, {1,0}, {0,-1}, {-1,0}`, clockwise. Turning right is `d = (d + 1) % 4` and left is `(d + 3) % 4`. In a spiral the leg lengths shrink in a known way (`cols`, `rows - 1`, `cols - 1`, ...), so no boundary checks are needed. For Robot Bounded in Circle, run the instructions once: it stays bounded exactly when it is back at the start or no longer faces north.",
      how: [
        "Store the four directions in an array and keep `d` as an index into it.",
        "Spiral: for each leg, step `steps[d % 2]` times, then decrease that counter. Stop when a counter is 0.",
        "Robot: keep `(x, y, d)`, apply the instructions once, then test `(x, y) == (0, 0) || d != 0`."
      ],
      watch: "Check a single row, a single column and an empty input: the code here reads `m[0]`, so an empty matrix needs a guard. A one-row spiral must not step into row 1. Do not mix up `(row, col)` with `(x, y)`: moving down increases the row. Spiral Matrix II uses the same walk to write numbers instead of reading them.",
      cost: "O(rows · cols) time for a spiral, O(length) for the robot",
      problems: ["spiral-matrix", "spiral-matrix-ii", "robot-bounded-in-circle", "shift-2d-grid"]
    },
    {
      name: "Store extra state inside the matrix",
      idea: "You must update a grid without a second grid, but changing a cell too early would mislead later steps. So keep your notes inside the grid itself. For example, use the first row and first column to record which rows and columns need clearing.",
      fig: zeroesFig(),
      when: "Each cell's new value depends on its neighbours or its row and column, and O(1) extra space is required. Typical wording: “set the entire row and column to zero”, “update all cells at the same time”, “in place”.",
      why: "Writing results directly means later cells read changed values. One fix: use the first row and column as flags for the others. Another: store old and new state in one integer (bit 0 old, bit 1 new), so every read still sees the old value and a last pass shifts the new state down.",
      how: [
        "Set Matrix Zeroes: first record whether the first row and column contain a zero. Then use them as flags for the rest.",
        "Game of Life: count live neighbours using only the old bit `value & 1`, and set the new bit with `value |= 2` if the cell should live.",
        "Finish with a pass that makes the new state current, such as `value >>= 1`. For zeroes, clear the first row and column last."
      ],
      watch: "Handle the first row and column last, or you lose the flags. In Game of Life count neighbours from the old bit only, or some cells see new values. The trick is harder to read, so explain the simple O(m + n) extra-space version first.",
      cost: "O(m · n) time, O(1) extra space",
      problems: ["set-matrix-zeroes", "game-of-life"]
    },
    {
      name: "Digits by hand: carry arithmetic",
      idea: "Do arithmetic the way you learned at school: one digit at a time, from the right, carrying over to the next column. This works for numbers far too big to fit in an `int`.",
      fig: multiplyFig(),
      when: "The numbers are too large for `int`, or arrive as strings or digit arrays. Typical wording: “plus one”, “multiply two numbers given as strings”, “column title”, “integer to Roman”, “add binary”.",
      why: "Process digits from the least significant end and keep a carry. The result length is bounded. In multiplication, digit `i` of `a` times digit `j` of `b` lands at position `i + j + 1` of an array of length `m + n`, so all products go into one array. No big-integer type is needed.",
      how: [
        "Walk from the last digit to the first, with `carry` starting at 0.",
        "Compute `sum = digitA + digitB + carry`, store `sum % base`, and set `carry = sum / base`.",
        "Add any leftover carry, strip leading zeros (but keep a single “0”), and reverse if you built the result backward."
      ],
      watch: "Plus One needs a new leading 1 only when every digit was 9. `c - '0'` gives a digit's value and `'0' + d` turns it back, with a cast to `char`. Column titles are base 26 without a zero digit, so subtract 1 before each `% 26`. Roman numerals are built greedily from a table of values, largest first, including 900, 400, 90, 40, 9 and 4.",
      cost: "O(length) for add, O(m · n) for multiply",
      problems: ["plus-one", "multiply-strings", "add-binary", "excel-sheet-column-title", "integer-to-roman", "roman-to-integer"]
    },
    {
      name: "Fast exponentiation and number identities",
      idea: "To raise a number to a big power, don't multiply one step at a time. Keep squaring it, which doubles the power each time, and multiply together only the squares you need. More generally, look for a formula or halving rule that skips the loop.",
      fig: powerFig(),
      when: "A power, root or divisibility question has a huge input, or a loop would repeat the same step n times. Typical wording: “x to the power n”, “greatest common divisor”, “count the odd numbers in a range”, “is it a palindrome without a string”.",
      why: "Every exponent is a sum of powers of two: `x^10 = x^2 · x^8`. Squaring each round and multiplying in when the current bit is 1 needs about `log2(n)` rounds instead of `n`. Euclid's rule, used by `std::gcd`, is also O(log n). A formula such as `(high + 1) / 2 - low / 2` counts the odd numbers in `[low, high]` with no loop.",
      how: [
        "Copy the exponent into a `long long`. If it is negative, invert `x` and negate the exponent.",
        "While the exponent is positive: if its low bit is set, multiply `x` into `result`. Then square `x` and halve the exponent.",
        "For gcd, use `std::gcd` (C++17) or loop with `a % b`. For a palindrome number, reverse only the lower half of the digits."
      ],
      watch: "`-n` is undefined behaviour when `n` is `INT_MIN`, so widen before negating. `a * b` with two `int` values overflows before the result is widened, so cast one operand. `std::lcm(a, b)` can overflow even when both inputs fit. Don't use `std::pow` or `std::sqrt` for exact integer answers: 2.9999999 truncates to 2.",
      cost: "O(log n) time, O(1) space",
      problems: ["powx-n", "sqrtx", "greatest-common-divisor-of-strings", "count-odd-numbers-in-an-interval-range", "palindrome-number", "reverse-integer"]
    },
    {
      name: "Cycle detection on numbers",
      idea: "A rule turns one number into the next, again and again. Either you reach the goal or you start going round in circles. Send two markers along the sequence, one twice as fast. If there is a circle, the fast one catches the slow one.",
      fig: cycleFig(),
      code: "Cycle detection on numbers",
      when: "A process maps a number to the next one and you ask whether it reaches a target or loops forever. Typical wording: “replace the number by the sum of the squares of its digits, repeat”.",
      why: "Values drawn from a finite set must eventually repeat. For a number of up to 10 digits the digit-square sum is at most `10 · 81 = 810`, so the sequence soon stays in a small range. Fast and slow pointers find the cycle in O(1) space, as on a linked list. A hash set uses memory proportional to the sequence length.",
      how: [
        "Define `next(n)` as the sum of the squares of the digits.",
        "Advance `slow` one step and `fast` two steps per round.",
        "Stop when `fast` reaches 1 (happy) or `slow == fast` (a cycle, if the value isn't 1)."
      ],
      watch: "Check for 1 before treating a meeting as a cycle, since 1 maps to itself. A hash set of seen values is just as correct and easier to explain, so offer it first and then the O(1) space version.",
      cost: "O(log n) per step and a bounded number of steps, O(1) space",
      problems: ["happy-number", "find-the-duplicate-number"]
    },
    {
      name: "Points, lines and distances with integers",
      idea: "Geometry questions give you points and ask about lines, shapes or distances. Describe a direction by how far you go across (`dx`) and up (`dy`), in whole numbers. Shrink both by their common factor, so that points on the same line get the same label and can be counted.",
      fig: lineFig(),
      when: "The input is points, and you count shapes, lines or distances: “maximum points on a line”, “count squares”, “best meeting point”, “angle between clock hands”. Robotics and self-driving problems often reduce to this.",
      why: "Integers give exact answers. Divide `(dx, dy)` by `std::gcd(|dx|, |dy|)` and fix the sign (`dx > 0`, or `dx == 0` and `dy > 0`) to get one key per slope, with no division into doubles. An axis-aligned square is fixed by a diagonal with `|dx| == |dy| != 0`. Manhattan distance (`|dx| + |dy|`) splits by axis, so the best meeting point is the median x and the median y.",
      how: [
        "Max points on a line: for each anchor, count the reduced `{dy / g, dx / g}` keys of the other points. The best count plus the anchor is a candidate.",
        "Detect squares: keep a count of each point. For a query point, try each stored point as the diagonal and multiply the counts of the other two corners.",
        "Meeting point: sort the rows and the columns of all people, take the middle of each, and sum the distances. Clock angle: `hour = 30 * (h % 12) + 0.5 * m`, `minute = 6 * m`, then `min(d, 360 - d)` of the absolute difference."
      ],
      watch: "Never use `dy / dx` as a double: vertical lines divide by zero and different fractions can round to the same value. Handle duplicate points if allowed. Three points are on one line exactly when the cross product `(b - a) × (c - a)` is 0, and it may need `long long`. Compare floating-point angles with a tolerance, not `==`.",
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
