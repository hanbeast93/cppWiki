#include "common.h"
//@ brute
std::vector<int> twoSumNaive(const std::vector<int>& nums, int target) {
    const int n = std::ssize(nums);
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)
            if (nums[i] + nums[j] == target) return {i, j};
    return {};
}
//@ end
//@ example
//: Take the input by `const&`: we only read it. The map stores value → index, because the value is what we search by and the index is what we return. `reserve` sizes the bucket array once, so no rehash happens inside the loop.
std::vector<int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen;
    seen.reserve(nums.size());
//: Use `find`, not `operator[]`. `find` is a single hash lookup that never modifies the map, and the iterator it returns already holds the index, so there is no second lookup.
    for (int i = 0; i < std::ssize(nums); ++i) {
        if (auto it = seen.find(target - nums[i]); it != seen.end())
            return {it->second, i};
//: Insert after the check. If you insert first, an element can pair with itself: `[3, 2, 4]` with target 6 would return `{0, 0}`.
        seen[nums[i]] = i;
    }
    return {};
}
//@ end
//@ pattern Group by a canonical key
//: Items belong together when they reduce to the same key. Here the sorted word is the key. `operator[]` creates an empty vector for a missing key, which is exactly what grouping needs.
std::vector<std::vector<std::string>>
groupAnagrams(const std::vector<std::string>& words) {
    std::unordered_map<std::string, std::vector<std::string>> groups;
    for (const auto& w : words) {
        std::string key = w;
        std::sort(key.begin(), key.end());
        groups[std::move(key)].push_back(w);
    }
//: Move each group out of the map. The binding is `auto&`, not `const auto&`, because moving from a const object silently falls back to a copy.
    std::vector<std::vector<std::string>> out;
    out.reserve(groups.size());
    for (auto& [key, group] : groups) out.push_back(std::move(group));
    return out;
}
//@ end
//@ pattern Prefix sums plus a hash map
//: Counts subarrays that sum to `k`, negatives included. The sum of `(i, j]` is `prefix[j] - prefix[i]`, so at each position you ask how many earlier prefixes equal `prefix - k`. Seed the map with `{0, 1}` for subarrays that start at index 0.
int subarraySum(const std::vector<int>& nums, int k) {
    std::unordered_map<long long, int> count{{0, 1}};
    long long prefix = 0;
    int result = 0;
    for (int x : nums) {
        prefix += x;
        if (auto it = count.find(prefix - k); it != count.end())
            result += it->second;
        ++count[prefix];
    }
    return result;
}
//@ end
//@ pattern Bucket sort by frequency
//: When the sort key is a count between 1 and n, use it as an index. This returns the k most frequent values in O(n), compared with O(n log k) for a heap.
std::vector<int> topKFrequent(const std::vector<int>& nums, int k) {
    std::unordered_map<int, int> freq;
    for (int x : nums) ++freq[x];
    std::vector<std::vector<int>> buckets(nums.size() + 1);
    for (const auto& [value, count] : freq) buckets[count].push_back(value);

    std::vector<int> out;
    for (int c = std::ssize(buckets) - 1; c > 0 && std::ssize(out) < k; --c)
        for (int v : buckets[c])
            if (std::ssize(out) < k) out.push_back(v);
    return out;
}
//@ end
//@ syntax Hashing your own key type
//: The standard library has no hash for `std::pair`, `std::tuple`, `std::array` or `std::vector`. Supply a function object as the third template argument. It must be callable on a const object, and equal keys must give equal hashes.
struct PairHash {
    std::size_t operator()(const std::pair<int, int>& p) const noexcept {
        const std::size_t h1 = std::hash<int>{}(p.first);
        const std::size_t h2 = std::hash<int>{}(p.second);
//: Mix the two hashes. A plain `h1 ^ h2` is a common mistake: it sends every `(a, a)` to 0 and makes `(a, b)` collide with `(b, a)`. This is the well-known `boost::hash_combine` formula.
        return h1 ^ (h2 + 0x9e3779b9 + (h1 << 6) + (h1 >> 2));
    }
};
using CellSet = std::unordered_set<std::pair<int, int>, PairHash>;
//@ end
int main() {
    assert((twoSum({3, 2, 4}, 6) == std::vector<int>{1, 2}));
    for (int t = 0; t < 500; t++) { auto v = rndv(rnd(0, 12), -9, 9); int g = rnd(-9, 9); auto a = twoSum(v, g), b = twoSumNaive(v, g); assert(a.empty() == b.empty()); if (!a.empty()) assert(v[a[0]] + v[a[1]] == g && a[0] != a[1]); 
        int c = 0; for (size_t i = 0; i < v.size(); i++) { int s = 0; for (size_t j = i; j < v.size(); j++) { s += v[j]; c += s == g; } } assert(c == subarraySum(v, g)); }
    assert(groupAnagrams({"eat","tea","tan","ate","nat","bat"}).size() == 3);
    { auto r = topKFrequent({1,1,1,2,2,3}, 2); assert((r == std::vector<int>{1, 2})); }
    CellSet cs; cs.insert({1, 2}); cs.insert({2, 1}); cs.insert({1, 2}); assert(cs.size() == 2);
    { std::vector<int> v(20000); for (int i = 0; i < 20000; i++) v[i] = i; bench("20,000 numbers", [&] { return twoSumNaive(v, 39997)[0]; }, [&] { return twoSum(v, 39997)[0]; }); }
    {
//@ syntax std::vector
//: A vector owns one contiguous heap block, so indexing is O(1) and scans are cache-friendly. That is why it is the default container. Watch the two constructors: parentheses mean count and value, braces mean a list of elements.
std::vector<int> a(3, 7);               // {7, 7, 7}
std::vector<int> b{3, 7};               // {3, 7}
std::vector<std::vector<int>> grid(2, std::vector<int>(4, 0));  // 2 x 4
//: `size()` is how many elements exist. `capacity()` is how many fit before the next reallocation. `reserve` changes only capacity; `resize` creates or destroys elements. Writing to `v[0]` after `reserve` alone is undefined behavior.
std::vector<int> v;
v.reserve(100);                         // size 0, capacity >= 100
v.push_back(5);                         // amortized O(1)
v.resize(3);                            // {5, 0, 0}
//: When `push_back` exceeds capacity, the elements move to a new block and every iterator, pointer and reference into the vector becomes invalid. `erase` invalidates everything from the erased position onward.
int& first = v.front();                 // dangles if v reallocates
v.erase(v.begin() + 1);                 // O(n): shifts the tail left
//: If order doesn't matter, remove in O(1) by overwriting with the last element. For bulk removal use C++20 `std::erase_if`, which is O(n) in total.
v[0] = v.back();
v.pop_back();
std::erase_if(b, [](int x) { return x > 5; });   // b is {3}
//@ end
    (void)first; assert(a.size() == 3 && grid[1].size() == 4 && v.size() == 1 && b.size() == 1);
    }
    {
//@ syntax std::string
//: A string is a contiguous, growable array of `char`, so most of what you know about `std::vector` applies. Build one from a literal, from a count and a character, or character by character.
std::string s = "level up";
std::string dashes(3, '-');             // "---": parentheses mean count, then char
s += '!';                               // amortized O(1): "level up!"
//: `substr` takes a start and a length, not an end, and returns a copy. `find` returns an index, or `std::string::npos` if there is no match, so compare against that and not against -1 or 0.
std::string word = s.substr(0, 5);      // "level"
std::size_t space = s.find(' ');        // 5
bool missing = s.find("down") == std::string::npos;
//: Characters are small integers. `c - 'a'` turns a lowercase letter into an index from 0 to 25, which is the usual way to count letters. The `<cctype>` tests need an `unsigned char`.
std::array<int, 26> letters{};
std::string cleaned;
for (char c : s)
    if (std::isalpha(static_cast<unsigned char>(c))) {
        cleaned += static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
        ++letters[cleaned.back() - 'a'];
    }                                   // cleaned is "levelup"
//: The algorithms work on strings too. Sorting the letters gives a key shared by all anagrams of a word.
std::string key = word;
std::sort(key.begin(), key.end());      // "eellv"
std::reverse(word.begin(), word.end()); // "level" reads the same
//: `s = s + c` builds a new string each time, which makes a loop O(n²). `s += c` appends in place. Convert numbers with `std::to_string` and `std::stoi`.
int total = std::stoi("40") + 2;
std::string label = "id-" + std::to_string(total);   // "id-42"
//@ end
    assert(dashes == "---" && s == "level up!" && space == 5 && missing && cleaned == "levelup" && letters['l' - 'a'] == 2);
    assert(key == "eellv" && word == "level" && label == "id-42");
    }
    {
//@ syntax std::unordered_map
//: A hash table with average O(1) lookup and O(n) worst case when keys collide. `operator[]` inserts a value-initialized element if the key is missing. That makes counting a one-liner, but it also means a read can grow the map, and it won't compile on a `const` map.
std::unordered_map<std::string, int> freq;
++freq["apple"];                        // inserts 0, then increments
//: To look without inserting, use `find` when you need the value and `contains` (C++20) when you only need yes or no. Calling `contains` and then `[]` hashes the key twice.
if (auto it = freq.find("apple"); it != freq.end())
    it->second += 10;                   // it->first is const
bool has = freq.contains("pear");       // false, nothing inserted
//: `try_emplace` inserts only if the key is absent, and doesn't construct the value otherwise. `insert_or_assign` always overwrites. `try_emplace` returns an iterator and a flag that says whether it inserted.
auto [pos, inserted] = freq.try_emplace("apple", 99);   // false, keeps 11
freq.insert_or_assign("kiwi", 3);
//: Elements live in separate nodes. A rehash invalidates iterators, but pointers and references to elements stay valid. Call `reserve(n)` first if you know the size. To erase while iterating, continue from the iterator that `erase` returns.
for (auto it = freq.begin(); it != freq.end(); )
    it = it->second < 5 ? freq.erase(it) : std::next(it);
//@ end
    assert(!has && !inserted && pos->second == 11 && freq.size() == 1);
    }
    {
//@ syntax std::unordered_set and small alphabets
//: `insert` returns a pair whose `second` is false if the value was already there. That gives you “have I seen this?” and “remember it” in one hash operation.
std::unordered_set<int> seen;
bool duplicate = false;
for (int x : {4, 8, 4})
    if (!seen.insert(x).second) duplicate = true;
//: For lowercase letters, skip hashing. `std::array<int, 26>` sits on the stack and compares with `==`. The `{}` matters: without it a local array holds indeterminate values.
std::array<int, 26> count{};
for (char c : std::string{"hello"}) ++count[c - 'a'];   // count of l is 2
//: `std::array` also has `operator<`, so it can key a `std::map` with no custom hash. `std::vector` can do the same.
std::map<std::array<int, 26>, std::vector<std::string>> groups;
groups[count].push_back("hello");
//@ end
    assert(duplicate && count['l' - 'a'] == 2 && groups.size() == 1);
    }
}
