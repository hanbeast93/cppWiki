#include "common.h"
//@ brute
void tryAll(const std::vector<int>& nums, int left, std::vector<int>& path,
            std::set<std::vector<int>>& found) {
    if (left < 0) return;
    if (left == 0) {
        auto key = path;                   // [2,3,2] and [3,2,2] are equal
        std::sort(key.begin(), key.end());
        found.insert(std::move(key));
        return;
    }
    for (int x : nums) {                   // any number, in any order
        path.push_back(x);
        tryAll(nums, left - x, path, found);
        path.pop_back();
    }
}
//@ end
//@ example
//: `path` and `out` are passed by reference, so a call costs no copies. That makes you responsible for undoing every change before returning.
void extend(const std::vector<int>& nums, int start, int left,
            std::vector<int>& path, std::vector<std::vector<int>>& out) {
    if (left == 0) {
        out.push_back(path);               // the only copy we pay for
        return;
    }
//: Starting at `start` means you never pick a number that comes before the last one used. Each combination is built in one order only, so duplicates can't occur and no set is needed.
    for (int i = start; i < std::ssize(nums); ++i) {
//: The numbers are sorted. If this one is too big, so are all the later ones: `break` cuts the whole rest of the loop, where `continue` would test them one at a time.
        if (nums[i] > left) break;
//: Choose, explore, un-choose. Recurse with `i` because a number may be reused. With `i + 1`, each would be used at most once.
        path.push_back(nums[i]);
        extend(nums, i, left - nums[i], path, out);
        path.pop_back();
    }
}
std::vector<std::vector<int>> combinationSum(std::vector<int> nums, int target) {
    std::sort(nums.begin(), nums.end());
    std::vector<std::vector<int>> out;
    std::vector<int> path;
    extend(nums, 0, target, path, out);
    return out;
}
//@ end
//@ pattern Subsets, skipping duplicate choices
//: Every path is an answer, so record on entry. With sorted input, equal values are adjacent. `i > start` means “not the first choice at this depth”, so equal values may still follow each other down one path, but never start two sibling branches.
void subsetsWithDup(const std::vector<int>& a, int start,
                    std::vector<int>& path,
                    std::vector<std::vector<int>>& out) {
    out.push_back(path);
    for (int i = start; i < std::ssize(a); ++i) {
        if (i > start && a[i] == a[i - 1]) continue;
        path.push_back(a[i]);
        subsetsWithDup(a, i + 1, path, out);
        path.pop_back();
    }
}
//@ end
//@ pattern Permutations by swapping
//: Positions before `k` are fixed. Swap each remaining element into position `k`, recurse, and swap back. The array is its own path, so you need neither a `used` array nor extra memory.
void permute(std::vector<int>& a, int k, std::vector<std::vector<int>>& out) {
    if (k == std::ssize(a)) { out.push_back(a); return; }
    for (int i = k; i < std::ssize(a); ++i) {
        std::swap(a[k], a[i]);
        permute(a, k + 1, out);
        std::swap(a[k], a[i]);
    }
}
//@ end
//@ pattern Grid path: mark, recurse, unmark
//: Word Search. Overwriting the cell marks it as used for this path only. Restore it on every way out, including success, so the caller's board is unchanged.
bool findWord(std::vector<std::vector<char>>& b, std::string_view w,
              int r, int c) {
    if (w.empty()) return true;
    if (r < 0 || c < 0 || r >= std::ssize(b) || c >= std::ssize(b[0])
        || b[r][c] != w[0]) return false;
    const char saved = std::exchange(b[r][c], '#');
    const auto rest = w.substr(1);
    const bool ok = findWord(b, rest, r + 1, c) || findWord(b, rest, r - 1, c)
                 || findWord(b, rest, r, c + 1) || findWord(b, rest, r, c - 1);
    b[r][c] = saved;
    return ok;
}
//@ end
//@ pattern Constraint sets: N-Queens
//: Each occupied column and diagonal is one bit, so a conflict test is a single AND. Passing the masks by value makes the undo step automatic. Shifting moves the diagonals along as you go down a row.
int countQueens(int n, unsigned cols = 0, unsigned diag = 0, unsigned anti = 0) {
    const unsigned full = (1u << n) - 1;
    if (cols == full) return 1;
    int total = 0;
    for (unsigned open = full & ~(cols | diag | anti); open; open &= open - 1) {
        const unsigned bit = open & -open; // lowest free column
        total += countQueens(n, cols | bit, (diag | bit) << 1, (anti | bit) >> 1);
    }
    return total;
}
//@ end
int main() {
    assert((combinationSum({2,3,6,7}, 7) == std::vector<std::vector<int>>{{2,2,3},{7}}));
    auto naive = [](const std::vector<int>& v, int t) { std::vector<int> p; std::set<std::vector<int>> f; tryAll(v, t, p, f); return f; };
    for (int t = 0; t < 100; t++) { std::set<int> s; for (int i = 0; i < 4; i++) s.insert(rnd(2, 9)); std::vector<int> v(s.begin(), s.end()); int g = rnd(1, 15); auto a = combinationSum(v, g); std::set<std::vector<int>> b(a.begin(), a.end()); assert(b.size() == a.size() && b == naive(v, g)); }
    { std::vector<int> p; std::vector<std::vector<int>> o; subsetsWithDup({1,2,2}, 0, p, o); assert(o.size() == 6); o.clear(); p = {1,2,3}; permute(p, 0, o); assert(o.size() == 6 && std::set<std::vector<int>>(o.begin(), o.end()).size() == 6); }
    { std::vector<std::vector<char>> b{{'A','B'},{'C','D'}}; assert(findWord(b, "ABDC", 0, 0) && !findWord(b, "AD", 0, 0) && b[0][0] == 'A'); }
    assert(countQueens(4) == 2 && countQueens(8) == 92 && countQueens(1) == 1);
    { std::vector<int> v{2,3,5,7}; bench("candidates 2, 3, 5, 7 and target 30", [&] { return naive(v, 30).size(); }, [&] { return combinationSum(v, 30).size(); }); }
    {
//@ syntax std::vector as the path
//: `push_back` and `pop_back` are the choose and un-choose steps. After the first few calls the vector has enough capacity and stops allocating. Copy it only when you record an answer.
std::vector<int> path;
std::vector<std::vector<int>> out;
path.push_back(1);
out.push_back(path);                    // copies: later edits don't affect it
path.pop_back();
//: `out.push_back(std::move(path))` is a bug here. It leaves `path` in an unspecified state, and the pending `pop_back` calls then act on the wrong contents.
//@ end
    assert(out[0].size() == 1 && path.empty());
    }
    {
//@ syntax std::vector<bool>, std::bitset and masks
//: `std::vector<bool>` is a special case that packs eight flags per byte. Indexing returns a proxy object, not a `bool&`, so `auto& f = used[0]` doesn't compile, and `auto f = used[0]` still refers to the vector.
std::vector<bool> used(8);
auto f = used[0];                       // a proxy, not a copy
used[0] = true;                         // f now reads true as well
bool copy = used[0];                    // spell out bool to get a copy
//: With a size known at compile time, use `std::bitset` or an integer mask. Both copy cheaply, so you can pass them by value and skip the undo step.
std::bitset<9> row;
row.set(4);
bool taken = row.test(4);               // true
//@ end
    assert(f && copy && taken);
    }
    {
//@ syntax std::next_permutation
//: It rearranges the range into the next order and returns false after the last one. Start sorted to see them all. Duplicates are handled correctly, with each distinct arrangement appearing once.
std::vector<int> v{1, 1, 2};
int count = 0;
do { ++count; } while (std::next_permutation(v.begin(), v.end()));   // 3
//@ end
    assert(count == 3);
    }
}
