// Patterns tab for Stack. See patterns/README.md for the format.
// Figures are built by running each algorithm, so the pictures match the code.
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
const top = st => (st.length ? [st.length - 1] : []);

function pushPopFig() {
  const st = [], frames = [];
  const frame = (say, out = "nothing yet") => frames.push({ say, rows: [
    { type: "stack", label: "stack (top on the right)", v: [...st], hl: top(st) },
    { type: "text", text: "last popped: " + out }] });
  frame("The stack starts empty.");
  for (const x of ["A", "B", "C"]) { st.push(x); frame("Push " + x + ": it goes on top."); }
  let x = st.pop();
  frame("Pop: you get " + x + ", the newest item.", x);
  st.push("D"); frame("Push D: it lands on top of B.", x);
  while (st.length) { x = st.pop(); frame("Pop: you get " + x + (st.length ? "." : ". The oldest item comes out last."), x); }
  return { title: "Push and pop: last in, first out", frames };
}

function tempsFig() {
  const t = [73, 75, 71, 72, 76], out = t.map(() => 0), st = [], frames = [];
  const frame = (say, i, settled) => frames.push({ say, rows: [
    { type: "array", label: "temperature per day", v: t, index: true, hl: [i], ...(settled === undefined ? {} : { hl2: [settled] }) },
    { type: "stack", label: "waiting days (day: temp)", v: st.map(d => d + ": " + t[d]), hl: top(st) },
    { type: "array", label: "answer: days waited", v: [...out], ...(settled === undefined ? {} : { done: [settled] }) }] });
  t.forEach((x, i) => {
    while (st.length && t[st[st.length - 1]] < x) {
      const d = st.pop(); out[d] = i - d;
      frame(x + " is warmer than day " + d + " (" + t[d] + "). Pop it: it waited " + (i - d) + " day(s).", i, d);
    }
    st.push(i);
    frame("Day " + i + " (" + x + ") now waits for something warmer. Push it.", i);
  });
  return { title: "Daily Temperatures on [73, 75, 71, 72, 76]", frames };
}

function bracketFig() {
  const s = [..."([]{})"], close = { "(": ")", "[": "]", "{": "}" }, st = [], frames = [];
  s.forEach((c, i) => {
    let say;
    if (close[c]) { st.push(close[c]); say = "Read " + c + ". Push the closer we now expect: " + close[c] + "."; }
    else { st.pop(); say = "Read " + c + ". It matches the top, so pop."; }
    frames.push({ say, rows: [{ type: "array", label: "text", v: s, hl: [i], done: range(0, i) }, { type: "stack", label: "expected closers", v: [...st], hl: top(st) }] });
  });
  frames[frames.length - 1].say += " The stack is empty at the end, so the string is valid.";
  return { title: "Valid Parentheses on \"([]{})\"", frames };
}

function minStackFig() {
  const st = [], frames = [];
  const frame = say => frames.push({ say, rows: [
    { type: "stack", label: "entries (value, min so far)", v: st.map(e => e[0] + ", min " + e[1]), hl: top(st) },
    { type: "text", text: "getMin() = " + st[st.length - 1][1] }] });
  for (const x of [5, 7, 3, 8]) {
    st.push([x, st.length ? Math.min(x, st[st.length - 1][1]) : x]);
    frame("Push " + x + ". Next to it, store the smallest value from the bottom up to here: " + st[st.length - 1][1] + ".");
  }
  for (let k = 0; k < 2; k++) { const [x] = st.pop(); frame("Pop " + x + ". The new top already knows its minimum."); }
  return { title: "Min Stack: push 5, 7, 3, 8, then pop twice", frames };
}

function histogramFig() {
  const h = [2, 1, 5, 6, 2, 3, 0], st = [], frames = [];
  let best = 0;
  const frame = (say, i, rect = []) => frames.push({ say, rows: [
    { type: "array", label: "bar heights (the last 0 is added)", v: h, index: true, hl: [i], done: rect.filter(x => x !== i) },
    { type: "stack", label: "open bars (index: height)", v: st.map(j => j + ": " + h[j]), hl: top(st) },
    { type: "text", text: "best area = " + best }] });
  for (let i = 0; i < h.length; i++) {
    while (st.length && h[st[st.length - 1]] >= h[i]) {
      const j = st.pop(), left = st.length ? st[st.length - 1] : -1, width = i - left - 1;
      best = Math.max(best, h[j] * width);
      frame("Bar " + i + " is not taller than bar " + j + ". Pop bar " + j + ": height " + h[j] + " × width " + width + " = " + h[j] * width + ".", i, range(left + 1, i));
    }
    st.push(i);
    frame(i === h.length - 1 ? "All real bars are settled. The largest area is " + best + "." : "Push bar " + i + ". It can still stretch to the right.", i);
  }
  return { title: "Largest rectangle in [2, 1, 5, 6, 2, 3]", frames };
}

function rpnFig() {
  const tokens = ["4", "13", "5", "/", "+"], st = [], frames = [];
  tokens.forEach((tk, i) => {
    let say;
    if (/^\d+$/.test(tk)) { st.push(Number(tk)); say = tk + " is a number. Push it."; }
    else {
      const b = st.pop(), a = st.pop(), r = tk === "+" ? a + b : Math.trunc(a / b);
      st.push(r);
      say = "`" + tk + "` takes the top two: " + a + " " + tk + " " + b + " = " + r + (tk === "/" ? " (the fraction is dropped)" : "") + ". Push the result.";
    }
    frames.push({ say, rows: [{ type: "array", label: "tokens", v: tokens, hl: [i], done: range(0, i) }, { type: "stack", label: "operands", v: [...st], hl: top(st) }] });
  });
  return { title: "Reverse Polish Notation: 4 13 5 / +", frames };
}

function decodeFig() {
  const s = [..."2[a3[b]]"], st = [], frames = [];
  let cur = "", n = 0;
  s.forEach((c, i) => {
    let say;
    if (/\d/.test(c)) { n = n * 10 + Number(c); say = "A digit: the next bracket repeats " + n + " times."; }
    else if (c === "[") { st.push([cur, n]); say = "`[` starts a nest. Save the text so far and the count, then start empty."; cur = ""; n = 0; }
    else if (c === "]") { const [prev, k] = st.pop(); say = "`]` ends the nest. Repeat \"" + cur + "\" " + k + " times and put it after \"" + prev + "\"."; cur = prev + cur.repeat(k); }
    else { cur += c; say = "A letter: add it to the current text."; }
    frames.push({ say, rows: [
      { type: "array", label: "input", v: s, hl: [i], done: range(0, i) },
      { type: "stack", label: "saved (text, count)", v: st.map(([p, k]) => "\"" + p + "\" ×" + k), hl: top(st) },
      { type: "text", text: "current text = \"" + cur + "\"" }] });
  });
  return { title: "Decode String on \"2[a3[b]]\"", frames };
}

module.exports = {
  concept: {
    text: [
      "A stack is a pile, like a stack of plates. You can put a plate on top (push), take the top plate off (pop), or look at it (top). You never pull one from the middle.",
      "So the last item you put in is the first one you get back. This rule is called LIFO: last in, first out.",
      "That is useful whenever the newest unfinished thing must be finished first. The undo button works this way. So do brackets in code: the last one opened is the first one closed."
    ],
    fig: pushPopFig()
  },
  intro: "A stack fits a problem where the newest unfinished item is the one you need next: an opener waiting for its closer, a day waiting for a warmer day, a number waiting for its operator. The patterns differ in what an entry means and when you pop it. Each element is pushed once and popped at most once, so loops that look quadratic are O(n).",
  patterns: [
    {
      name: "Monotonic stack: next greater or smaller",
      idea: "Each element is waiting for a bigger (or smaller) one to show up. Keep the waiting ones in a stack. When a new element arrives, it settles all those it beats, and they are on top. “Monotonic” means the stack always stays in order, here from warm at the bottom to cool at the top.",
      fig: tempsFig(),
      when: "For each element you need the nearest element to the right (or left) that is larger or smaller. Typical wording: “how many days until a warmer day”, “span of consecutive days with price at most today”, “the next greater element”, “remove k digits to make the smallest number”.",
      why: "The stack holds the elements still waiting, kept in order (monotonic). A new element answers every waiting element it beats, and those are all on top. Checking all earlier elements for each new one is O(n²). Here each element is popped at most once, so the total is O(n).",
      how: [
        "Store indices, not values, so you can read the value and compute distances.",
        "For the new element, pop while the top is smaller (for “next greater”) and record the answer for each popped index.",
        "Push the new index. The stack stays decreasing from bottom to top.",
        "Whatever is left at the end has no answer; keep the default (often 0 or -1)."
      ],
      watch: "Choose `<` or `<=` by asking how ties should behave: for “strictly warmer” a tie stays on the stack. For “previous smaller” and “next smaller” flip the comparison. Remove K Digits uses the same idea greedily: pop larger previous digits while `k > 0`, and trim leftover digits and leading zeros at the end. Car Fleet works once the cars are sorted by position, and a car that arrives no later than the fleet ahead merges with it.",
      cost: "O(n) time, O(n) space",
      problems: ["daily-temperatures", "online-stock-span", "remove-k-digits", "car-fleet", "132-pattern", "number-of-visible-people-in-a-queue"]
    },
    {
      name: "Match the most recent opener",
      idea: "Some items come in pairs that nest, like brackets. When a closing one arrives, its partner must be the latest one still open. That is exactly the top of the stack.",
      fig: bracketFig(),
      code: "Match the most recent opener",
      when: "Things cancel or pair up with the most recent unmatched thing: brackets, tags, “remove adjacent duplicates”, “remove the star and the character before it”, path components with `..`.",
      why: "The thing a closer must match is always the latest unmatched opener, and that is exactly the top of a stack. Any structure that gives you the latest item in O(1) works, but a stack also gives you the rest in order if you need it. Matching and cancelling then costs O(1) per character.",
      how: [
        "Push each opener (or the closer you expect).",
        "On a closer, check that the stack is non-empty and the top matches, then pop.",
        "For cancel-style problems, push the character, or increment the top's counter, and pop when the rule fires.",
        "At the end the stack must be empty for a balanced string."
      ],
      watch: "Check `empty()` before every `top()`: both are undefined behavior on an empty stack. The final `empty()` test is what rejects `\"((\"`. For Remove All Adjacent Duplicates II, store `{char, count}` pairs and pop at count `k`, so the cost stays O(n). For Simplify Path, split on `/`, ignore empty and `.` parts, and pop on `..` only when the stack is non-empty.",
      cost: "O(n) time, O(n) space",
      problems: ["valid-parentheses", "removing-stars-from-a-string", "remove-all-adjacent-duplicates-in-string-ii", "simplify-path", "asteroid-collision"]
    },
    {
      name: "Carry extra state with each element",
      idea: "You want to know something about the whole stack, such as its smallest value, at any moment. Write that answer on each plate as you put it down. After a pop, the plate now on top still shows the right answer.",
      fig: minStackFig(),
      code: "Carry extra state with each element",
      when: "You need a running statistic that cannot be undone after a pop: the minimum so far, the maximum, the frequency of each value. Wording: “retrieve the minimum in O(1)”, “pop the most frequent element”.",
      why: "A scan over the stack at each query is O(n). Storing the statistic next to each element at push time means that popping returns you to the previous statistic with no work. Each entry describes the stack up to and including itself.",
      how: [
        "Decide what each entry must remember: the element and the statistic for everything below and including it.",
        "On push, compute the new statistic from the entry below: `std::min(x, top.min)`.",
        "On pop, discard the entry. The statistic of the new top is already correct.",
        "For frequency stacks, keep one stack per frequency and the maximum frequency seen."
      ],
      watch: "Handle the empty stack when computing the first entry's statistic. A common alternative is a second stack that only receives new minimums, but then duplicates of the minimum must be pushed too, or a pop removes it too early. For Maximum Frequency Stack, when the top stack of the maximum frequency becomes empty, decrement the maximum.",
      cost: "O(1) per operation, O(n) space",
      problems: ["min-stack", "maximum-frequency-stack", "implement-stack-using-queues"]
    },
    {
      name: "Largest rectangle: settle a bar when it is popped",
      idea: "Picture bars side by side, and find the biggest rectangle that fits inside them. A bar's rectangle can stretch left and right until a lower bar blocks it. Keep bars in the stack while they can still stretch, and measure each one when a lower bar stops it.",
      fig: histogramFig(),
      code: "Largest rectangle: settle a bar when it is popped",
      when: "Each element should be treated as the limiting value (the minimum height) of some range, and you want the best range over all elements. Largest Rectangle in Histogram is the standard case; other forms include “sum of subarray minimums” and “maximum of min times sum”.",
      why: "The widest rectangle of height `h` around a bar stops at the first lower bar on each side. The stack finds both in one pass. The bar that causes the pop is the limit on the right, and the new top is the limit on the left. That is O(n) in total, against O(n²) for expanding from each bar.",
      how: [
        "Keep a stack of indices whose heights are increasing.",
        "When the next bar is lower, pop the top. Its height is `h`, and the right limit is the current index `i`.",
        "The left limit is the new top (or -1 if the stack is empty), so the width is `i - top - 1`, or `i` when empty.",
        "Append a bar of height 0 at the end to flush the stack."
      ],
      watch: "Width is `i - newTop - 1` when the stack is non-empty and `i` when it is empty. Mixing these up is the usual bug. Equal heights can be popped or kept; either gives the right maximum. Areas can overflow `int` when the height and width are both large, so use `long long` if the limits are big. Maximum Subarray Min-Product also needs `long long` and a prefix sum, and takes the modulus only at the end.",
      cost: "O(n) time, O(n) space",
      problems: ["largest-rectangle-in-histogram", "maximum-subarray-min-product"]
    },
    {
      name: "Evaluate with an operand stack",
      idea: "Numbers wait in a pile until an operator needs them. The operator takes the newest ones, and puts its result back on the pile. Reverse Polish Notation writes the operator after its two numbers, so it fits this exactly.",
      fig: rpnFig(),
      when: "The input is an expression or a sequence of commands whose meaning depends on values computed earlier: reverse Polish notation, a calculator with `*` and `/`, baseball scoring rules like “add the previous two scores”.",
      why: "Operands (the numbers) wait on the stack, and an operator uses the most recent ones. In normal infix notation, such as `3+2*2`, keep the terms to be added on the stack. Apply `*` and `/` to the top at once, because they bind tighter, and add everything at the end. No parse tree is needed.",
      how: [
        "Read tokens left to right. Push numbers.",
        "For a binary operator in RPN, pop `b`, then `a`, and push `a op b`.",
        "For Basic Calculator II, remember the previous operator. When a number ends, push it for `+`, push its negation for `-`, or combine it with the top for `*` and `/`.",
        "The answer is the top (RPN) or the sum of the stack (calculator)."
      ],
      watch: "The first pop is the right-hand side, so `a - b` and `a / b` need the order `b` first, then `a`. C++ integer division truncates toward zero, which is what these problems ask for. Process the last number after the loop ends, or add a sentinel operator. Do not test a token's first character to detect operators, because `-3` starts with `-`.",
      cost: "O(n) time, O(n) space",
      problems: ["evaluate-reverse-polish-notation", "basic-calculator-ii", "baseball-game"]
    },
    {
      name: "Save the outer context when entering a nest",
      idea: "When a bracket opens inside your text, pause what you were doing. Put your unfinished work on the stack and start on the inside. When the bracket closes, take the old work back and glue the inside onto it.",
      fig: decodeFig(),
      when: "The input nests: `3[a2[c]]`, nested lists, directory levels. What you were building before the nest began must resume afterward, and the nest may repeat or transform its contents.",
      why: "Inner pieces must be finished before outer ones, which is last in, first out. Each saved entry holds exactly what is needed to resume. A recursive solution does the same thing with the call stack; here you manage the stack yourself in a loop.",
      how: [
        "Keep the current partial result and the current number.",
        "On `[`, push the pair (partial result, repeat count) and reset both.",
        "On `]`, pop the pair and set the result to `saved + inner * count`.",
        "Letters append to the current result, and digits build the count (it can have several digits)."
      ],
      watch: "Repeat counts can be larger than one digit, so build them as `n = n * 10 + d`. Append with `+=` instead of rebuilding strings with `+`, which copies the whole prefix each time. The explicit stack also avoids the call-stack overflow that a recursive version risks when nesting is very deep.",
      cost: "O(output length) time, O(depth) extra space",
      problems: ["decode-string", "flatten-nested-list-iterator", "simplify-path"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["daily-temperatures", "online-stock-span", "largest-rectangle-in-histogram"],
    ["daily-temperatures", "remove-k-digits", "132-pattern"],
    ["evaluate-reverse-polish-notation", "basic-calculator-ii"],
    ["decode-string", "flatten-nested-list-iterator", "simplify-path"]
  ]
};
