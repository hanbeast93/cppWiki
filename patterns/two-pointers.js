// Patterns tab for Two Pointers. See patterns/README.md for the format.
module.exports = {
  intro: "Two-pointer problems replace a nested loop over pairs with two indices that each move in one direction only, so the total number of moves is O(n). The patterns differ in how the pointers relate: they start at opposite ends and close in, they chase each other in the same direction, or they split the array into regions. In each case a pointer may only move when you can prove the skipped candidates cannot be the answer.",
  patterns: [
    {
      name: "Squeeze from both ends",
      code: "Squeeze from both ends",
      when: "The input is sorted (or you may sort it) and the question is about a pair, or about a sequence that must read the same from both ends. Typical wording: “two numbers that add up to target in a sorted array”, “is it a palindrome”, “at most two people per boat”.",
      why: "With `l` at the smallest and `r` at the largest, the sum `a[l] + a[r]` tells you which pointer to move. If it is too small, `a[l]` is too small for every remaining partner, so only raising `l` can help. If it is too big, `a[r]` is too big for every remaining partner, so lower `r`. Each comparison discards one element, so there are at most n - 1 steps instead of n²/2 pairs.",
      how: [
        "Set `l = 0` and `r = n - 1`.",
        "Compare the pair, or the two characters, and decide which side is ruled out.",
        "Move that pointer inward and repeat while `l < r`.",
        "For palindrome variants, skip characters that don't count (non-alphanumeric) before each comparison, and bounds-check inside those skip loops."
      ],
      watch: "The input must really be sorted, or the discard argument is false. Use `l < r` when the pointers must name two different elements, and `l <= r` only if one element may stand alone. For Valid Palindrome II, on the first mismatch try skipping `l` or skipping `r`, and check the rest of the range with the plain version. That is still O(n), because you branch only once.",
      cost: "O(n) time after sorting, O(1) space",
      problems: ["two-sum-ii-input-array-is-sorted", "valid-palindrome", "valid-palindrome-ii", "reverse-string", "boats-to-save-people"]
    },
    {
      name: "Slow writer, fast reader",
      code: "Slow writer, fast reader",
      when: "You must rewrite an array or string in place with O(1) extra space: remove a value, remove duplicates, move zeros to the end, compress runs. The output is a filtered or transformed copy of the input, and you return its new length.",
      why: "The reader `r` visits every input element once. The writer `w` marks where the next output element goes, and `w <= r` always holds. So `w` never overwrites something the reader has not yet looked at. Everything before `w` is the finished answer.",
      how: [
        "Start with `w = 0` and loop `r` over the whole input.",
        "If `a[r]` belongs in the output, write `a[w++] = a[r]`.",
        "After the loop, `w` is the new length. Shrink the container if the problem wants it, with `erase(begin() + w, end())`.",
        "For “keep at most 2 copies” compare with `a[w - 2]` instead of `a[w - 1]`."
      ],
      watch: "When the input is sorted, compare the candidate with the last element written (`a[w - 1]`), not with `a[r - 1]`. For Move Zeroes you must still fill the tail with zeros, or swap instead of copy. In String Compression the written count digits can take several characters, so check that the writer cannot pass the reader.",
      cost: "O(n) time, O(1) space",
      problems: ["move-zeroes", "remove-duplicates-from-sorted-array", "remove-duplicates-from-sorted-array-ii", "string-compression"]
    },
    {
      name: "Move the side that limits you",
      code: "Move the side that limits you",
      when: "A value is bounded by the smaller of two ends, and you want the best over all pairs. Container With Most Water (area = width times the shorter wall) and Trapping Rain Water (water level = the smaller of the maximums on both sides) are the classic cases.",
      why: "In Container With Most Water, the area of a pair is `min(h[l], h[r]) * (r - l)`. If you move the taller wall inward, the width shrinks and the height is still capped by the shorter wall, so the area cannot improve. Therefore the shorter wall can never be part of a better pair, and you can safely discard it. Trapping Rain Water uses the same idea: the side with the smaller running maximum already knows its water level, because the other side is at least as high.",
      how: [
        "Place the pointers at both ends and track the quantity you need (best area, `leftMax`, `rightMax`).",
        "Compute the answer for the pair, or for the limiting side.",
        "Move the pointer on the limiting (shorter or lower) side inward.",
        "Stop when the pointers meet."
      ],
      watch: "Moving the wrong side is a correct-looking bug that only shows on some inputs, so state the argument out loud. When heights are equal, moving either side is fine. In Trapping Rain Water, update the maximum before adding water at that index, so a negative contribution cannot happen. Use `long long` for areas if heights and widths can both reach 10^5 or more.",
      cost: "O(n) time, O(1) space",
      problems: ["container-with-most-water", "trapping-rain-water", "number-of-subsequences-that-satisfy-the-given-sum-condition"]
    },
    {
      name: "Fix one element, squeeze the rest",
      when: "You need triplets or quadruplets with a given sum, with no repeated tuples in the answer. Wording: “find all unique triplets that sum to zero”, “four numbers that add up to target”.",
      why: "Fixing one element reduces 3Sum to many Two Sum problems on a sorted range, each solved in O(n) by squeezing. That gives O(n²) instead of O(n³). 4Sum fixes two elements and gives O(n³). Sorting also puts equal values next to each other, so duplicates can be skipped rather than filtered with a set.",
      how: [
        "Sort the array.",
        "Loop `i` over the anchor, skipping a value equal to the previous anchor.",
        "Squeeze `l = i + 1` and `r = n - 1` toward the target `-a[i]`.",
        "On a match, record the tuple, move both pointers, and skip over copies of the value just used."
      ],
      watch: "Skip duplicates after recording a match, not before, or tuples such as `[-1, -1, 2]` are lost. Compare the anchor with `a[i - 1]`, not `a[i + 1]`, for the same reason. In 4Sum the partial sums can overflow `int`, so use `long long`. If the answer needs the original indices, sorting destroys them, and a hash map is the better tool.",
      cost: "O(n²) time for 3Sum, O(n³) for 4Sum, O(1) extra space beyond sorting",
      problems: ["3sum", "4sum", "two-sum-ii-input-array-is-sorted"]
    },
    {
      name: "Partition with three pointers",
      when: "Elements fall into a few categories and you must group them in place in one pass: colors 0, 1, 2, “negatives first”, or anything smaller than a pivot on the left and larger on the right. This is the Dutch national flag problem.",
      why: "Three pointers split the array into four zones: finished low values, finished high values, finished middle values and an unknown zone. Each step classifies exactly one unknown element, so the unknown zone shrinks every iteration. That gives one pass and no counting array.",
      how: [
        "Keep `lo = 0`, `mid = 0` and `hi = n - 1`. The zone `[mid, hi]` is unclassified.",
        "If `a[mid]` is the low value, swap it with `a[lo]` and advance both `lo` and `mid`.",
        "If it is the middle value, just advance `mid`.",
        "If it is the high value, swap it with `a[hi]` and decrement `hi` only."
      ],
      watch: "After swapping with `hi`, do not advance `mid`: the element that arrived from the right has not been looked at yet. Loop while `mid <= hi`, not `mid < hi`, or the last unknown element is skipped. A two-pass counting sort is also acceptable if the interviewer does not ask for one pass.",
      cost: "O(n) time, O(1) space",
      problems: ["sort-colors", "move-zeroes"]
    },
    {
      name: "Merge two sequences, filling from the back",
      when: "Two sorted inputs must be combined, or a transformation of a sorted array (such as squaring) has to come out sorted again. A destination with spare room at its end, as in Merge Sorted Array, is a strong hint.",
      why: "Forward merging into the same array overwrites elements you have not read. Writing from the largest end backward never does, because the write position is always at or ahead of the unread input. For squares of a sorted array, the largest square is at one of the two ends, so a squeeze from both ends produces the output from the back.",
      how: [
        "Put one pointer at the last real element of each input, and the write index at the last slot of the output.",
        "Compare the two candidates, write the larger at the write index, and move that pointer and the write index back.",
        "When one input runs out, copy the rest of the other. If it was the destination's own input, the rest is already in place."
      ],
      watch: "Use signed indices for the pointers, since an unsigned `i` that is decremented past 0 wraps around. In Merge Sorted Array only the second input needs copying when the first runs out first. When merging two interval lists with a pointer per list, advance the one that ends first.",
      cost: "O(n + m) time, O(1) extra space (O(n) for the new output in Squares of a Sorted Array)",
      problems: ["merge-sorted-array", "squares-of-a-sorted-array", "interval-list-intersections", "merge-strings-alternately"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["two-sum-ii-input-array-is-sorted", "container-with-most-water", "boats-to-save-people"],
    ["valid-palindrome", "reverse-string", "3sum"],
    ["two-sum", "number-of-subsequences-that-satisfy-the-given-sum-condition"],
    ["3sum", "4sum"]
  ]
};
