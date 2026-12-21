// Patterns tab for Tries. See patterns/README.md for the format.
// Figure helpers. A trie is drawn as a graph; a * in a node means a word ends there.
function makeTrie(words) {
  const nodes = [{ ch: '', kids: {}, word: null, parent: -1, depth: 0 }];
  for (const w of words) {
    let cur = 0;
    for (const c of w) {
      if (!(c in nodes[cur].kids)) { nodes[cur].kids[c] = nodes.length; nodes.push({ ch: c, kids: {}, word: null, parent: cur, depth: nodes[cur].depth + 1 }); }
      cur = nodes[cur].kids[c];
    }
    nodes[cur].word = w;
  }
  return nodes;
}
// leaves get evenly spaced columns, a parent sits above the middle of its children
function layout(t) {
  const x = [];
  let leaves = 0;
  (function place(i) {
    const kids = Object.values(t[i].kids);
    kids.forEach(place);
    x[i] = kids.length ? (x[kids[0]] + x[kids.at(-1)]) / 2 : 50 + 90 * leaves++;
  })(0);
  return t.map((n, i) => [x[i], 30 + 68 * n.depth]);
}
// draw(t, extra, label) returns a graph row; edge k-1 leads to node k
function draw(t, extra = {}, label = n => n.ch + (n.word ? '*' : '')) {
  const pos = layout(t);
  return { type: 'graph', nodes: t.map((n, i) => [...pos[i], i ? label(n, i) : '•']), edges: t.slice(1).map((n, k) => [n.parent, k + 1]), ...extra };
}
const ids = a => a.filter(i => i > 0).map(i => i - 1);   // edges leading into these nodes

function conceptFig() {
  const words = ['car', 'cat', 'do'], t = makeTrie(words), frames = [], have = new Set([0]);
  const add = (say, path) => {
    const missing = t.map((_, i) => i).filter(i => !have.has(i));
    frames.push({ say, rows: [draw(t, { hl: path, hlEdges: ids(path), dim: missing, dimEdges: ids(missing) }, (n, i) => n.ch + (n.word && have.has(i) && n.done ? '*' : ''))] });
  };
  add('An empty trie is just the root (•). Faded nodes do not exist yet.', []);
  for (const w of words) {
    let cur = 0, made = 0; const path = [0];
    for (const c of w) { cur = t[cur].kids[c]; if (!have.has(cur)) made++; have.add(cur); path.push(cur); }
    t[cur].done = true;
    add('Insert "' + w + '": follow the letters from the root, creating ' + made + ' new node' + (made === 1 ? '' : 's') + '. Mark the last one with * for "a word ends here".' + (made < w.length ? ' The shared start "' + w.slice(0, w.length - made) + '" is reused.' : ''), path);
  }
  return { title: 'Inserting car, cat and do', frames };
}

function prefixFig() {
  const t = makeTrie(['car', 'cat', 'do']), frames = [];
  const ask = (q, whole) => {
    let cur = 0; const path = [0];
    for (const c of q) { if (!(c in t[cur].kids)) { cur = -1; break; } cur = t[cur].kids[c]; path.push(cur); }
    const found = cur >= 0 && (!whole || !!t[cur].word);
    const why = cur < 0 ? 'the next letter is missing, so stop' : !whole ? 'the path exists' : found ? 'the path ends on a *' : 'the path exists, but this node has no *';
    frames.push({ say: (whole ? 'search' : 'startsWith') + '("' + q + '"): ' + why + '. Answer: ' + found + '.', rows: [draw(t, { hlEdges: ids(path), ...(found ? { done: path } : { hl2: path }) })] });
  };
  ask('ca', false); ask('ca', true); ask('cat', true); ask('co', false);
  return { title: 'Questions on the words car, cat, do', frames };
}

function wildcardFig() {
  const t = makeTrie(['cab', 'cot', 'do']), q = '..t', frames = [];
  (function go(i, k, path) {
    const add = (say, extra) => frames.push({ say, rows: [draw(t, { hlEdges: ids(path), ...extra }), { type: 'text', text: 'pattern ..t, matched so far: ' + (path.slice(1).map(j => t[j].ch).join('') || 'nothing') }] });
    if (k === q.length) { const ok = !!t[i].word; add(ok ? 'All 3 characters used and this node has a *. Found "' + t[i].word + '".' : 'Pattern used up, but no word ends here.', ok ? { done: path } : { hl2: path }); return ok; }
    const c = q[k];
    if (c !== '.' && !(c in t[i].kids)) { add('Next is "' + c + '", and there is no such child. Go back and try another branch.', { hl2: path }); return false; }
    add(c === '.' ? 'Next is "." which matches any letter: try each child in turn.' : 'Next is "' + c + '": follow that one child.', { hl: path });
    const next = c === '.' ? Object.values(t[i].kids) : [t[i].kids[c]];
    return next.some(j => go(j, k + 1, [...path, j]));
  })(0, 0, [0]);
  return { title: 'Searching "..t" in the words cab, cot, do', frames };
}

function gridFig() {
  const t = makeTrie(['cab', 'cat', 'cot']), board = [['c', 'a'], ['o', 't']], found = [], onPath = [], frames = [];
  const add = (say, path) => frames.push({ say, rows: [
    { type: 'grid', label: 'board', v: board.map(r => [...r]), hl: onPath.map(p => [...p]) },
    draw(t, { hl: path, hlEdges: ids(path) }),
    { type: 'set', label: 'found', v: [...found] }] });
  add('Look for cab, cat and cot at once. Cells must be side by side and used once per word.', [0]);
  (function go(r, c, i, path) {
    if (r < 0 || c < 0 || r >= 2 || c >= 2 || onPath.some(p => p[0] === r && p[1] === c)) return;
    const next = t[i].kids[board[r][c]];
    if (next === undefined) return;
    path = [...path, next]; onPath.push([r, c]);
    const word = t[next].word;
    if (word) { found.push(word); t[next].word = null; }
    add('Step on "' + board[r][c] + '": the trie has that child, so continue.' + (word ? ' A word ends here: record "' + word + '" and clear it.' : ''), path);
    go(r + 1, c, next, path); go(r - 1, c, next, path); go(r, c + 1, next, path); go(r, c - 1, next, path);
    onPath.pop();
  })(0, 0, 0, [0]);
  add('Back at the start. "cab" cannot be spelled, as the board has no b. The other three cells are not first letters, so they stop at once.', [0]);
  return { title: 'Finding cab, cat, cot on a 2 × 2 board', frames };
}

function sumFig() {
  const t = makeTrie(['app', 'ap']), sum = t.map(() => 0), old = {}, frames = [];
  const add = (say, extra) => frames.push({ say, rows: [draw(t, extra, (n, i) => n.ch + ':' + sum[i])] });
  add('Each node shows letter:total, the sum of all keys that pass through it.', {});
  for (const [key, val] of [['app', 3], ['ap', 2], ['app', 5]]) {
    const delta = val - (old[key] ?? 0); old[key] = val;
    let cur = 0; const path = [0];
    for (const c of key) { cur = t[cur].kids[c]; sum[cur] += delta; path.push(cur); }
    add('insert("' + key + '", ' + val + '): add ' + delta + ' to every node on the path.' + (delta !== val ? ' The key was already there with 3, so add only the difference.' : ''), { hl: path, hlEdges: ids(path) });
  }
  const p = t[0].kids.a, q = t[p].kids.p;
  add('sum("ap"): walk a, p and read the number there: ' + sum[q] + '. Nothing below needs visiting.', { done: [q], hlEdges: ids([p, q]) });
  return { title: 'Map Sum Pairs: app=3, ap=2, then app=5', frames };
}

function suffixFig() {
  const words = ['cd', 'f'], t = makeTrie(words.map(w => [...w].reverse().join(''))), stream = [], frames = [];
  for (const ch of ['a', 'c', 'd', 'f']) {
    stream.push(ch);
    let cur = 0, k = stream.length - 1, hit = false; const path = [0], used = [];
    while (k >= 0 && !hit) { const next = t[cur].kids[stream[k]]; if (next === undefined) break; cur = next; path.push(cur); used.push(k); k--; hit = !!t[cur].word; }
    const word = used.map(i => stream[i]).reverse().join('');
    frames.push({ say: 'New letter "' + ch + '". Walk the trie from the newest letter backward. ' + (hit ? 'Reached a *, so the stream ends with "' + word + '": true.' : 'No matching child: false.'), rows: [
      { type: 'array', label: 'stream so far', v: [...stream], ...(hit ? { done: used } : { hl: [stream.length - 1] }) },
      draw(t, { hlEdges: ids(path), ...(hit ? { done: path } : { hl: path }) })] });
  }
  return { title: 'Words cd and f, stored reversed as dc and f', frames };
}

module.exports = {
  concept: {
    text: [
      "A trie (said \"try\") is a tree that stores words letter by letter. The root is empty, each step down adds one letter, and a path from the root spells the start of a word.",
      "Words with the same beginning share the same nodes, like a paper dictionary where all the \"ca\" words sit together. A mark on a node says that a complete word ends there.",
      "A prefix means the first few letters of a word. To check one, you follow its letters down the tree, so the time depends on the length of the prefix, not on how many words are stored."
    ],
    fig: conceptFig()
  },
  intro: "Trie problems ask about prefixes: does any word start with this, which words share this start, what is the shortest or longest word that matches. The patterns differ in what the nodes hold and what walks the trie.",
  patterns: [
    {
      name: "Insert, then ask about prefixes",
      idea: "Put all the words in the trie once. Then answer each question by following the letters of the query from the root. If a letter has no child, no stored word starts that way.",
      fig: prefixFig(),
      when: "A dictionary is built once and queried many times by prefix: “starts with”, “shortest root of this word”, “every prefix of the word must also be a word”, “autocomplete the first three matches”. If only exact membership is needed, a hash set is simpler.",
      why: "Every word that starts with a prefix lives under the same node, so one walk of length L answers for the whole dictionary. A scan over all words costs O(total length) per query. The price of the trie is one node per distinct prefix.",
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
      idea: "A wildcard is a symbol, usually a dot, that can stand for any letter. Normal letters follow one branch of the trie. At a wildcard you try every branch, and back up when one leads nowhere.",
      fig: wildcardFig(),
      code: "Wildcard search",
      when: "Queries contain a character that matches anything, usually `.`, or may differ in exactly one position: “add and search words”, “magic dictionary: change exactly one letter”.",
      why: "A fixed letter follows a single child. A wildcard tries every child, which turns the walk into a depth-first search (go as deep as possible, then back up). Only wildcards branch, and the search visits no more nodes than the trie has.",
      how: [
        "Write the search as a recursive function of (node, remaining pattern). The base case is an empty pattern: return `node->isWord`.",
        "For a letter, recurse into that one child, if it exists.",
        "For a wildcard, return true if any child succeeds. For the one-mismatch variant, carry a flag that says whether the single change has been used."
      ],
      watch: "Return false for a null node before touching it. With d dots there can be 26^d paths in the worst case, so say that out loud. Take the pattern as a `std::string_view` (a view that does not copy) and shorten it with `substr(1)`, which is O(1).",
      cost: "O(L) with no wildcards, up to O(26^d · L) with d wildcards, bounded by the number of nodes",
      problems: ["design-add-and-search-words-data-structure", "implement-magic-dictionary"]
    },
    {
      name: "Walk a trie and a grid together",
      idea: "You have a grid of letters and many words to find. Put the words in a trie, then explore the grid and move down the trie with each letter you step on. As soon as no word continues that way, turn back.",
      fig: gridFig(),
      code: "Walk a trie and a grid together",
      when: "Many words must be found in one board or text: “find all words from this list in the grid”. The word list is large enough that running Word Search once per word is too slow.",
      why: "One search from each cell looks for every word at once, because it carries the trie node that matches the path so far. A missing child means no word can continue, so the whole branch is cut. The naive way repeats the grid walk for every word.",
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
      idea: "Store a running answer on every node, such as a total for all keys under that prefix. Update the nodes as you insert. A question about a prefix then just reads one node.",
      fig: sumFig(),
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
      idea: "A trie can only match from the start of a word. A suffix is the ending of a word, so store every word backward. Then read your text backward from its newest letter.",
      fig: suffixFig(),
      when: "The match must be at the end: “does any word end the stream so far”, “which pairs of words form a palindrome when joined”. Looking forward from the start would not find these.",
      why: "Reversed words turn a suffix of the text into a prefix of the trie. For palindrome pairs (two words that read the same both ways when joined), the reversed trie lets one word be matched against the reverse of another.",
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
