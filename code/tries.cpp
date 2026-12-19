#include "common.h"
//@ brute
class WordListNaive {
    std::vector<std::string> words_;

public:
    void insert(const std::string& w) { words_.push_back(w); }
    bool search(const std::string& w) const {
        return std::find(words_.begin(), words_.end(), w) != words_.end();
    }
    bool startsWith(const std::string& p) const {
        return std::any_of(words_.begin(), words_.end(),
            [&](const std::string& w) { return w.starts_with(p); });
    }
};
//@ end
//@ example
//: Each node owns its children, so the destructor frees the whole trie. Default-constructed `unique_ptr`s are null, so the array needs no initializer.
class Trie {
    struct Node {
        std::array<std::unique_ptr<Node>, 26> next;
        bool isWord = false;
    };
    Node root_;
//: Both queries follow the same path, so share it. The function returns a plain pointer that only observes the node, and null if the path breaks.
    const Node* walk(std::string_view s) const {
        const Node* cur = &root_;
        for (char c : s) {
            cur = cur->next[c - 'a'].get();
            if (!cur) return nullptr;
        }
        return cur;
    }
//: `auto& slot` refers to the pointer inside the node, so assigning to it attaches the new child. Without the `&` it wouldn't compile, because `unique_ptr` can't be copied.
public:
    void insert(std::string_view word) {
        Node* cur = &root_;
        for (char c : word) {
            auto& slot = cur->next[c - 'a'];
            if (!slot) slot = std::make_unique<Node>();
            cur = slot.get();
        }
        cur->isWord = true;
    }
//: The two queries differ only in the final check. Reaching a node proves the prefix exists; `isWord` proves that a word ends there.
    bool search(std::string_view word) const {
        const Node* n = walk(word);
        return n && n->isWord;
    }
    bool startsWith(std::string_view prefix) const {
        return walk(prefix) != nullptr;
    }
};
//@ end
//@ pattern Wildcard search
//: Add and Search Words. A letter follows one child; a dot tries all of them. Only dots branch, so a pattern with d dots costs up to 26^d paths.
struct WordNode {
    std::array<std::unique_ptr<WordNode>, 26> next;
    bool isWord = false;
};
bool matches(const WordNode* n, std::string_view w) {
    if (!n) return false;
    if (w.empty()) return n->isWord;
    const auto rest = w.substr(1);         // O(1) on a string_view
    if (w[0] != '.') return matches(n->next[w[0] - 'a'].get(), rest);
    return std::any_of(n->next.begin(), n->next.end(),
        [&](const auto& child) { return matches(child.get(), rest); });
}
//@ end
//@ pattern Walk a trie and a grid together
//: Word Search II. The trie node travels with the DFS, so a path that matches no prefix stops at once. Store the word at its last node and clear it when found: no path string to maintain and no duplicates.
struct GridNode {
    std::array<std::unique_ptr<GridNode>, 26> next;
    std::string word;                      // non-empty where a word ends
};
void explore(std::vector<std::vector<char>>& b, int r, int c,
             GridNode* n, std::vector<std::string>& out) {
    if (r < 0 || c < 0 || r >= std::ssize(b) || c >= std::ssize(b[0])) return;
    const char ch = b[r][c];
    if (ch == '#' || !n->next[ch - 'a']) return;
    n = n->next[ch - 'a'].get();
    if (!n->word.empty()) out.push_back(std::exchange(n->word, {}));
    b[r][c] = '#';
    explore(b, r + 1, c, n, out);
    explore(b, r - 1, c, n, out);
    explore(b, r, c + 1, n, out);
    explore(b, r, c - 1, n, out);
    b[r][c] = ch;
}
//@ end
//@ syntax Child storage: array or map
//: A `std::array` of 26 pointers takes 208 bytes on a 64-bit machine, however few children there are. In return, a step is one index with no hashing. Choose it for small alphabets.
struct ArrayNode {
    std::array<std::unique_ptr<ArrayNode>, 26> next;
    bool isWord = false;
};
//: For Unicode, or paths such as `/usr/lib`, map each key to a child. You pay for a lookup per step but store only what exists. Holding the node by `unique_ptr` is required, because the type is incomplete at this point.
struct MapNode {
    std::unordered_map<char, std::unique_ptr<MapNode>> next;
    bool isWord = false;
};
//@ end
//@ syntax Raw pointers and zero-initialization
//: With raw pointers, the braces are essential. `next{}` value-initializes all 26 to null. Without them, `new RawNode` leaves garbage that looks like valid children.
struct RawNode {
    std::array<RawNode*, 26> next{};
    bool isWord = false;
};
//: A pool avoids one allocation per node. Children become indices, with 0 meaning “none”. Nodes sit close together, and freeing the trie frees one vector. Use indices rather than pointers, because `push_back` can move the nodes.
struct PoolTrie {
    struct Node { std::array<int, 26> next{}; bool isWord = false; };
    std::vector<Node> nodes{1};            // nodes[0] is the root
    void insert(std::string_view w) {
        int cur = 0;
        for (char c : w) {
            if (nodes[cur].next[c - 'a'] == 0) {
                nodes[cur].next[c - 'a'] = std::ssize(nodes);
                nodes.emplace_back();
            }
            cur = nodes[cur].next[c - 'a'];
        }
        nodes[cur].isWord = true;
    }
};
//@ end
int main() {
    { Trie t; t.insert("car"); t.insert("cat"); assert(t.search("car") && !t.search("ca") && t.startsWith("ca") && !t.startsWith("d")); }
    auto word = [](int len) { std::string s; while (len--) s += char('a' + rnd(0, 2)); return s; };
    for (int t = 0; t < 100; t++) { Trie a; WordListNaive b; for (int i = 0; i < 10; i++) { auto w = word(rnd(1, 4)); a.insert(w); b.insert(w); } for (int i = 0; i < 20; i++) { auto w = word(rnd(1, 4)); assert(a.search(w) == b.search(w) && a.startsWith(w) == b.startsWith(w)); } }
    { WordNode r; auto* n = &r; for (char c : std::string{"ab"}) { n->next[c - 'a'] = std::make_unique<WordNode>(); n = n->next[c - 'a'].get(); } n->isWord = true; assert(matches(&r, "a.") && matches(&r, "..") && !matches(&r, ".") && !matches(&r, "b.")); }
    { GridNode r; auto* n = &r; for (char c : std::string{"abd"}) { n->next[c - 'a'] = std::make_unique<GridNode>(); n = n->next[c - 'a'].get(); } n->word = "abd"; std::vector<std::vector<char>> b{{'a','b'},{'c','d'}}; std::vector<std::string> o; explore(b, 0, 0, &r, o); assert(o.size() == 1 && o[0] == "abd" && b[0][0] == 'a'); }
    assert(sizeof(std::array<std::unique_ptr<ArrayNode>, 26>) == 208); { MapNode m; m.next['x'] = std::make_unique<MapNode>(); RawNode r; assert(!r.next[3]); }
    { PoolTrie p; p.insert("ab"); p.insert("ac"); assert(p.nodes.size() == 4); }
    { auto w8 = [] { std::string s; for (int i = 0; i < 8; i++) s += char('a' + rnd(0, 25)); return s; }; Trie a; WordListNaive b; std::vector<std::string> q; for (int i = 0; i < 50000; i++) { auto w = w8(); a.insert(w); b.insert(w); } for (int i = 0; i < 1000; i++) q.push_back(w8());
      bench("1,000 prefix checks, 50,000 words", [&] { int c = 0; for (auto& s : q) c += b.startsWith(s); return c; }, [&] { int c = 0; for (auto& s : q) c += a.startsWith(s); return c; }); }
}
