// Patterns tab for Tries. See patterns/README.md for the format.
module.exports = {
  intro: "Trie problems ask about prefixes: does any word start with this, which words share this start, what is the shortest or longest word that matches. A trie stores each prefix once as a path, so a prefix question costs the length of the prefix and not the size of the dictionary. The patterns differ in what the nodes hold and what walks the trie.",
  patterns: [
    {
      name: "Insert, then ask about prefixes",
      when: "A dictionary is built once and queried many times by prefix: “starts with”, “shortest root of this word”, “every prefix of the word must also be a word”, “autocomplete the first three matches”. If only exact membership is needed, a hash set is simpler.",
      why: "Every word that starts with a prefix lives under the same node, so one walk of length L answers the question for the whole dictionary. A scan over all words would cost O(total length) per query. The trie turns that into O(L) per query, at the cost of one node per distinct prefix.",
      how: [
        "Give each node a child per letter (`std::array<std::unique_ptr<Node>, 26>` for lowercase) and an `isWord` flag.",
        "Insert by walking down and creating missing children, then set `isWord` on the last node.",
        "Query by walking down. Return early the moment a child is missing, or, for Replace Words, the moment you reach a node with `isWord` set."
      ],
      watch: "Reaching a node only proves that a prefix exists, not that a word ends there: `search` must check `isWord`, `startsWith` must not. `c - 'a'` is out of range for uppercase or other characters, so ask about the alphabet. For Longest Word in Dictionary, only continue through nodes that are themselves words.",
      cost: "O(L) per insert or query, O(total characters × alphabet) space with array children",
      problems: ["implement-trie-prefix-tree", "longest-common-prefix", "replace-words", "longest-word-in-dictionary", "search-suggestions-system"]
    },
    {
      name: "Wildcard search",
      code: "Wildcard search",
      when: "Queries contain a character that matches anything, usually `.`, or may differ in exactly one position: “add and search words”, “magic dictionary: change exactly one letter”.",
      why: "A fixed letter follows a single child, so it costs nothing extra. A wildcard has to try every child, which turns the walk into a DFS. Only the wildcards branch, and the search can never go deeper than the trie itself, so it is bounded by the number of nodes.",
      how: [
        "Write the search as a recursive function of (node, remaining pattern). The base case is an empty pattern: return `node->isWord`.",
        "For a letter, recurse into that one child, if it exists.",
        "For a wildcard, return true if any child succeeds. For the one-mismatch variant, carry a flag that says whether the single change has been used."
      ],
      watch: "Return false for a null node before touching it. A pattern with d dots can take up to 26^d paths in the worst case, so say that out loud. Take the pattern as a `std::string_view` and slice with `substr(1)`, which costs O(1), instead of copying strings.",
      cost: "O(L) with no wildcards, up to O(26^d · L) with d wildcards, bounded by the number of nodes",
      problems: ["design-add-and-search-words-data-structure", "implement-magic-dictionary"]
    },
    {
      name: "Walk a trie and a grid together",
      code: "Walk a trie and a grid together",
      when: "Many words must be found in one board or text: “find all words from this list in the grid”. The word list is large enough that running Word Search once per word is too slow.",
      why: "One DFS from each cell can look for every word at once if it carries the trie node that matches the path so far. As soon as the path has no child in the trie, no word can continue it, so the whole branch is cut. The naive way repeats the same grid walk once per word.",
      how: [
        "Insert all words into a trie. Store the full word at the node where it ends.",
        "Start a DFS at every cell with the root node. Move to `next[letter]`, or return if it is missing or the cell is already on the path.",
        "If the node holds a word, add it to the result and clear it so it is not found twice. Mark the cell, recurse in four directions, then restore the cell."
      ],
      watch: "Restore the cell on every exit, or the board is corrupted for later starts. Clearing the stored word prevents duplicates when a word is reachable by two paths. Without the trie pruning, the DFS is O(cells · 4 · 3^(L-1)) per word.",
      cost: "O(cells · 4 · 3^(L-1)) worst case, usually far less because of pruning; O(total characters) for the trie",
      problems: ["word-search-ii", "word-search"]
    },
    {
      name: "Keep a value in each node",
      when: "A prefix must be associated with a number or a small result: “sum of the values of every key that starts with this prefix”, “the best three words under this prefix”.",
      why: "Every key that passes through a node shares that prefix, so anything you add on the way down is already aggregated for that prefix. A query then reads one node and does no traversal below it. The naive version walks the whole subtree on every query.",
      how: [
        "Decide what each node stores: a running sum, a count, or a short list of candidates.",
        "On insert, update every node along the path. When a key is overwritten, add the difference between the new and old value, not the new value.",
        "On query, walk the prefix and read the node. A missing child means 0 or an empty list."
      ],
      watch: "Overwriting an existing key is the common bug in Map Sum Pairs: remember the old value in a hash map, then add `new - old`. For autocomplete, sorting the words and using `std::lower_bound` gives the same output with less code, so mention it.",
      cost: "O(L) per insert or query, O(total characters) space",
      problems: ["map-sum-pairs", "search-suggestions-system", "replace-words"]
    },
    {
      name: "Reverse the words for suffix questions",
      when: "The match must be at the end: “does any word end the stream so far”, “which pairs of words form a palindrome when joined”. Looking forward from the start would not find these.",
      why: "A trie is good at prefixes. If you insert each word reversed, a suffix of the text becomes a prefix of the trie, and you can walk it backward from the newest character. For palindrome pairs, the reversed trie lets one word be matched against the reverse of another.",
      how: [
        "Insert every word reversed.",
        "Keep the stream so far. On each new letter, walk from the newest letter backward through the trie, up to the longest word length.",
        "Report true when a node with `isWord` is reached. For palindrome pairs, also check whether the unmatched leftover of a word is a palindrome."
      ],
      watch: "Stop the backward walk at the longest word length, or each query grows with the whole stream. Palindrome Pairs has edge cases around the empty string and words that are palindromes themselves, so test `\"\"` and `\"a\"` first.",
      cost: "O(maxLen) per stream query, O(n · L²) for Palindrome Pairs",
      problems: ["stream-of-characters", "palindrome-pairs"]
    }
  ],
  // one list of practice problems for each tip in content.js, in the same order
  tips: [
    ["implement-trie-prefix-tree", "longest-common-prefix", "replace-words"],
    ["implement-trie-prefix-tree", "longest-word-in-dictionary", "design-add-and-search-words-data-structure"],
    ["implement-trie-prefix-tree", "word-search-ii", "maximum-xor-of-two-numbers-in-an-array"],
    ["word-search-ii", "stream-of-characters", "palindrome-pairs"]
  ]
};
