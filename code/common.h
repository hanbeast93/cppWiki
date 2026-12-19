#pragma once
#include <algorithm>
#include <array>
#include <bit>
#include <bitset>
#include <cassert>
#include <cctype>
#include <chrono>
#include <cmath>
#include <compare>
#include <cstddef>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <deque>
#include <forward_list>
#include <functional>
#include <iostream>
#include <iterator>
#include <limits>
#include <list>
#include <map>
#include <memory>
#include <numeric>
#include <queue>
#include <random>
#include <set>
#include <span>
#include <sstream>
#include <stack>
#include <string>
#include <string_view>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
#undef NDEBUG
#include <cassert>
#ifndef OWN_NODES
struct ListNode { int val; ListNode* next; ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {} };
struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {} };
#endif
inline std::mt19937 rng(7);
inline int rnd(int lo, int hi) { return std::uniform_int_distribution<int>(lo, hi)(rng); }
inline std::vector<int> rndv(int n, int lo, int hi) { std::vector<int> v(n); for (int& x : v) x = rnd(lo, hi); return v; }
#ifdef BENCH
inline constexpr bool kBench = true;
#else
inline constexpr bool kBench = false;
#endif
template <class F> double us(F f) {
    double best = 1e18, total = 0;
    for (int i = 0; i < 200 && (i < 3 || total < 3e5); i++) {
        auto t = std::chrono::steady_clock::now(); f();
        double d = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t).count();
        best = std::min(best, d); total += d;
    }
    return best;
}
inline volatile long long sink_;
template <class A, class B> void bench(const char* label, A naive, B better) {
    if (kBench) std::printf("BENCH|%s|%.3f|%.3f\n", label, us([&] { sink_ = naive(); }), us([&] { sink_ = better(); }));
}
