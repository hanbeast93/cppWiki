// Patterns tab for Stack. See patterns/README.md for the format.
module.exports = {
  intro: "A stack fits any problem where the newest unfinished item is the one you need next: an opener waiting for its closer, a day waiting for a warmer day, a number waiting for its operator. The patterns differ in what an entry means and when it is popped. In every case each element is pushed once and popped at most once, so the loops that look quadratic are O(n).",
  patterns: [
    {
      name: "Monotonic stack: next greater or smaller",
      when: "For each element you need the nearest element to the right (or left) that is larger or smaller. Typical wording: “how many days until a warmer day”, “span of consecutive days with price at most today”, “the next greater element”, “remove k digits to make the smallest number”.",
      why: "The stack holds elements still waiting for their answer, and it is kept monotonic. When a new element arrives, it answers every waiting element it beats, and those are all on top. Checking each earlier element for each new one is O(n²). The stack lets each element be popped once, so the total is O(n).",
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
      code: "Largest rectangle: settle a bar when it is popped",
      when: "Each element should be treated as the limiting value (the minimum height) of some range, and you want the best range over all elements. Largest Rectangle in Histogram is the standard case; other forms include “sum of subarray minimums” and “maximum of min times sum”.",
      why: "For a bar of height `h`, the best rectangle that uses it as the shortest bar extends left and right until a lower bar. The monotonic stack finds both limits in one pass: the bar that pops it is the first lower bar on the right, and the new top is the first lower bar on the left. Doing this for every bar is O(n) in total, compared with O(n²) for expanding from each bar.",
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
      when: "The input is an expression or a sequence of commands whose meaning depends on values computed earlier: reverse Polish notation, a calculator with `*` and `/`, baseball scoring rules like “add the previous two scores”.",
      why: "Operands wait on the stack until an operator needs them, and the operator consumes the most recent ones. For infix expressions you can hold the sum of terms on the stack: apply `*` and `/` to the top immediately, because they bind tighter, and add everything at the end. This avoids building a parse tree.",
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
      when: "The input nests: `3[a2[c]]`, nested lists, directory levels. What you were building before the nest began must resume afterward, and the nest may repeat or transform its contents.",
      why: "A nest is a function call you manage by hand. On an opener you save the current state (the partial string and a repeat count) on the stack and start fresh. On the closer you finish the inner piece, pop the saved state, and combine them. This is what the call stack does in a recursive solution, written iteratively.",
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
