// Run-time checks of the claims made in the method tables (methods.js).
#include "common.h"
#include <bit>
#include <bitset>
#include <cctype>
#include <stdexcept>
int main() {
  {  // unordered_map / map insertion semantics
    std::unordered_map<std::string, int> m;
    assert(m["a"] == 0 && m.size() == 1);                    // [] inserts 0
    auto [it, ins] = m.insert({"a", 5}); assert(!ins && it->second == 0);  // never overwrites
    auto [it2, ins2] = m.insert_or_assign("a", 7); assert(!ins2 && it2->second == 7);
    assert(m.insert_or_assign("b", 1).second);               // true if inserted
    std::string val = "keep";
    std::unordered_map<std::string, std::string> s{{"k", "x"}};
    s.try_emplace("k", std::move(val)); assert(val == "keep"); // args untouched
    assert(m.erase("zz") == 0 && m.erase("a") == 1);
    bool threw = false; try { (void)m.at("missing"); } catch (const std::out_of_range&) { threw = true; } assert(threw);
    std::map<int, int> om{{1, 0}, {5, 0}, {9, 0}};
    assert(om.lower_bound(5)->first == 5 && om.upper_bound(5)->first == 9 && std::prev(om.upper_bound(6))->first == 5);
    assert(om.begin()->first == 1 && om.rbegin()->first == 9);
  }
  {  // vector
    std::vector<int> v{1, 2, 3};
    int& r = v.emplace_back(4); assert(&r == &v.back());
    assert(*v.insert(v.begin(), 0) == 0 && *v.erase(v.begin()) == 1);
    std::vector<int> a(3, 7); assert(a.size() == 3 && a[2] == 7);
    std::vector<int> b{3, 7}; assert(b.size() == 2);
    assert(std::erase(v, 2) == 1 && std::erase_if(v, [](int x) { return x > 3; }) == 1);
    auto cap = v.capacity(); v.clear(); assert(v.capacity() == cap);
  }
  {  // strings
    std::string s = "hello";
    assert(s.at(1) == 'e' && s.front() == 'h' && s.back() == 'o');
    assert(s.find_first_of("ol") == 2 && s.find_first_not_of("he") == 2);
    { std::string r = s; r.replace(1, 3, "ipp"); assert(r == "hippo"); r.reserve(64); assert(r.capacity() >= 64); r.clear(); assert(r.empty()); }
    { bool threw = false; try { (void)s.at(5); } catch (const std::out_of_range&) { threw = true; } assert(threw); }
    assert(s.find("lo") == 3 && s.find('z') == std::string::npos && s.rfind('l') == 3);
    assert(s.substr(1, 2) == "el" && s.substr(5).empty());
    bool threw = false; try { (void)s.substr(6); } catch (const std::out_of_range&) { threw = true; } assert(threw);
    threw = false; try { (void)std::stoi("x1"); } catch (const std::invalid_argument&) { threw = true; } assert(threw);
    assert(std::stoi("42abc") == 42);
    std::string_view sv = s; sv.remove_prefix(1); sv.remove_suffix(1); assert(sv == "ell" && s == "hello");
    std::istringstream in("ab cd,ef"); std::string tok;
    in >> tok; assert(tok == "ab"); std::getline(in, tok, ','); assert(tok == " cd"); std::getline(in, tok, ','); assert(tok == "ef");
    std::istringstream bad("x"); int num = 5; bad >> num; assert(!bad && num == 0);
    assert(std::tolower(static_cast<unsigned char>('A')) == 'a' && std::isdigit('7') && !std::isalpha('7'));
  }
  {  // searching
    std::vector<int> v{1, 3, 3, 5};
    assert(std::upper_bound(v.begin(), v.end(), 3) - std::lower_bound(v.begin(), v.end(), 3) == 2);
    auto [lo, hi] = std::equal_range(v.begin(), v.end(), 3); assert(hi - lo == 2);
    assert(*std::partition_point(v.begin(), v.end(), [](int y) { return y < 4; }) == 5);
    assert(std::lower_bound(v.begin(), v.end(), 9) == v.end());
  }
  {  // multiset, list, deque
    std::multiset<int> ms{1, 1, 2};
    ms.erase(ms.find(1)); assert(ms.count(1) == 1);
    ms.insert(1); assert(ms.erase(1) == 2 && ms.size() == 1);
    std::list<int> l{1, 2, 3}, other{4, 5};
    auto keep = std::next(l.begin());
    l.splice(l.begin(), other, other.begin()); assert(l.front() == 4 && other.size() == 1 && *keep == 2);
    assert(l.remove(2) == 1);
    std::deque<int> d{1}; int& first = d.front(); for (int i = 0; i < 100; ++i) d.push_front(i); assert(first == 1);
  }
  {  // heaps
    std::priority_queue<int> pq; std::priority_queue<int, std::vector<int>, std::greater<int>> minpq;
    for (int x : {3, 1, 4}) { pq.push(x); minpq.push(x); }
    assert(pq.top() == 4 && minpq.top() == 1);
    std::vector<int> v{3, 1, 4, 1, 5};
    std::make_heap(v.begin(), v.end()); assert(v.front() == 5);
    v.push_back(9); std::push_heap(v.begin(), v.end()); assert(v.front() == 9);
    std::pop_heap(v.begin(), v.end()); assert(v.back() == 9); v.pop_back();
    std::vector<int> w{5, 2, 8, 1, 9}; std::nth_element(w.begin(), w.begin() + 2, w.end()); assert(w[2] == 5);
    std::partial_sort(w.begin(), w.begin() + 2, w.end()); assert(w[0] == 1 && w[1] == 2);
  }
  {  // permutations, extremes, numbers
    std::vector<int> p{3, 2, 1}; assert(!std::next_permutation(p.begin(), p.end()) && (p == std::vector<int>{1, 2, 3}));
    std::vector<int> v{2, 5, 1, 5, 1};
    auto [mn, mx] = std::minmax_element(v.begin(), v.end());
    assert(mn - v.begin() == 2 && mx - v.begin() == 3);          // first smallest, last largest
    assert(std::max_element(v.begin(), v.end()) - v.begin() == 1); // first largest
    assert(std::clamp(9, 0, 4) == 4 && std::max({1, 7, 3}) == 7);
    assert(std::midpoint(1, 4) == 2 && std::midpoint(4, 1) == 3);  // rounds toward a
    assert(std::gcd(12, 18) == 6 && std::lcm(4, 6) == 12);
    std::vector<int> io(4); std::iota(io.begin(), io.end(), 0); assert(io[3] == 3);
    assert(std::llround(2.5) == 3 && std::floor(-0.5) == -1.0);
  }
  {  // bits
    assert(std::popcount(12u) == 2 && std::countr_zero(12u) == 2 && std::countr_zero(0u) == 32);
    assert(std::bit_width(12u) == 4 && std::bit_width(0u) == 0 && std::has_single_bit(8u));
    assert(std::bit_floor(12u) == 8 && std::bit_ceil(12u) == 16 && std::countl_zero(1u) == 31);
    std::bitset<64> b(0b1011); assert(b.count() == 3 && b.test(1) && !b.test(2));
    bool threw = false; try { (void)b.test(64); } catch (const std::out_of_range&) { threw = true; } assert(threw);
  }
  {  // edge lists and 2-D tables
    std::vector<std::array<int, 3>> e{{4, 0, 1}, {1, 2, 3}}; std::sort(e.begin(), e.end()); assert(e[0][0] == 1);
    std::vector<std::vector<int>> iv{{2, 6}, {1, 3}, {1, 2}}; std::sort(iv.begin(), iv.end()); assert(iv[0][1] == 2 && iv[2][0] == 2);
    std::vector<int> prev{1, 2}, cur{3, 4}; const int* pp = prev.data(); std::swap(prev, cur); assert(cur.data() == pp);
  }
  {  // smart pointers
    struct Node { int val = 0; };
    auto p = std::make_unique<Node>(); Node* raw = p.get();
    Node* out = p.release(); assert(!p && out == raw); delete out;
    auto arr = std::make_unique<int[]>(4); assert(arr[3] == 0);
    auto s = std::make_shared<Node>(); std::weak_ptr<Node> w = s;
    { auto t = s; assert(s.use_count() == 2); }
    assert(w.lock() && !w.expired()); s.reset(); assert(w.expired() && !w.lock());
  }
  {  // iterators
    std::vector<int> v{1, 2, 3}; auto it = v.begin();
    auto n2 = std::next(it, 2); assert(*n2 == 3 && it == v.begin());
    std::advance(it, 1); assert(*it == 2);
    std::list<int> l{1, 2, 3}; assert(std::distance(l.begin(), l.end()) == 3);
    assert(*v.rbegin() == 3);
  }
}
