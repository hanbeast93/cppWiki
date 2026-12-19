// Patterns tab for Arrays & Hashing. See patterns/README.md for the format.
module.exports = {
  intro: "Almost every problem here has a slow version that rescans the input to answer a question about it: have I seen this value, how many times, what came before. A hash table or a prefix sum answers that question once, in advance, so the scan disappears. The patterns differ in what you store.",
  patterns: [
    {
      name: "Membership and complement lookup",
      when: "You need to know whether a value, or the partner of a value, has appeared before. Typical wording: “contains duplicate”, “find two numbers that…”, “has this been seen”, “is it allowed again after t seconds”.",
      why: "A nested loop asks “is there a j with this property?” once for every i. A hash set or map answers that in O(1) on average, so the inner loop becomes one lookup. The cost is O(n) memory for the structure.",
      how: [
        "Decide what the question is for the current element: “is x in the set?”, or “is target − x in the map?”.",
        "Ask the question before you insert the current element. Then the structure holds only earlier elements, and an element can never pair with itself.",
        "Insert the current element, with whatever you need to recover later, such as its index or the time it was seen."
      ],
      watch: "Insert after the check. Duplicates need a decision: a set drops them, a map keeps the last (or first) index, a count keeps all of them. A hash set of `int` is also open to crafted collisions, so say “O(1) on average”.",
      cost: "O(n) time, O(n) space",
      problems: ["contains-duplicate", "two-sum", "logger-rate-limiter", "valid-sudoku", "design-hashset"]
    },
    {
      name: "Counting frequencies",
      when: "The answer depends on how many times each value occurs, not on where it occurs: anagrams, majority element, “can you build this word from these letters”, mode, top k.",
      why: "Two collections are equal as multisets exactly when every count matches, so comparing counters replaces sorting or pairing elements up. Counting is one pass, and a fixed alphabet turns the hash map into a plain array.",
      how: [
        "Build the counter in one pass: `++count[x]`.",
        "Compare it with a second counter, or decrement it while scanning the other input and watch for a negative value.",
        "Prefer `std::array<int, 26>` when the alphabet is known and small. It needs no hashing and no allocation."
      ],
      watch: "Ask about the alphabet (lowercase only? Unicode?) before choosing the array. For two strings, check the lengths first. `unordered_map::operator[]` inserts a zero for a missing key, so use `find` or `count` when merely reading.",
      cost: "O(n) time, O(k) space for k distinct values",
      problems: ["valid-anagram", "majority-element", "maximum-number-of-balloons", "find-all-anagrams-in-a-string", "minimum-number-of-frogs-croaking"]
    },
    {
      name: "Group by a canonical key",
      code: "Group by a canonical key",
      when: "Items belong together when they are “the same” under some rule: anagrams, files with identical content, strings that follow the same pattern, shapes that match after shifting.",
      why: "If you can compute a key that is identical for equivalent items and different otherwise, grouping becomes a single hash-map insert per item. You never compare items with each other, which is what makes the naive version O(n²).",
      how: [
        "Define the key. Sorted letters, a 26-count signature, a first-seen index pattern and a content hash are common keys.",
        "Append each item to `groups[key]`. The default-constructed vector is exactly what a new group needs.",
        "Move the groups out of the map at the end, if the answer is a list of groups."
      ],
      watch: "The key has to be cheap and exact. Sorting each word costs O(L log L); a count signature costs O(L), which wins for long words. A key that can collide between different groups gives wrong answers, not slow ones.",
      cost: "O(n · cost of the key) time, O(n) space",
      problems: ["group-anagrams", "find-duplicate-file-in-system", "isomorphic-strings", "word-pattern", "repeated-dna-sequences"]
    },
    {
      name: "Prefix sums plus a hash map",
      code: "Prefix sums plus a hash map",
      when: "The question is about a contiguous subarray and its sum: “how many subarrays sum to k”, “is there a subarray whose sum is a multiple of k”. Especially when the array contains negative numbers, because then a sliding window doesn't work.",
      why: "The sum of a subarray is the difference of two prefix sums. So “which earlier prefix makes this subarray sum to k?” becomes “how many earlier prefixes equal current − k?”, which is a hash lookup. Storing counts of prefixes means you never enumerate the start positions.",
      how: [
        "Keep a running `prefix` and a map from prefix value to how often it has occurred.",
        "Seed the map with `{0, 1}`: the empty prefix lets a subarray start at index 0.",
        "At each element, add `count[prefix − k]` to the answer, then record the current prefix."
      ],
      watch: "Use `long long` for the prefix. Update the map after the lookup, or a zero-length subarray gets counted when `k` is 0. For “multiple of k”, store the prefix modulo k and fix negative remainders.",
      cost: "O(n) time, O(n) space",
      problems: ["subarray-sum-equals-k", "continuous-subarray-sum", "range-sum-query-immutable", "find-pivot-index", "product-of-array-except-self"]
    },
    {
      name: "Bucket sort by frequency",
      code: "Bucket sort by frequency",
      when: "You must order or select by a count (top k, “sort by frequency”), or by a value that falls into a known small range (colors, a gap between sorted values).",
      why: "Counts are bounded: an element can occur at most n times. So the count itself can be an array index, and a pass over the array replaces a sort. That is O(n) compared with O(n log k) for a heap, at the price of up to n buckets.",
      how: [
        "Count occurrences in a hash map.",
        "Create `n + 1` buckets and put each value in the bucket numbered by its count.",
        "Walk the buckets from the largest index down until you have k values."
      ],
      watch: "When k is tiny compared with n, a heap of size k uses less memory, so name both. If the range of keys is huge and sparse, buckets waste space, and sorting is better.",
      cost: "O(n) time, O(n) space",
      problems: ["top-k-frequent-elements", "sort-colors", "maximum-gap", "sort-an-array"]
    },
    {
      name: "A set to find where a run begins",
      when: "A problem about consecutive values, or a missing value, where sorting would be too slow or would break an O(n) requirement.",
      why: "In a set, you can test whether `x − 1` exists in O(1). A value with no predecessor is the start of a run, so each run is walked exactly once, from its start. Every element is visited at most twice, so the total is O(n) even though the code has a loop inside a loop.",
      how: [
        "Put every value in an `unordered_set`.",
        "For each value, skip it if `x − 1` is in the set: it is in the middle of a run.",
        "Otherwise count upward `x, x + 1, …` while the values exist, and keep the longest."
      ],
      watch: "Loop over the set, not the array, so duplicates don't repeat the work. If you forget the “only start at the beginning” check, the same run is walked from every element and the cost becomes O(n²). When the values are bounded by n, you can use the array itself as the hash (“index as a hash”).",
      cost: "O(n) time, O(n) space",
      problems: ["longest-consecutive-sequence", "find-all-numbers-disappeared-in-an-array", "first-missing-positive"]
    },
    {
      name: "Design a structure around a map",
      when: "“Design” questions: a rate limiter, a key-value store with extra operations, a set with O(1) random pick, a map from user to check-in time. These show up often in systems and autonomy interviews, where the data is events with timestamps.",
      why: "Most of these are one hash map, plus one more structure that supplies what the map lacks. The map gives lookup by key. A vector gives random access and a stable order, a deque gives expiry by time, and an ordered map gives nearest-key queries.",
      how: [
        "List the operations and the target cost of each.",
        "Pick the map for key lookup, then ask what else each operation needs (order, expiry, random access).",
        "Keep the two structures consistent. Swapping the last element into a hole keeps a vector's erase at O(1)."
      ],
      watch: "Say what happens on a missing key and on a repeated call. State your assumptions about time: are timestamps non-decreasing? If so, a queue of timestamps is enough, and a sorted structure isn't needed.",
      cost: "O(1) average per operation for the usual designs",
      problems: ["logger-rate-limiter", "design-hashmap", "insert-delete-getrandom-o1", "design-underground-system", "encode-and-decode-tinyurl"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["contains-duplicate", "valid-anagram", "two-sum"],
    ["design-hashmap", "design-hashset", "contains-duplicate"],
    ["top-k-frequent-elements", "group-anagrams", "majority-element"],
    ["valid-anagram", "maximum-number-of-balloons", "find-all-anagrams-in-a-string"]
  ]
};
