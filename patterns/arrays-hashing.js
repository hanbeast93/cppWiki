// Patterns tab for Arrays & Hashing. See patterns/README.md for the format.
// Figures are built by running each algorithm, so the pictures match the code.
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
const chips = m => [...m].map(([k, v]) => k + " → " + v);

function lookupFig() {
  const a = [4, 9, 2, 7, 5], frames = [];
  const set = a.map(String);
  const frame = (say, arr, st) => frames.push({ say, rows: [
    { type: "array", label: "array", v: a, index: true, ...arr },
    { type: "set", label: "hash set of the same values", v: set, ...st }] });
  frame("An array is a row of numbered boxes. The number is the index, and it starts at 0.", {}, {});
  frame("If you know the index, you jump straight there: `a[2]` is 2.", { hl: [2] }, {});
  for (let i = 0; i < a.length; i++) {
    const hit = a[i] === 7;
    frame(hit ? "Found 7 at index " + i + ". It took " + (i + 1) + " looks, and a long array would take far more." : "“Is 7 here?” The array can only check one box after another. " + a[i] + " is not 7.",
      { [hit ? "done" : "hl"]: [i], dim: range(0, i) }, {});
    if (hit) break;
  }
  frame("A hash set answers “is 7 here?” in one step on average. It computes from the value where to look.", {}, { done: [set.indexOf("7")] });
  return { title: "Finding the value 7: array scan vs. hash set", frames };
}

function twoSumFig() {
  const a = [8, 3, 5, 6], target = 9, seen = new Map(), frames = [];
  const frame = (say, arr, st) => frames.push({ say, rows: [
    { type: "array", label: "nums", v: a, index: true, ...arr },
    { type: "set", label: "map: value → index", v: chips(seen), ...st }] });
  for (let i = 0; i < a.length; i++) {
    const need = target - a[i];
    if (seen.has(need)) {
      frame(a[i] + " needs " + need + ", and " + need + " is in the map at index " + seen.get(need) + ". Answer: indices " + seen.get(need) + " and " + i + ".", { done: [seen.get(need), i] }, { done: [[...seen.keys()].indexOf(need)] });
      break;
    }
    const before = seen.size;
    seen.set(a[i], i);
    frame(a[i] + " needs " + need + ". " + (before ? "It is not in the map" : "The map is empty") + ", so store " + a[i] + " with its index " + i + ".", { hl: [i] }, { hl: [before] });
  }
  return { title: "Two Sum on [8, 3, 5, 6] with target 9", frames };
}

function anagramFig() {
  const s = "noon", t = "onto", count = new Map(), frames = [];
  const frame = (say, i, j, key, state = "hl") => frames.push({ say, rows: [
    { type: "array", label: "first word", v: [...s], ...(i >= 0 ? { hl: [i] } : {}) },
    { type: "array", label: "second word", v: [...t], ...(j >= 0 ? { hl2: [j] } : {}) },
    { type: "set", label: "counts", v: chips(count), ...(key ? { [state]: [[...count.keys()].indexOf(key)] } : {}) }] });
  [...s].forEach((c, i) => { count.set(c, (count.get(c) || 0) + 1); frame("Count " + c + " from the first word: add 1.", i, -1, c); });
  for (let j = 0; j < t.length; j++) {
    const c = t[j], n = (count.get(c) || 0) - 1;
    count.set(c, n);
    frame(n < 0 ? "Take away " + c + ". Its count drops below 0: the second word has a letter the first lacks. Not anagrams." : "Take away " + c + " for the second word: subtract 1.", -1, j, c, n < 0 ? "hl2" : "hl");
    if (n < 0) break;
  }
  return { title: "Valid Anagram: \"noon\" and \"onto\"", frames };
}

function groupFig() {
  const words = ["eat", "tea", "tan", "ate", "nat"], groups = new Map(), frames = [];
  words.forEach((w, i) => {
    const key = [...w].sort().join(""), isNew = !groups.has(key);
    if (isNew) groups.set(key, []);
    groups.get(key).push(w);
    frames.push({ say: "Sort the letters of " + w + " to get the key " + key + ". " + (isNew ? "The key is new, so start a group." : "The key exists, so add the word to that group."), rows: [
      { type: "array", label: "words", v: words, hl: [i], done: range(0, i) },
      { type: "set", label: "map: key → group", v: [...groups].map(([k, g]) => k + " → " + g.join(", ")), hl: [[...groups.keys()].indexOf(key)] }] });
  });
  return { title: "Group Anagrams on [eat, tea, tan, ate, nat]", frames };
}

function prefixFig() {
  const a = [1, 2, -1, 1, 2], k = 2, count = new Map([[0, 1]]), frames = [];
  let prefix = 0, result = 0;
  const frame = (say, i, key) => frames.push({ say, rows: [
    { type: "array", label: "nums", v: a, index: true, ...(i >= 0 ? { hl: [i] } : {}) },
    { type: "set", label: "map: prefix sum → times seen", v: chips(count), ...(key !== undefined && count.has(key) ? { done: [[...count.keys()].indexOf(key)] } : {}) },
    { type: "text", text: "prefix = " + prefix + ", subarrays found = " + result }] });
  frame("A prefix sum is the total from the start up to here. Before reading anything it is 0, seen once.", -1);
  a.forEach((x, i) => {
    prefix += x;
    const need = prefix - k, hits = count.get(need) || 0;
    result += hits;
    frame("Add " + x + ": the total is " + prefix + ". An earlier total of " + need + " was seen " + hits + " time(s), so " + hits + " subarray(s) ending here sum to " + k + ".", i, need);
    count.set(prefix, (count.get(prefix) || 0) + 1);
  });
  return { title: "Subarray Sum Equals K: nums = [1, 2, -1, 1, 2], k = 2", frames };
}

function bucketFig() {
  const a = [5, 5, 5, 2, 2, 9], k = 2, freq = new Map(), frames = [], out = [];
  a.forEach(x => freq.set(x, (freq.get(x) || 0) + 1));
  const buckets = range(0, a.length + 1).map(() => []);
  const frame = (say, arr, c, st = "hl") => frames.push({ say, rows: [
    { type: "array", label: "nums", v: a, ...arr },
    { type: "array", label: "buckets: box number = how often", v: buckets.map(b => b.join(",")), index: true, ...(c === undefined ? {} : { [st]: [c] }) },
    { type: "text", text: "answer = [" + out.join(", ") + "]" }] });
  frame("Find the " + k + " most frequent values. Make one empty bucket for each possible count.", {});
  for (const [v, c] of freq) {
    buckets[c].push(v);
    frame(v + " occurs " + c + " time(s), so it goes into bucket " + c + ".", { hl: range(0, a.length).filter(i => a[i] === v) }, c);
  }
  for (let c = a.length; c > 0 && out.length < k; c--) {
    if (!buckets[c].length) continue;
    for (const v of buckets[c]) if (out.length < k) out.push(v);
    frame("Read buckets from the highest count down. Bucket " + c + " gives " + buckets[c].join(", ") + "." + (out.length === k ? " That is " + k + " values, so stop." : ""), {}, c, "done");
  }
  return { title: "Top 2 frequent values of [5, 5, 5, 2, 2, 9]", frames };
}

function runFig() {
  const a = [100, 4, 200, 1, 3, 2], set = new Set(a), frames = [];
  let best = 0;
  const frame = (say, i, run) => frames.push({ say, rows: [
    { type: "set", label: "set", v: a.map(String), hl: [i], done: run.map(x => a.indexOf(x)).filter(j => j !== i) },
    { type: "text", text: "longest run so far = " + best }] });
  a.forEach((x, i) => {
    if (set.has(x - 1)) return frame(x + ": " + (x - 1) + " is in the set, so " + x + " is in the middle of a run. Skip it.", i, []);
    const run = [x];
    while (set.has(run[run.length - 1] + 1)) run.push(run[run.length - 1] + 1);
    best = Math.max(best, run.length);
    frame(x + ": " + (x - 1) + " is missing, so a run starts here. Count upward: " + run.join(", ") + " (length " + run.length + ").", i, run);
  });
  return { title: "Longest Consecutive Sequence on [100, 4, 200, 1, 3, 2]", frames };
}

function swapRemoveFig() {
  const v = [10, 20, 30, 40], at = new Map(v.map((x, i) => [x, i])), frames = [];
  const frame = (say, arr, st) => frames.push({ say, rows: [
    { type: "array", label: "vector (for a random pick)", v: [...v], index: true, ...arr },
    { type: "set", label: "map: value → index", v: chips(at), ...st }] });
  const key = x => [...at.keys()].indexOf(x);
  frame("The vector holds the values. The map remembers where each one sits.", {}, {});
  const i = at.get(20), last = v[v.length - 1];
  frame("Remove 20. The map says it is at index " + i + ", with no searching.", { hl: [i] }, { hl: [key(20)] });
  v[i] = last; at.set(last, i);
  frame("Copy the last value, " + last + ", into the hole and update its index in the map.", { hl2: [i, v.length - 1] }, { hl2: [key(last)] });
  v.pop(); at.delete(20);
  frame("Drop the last box and erase 20 from the map. Nothing had to shift.", { done: [i] }, {});
  return { title: "Removing 20 in O(1) from [10, 20, 30, 40]", frames };
}

module.exports = {
  concept: {
    text: [
      "An array is a row of boxes, numbered from 0. That number is the index. If you know the index, reading the box is instant. If you only know the value, you have to check the boxes one by one.",
      "A hash table fixes that. It runs the value through a hash function, a small calculation that says which drawer the value belongs in. To find the value again, it repeats the calculation and opens only that drawer.",
      "A hash set only remembers whether a value is present. A hash map also stores something next to each value, such as its index or how many times it appeared. In C++ these are `std::unordered_set` and `std::unordered_map`."
    ],
    fig: lookupFig()
  },
  intro: "Most problems here have a slow version that reads the input again and again to answer one question: have I seen this value, how many times, what came before. A hash table or a running total saves the answer as you go, so the rereading disappears. The patterns differ in what you save.",
  patterns: [
    {
      name: "Membership and complement lookup",
      idea: "You walk through the array once and keep a note of what you have passed. At each element you ask whether the thing you need is already in the note. It might be the same value, or the partner that completes a pair.",
      fig: twoSumFig(),
      when: "You need to know whether a value, or the partner of a value, has appeared before. Typical wording: “contains duplicate”, “find two numbers that…”, “has this been seen”, “is it allowed again after t seconds”.",
      why: "A nested loop asks “is there a matching element?” once for every element, and scans to find out. A hash set or map answers in O(1) on average, so the inner loop becomes one lookup. The price is O(n) memory.",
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
      idea: "Sometimes only the amounts matter, not the order. Keep a tally: one counter per value, raised each time you see it. Then you can compare two tallies, or spend one like a budget.",
      fig: anagramFig(),
      when: "The answer depends on how many times each value occurs, not on where it occurs: anagrams, majority element, “can you build this word from these letters”, mode, top k.",
      why: "Two collections hold the same items exactly when every count matches. So comparing counts replaces sorting or pairing up elements. Counting is one pass, and with a small fixed alphabet a plain array can replace the hash map.",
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
      idea: "You want to sort items into piles of “same kind”. Give each item a label that all items of its kind share, and file it under that label. No item ever has to be compared with another one.",
      fig: groupFig(),
      code: "Group by a canonical key",
      when: "Items belong together when they are “the same” under some rule: anagrams, files with identical content, strings that follow the same pattern, shapes that match after shifting.",
      why: "A canonical key is one agreed form of an item: equal for items of the same group, different otherwise. With it, grouping is one hash-map insert per item. The naive version compares items with each other, which is O(n²).",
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
      idea: "A subarray is an unbroken stretch of the array. Its sum is the total up to its end minus the total up to just before its start, like two readings of a car's trip meter. So keep the totals you have passed and look up the one that would give the sum you want.",
      fig: prefixFig(),
      code: "Prefix sums plus a hash map",
      when: "The question is about a contiguous subarray and its sum: “how many subarrays sum to k”, “is there a subarray whose sum is a multiple of k”. Especially when the array contains negative numbers, because then a sliding window doesn't work.",
      why: "A prefix sum is the total of the elements from the start to a position. A subarray's sum is the difference of two prefix sums, so at each position you ask how many earlier prefixes equal current − k. That is one hash lookup, so you never loop over start positions.",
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
      idea: "Instead of sorting items by how often they appear, use that number as a shelf number. An item seen 3 times goes on shelf 3. Then read the shelves from the top down.",
      fig: bucketFig(),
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
      idea: "A run is a chain of consecutive numbers, like 1, 2, 3, 4. Put all numbers in a set, and only start counting at a number whose predecessor is missing. Each chain is then counted once, from its beginning.",
      fig: runFig(),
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
      idea: "A design question asks for a small class whose operations must all be fast. One container is rarely good at everything, so you combine two. A map finds things by name, and the second one adds what the map cannot do.",
      fig: swapRemoveFig(),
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
