// walk: think = reasoning steps; trace rows follow the "example" code
const P=s=>s.trim().split('\n').map(l=>{const [slug,name,note]=l.split('|').map(x=>x.trim());return {slug,name,note}});
module.exports=[
{id:"arrays-hashing",name:"Arrays & Hashing",after:[],sum:"Trade memory for speed: remember what you have seen, so that finding it again costs O(1).",
 signals:["“Find a pair”, “contains duplicate”, “how many times”","An inner loop that only looks something up","Items to be grouped by a shared property"],
 ops:[["`std::vector` index, `push_back`, `pop_back`","O(1)","`push_back` is amortized"],["`std::vector` insert or erase in the middle","O(n)","shifts everything after it"],["`std::unordered_map` find, insert, erase","O(1) avg","O(n) if keys collide"],["`std::map` find, insert, erase","O(log n)","keys stay sorted"],["`std::sort`","O(n log n)","not stable"]],
 tips:[["Hash or sort?","Hashing gives O(n) time for O(n) memory. Sorting gives O(n log n) with little extra memory, and loses the original indices. Name both options, then choose."],["Mention the worst case.","“O(1) average” is the accurate claim. Crafted inputs can make many integer keys collide, because common implementations hash an `int` to itself."],["Iterate over the map, not the array.","For Top K and similar problems, the map has only distinct keys, so a second pass over it is often shorter."],["Pick the smallest counter.","A `std::array<int, 26>` avoids hashing and allocation. Ask about the alphabet before you assume one."]],
 walk:{title:"Two Sum",slug:"two-sum",ask:"Return the indices of the two numbers that add up to `target`. Exactly one answer exists, and you can't use the same element twice.",input:"nums = [3, 2, 4], target = 6",
 think:[["Start with what is fixed","Once you choose `nums[i]`, its partner must be `target - nums[i]`. You aren't searching for a pair, only for one known value."],["Find the wasted work","The naive version scans the rest of the array for that value. It rereads the same elements for every `i` and remembers nothing."],["Pick a structure for that question","“Have I seen this value, and where?” is a lookup by value that returns an index. That is a hash map from value to index."],["Check the order of operations","Look up first, then insert. The map then holds only earlier elements, so an element can't pair with itself, and one pass is enough."]],
 naive:["Try every pair. About n²/2 additions.","O(n²)","O(1)"],better:["One pass with a hash map.","O(n)","O(n)"],
 trace:[["i = 0, x = 3","need 3, map is empty. Store 3 → 0"],["i = 1, x = 2","need 4, not there. Store 2 → 1"],["i = 2, x = 4","need 2, found at index 1"]],out:"[1, 2]",gain:"The map replaces an O(n) scan with an O(1) lookup. The price is O(n) memory. For very small arrays the naive loop can still win, because it allocates nothing and reads memory in order."},
 practice:P(`contains-duplicate|Contains Duplicate|insert and test in one call
valid-anagram|Valid Anagram|compare two counters
two-sum|Two Sum|the walkthrough above
group-anagrams|Group Anagrams|canonical keys
top-k-frequent-elements|Top K Frequent Elements|bucket sort by count
product-of-array-except-self|Product of Array Except Self|prefix and suffix products
subarray-sum-equals-k|Subarray Sum Equals K|prefix sums plus a map
longest-consecutive-sequence|Longest Consecutive Sequence|start only where a run begins`)},
{id:"two-pointers",name:"Two Pointers",after:["arrays-hashing"],sum:"Move two indices so that each comparison rules out many pairs at once.",
 signals:["Sorted input, or input you are free to sort","Palindromes, or comparing both ends","Pairs or triplets with O(1) extra space","Rewriting an array in place"],
 ops:[["One pass with two indices","O(n)","each step discards an element"],["`std::sort`","O(n log n)","often the dominant cost"],["`std::unique` plus `erase`","O(n)","needs sorted input"],["`std::string_view::substr`","O(1)","`std::string::substr` copies"]],
 tips:[["State what a move rules out.","“9 is too big even with the smallest value left, so 9 is out.” That sentence is the proof of correctness, and it is what interviewers listen for."],["`<` or `<=`?","Use `l < r` when the two pointers must name different elements. Use `l <= r` when one element can stand alone."],["Sorting loses the indices.","If the answer needs original positions, sort `{value, index}` pairs, or use a hash map."],["Skip duplicates after recording.","Skipping before you record can lose valid answers such as `[-1, -1, 2]`."]],
 walk:{title:"3Sum",slug:"3sum",ask:"Return all distinct triplets that sum to 0. The answer must not contain duplicate triplets.",input:"nums = [-1, 0, 1, 2, -1, -4]",
 think:[["Reduce it to a problem you know","Fix one number `a`. What is left is “find two numbers that sum to `-a`”, which is Two Sum."],["Choose between a hash map and sorting","Both make the inner search O(n). But the output must have no duplicates, and that is awkward with a map. Sorting puts equal values side by side, so skipping them is one comparison."],["Is sorting affordable?","It costs O(n log n) and the search is O(n²) anyway, so sorting is free in terms of complexity."],["Use the order","In a sorted range, a sum that is too small can only be fixed by moving the left pointer right. No pair is tested twice."]],
 naive:["Three nested loops, with a `std::set` to drop duplicates.","O(n³)","O(answers)"],better:["Sort, fix one value, squeeze the other two.","O(n²)","O(n) for the copy"],
 trace:[["sorted","-4  -1  -1  0  1  2"],["anchor -4","largest possible sum is -4 + 1 + 2 = -1. No match"],["anchor -1","-1 + 2 matches: [-1, -1, 2]. Then 0 + 1 matches: [-1, 0, 1]"],["anchor -1","same as the previous anchor, skip"],["anchor 0","0 + 1 + 2 = 3, too big. Done"]],out:"[-1, -1, 2], [-1, 0, 1]",gain:"The squeeze removes one whole loop, and skipping equal neighbors removes the need for a set. The gap keeps widening: double the input and the naive version takes about 8 times as long, the better one about 4 times."},
 practice:P(`valid-palindrome|Valid Palindrome|skip non-alphanumerics
move-zeroes|Move Zeroes|slow writer, fast reader
remove-duplicates-from-sorted-array|Remove Duplicates from Sorted Array|how std::unique works
two-sum-ii-input-array-is-sorted|Two Sum II|the basic squeeze
3sum|3Sum|the walkthrough above
container-with-most-water|Container With Most Water|move the shorter wall
trapping-rain-water|Trapping Rain Water|track the max on both sides`)},
{id:"stack",name:"Stack",after:["arrays-hashing"],sum:"Use it when the most recent unfinished item is the next one you can finish.",
 signals:["Nesting or matching: brackets, tags, paths","“Next greater” or “previous smaller” element","Evaluating an expression, or undoing the last step"],
 ops:[["`push`, `pop`, `top`","O(1)","amortized with a vector underneath"],["Monotonic stack over n items","O(n) total","one push and at most one pop each"],["`std::vector::back`, `pop_back`","O(1)","also lets you look below the top"]],
 tips:[["Prove the O(n).","The inner `while` looks quadratic. But each index is pushed once and popped at most once, so there are at most 2n stack operations in total."],["Pick the direction from the question.","For “next greater”, pop while the top is smaller. For “next smaller”, pop while the top is larger. Decide `<` or `<=` by asking how ties should behave."],["Mind the operand order.","In RPN the first value popped is the right-hand side: `b`, then `a`, then compute `a - b`."],["Recursion is a stack.","If nested input may be very deep, offer an explicit stack to avoid overflowing the call stack."]],
 walk:{title:"Daily Temperatures",slug:"daily-temperatures",ask:"For each day, return how many days you must wait for a warmer temperature, or 0 if none comes.",input:"t = [73, 75, 71, 72, 76]",
 think:[["Look at who is waiting","Read left to right. At any point, some earlier days have no answer yet. A new day can only settle days that are colder than it."],["Notice the order of those days","If a waiting day were colder than a later waiting day, the later one would have answered it. So the waiting temperatures never increase."],["Which one do you check first?","The most recent waiting day is the coldest, so check it first. Once it isn't colder than today, none of the others are. Last in, first out means a stack."],["Decide what to store","The answer is a distance, so store indices. The temperature is still available as `t[i]`."]],
 naive:["From each day, scan forward until it gets warmer.","O(n²)","O(1) besides output"],better:["A stack of days still waiting.","O(n)","O(n)"],
 trace:[["day 0, 73","wait: 0"],["day 1, 75","settles day 0 (1 day). Waiting: 1"],["day 2, 71","waiting: 1, 2"],["day 3, 72","settles day 2 (1 day). Waiting: 1, 3"],["day 4, 76","settles day 3 (1 day) and day 1 (3 days). Waiting: 4"]],out:"[1, 3, 1, 1, 0]",gain:"The naive version is at its worst when temperatures keep falling: every scan runs to the end and finds nothing. The stack version does one push per day in that case, so its worst case and its best case are both O(n)."},
 practice:P(`valid-parentheses|Valid Parentheses|push the expected closer
baseball-game|Baseball Game|basic stack operations
min-stack|Min Stack|carry extra state
evaluate-reverse-polish-notation|Evaluate Reverse Polish Notation|operand order
daily-temperatures|Daily Temperatures|the walkthrough above
decode-string|Decode String|a stack of partial strings
car-fleet|Car Fleet|sort, then stack
largest-rectangle-in-histogram|Largest Rectangle in Histogram|settle a bar on pop`)},
{id:"binary-search",name:"Binary Search",after:["two-pointers"],sum:"If one test tells you which half can't hold the answer, about log₂ n tests are enough.",
 signals:["Sorted or rotated input","“Must run in O(log n)”","“The smallest value that still works”, where everything larger also works"],
 ops:[["`std::lower_bound`, `std::upper_bound`","O(log n)","with random-access iterators"],["`std::set::lower_bound` (member)","O(log n)","also for `std::map`"],["`std::lower_bound` on a `std::set`","O(n)","set iterators can't jump"],["Search on the answer","O(test · log range)","not limited to arrays"]],
 tips:[["Choose one of two templates.","`while (l <= r)` with `m ± 1` for an exact match. `while (lo < hi)` with `hi = mid` for the first value that works. Mixing their updates causes infinite loops."],["Say the invariant.","“The answer is always in `[lo, hi]`.” Check each update against that sentence and off-by-one errors disappear."],["Match rounding to the update.","With `hi = mid`, round `mid` down. If you ever write `lo = mid`, round up with `lo + (hi - lo + 1) / 2`, or two elements loop forever."],["Test with two elements.","Most infinite loops appear with `[1, 2]` and each possible target."]],
 walk:{title:"Koko Eating Bananas",slug:"koko-eating-bananas",ask:"Koko eats up to `speed` bananas per hour from one pile at a time. Find the lowest speed that finishes every pile within `h` hours.",input:"piles = [3, 6, 7, 11], h = 8",
 think:[["No array to search","The piles aren't sorted, and sorting them doesn't help. Look at the answer instead: it is a number between 1 and the largest pile."],["Turn it into a yes/no test","“Can she finish at speed s?” is easy to check in O(n): add up the rounded-up hours per pile."],["Check that the test flips only once","If speed s works, every higher speed works too. So the answers look like no, no, no, yes, yes. Binary search finds the first yes."],["Choose the template","You want the first value that passes, not an exact match. So keep `mid` when it works (`hi = mid`) and drop it when it fails (`lo = mid + 1`)."]],
 naive:["Try speed 1, 2, 3 and so on.","O(n · max)","O(1)"],better:["Binary search over the speeds.","O(n · log max)","O(1)"],
 trace:[["[1, 11], mid 6","1 + 1 + 2 + 2 = 6 hours. Works, hi = 6"],["[1, 6], mid 3","1 + 2 + 3 + 4 = 10 hours. Too slow, lo = 4"],["[4, 6], mid 5","1 + 2 + 2 + 3 = 8 hours. Works, hi = 5"],["[4, 5], mid 4","1 + 2 + 2 + 3 = 8 hours. Works, hi = 4"]],out:"4",gain:"Each test costs the same in both versions. What changes is how many you run: up to a million speeds in the naive version, about 20 with binary search."},
 practice:P(`binary-search|Binary Search|exact match
search-insert-position|Search Insert Position|lower_bound by hand
search-a-2d-matrix|Search a 2D Matrix|flatten the index
koko-eating-bananas|Koko Eating Bananas|the walkthrough above
find-minimum-in-rotated-sorted-array|Find Minimum in Rotated Sorted Array|compare with the right end
search-in-rotated-sorted-array|Search in Rotated Sorted Array|one half is sorted
time-based-key-value-store|Time Based Key-Value Store|upper_bound, one step back
median-of-two-sorted-arrays|Median of Two Sorted Arrays|search for the cut`)},
{id:"sliding-window",name:"Sliding Window",after:["two-pointers"],sum:"Keep a running summary of a contiguous range, and update it at the edges instead of recomputing it.",
 signals:["“Longest” or “shortest” substring or subarray","The elements must be contiguous","A fixed window of size k"],
 ops:[["Slide over n elements","O(n)","`l` and `r` each move at most n times"],["`std::array<int, 26>` update","O(1)","comparing two takes 26 steps"],["`std::deque` push and pop at the ends","O(1)","for window max or min"],["`std::string::substr`","O(length)","keep it out of the loop"]],
 tips:[["Record in the right place.","For the longest window, record after shrinking. For the shortest, record inside the shrink loop, while the window is still valid."],["Check that shrinking helps.","The technique needs this: removing an element never makes a valid window invalid for “longest”, or an invalid one valid for “shortest”. Negative numbers break it for sums. Use prefix sums and a map there."],["Length is `r - l + 1`.","Both ends are included. Forgetting the `+ 1` is the classic slip."],["Fixed size is simpler.","Add `a[r]`, remove `a[r - k]`, and compare. No inner loop is needed."]],
 walk:{title:"Longest Substring Without Repeating Characters",slug:"longest-substring-without-repeating-characters",ask:"Return the length of the longest substring in which no character repeats.",input:'s = "abba"',
 think:[["Find the repeated work","The naive version restarts from each position. After checking “abc” from index 0, it checks “bc” again from index 1, though a part of a valid string is always valid."],["So never move the right end back","When a repeat appears at `r`, no window that contains both copies can be valid. Only the left end needs to move."],["How far does it move?","Just past the earlier copy of that character. A set would let you get there one step at a time. Storing the last index lets you jump directly."],["Handle the trap","The earlier copy may already be outside the window. In “abba”, the final `a` was last seen at index 0, but the window starts at 2. Taking the `std::max` keeps `l` from moving backward."]],
 naive:["From each start, extend until a character repeats.","O(n · k), k = alphabet size","O(k)"],better:["One pass, jumping the left end.","O(n)","O(k)"],
 trace:[["r = 0, a","l = 0, window “a”, best 1"],["r = 1, b","l = 0, window “ab”, best 2"],["r = 2, b","last b was 1, so l = 2. Window “b”"],["r = 3, a","last a was 0, l stays 2. Window “ba”, best 2"]],out:"2",gain:"Part of the gain is algorithmic: each character is processed once, not up to k times. The rest comes from the data structure. A flat array avoids the hashing and the per-node allocation of `std::unordered_set`."},
 practice:P(`best-time-to-buy-and-sell-stock|Best Time to Buy and Sell Stock|track the lowest price
contains-duplicate-ii|Contains Duplicate II|a fixed-size set
longest-substring-without-repeating-characters|Longest Substring Without Repeating Characters|the walkthrough above
longest-repeating-character-replacement|Longest Repeating Character Replacement|a window with a budget
permutation-in-string|Permutation in String|fixed size, compare counters
minimum-size-subarray-sum|Minimum Size Subarray Sum|shortest valid window
minimum-window-substring|Minimum Window Substring|shortest window with counts
sliding-window-maximum|Sliding Window Maximum|monotonic deque`)},
{id:"linked-list",name:"Linked List",after:["two-pointers"],sum:"Relink nodes in the right order, and know which iterators and pointers stay valid.",
 signals:["The input is a `ListNode*`","Find the middle, a cycle or the nth node from the end","O(1) reordering or removal, as in an LRU cache"],
 ops:[["Reach the kth node","O(k)","no random access"],["Insert or erase at a known position","O(1)","`std::list` with an iterator"],["`std::list::splice` of one node","O(1)","no copy, no allocation"],["`std::list::size`","O(1)","since C++11"]],
 tips:[["Draw it, then code it.","Three boxes and some arrows show which link you must save before you overwrite it."],["Null-check from left to right.","`while (fast && fast->next)` is safe because `&&` stops early. The other order crashes on an empty list."],["Talk about ownership.","LeetCode ignores leaks. An interviewer may not, so say who deletes removed nodes, or use `std::unique_ptr` in your own design."],["Know when a list is wrong.","Outside of splicing and stable iterators, `std::vector` usually beats `std::list`, even for inserts in the middle of small sequences, because it is contiguous."]],
 walk:{title:"LRU Cache",slug:"lru-cache",ask:"Design a cache with a fixed capacity. `get` and `put` must run in O(1) on average. When it is full, evict the least recently used key.",input:"capacity 2: put(1), put(2), get(1), put(3), get(2)",
 think:[["List the operations","Find by key. Move an entry to “most recent”. Remove the “least recent”. All three must be O(1)."],["See which structure fails at what","A hash map finds by key but has no order. A vector keeps order, but finding and moving an entry are O(n). Neither is enough alone."],["Combine two structures","A linked list moves a node in O(1) if you already have the node. A hash map can give you the node. So let the map store list iterators."],["Check iterator validity","This works only because `std::list` iterators survive inserts, splices and other erases. With `std::vector` or `std::deque`, the stored iterators would go stale."],["Close the loop on eviction","Evicting from the list must also remove the map entry, so each list node has to know its own key."]],
 naive:["A vector ordered by recent use.","O(n) per operation","O(capacity)"],better:["`std::list` plus a map of iterators.","O(1) avg per operation","O(capacity)"],
 trace:[["put(1), put(2)","most recent first: 2, 1"],["get(1)","splice 1 to the front: 1, 2"],["put(3)","full. Evict 2 from the back: 3, 1"],["get(2)","not in the map: -1"]],out:"get(2) returns -1",gain:"The list alone would not help, because finding a node in it is O(n). The speedup comes from pairing it with the map. The cost is more memory per entry: two list pointers, plus a map node that holds the key and an iterator."},
 practice:P(`reverse-linked-list|Reverse Linked List|the order of pointer writes
merge-two-sorted-lists|Merge Two Sorted Lists|dummy head
linked-list-cycle|Linked List Cycle|fast and slow
remove-nth-node-from-end-of-list|Remove Nth Node From End of List|keep a gap of n
reorder-list|Reorder List|middle, reverse, merge
copy-list-with-random-pointer|Copy List With Random Pointer|map old nodes to new
lru-cache|LRU Cache|the walkthrough above
reverse-nodes-in-k-group|Reverse Nodes in K-Group|careful relinking`)},
{id:"trees",name:"Trees",after:["binary-search","linked-list"],sum:"Trust the recursive call for each child, then combine the two results.",
 signals:["Depth, balance, path or ancestor questions: DFS","“Level by level” or “nearest to the root”: BFS","A BST: use the order, or an inorder walk"],
 ops:[["Visit every node","O(n)","DFS or BFS"],["DFS memory","O(height)","O(n) for a one-sided tree"],["BFS memory","O(width)","up to about n / 2 nodes"],["Search a BST","O(height)","O(log n) only if balanced"],["`std::map`, `std::set` operations","O(log n)","always balanced"]],
 tips:[["Define the return value first.","Finish the sentence “this function returns…” before writing code. If you need two facts, return one and track the other by reference, or return a struct."],["Do the work once.","If a function calls another full traversal at each node, look for a way to merge them into one postorder pass."],["Mention stack depth.","A one-sided tree of a million nodes can overflow the call stack. Offer the iterative version."],["BST checks need bounds.","Comparing a node with its direct children misses violations deeper down."]],
 walk:{title:"Diameter of Binary Tree",slug:"diameter-of-binary-tree",ask:"Return the number of edges on the longest path between any two nodes. The path doesn't have to pass through the root.",input:"1 has children 2 and 3; 2 has children 4 and 5",
 think:[["Describe one path","Every path has a highest node, where it bends. Its length is the height of that node's left subtree plus the height of its right subtree."],["Write the direct version","For each node, compute both heights and keep the maximum. It is correct, but each call to `height` walks a whole subtree."],["Find the repeated work","The height of a node is recomputed once for each of its ancestors. In a one-sided tree that is about n²/2 visits."],["Merge the two recursions","Computing a height already visits both children. At that moment you hold `l` and `r`, so update the best answer there. One pass does both jobs."]],
 naive:["Recompute the heights at every node.","O(n · height), up to O(n²)","O(height)"],better:["One postorder pass that returns the height.","O(n)","O(height)"],
 trace:[["node 4","l = 0, r = 0. Returns 1"],["node 5","l = 0, r = 0. Returns 1"],["node 2","l = 1, r = 1, best = 2. Returns 2"],["node 3","l = 0, r = 0. Returns 1"],["node 1","l = 2, r = 1, best = 3. Returns 3"]],out:"3",gain:"On a balanced tree the naive version is O(n log n) and looks fine in a quick test. The difference shows on one-sided trees, so always ask about the shape. The same merge works for Balanced Binary Tree and Maximum Path Sum."},
 practice:P(`invert-binary-tree|Invert Binary Tree|a first recursion
maximum-depth-of-binary-tree|Maximum Depth of Binary Tree|combine the children
diameter-of-binary-tree|Diameter of Binary Tree|the walkthrough above
balanced-binary-tree|Balanced Binary Tree|the same one-pass idea
lowest-common-ancestor-of-a-binary-search-tree|Lowest Common Ancestor of a BST|use the order
binary-tree-level-order-traversal|Binary Tree Level Order Traversal|BFS
validate-binary-search-tree|Validate Binary Search Tree|pass bounds down
kth-smallest-element-in-a-bst|Kth Smallest Element in a BST|iterative inorder
construct-binary-tree-from-preorder-and-inorder-traversal|Construct Binary Tree from Preorder and Inorder|split index ranges
binary-tree-maximum-path-sum|Binary Tree Maximum Path Sum|return one, track another`)},
{id:"tries",name:"Tries",after:["trees"],sum:"A tree of characters in which words with the same prefix share the same path.",
 signals:["Prefix lookups or autocomplete","Many words matched against one text or grid","Wildcards in a word search"],
 ops:[["Insert, search, prefix test","O(L)","L is the length, not the number of words"],["`std::array` child step","O(1)","208 bytes of pointers per node"],["`std::unordered_map` child step","O(1) avg","less memory when children are few"],["Words with a given prefix","O(size of that subtree)","after an O(L) walk"]],
 tips:[["Compare with a hash set first.","For exact lookups only, `std::unordered_set<std::string>` is simpler and usually as fast. A trie pays off when you need prefixes, or want to stop early."],["A path is not a word.","`search` must check `isWord`. `startsWith` must not."],["Check the alphabet.","`c - 'a'` is out of range for anything but lowercase letters. Ask before you assume."],["Raise the memory cost yourself.","Offer a map of children, a node pool, or a compressed trie that merges chains of single children."]],
 walk:{title:"Implement Trie (Prefix Tree)",slug:"implement-trie-prefix-tree",ask:"Support `insert(word)`, `search(word)` for exact words, and `startsWith(prefix)`.",input:'insert "car", insert "cat", then search "ca" and startsWith "ca"',
 think:[["Try the obvious structures","A list of words answers everything, but scans all of it. A hash set makes `search` fast, yet it can't answer `startsWith`, because the hash of a prefix says nothing about the whole word."],["Ask what the words share","“car” and “cat” both begin with “ca”. If that part is stored once, testing the prefix is simply following it."],["Design the node","A node needs one link per possible next letter. 26 fixed slots make each step one array index."],["Separate paths from words","After inserting “car”, the path “ca” exists but isn't a word. A flag on each node tells them apart."],["Decide who owns the nodes","A parent owns its children, so `std::unique_ptr` fits. Traversal uses plain pointers, because it only observes."]],
 naive:["A `std::vector` of words, scanned for each query.","O(words · L) per query","O(total letters)"],better:["A trie with 26 children per node.","O(L) per query","O(total letters · 26)"],
 trace:[['insert "car"',"create c, a, r. Mark r as a word"],['insert "cat"',"reuse c and a, create t. Mark t"],['search "ca"',"the path exists, but a isn't marked: false"],['startsWith "ca"',"the path exists: true"]],out:"false, then true",gain:"Query time no longer depends on how many words are stored. Memory is the price: each node reserves 26 pointers even if it uses one."},
 practice:P(`longest-common-prefix|Longest Common Prefix|solve it directly, then with a trie
implement-trie-prefix-tree|Implement Trie (Prefix Tree)|the walkthrough above
design-add-and-search-words-data-structure|Design Add and Search Words|wildcard DFS
replace-words|Replace Words|stop at the first word found
word-search-ii|Word Search II|a trie and a grid together`)},
{id:"heap",name:"Heap / Priority Queue",after:["trees"],sum:"Reach the smallest or largest item repeatedly, without keeping everything sorted.",
 signals:["“Top k”, “kth largest”, “k closest”","Always process the cheapest or earliest item next","Merging sorted sources, or a running median"],
 ops:[["`top`","O(1)","returns a const reference"],["`push`, `pop`","O(log n)","`pop` returns nothing"],["Build from a range","O(n)","n pushes cost O(n log n)"],["`std::nth_element`","O(n) avg","reorders the data"],["Remove from the middle","not supported","lazy deletion, or `std::multiset`"]],
 tips:[["k largest needs a min-heap.","You evict the weakest of the keepers, so it has to be on top. For k smallest, use a max-heap."],["Comparators read backward.","In `std::priority_queue`, `a > b` puts the smallest on top. In `std::sort`, the same expression sorts in descending order."],["Offer `std::nth_element`.","If all the data is in memory and you need one answer, it is O(n) on average. A heap wins for streams, or when n is too big to store."],["Negating is risky.","Pushing `-x` to fake a min-heap overflows for the smallest `int`. Use `std::greater<>`."]],
 walk:{title:"Kth Largest Element in an Array",slug:"kth-largest-element-in-an-array",ask:"Return the kth largest value in an unsorted array. Duplicates count separately.",input:"nums = [3, 2, 1, 5, 6, 4], k = 2",
 think:[["What does sorting waste?","A full sort puts all n values in order, though you need one position. The order of everything below the kth value is useless work."],["What do you need to remember?","Only the k largest values so far. Anything smaller than all of them can never be the answer."],["What do you do with a new value?","Compare it with the smallest value you kept. If it is larger, it replaces that one. So you need fast access to the minimum of a small set: a min-heap of size k."],["Compare the alternatives","Sort: O(n log n). Heap: O(n log k), and it works on a stream. `std::nth_element`: O(n) on average, but it needs all the data and reorders it."]],
 naive:["Sort everything in descending order.","O(n log n)","O(n) for the copy"],better:["A min-heap of the k best values.","O(n log k)","O(k)"],
 trace:[["push 3, push 2","heap {2, 3}, now full"],["x = 1","not above 2, skip"],["x = 5","replaces 2. Heap {3, 5}"],["x = 6","replaces 3. Heap {5, 6}"],["x = 4","not above 5, skip. The top is 5"]],out:"5",gain:"With a small k, most values lose the comparison with the top and never enter the heap, so this is close to a plain scan. The advantage shrinks as k approaches n. At that point use `std::nth_element`."},
 practice:P(`kth-largest-element-in-a-stream|Kth Largest Element in a Stream|a heap of size k
last-stone-weight|Last Stone Weight|max-heap basics
k-closest-points-to-origin|K Closest Points to Origin|custom comparator
kth-largest-element-in-an-array|Kth Largest Element in an Array|the walkthrough above
task-scheduler|Task Scheduler|heap plus cooldown queue
design-twitter|Design Twitter|merge k recent lists
merge-k-sorted-lists|Merge K Sorted Lists|one candidate per list
find-median-from-data-stream|Find Median from Data Stream|two heaps`)},
{id:"backtracking",name:"Backtracking",after:["trees"],sum:"Choose, explore, un-choose. The skill lies in proving early that a branch can't succeed.",
 signals:["“Return all” subsets, permutations or combinations","Placing items under rules, as in N-Queens or Sudoku","Small limits, with n around 20 or less"],
 ops:[["All subsets","O(n · 2ⁿ)","n = 20 gives about 1 million"],["All permutations","O(n · n!)","n = 10 gives 3.6 million"],["`path.push_back`, `pop_back`","O(1)","cheap choose and undo"],["Saving the path","O(length)","a copy for each answer"]],
 tips:[["Draw the first two levels.","The tree of choices shows at once whether the next call gets `i`, `i + 1` or `0`."],["Undo in reverse order.","Whatever you change before the recursive call, restore after it. Or pass small state by value and let the copy do it."],["Prune before the call.","Testing in the loop saves the call itself. If the input is sorted, `break` removes all later siblings as well."],["Prevent duplicates, don't filter them.","A `std::set` of results hides the problem and still pays for every duplicate branch."]],
 walk:{title:"Combination Sum",slug:"combination-sum",ask:"Given distinct positive numbers, return every unique combination that adds up to `target`. A number may be used any number of times.",input:"nums = [2, 3, 6, 7], target = 7",
 think:[["Model it as choices","A partial combination plus the amount left is the whole state. At each step, pick a number and subtract it."],["Run the simple version mentally","Allowing any number at each step finds 2 + 2 + 3, 2 + 3 + 2 and 3 + 2 + 2. They are the same combination, and you paid for all three."],["Fix an order to remove duplicates","Build each combination in non-decreasing order only. Pass a `start` index and never go back before it. Now each one can be built in exactly one way."],["Cut hopeless branches","All numbers are positive, so a number larger than what is left can't help. After sorting, all later ones are too large as well, so leave the loop."]],
 naive:["Try every sequence, sort it, and drop duplicates with a `std::set`.","Exponential, one path per ordering","O(all answers)"],better:["Fixed order plus pruning.","Exponential, but one path per combination","O(target / smallest) depth"],
 trace:[["[2, 2, 2], left 1","2 is too big. Back up"],["[2, 2, 3], left 0","record it"],["[2, 3], left 2","3 is too big. Back up"],["[3, 3], left 1","3 is too big. Back up"],["[6], left 1","6 is too big. Back up"],["[7], left 0","record it"]],out:"[2, 2, 3], [7]",gain:"Both are exponential, so the notation hides the difference. A combination of 10 mixed numbers can have thousands of orderings. The naive version visits each one, and then sorts and compares it."},
 practice:P(`binary-tree-paths|Binary Tree Paths|choose and undo on a tree
subsets|Subsets|the basic template
combination-sum|Combination Sum|the walkthrough above
permutations|Permutations|swap in place
subsets-ii|Subsets II|skip duplicate siblings
combination-sum-ii|Combination Sum II|each number once, with duplicates
word-search|Word Search|mark and unmark
palindrome-partitioning|Palindrome Partitioning|choose the next cut
n-queens|N-Queens|constraint masks`)},
{id:"graphs",name:"Graphs",after:["backtracking"],sum:"Visit each node once. DFS explores, BFS finds shortest paths, and topological sort handles dependencies.",
 signals:["A grid with regions or neighbors","Fewest steps, where every step costs the same: BFS","Prerequisites or build order: topological sort"],
 ops:[["DFS or BFS with adjacency lists","O(V + E)","each edge is seen once or twice"],["DFS or BFS on a grid","O(rows · cols)","four neighbors per cell"],["Adjacency matrix","O(V²) memory","only for small or dense graphs"],["Topological sort","O(V + E)","also detects cycles"]],
 tips:[["Mark on push, not on pop.","Otherwise one cell can enter the queue several times, and counters go wrong."],["Reverse the question.","If you need the distance from every cell to the nearest source, start from all the sources. For Pacific Atlantic, start from the edges and climb."],["Ask before you modify the input.","Overwriting the grid saves memory. Offer a `seen` vector if the input must stay intact."],["Watch the recursion depth.","DFS over a million cells can overflow the call stack. BFS or an explicit stack avoids that."]],
 walk:{title:"Rotting Oranges",slug:"rotting-oranges",ask:"In a grid, 0 is empty, 1 is a fresh orange and 2 is rotten. Each minute, rot spreads to the four neighbors. Return the minutes until none is fresh, or -1 if that never happens.",input:"grid = 211 / 110 / 011",
 think:[["Simulate it as described","Each minute, look at the whole grid and rot every fresh orange next to a rotten one. Correct, but most cells don't change in a given minute."],["Ask which cells matter","Only oranges that rotted in the last minute can infect something new. Older ones already had their turn."],["Recognize the pattern","“Process the latest wave, which produces the next one” is BFS, and each level is one minute."],["Handle several starting points","All rotten oranges start at once, so put all of them in the queue before the loop. Running BFS from each one separately would be wasteful."],["Detect the impossible case","Count the fresh oranges and decrease the count as they rot. If any remain when the queue is empty, they can't be reached."]],
 naive:["Rescan and copy the whole grid each minute.","O(minutes · cells), up to O(cells²)","O(cells)"],better:["BFS from all rotten oranges at once.","O(cells)","O(cells)"],
 trace:[["start","queue: (0, 0). Fresh: 6"],["minute 1","(1, 0) and (0, 1) rot. Fresh: 4"],["minute 2","(1, 1) and (0, 2) rot. Fresh: 2"],["minute 3","(2, 1) rots. Fresh: 1"],["minute 4","(2, 2) rots. Fresh: 0"]],out:"4",gain:"Each cell enters the queue once, not once per minute. The gain grows with the number of minutes. A grid that rots in two minutes shows little difference, while one long winding corridor shows the most."},
 practice:P(`flood-fill|Flood Fill|DFS on a grid
find-if-path-exists-in-graph|Find if Path Exists in Graph|adjacency list basics
number-of-islands|Number of Islands|count and sink
max-area-of-island|Max Area of Island|DFS that returns a size
clone-graph|Clone Graph|map old nodes to new
rotting-oranges|Rotting Oranges|the walkthrough above
pacific-atlantic-water-flow|Pacific Atlantic Water Flow|search from the edges
course-schedule|Course Schedule|cycle detection
course-schedule-ii|Course Schedule II|topological order
word-ladder|Word Ladder|BFS on implicit edges`)},
{id:"dp-1d",name:"1-D Dynamic Programming",after:["backtracking"],sum:"Express the answer for i through smaller answers, and compute each of them once.",
 signals:["“How many ways”, “minimum cost”, “can you reach”","Brute-force recursion that meets the same arguments again","A choice now that limits later choices"],
 ops:[["Any DP","states × work per state","the way to derive its cost"],["Coin change","O(amount · coins)","amount is a value, not a length"],["LIS, simple version","O(n²)","easier to explain first"],["LIS with `std::lower_bound`","O(n log n)","the usual follow-up"]],
 tips:[["Say the state in one sentence.","“`dp[a]` is the fewest coins that make exactly `a`.” If you can't say it, don't code it yet."],["Go in stages.","Plain recursion, then a memo, then a table, then less space. Each stage is a working answer you can stop at."],["Top-down or bottom-up?","A memo visits only the states it needs and is easier to derive. A table avoids recursion depth and has better locality."],["Use `n + 1` entries.","Index 0 stands for the empty case. It removes most special cases."]],
 walk:{title:"Coin Change",slug:"coin-change",ask:"Return the fewest coins that add up to `amount`, or -1 if it can't be done. You have unlimited coins of each kind.",input:"coins = [1, 2, 5], amount = 11",
 think:[["Rule out greedy","Taking the largest coin first fails for coins 1, 3, 4 and amount 6: it gives 4 + 1 + 1, but 3 + 3 is better. You have to consider every choice."],["Think about the last coin","Some coin `c` was added last. Before it, you had the best way to make `amount - c`. So the answer is 1 plus the minimum over all coins."],["See why plain recursion explodes","The amount 5 is reached through 11 - 5 - 1, 11 - 1 - 5, 11 - 2 - 2 - 2 and many more. Each time, the recursion solves it from scratch."],["Count the distinct subproblems","The only argument that changes is the amount. There are just 12 different amounts here. Store each result and the explosion is gone."],["Choose the order","Each amount depends only on smaller ones, so a loop from 1 upward always has what it needs."]],
 naive:["Try every coin recursively.","Exponential in amount","O(amount) depth"],better:["A table of the best count for each amount.","O(amount · coins)","O(amount)"],
 trace:[["dp[0..2]","0, 1, 1"],["dp[3..5]","2, 2, 1"],["dp[6..8]","2, 2, 3"],["dp[9..10]","3, 2"],["dp[11]","min(dp[10], dp[9], dp[6]) + 1 = 3"]],out:"3 (5 + 5 + 1)",gain:"This is the change from exponential to polynomial, and no hardware makes up for it. A slightly larger amount makes the naive version unusable, while the table just gets a few more entries."},
 practice:P(`climbing-stairs|Climbing Stairs|a first recurrence
min-cost-climbing-stairs|Min Cost Climbing Stairs|two rolling variables
house-robber|House Robber|take or skip
coin-change|Coin Change|the walkthrough above
decode-ways|Decode Ways|careful conditions
word-break|Word Break|reachable positions
maximum-product-subarray|Maximum Product Subarray|track min and max
longest-increasing-subsequence|Longest Increasing Subsequence|O(n²), then O(n log n)`)},
{id:"intervals",name:"Intervals",after:["heap"],sum:"Sort first. After that, each interval needs comparing only with the last one you kept.",
 signals:["Pairs of start and end times","“Merge”, “overlap” or “conflict”","“How many at the same time”"],
 ops:[["`std::sort`","O(n log n)","usually dominates"],["Merge pass","O(n)","compare with `out.back()`"],["Min-heap of end times","O(n log n) total","rooms in use"],["`std::map` sweep","O(n log n)","active count over time"]],
 tips:[["Learn the overlap test.","`a` and `b` overlap when `a.start < b.end && b.start < a.end`. Use `<=` if touching ends count."],["Ask about touching ends.","Do `[1, 2]` and `[2, 3]` overlap? Merge Intervals says yes, Non-overlapping Intervals says no."],["Sort by start or by end?","By start to merge or to simulate time. By end to keep as many as possible."],["Pass the input by value if you sort it.","Otherwise the caller's data changes order without warning."]],
 walk:{title:"Merge Intervals",slug:"merge-intervals",ask:"Merge all overlapping intervals and return the ones that remain. Intervals that only touch are merged too.",input:"[8, 10], [1, 3], [2, 6], [15, 18]",
 think:[["Why is the direct way slow?","Without any order, an interval may overlap any other. After each merge, the larger interval may overlap something you already checked, so you start again."],["What would make it local?","If the intervals came in order of their start, those that belong together would be next to each other."],["Prove that one comparison is enough","Everything merged so far starts no later than the current interval. If the current one doesn't reach the last merged interval, it can't reach any earlier one, because those end even earlier."],["Handle containment","When two overlap, the second may end before the first. So the new end is the maximum of both ends."]],
 naive:["Find any overlapping pair, merge it, start over.","O(n³) worst case","O(n)"],better:["Sort by start, then one pass.","O(n log n)","O(n)"],
 trace:[["sort","[1, 3] [2, 6] [8, 10] [15, 18]"],["[1, 3]","the first one, keep it"],["[2, 6]","2 ≤ 3, extend to [1, 6]"],["[8, 10]","8 > 6, keep it"],["[15, 18]","15 > 10, keep it"]],out:"[1, 6], [8, 10], [15, 18]",gain:"Sorting costs O(n log n) once and makes all later decisions local. That is the general lesson: when every item may interact with every other, look for an order in which only neighbors matter."},
 practice:P(`summary-ranges|Summary Ranges|extend or start new
meeting-rooms|Meeting Rooms|sort and compare neighbors
insert-interval|Insert Interval|before, merge, after
merge-intervals|Merge Intervals|the walkthrough above
non-overlapping-intervals|Non-overlapping Intervals|sort by end
meeting-rooms-ii|Meeting Rooms II|heap or sweep
minimum-interval-to-include-each-query|Minimum Interval to Include Each Query|offline queries with a heap`)},
{id:"greedy",name:"Greedy",after:["heap"],sum:"Make the best local choice and never revisit it, once you can argue that it is safe.",
 signals:["A running best, farthest or balance is all you need","Sorting makes the next choice obvious","A DP works, but the limits are too large for it"],
 ops:[["One pass with running values","O(n)","O(1) memory"],["Sort, then one pass","O(n log n)","most other greedy problems"],["`std::map` as a sorted counter","O(log n)","smallest or largest remaining"],["`std::minmax_element`","O(n)","both extremes in one pass"]],
 tips:[["Give the exchange argument.","Show that replacing any other choice with yours never makes the result worse. That is what separates a greedy solution from a guess."],["Look for a counterexample first.","Spend 30 seconds trying to break your rule with three or four small numbers. If it breaks, switch to DP."],["Derive it from the DP.","If the DP state can be reduced to one number, such as the farthest reach, you have found the greedy solution and its proof."],["Start from a real value.","In Kadane, start `best` at `nums[0]`. Starting at 0 fails on all-negative input."]],
 walk:{title:"Jump Game",slug:"jump-game",ask:"`nums[i]` is the longest jump you can make from index `i`. Starting at index 0, can you reach the last index?",input:"nums = [3, 2, 1, 0, 4]",
 think:[["Begin with the DP","An index is reachable if some earlier reachable index can jump that far. That is correct and takes O(n²)."],["Look at the shape of the answer","From `i` you can land anywhere up to `i + nums[i]`, not just at the end of the jump. So the reachable indices have no gaps."],["Replace the array with one number","A block without gaps that starts at 0 is described by its right edge. The edge is the maximum of `i + nums[i]` over the reachable indices."],["Define failure","If the scan arrives at an index beyond the edge, nothing before it could reach it. Stop there."]],
 naive:["DP: for each index, look for an earlier one that reaches it.","O(n²)","O(n)"],better:["Keep only the farthest reach.","O(n)","O(1)"],
 trace:[["i = 0","reach = 0 + 3 = 3"],["i = 1","1 + 2 = 3, reach stays 3"],["i = 2","2 + 1 = 3, reach stays 3"],["i = 3","3 + 0 = 3, reach stays 3"],["i = 4","4 > 3, stuck"]],out:"false",gain:"The DP stores n yes/no answers, but one number describes them all. Noticing that structure saves both the inner loop and the array, and it also proves the greedy version correct."},
 practice:P(`assign-cookies|Assign Cookies|sort both, match greedily
lemonade-change|Lemonade Change|spend large bills first
maximum-subarray|Maximum Subarray|Kadane
jump-game|Jump Game|the walkthrough above
jump-game-ii|Jump Game II|levels of reach
gas-station|Gas Station|restart after a failure
hand-of-straights|Hand of Straights|sorted counter
partition-labels|Partition Labels|last occurrence`)},
{id:"advanced-graphs",name:"Advanced Graphs",after:["heap","graphs"],sum:"Graphs with weights: Dijkstra for shortest paths, spanning trees for the cheapest connection.",
 signals:["Edges with different costs: Dijkstra","“Connect everything as cheaply as possible”: Prim or Kruskal","Negative weights, or a limit on the number of edges: Bellman-Ford"],
 ops:[["Dijkstra with a heap","O((V + E) log V)","no negative weights"],["Bellman-Ford","O(V · E)","allows negative weights"],["Kruskal","O(E log E)","sort plus union-find"],["Prim with an array","O(V²)","best for dense graphs"],["Union-find operation","almost O(1)","amortized, with both optimizations"]],
 tips:[["Use the simplest tool that fits.","Equal weights: BFS. Weights 0 and 1: BFS with a `std::deque`. Non-negative: Dijkstra. Negative or limited edges: Bellman-Ford."],["Know why negatives break Dijkstra.","It finalizes the closest node when it is popped. A negative edge found later could still improve that node."],["Distance goes first in the pair.","With `{node, distance}` the heap orders by node number. The answers may still be right, only slow, so tests can miss it."],["Change what “distance” means.","For Swim in Rising Water, combine with `std::max(d, height)` in place of `d + w`. Dijkstra works as long as a path never gets cheaper as it grows."]],
 walk:{title:"Network Delay Time",slug:"network-delay-time",ask:"A signal starts at node `k`. `times[i] = {from, to, cost}` are directed edges. Return the time until all `n` nodes have received it, or -1 if some never do.",input:"1→2 costs 4, 1→3 costs 1, 3→2 costs 2; k = 1",
 think:[["Restate it","Every node receives the signal at its shortest distance from `k`. The answer is the largest of those distances."],["Why not plain BFS?","BFS counts edges. Here the direct edge 1→2 costs 4, while the two-edge route through 3 costs 3."],["Improve on relaxing everything","The simple method relaxes all edges repeatedly until nothing changes. With a bad edge order, each round settles just one more node."],["Find a better order","Costs aren't negative. So the unfinished node with the smallest distance can't be improved any more, because every other route is already at least as long. Finish it and relax only its edges."],["Pick the structure","“Give me the smallest, repeatedly, while values are being added” is a min-heap."]],
 naive:["Relax every edge until nothing changes (Bellman-Ford).","O(V · E)","O(V)"],better:["Dijkstra with a min-heap.","O((V + E) log V)","O(V + E)"],
 trace:[["pop (0, node 1)","dist[2] = 4, dist[3] = 1"],["pop (1, node 3)","1 + 2 < 4, so dist[2] = 3"],["pop (3, node 2)","no outgoing edges"],["pop (4, node 2)","4 > dist[2], outdated. Skip"]],out:"3",gain:"Dijkstra scans each node's edges once, at the moment its distance is final. Bellman-Ford remains useful: it handles negative weights, and its rounds correspond to a number of edges. That is what Cheapest Flights Within K Stops needs."},
 practice:P(`network-delay-time|Network Delay Time|the walkthrough above
redundant-connection|Redundant Connection|union-find
min-cost-to-connect-all-points|Min Cost to Connect All Points|Prim on a dense graph
path-with-minimum-effort|Path With Minimum Effort|Dijkstra with max
cheapest-flights-within-k-stops|Cheapest Flights Within K Stops|limited Bellman-Ford
swim-in-rising-water|Swim in Rising Water|Dijkstra with max
reconstruct-itinerary|Reconstruct Itinerary|Eulerian path
alien-dictionary|Alien Dictionary|topological sort`)},
{id:"dp-2d",name:"2-D Dynamic Programming",after:["graphs","dp-1d"],sum:"The same method as 1-D, with a state of two numbers: two strings, a grid cell, or an item and a budget.",
 signals:["Two strings compared position by position","Paths through a grid","Choosing items under a capacity or target"],
 ops:[["Fill an m × n table","O(m · n)","constant work per cell"],["Two rolling rows","O(n) memory","if you read only the row above"],["0/1 knapsack","O(items · target)","loop the target downward"],["Unbounded knapsack","O(items · target)","loop the target upward"]],
 tips:[["Fill a 3 × 3 table by hand.","It shows the recurrence, the base cases and the direction of the loops before you write any code."],["Mind the shifted index.","In a table of size m + 1 by n + 1, row `i` stands for letter `a[i - 1]`."],["Pass the memo by reference.","A `std::vector<std::vector<int>>` passed by value is copied on every call. The result is right and the time limit is gone."],["Reduce space last.","Present the full table first. Rolling rows make it impossible to rebuild the actual sequence, so ask whether that is needed."]],
 walk:{title:"Longest Common Subsequence",slug:"longest-common-subsequence",ask:"Return the length of the longest sequence of letters that appears in both strings in the same order. The letters needn't be adjacent.",input:'a = "abcde", b = "ace"',
 think:[["Look at the last letters","If they are equal, some best answer uses both. Count 1 and remove both letters."],["If they differ","At least one of them isn't used as a final match. Remove the last letter of `a`, or that of `b`, and take the better result."],["Count the distinct calls","Every call works on a prefix of `a` and a prefix of `b`. There are only (m + 1)(n + 1) such pairs, yet plain recursion makes millions of calls."],["Turn it into a table","Let `dp[i][j]` be the answer for prefixes of length `i` and `j`. Each cell needs the one above, the one to the left and the diagonal, so filling row by row works."]],
 naive:["Recursion on the last letters.","Exponential, up to O(2^(m + n))","O(m + n) depth"],better:["A table over all pairs of prefixes.","O(m · n)","O(m · n), or O(n) with two rows"],
 trace:[["columns","–  a  c  e"],["a","0  1  1  1"],["b","0  1  1  1"],["c","0  1  2  2"],["d","0  1  2  2"],["e","0  1  2  3"]],out:"3 (“ace”)",gain:"The naive version is worst when few letters match, because it then branches into two calls each time. The table does the same amount of work for every input of a given size."},
 practice:P(`pascals-triangle|Pascal's Triangle|build each row from the last
unique-paths|Unique Paths|grid counting
longest-common-subsequence|Longest Common Subsequence|the walkthrough above
partition-equal-subset-sum|Partition Equal Subset Sum|0/1 knapsack
coin-change-ii|Coin Change II|unbounded knapsack
target-sum|Target Sum|reduce it to a subset sum
edit-distance|Edit Distance|three choices per cell
best-time-to-buy-and-sell-stock-with-cooldown|Best Time to Buy and Sell Stock with Cooldown|states as a machine
longest-increasing-path-in-a-matrix|Longest Increasing Path in a Matrix|memoized DFS`)},
{id:"bit-manipulation",name:"Bit Manipulation",after:["dp-1d"],sum:"Treat an integer as a row of switches, and use the algebra of XOR, AND and shifts.",
 signals:["“Every element appears twice except one”","“Without extra space”, or “without using +”","A set of up to about 20 items that fits in one integer"],
 ops:[["`&`, `|`, `^`, `~`, shifts","O(1)","one instruction each"],["`std::popcount`","O(1)","unsigned arguments only"],["`x &= x - 1` loop","O(bits set)","visits only the set bits"],["All subsets by mask","O(n · 2ⁿ)","n up to about 20"]],
 tips:[["Work in unsigned types.","`std::uint32_t` gives well-defined shifts and wraparound. Convert at the edges of the function."],["Always use parentheses.","`==` binds tighter than `&`, so `x & 1 == 0` isn't what you mean. `-Wall` warns about it."],["Know four identities.","`x ^ x = 0`. `x ^ 0 = x`. `x & (x - 1)` clears the lowest set bit. `x & -x` isolates it."],["Think one column at a time.","For “every element appears three times”, count each bit position separately and take the count modulo 3."]],
 walk:{title:"Single Number",slug:"single-number",ask:"Every number appears exactly twice, except for one that appears once. Find it in linear time with constant extra space.",input:"nums = [4, 1, 2, 1, 2]",
 think:[["Solve it without the space limit","Put each number in a set at first sight and remove it at the second. What is left is the answer. That is O(n) time, but also O(n) memory."],["Ask what the set really does","It makes equal numbers cancel each other. You never need to know which numbers are in it, only the final result."],["Find an operation that cancels","You need `x` combined with `x` to give nothing, in any order. Addition doesn't do that. XOR does: it is commutative and associative, and each value is its own inverse."],["Check the assumptions","It works because the others appear exactly twice. An odd number of repeats, such as three, would not cancel."]],
 naive:["A hash set of numbers without a partner.","O(n) avg","O(n)"],better:["XOR of all numbers.","O(n)","O(1)"],
 trace:[["0 ^ 4","4 (100)"],["4 ^ 1","5 (101)"],["5 ^ 2","7 (111)"],["7 ^ 1","6 (110)"],["6 ^ 2","4 (100)"]],out:"4",gain:"Both are O(n), yet the timings are far apart. The set hashes and allocates for each new number and touches scattered memory. The XOR loop reads an array in order, and the compiler can process several numbers per instruction. Constant factors matter."},
 practice:P(`single-number|Single Number|the walkthrough above
number-of-1-bits|Number of 1 Bits|clear the lowest set bit
counting-bits|Counting Bits|DP over bits
reverse-bits|Reverse Bits|shift out, shift in
missing-number|Missing Number|XOR with the indices
sum-of-two-integers|Sum of Two Integers|carry as AND
reverse-integer|Reverse Integer|detect overflow early`)},
{id:"math-geometry",name:"Math & Geometry",after:["dp-2d","bit-manipulation"],sum:"Simulate with care, look for the identity that saves work, and respect integer limits.",
 signals:["Rotating, spiraling or zeroing a matrix","Working digit by digit","Large powers or products"],
 ops:[["Visit every cell","O(rows · cols)","usually the best possible"],["Fast power","O(log n)","square and halve"],["`std::gcd`","O(log n)","from `<numeric>`"],["Digits of n","O(log n)","`% 10`, then `/ 10`"]],
 tips:[["Widen before you multiply.","`1LL * a * b`, not `long long p = a * b`. By the time of the assignment, the overflow has happened."],["Name the overflow cases yourself.","The smallest `int` has no positive counterpart, so `-x` and `std::abs(x)` are undefined for it. Interviewers often wait to see if you notice."],["Split a matrix move into simple steps.","Transpose and mirror are each easy to get right. A four-way cyclic swap isn't."],["Check non-square and single-row input.","Most spiral bugs show up on 1 × n or n × 1."]],
 walk:{title:"Pow(x, n)",slug:"powx-n",ask:"Compute `x` to the power `n`. `n` is any 32-bit integer and may be negative.",input:"x = 2, n = 10",
 think:[["Do the obvious thing","Multiply `x` by itself `n` times. With `n` up to about 2 billion, that is too slow."],["Reuse the results","Once you have x⁴, you don't need four more multiplications for x⁸. One squaring is enough. Squaring doubles the exponent each time."],["Reach any exponent","Not every `n` is a power of two, but every `n` is a sum of them. 10 = 8 + 2, so x¹⁰ = x⁸ · x². The binary digits of `n` say which squares to use."],["Handle the edges","For a negative `n`, invert `x` and negate `n`. Do that in 64 bits, since the smallest `int` can't be negated. `n = 0` gives 1 without a special case."]],
 naive:["Multiply n times.","O(n)","O(1)"],better:["Square and halve.","O(log n)","O(1)"],
 trace:[["e = 10 (1010)","bit 0: skip. x = 2² = 4"],["e = 5 (101)","bit 1: result = 4. x = 16"],["e = 2 (10)","bit 0: skip. x = 256"],["e = 1 (1)","bit 1: result = 4 · 256 = 1024"]],out:"1024",gain:"At most 31 squarings cover every positive `int`, and 32 handle the most negative one. The same loop computes powers modulo m. With matrices in place of numbers, it finds the nth Fibonacci number in O(log n)."},
 practice:P(`plus-one|Plus One|carry handling
happy-number|Happy Number|cycle detection
rotate-image|Rotate Image|transpose and mirror
spiral-matrix|Spiral Matrix|walk, turn, shrink
set-matrix-zeroes|Set Matrix Zeroes|use the first row as flags
powx-n|Pow(x, n)|the walkthrough above
multiply-strings|Multiply Strings|digit by digit
detect-squares|Detect Squares|count points, fix a diagonal`)}
];
module.exports.basics={containers:[
["Index, or append at the end","`std::vector`","O(1), contiguous"],["Fixed size known at compile time","`std::array`","O(1), no allocation"],["Find by key, order irrelevant","`std::unordered_map`, `std::unordered_set`","O(1) average"],["Sorted keys, nearest key, ranges","`std::map`, `std::set`","O(log n)"],["Sorted, with duplicates","`std::multiset`","O(log n)"],["Add and remove at both ends","`std::deque`","O(1)"],["Last in, first out","`std::stack`, or `std::vector`","O(1)"],["First in, first out","`std::queue`","O(1)"],["Always the largest or smallest","`std::priority_queue`","O(log n)"],["Iterators that stay valid, splicing","`std::list`","O(1)"]],
invalid:[["`std::vector`","everything, if it reallocates; otherwise from the insertion point on","from the erased element on"],["`std::deque`","iterators always; references only for inserts in the middle","everything, unless at either end"],["`std::list`, `std::map`, `std::set`","nothing","only the erased element"],["`std::unordered_map`, `std::unordered_set`","iterators, if it rehashes; references stay valid","only the erased element"]],
qa:[["What is RAII?","An object owns a resource: the constructor acquires it, the destructor releases it. Because destructors also run during stack unwinding, cleanup is exception-safe. `std::vector`, `std::unique_ptr` and `std::lock_guard` all work this way."],
["What does `std::move` do?","It is only a cast to an rvalue reference. The move happens if a move constructor or move assignment is then chosen. A moved-from standard library object is valid, but its value is unspecified unless documented: a moved-from `std::unique_ptr` is guaranteed to be null."],
["Why does `noexcept` matter for moves?","During reallocation, `std::vector` must be able to roll back if an element operation throws. It moves elements only if their move constructor is `noexcept`, or if they can't be copied. Otherwise it copies."],
["`std::map` or `std::unordered_map`?","The map is ordered, O(log n), and needs `operator<` or a comparator. The unordered map is O(1) on average, O(n) at worst, and needs a hash and `==`. Choose the ordered one for ranges, neighbors or a guaranteed bound."],
["When do you need a virtual destructor?","When an object may be deleted through a pointer to its base class. Without it, that is undefined behavior. A class that isn't meant for polymorphic deletion shouldn't have one, or should make its destructor protected."],
["What is undefined behavior?","A program for which the standard sets no requirements, such as signed overflow, out-of-bounds access or a data race. The compiler assumes it can't happen and optimizes on that basis, so the effects may appear far from the cause."],
["Why is contiguous memory fast?","Memory is loaded in cache lines, often 64 bytes, and the hardware prefetches sequential access. A vector scan uses both. A node-based container may miss the cache on every step, though the complexity is the same."],
["How does `std::shared_ptr` count?","Through a control block with a strong and a weak count, updated atomically. The counts are thread-safe; the object itself isn't. `std::make_shared` places object and control block in one allocation."]],
tips:[["Practice with checks on.","`clang++ -std=c++20 -Wall -Wextra -g -fsanitize=address,undefined main.cpp` reports out-of-bounds access, leaks on some platforms, and signed overflow at the line where they happen."],["Include what you use.","A file may compile because one header happens to include another. That isn't guaranteed and differs between compilers. The includes in this wiki name the header that officially provides each function."],["Why `std::` and no `using namespace std;`","It brings in hundreds of names, such as `size`, `count` and `move`, which can clash with yours. In a header it affects everyone who includes it. Writing `std::` shows good habits."],["Use `'\\n'`, not `std::endl`.","`std::endl` also flushes the stream, which is slow in a loop."]]};
