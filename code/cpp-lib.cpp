#include "common.h"
#include <charconv>
#include <filesystem>
#include <format>
#include <fstream>
#include <optional>
#include <ranges>
#include <system_error>
//@ algos 1|A comparator must be a strict weak ordering
//: A comparator `comp(a, b)` answers one question: must `a` come before `b`? It has to be irreflexive (`comp(a, a)` is false), asymmetric and transitive, and “neither comes first” must be transitive too. `<=` fails the first rule. `std::tie` builds a correct multi-key order from `<`.
struct Task {
    int priority;
    std::string name;
};
struct ByUrgency {
    bool operator()(const Task& a, const Task& b) const {
        // Higher priority first, then name ascending.
        return std::tie(b.priority, a.name) < std::tie(a.priority, b.name);
    }
};
//: A tolerance comparison is a classic broken order. With `eps = 1`, 0 and 0.6 are “equivalent”, and so are 0.6 and 1.2, but 0 and 1.2 are not. Sorting with it is undefined behavior. To group values with a tolerance, sort exactly first, then merge neighbors, or sort on a rounded key.
bool fuzzyLess(double a, double b) { return a < b - 1.0; }
//@ end
//@ callables 1|Function pointers, function objects and member pointers
//: A function pointer holds the address of one function and carries no state. A function object is a class with `operator()`, so it can hold state, and its type identifies the code to run, which lets the compiler inline it.
int twice(int x) { return 2 * x; }
struct AddN {
    int n;
    int operator()(int x) const { return x + n; }
};
//: A template parameter accepts any callable with no type erasure and no allocation. Each distinct callable type gets its own instantiation.
template <class F>
int applyBoth(F&& f, int a, int b) {
    return std::invoke(f, a) + std::invoke(f, b);
}
//@ end
//@ callables 3|std::function: one type for any callable
//: `std::function<int(int)>` has a single type whatever it stores, so it can be a member, a container element or part of a non-template interface. The price is an indirect call, a possible heap allocation, and the requirement that the target be copyable.
class Pipeline {
public:
    void add(std::function<int(int)> stage) { stages_.push_back(std::move(stage)); }
    int run(int x) const {
        for (const auto& stage : stages_) x = stage(x);
        return x;
    }

private:
    std::vector<std::function<int(int)>> stages_;
};
//@ end
//@ io 1|Parsing with std::from_chars
//: `std::from_chars` does not allocate, throw, skip whitespace or consult the locale. It reports where it stopped and why. Checking `ptr == end` rejects trailing garbage such as `"12abc"`.
std::optional<int> parseInt(std::string_view s) {
    int value = 0;
    const char* end = s.data() + s.size();
    auto [ptr, ec] = std::from_chars(s.data(), end, value);
    if (ec != std::errc{} || ptr != end) return std::nullopt;
    return value;
}
//@ end
//@ io 3|Stream operators for your own type
//: Read into temporaries and assign only on success, so a failed read leaves the object unchanged. Report bad syntax by setting `failbit`, the way the built-in extractors do.
struct Cell {
    int row = 0;
    int col = 0;
};
std::ostream& operator<<(std::ostream& out, const Cell& c) {
    return out << c.row << ',' << c.col;
}
std::istream& operator>>(std::istream& in, Cell& c) {
    int row = 0, col = 0;
    char comma = 0;
    if (in >> row >> comma >> col) {
        if (comma == ',') c = {row, col};
        else in.setstate(std::ios::failbit);
    }
    return in;
}
//@ end
//@ io 5|std::format for your own type
//: Specialize `std::formatter`. Inheriting from the string formatter reuses its parsing of width and alignment, so only `format` is left to write.
struct Version {
    int major_no = 0;
    int minor_no = 0;
};
template <>
struct std::formatter<Version> : std::formatter<std::string> {
    auto format(const Version& v, auto& ctx) const {
        return std::formatter<std::string>::format(
            std::format("v{}.{}", v.major_no, v.minor_no), ctx);
    }
};
//@ end
int main() {
    {
//@ algos 2|Projections
//: A `std::ranges` algorithm takes a projection, applied to each element before the comparator or predicate sees it. A pointer to member works, so most one-field comparators disappear.
struct Robot {
    std::string id;
    int battery;
};
std::vector<Robot> fleet{{"a", 40}, {"b", 90}, {"c", 15}};
std::ranges::sort(fleet, std::ranges::greater{}, &Robot::battery);     // b, a, c
auto low = std::ranges::find(fleet, "c", &Robot::id);
auto full = std::ranges::max_element(fleet, {}, &Robot::battery);
auto weak = std::ranges::count_if(fleet, [](int b) { return b < 50; },
                                  &Robot::battery);                  // 2
//@ end
    assert(fleet[0].id == "b" && low->battery == 15 && full->id == "b" && weak == 2);
    }
    {
//@ algos 3|Using the comparator
std::vector<Task> tasks{{1, "log"}, {3, "stop"}, {3, "brake"}};
std::sort(tasks.begin(), tasks.end(), ByUrgency{});      // brake, stop, log
bool sorted = std::is_sorted(tasks.begin(), tasks.end(), ByUrgency{});
//: The intransitive equivalence of `fuzzyLess` can be shown without sorting with it.
bool ab = !fuzzyLess(0.0, 0.6) && !fuzzyLess(0.6, 0.0);  // equivalent
bool bc = !fuzzyLess(0.6, 1.2) && !fuzzyLess(1.2, 0.6);  // equivalent
bool ac = !fuzzyLess(0.0, 1.2) && !fuzzyLess(1.2, 0.0);  // false!
//@ end
    assert(sorted && tasks[0].name == "brake" && tasks[2].name == "log" && ab && bc && !ac);
    }
    {
//@ algos 4|Numeric algorithms and the type of the initial value
//: `std::accumulate` computes in the type of the initial value, not of the elements. `std::reduce` may regroup and reorder the operands, so its operation must be associative and commutative for a deterministic result. Floating-point addition is not associative.
std::vector<double> v{0.5, 0.5, 0.5, 0.5};
int wrong = std::accumulate(v.begin(), v.end(), 0);      // 0: truncated each step
double right = std::accumulate(v.begin(), v.end(), 0.0); // 2.0
double same = std::reduce(v.begin(), v.end(), 0.0);      // order unspecified
//: `std::transform_reduce` is a map then a reduce, here a dot product. `std::inclusive_scan` includes the current element in each prefix, and `std::exclusive_scan` excludes it.
double dot = std::transform_reduce(v.begin(), v.end(), v.begin(), 0.0);  // 1.0
std::vector<int> x{1, 2, 3}, in(3), ex(3);
std::inclusive_scan(x.begin(), x.end(), in.begin());     // {1, 3, 6}
std::exclusive_scan(x.begin(), x.end(), ex.begin(), 0);  // {0, 1, 3}
//@ end
    assert(wrong == 0 && right == 2.0 && same == 2.0 && dot == 1.0);
    assert((in == std::vector<int>{1, 3, 6}) && (ex == std::vector<int>{0, 1, 3}));
    }
    {
//@ ranges 1|A lazy pipeline
//: Building the pipeline does no work. Elements are pulled through one at a time as the loop asks, so no intermediate container is created, and `take` stops the infinite `std::views::iota`.
int calls = 0;
auto squares = std::views::iota(1)
    | std::views::transform([&calls](int x) { ++calls; return x * x; })
    | std::views::filter([](int x) { return x % 2 == 1; })
    | std::views::take(3);
int before = calls;                     // 0: nothing has run
std::vector<int> got;
for (int x : squares) got.push_back(x); // 1, 9, 25
//: A `filter` after a `transform` calls the transform again when it dereferences an element that passed. Keep the functions pure and cheap, or filter first.
int after = calls;                      // more than the 5 inputs examined
//@ end
    assert(before == 0 && (got == std::vector<int>{1, 9, 25}) && after > 5);
    }
    {
//@ ranges 2|Views refer to data they don't own
//: A view over an lvalue container stores a reference to it. Changes to the container show through, and the view must not outlive it. Writing through a view writes to the container.
std::vector<int> v{1, 2, 3, 4};
auto evens = v | std::views::filter([](int x) { return x % 2 == 0; });
for (int& x : evens) x += 10;           // v is {1, 12, 3, 14}
v[0] = 6;
auto firstEven = *evens.begin();        // 12: begin() was cached by the loop
//: `std::ranges::filter_view` caches its first position. Once it has been iterated, changing which elements match gives stale results, and writing a value that no longer satisfies the predicate through its iterator is undefined behavior. Build a fresh view after changing the data.
auto again = v | std::views::filter([](int x) { return x % 2 == 0; });
auto fresh = *again.begin();            // 6
//@ end
    assert(firstEven == 12 && fresh == 6 && v[1] == 12);
    }
    {
//@ ranges 3|Dangling and borrowed ranges
//: A `std::ranges` algorithm called on a temporary owning container would return an iterator into destroyed storage. It returns `std::ranges::dangling` instead, so using the result fails to compile.
auto make = [] { return std::vector<int>{3, 1, 2}; };
auto lost = std::ranges::find(make(), 1);      // std::ranges::dangling
// int bad = *lost;                            // error: no operator*
static_assert(std::is_same_v<decltype(lost), std::ranges::dangling>);
//: A borrowed range is one whose iterators stay valid after the range object dies, such as `std::string_view` and `std::span`, because they don't own the elements.
std::string text = "a=1";
auto eq = std::ranges::find(std::string_view(text), '=');   // a real iterator
char sep = *eq;                                // '='
static_assert(std::ranges::borrowed_range<std::string_view>);
static_assert(!std::ranges::borrowed_range<std::vector<int>>);
//@ end
    assert(sep == '=');
    }
    {
//@ ranges 4|Materializing a view
//: C++20 has no `std::ranges::to`. Copy into a container with an insert iterator, or use the iterator-pair constructor. `std::views::common` gives a view whose `begin` and `end` have the same type, which classic interfaces require.
std::map<std::string, int> stock{{"nut", 0}, {"bolt", 7}, {"pin", 2}};
auto inStock = stock
    | std::views::filter([](const auto& kv) { return kv.second > 0; })
    | std::views::keys;
std::vector<std::string> names;
std::ranges::copy(inStock, std::back_inserter(names));       // {bolt, pin}
auto common = inStock | std::views::common;
std::vector<std::string> also(common.begin(), common.end());
//: `std::views::split` yields subranges. A `std::string_view` can be built from each iterator pair without copying characters.
std::string_view path = "map/robot/lidar";
std::vector<std::string_view> parts;
for (auto part : path | std::views::split('/'))
    parts.emplace_back(part.begin(), part.end());
//@ end
    assert((names == std::vector<std::string>{"bolt", "pin"}) && also == names);
    assert(parts.size() == 3 && parts[2] == "lidar");
    }
    {
//@ callables 2|Calling them
int (*fp)(int) = &twice;
int (*fromLambda)(int) = [](int x) { return x + 1; };   // captureless only
int a = applyBoth(fp, 1, 2);            // 6
int b = applyBoth(AddN{10}, 1, 2);      // 23
int c = applyBoth(fromLambda, 1, 2);    // 5
//: A pointer to member needs an object. The raw syntax is `(obj.*pmf)(args)`. `std::invoke` calls functions, lambdas, member functions and even data members with one syntax, which is why generic code uses it.
std::string s = "abc";
auto size = &std::string::size;
std::size_t n1 = (s.*size)();           // 3
std::size_t n2 = std::invoke(size, s);  // 3
std::pair<int, int> p{4, 5};
int second = std::invoke(&std::pair<int, int>::second, p);   // 5
//@ end
    assert(a == 6 && b == 23 && c == 5 && n1 == 3 && n2 == 3 && second == 5);
    }
    {
//@ callables 4|Stages, std::bind_front and std::ref
struct Scaler {
    int factor;
    int scale(int x) const { return factor * x; }
};
Scaler s{3};
int offset = 1;
Pipeline p;
//: `std::bind_front` fixes the leading arguments. It stores copies of them, so wrap an argument in `std::ref` when the call must see the original object.
p.add(std::bind_front(&Scaler::scale, std::ref(s)));
p.add(std::bind_front(std::plus<>{}, offset));
s.factor = 5;                           // seen through std::ref
offset = 100;                           // not seen: it was copied
int out = p.run(2);                     // 2*5 + 1 = 11
//: An empty `std::function` converts to `false`, and calling it throws `std::bad_function_call`.
std::function<void()> none;
bool threw = false;
try { none(); } catch (const std::bad_function_call&) { threw = true; }
//@ end
    assert(out == 11 && threw && !none);
    }
    {
//@ callables 5|std::reference_wrapper
//: A container can't hold references, but it can hold `std::reference_wrapper`, which is a rebindable, copyable reference. Here it gives a second ordering of the data without moving or copying it.
std::vector<std::string> names{"carol", "alice", "bob"};
std::vector<std::reference_wrapper<std::string>> view(names.begin(), names.end());
std::ranges::sort(view, {}, [](const std::string& s) -> const std::string& { return s; });
view[0].get() += "!";                   // changes names[1]
//@ end
    assert(names[0] == "carol" && names[1] == "alice!" && view[2].get() == "carol");
    }
    {
//@ chrono 1|Durations carry their unit
//: A duration is a count plus a compile-time ratio. Conversions that can't lose information are implicit. Lossy ones need `std::chrono::duration_cast` (truncates toward zero), `floor`, `ceil` or `round`.
std::chrono::seconds s{2};
std::chrono::milliseconds ms = s;                        // 2000 ms, implicit
std::chrono::milliseconds t{2700};
// std::chrono::seconds bad = t;                         // error: would truncate
auto down = std::chrono::duration_cast<std::chrono::seconds>(t);   // 2 s
auto up = std::chrono::ceil<std::chrono::seconds>(t);              // 3 s
auto sum = s + t;                                        // 4700 ms
std::chrono::duration<double> exact = t;                 // 2.7 s
long long raw = sum.count();            // leaves the type system: name the unit
//@ end
    assert(ms.count() == 2000 && down.count() == 2 && up.count() == 3 && raw == 4700 && exact.count() == 2.7);
    }
    {
//@ chrono 2|Deadlines on the steady clock
//: Measure intervals and time out against `std::chrono::steady_clock`, which never goes backward. A time point is tied to its clock, so subtracting a `system_clock` time from a `steady_clock` time doesn't compile.
const auto start = std::chrono::steady_clock::now();
const auto deadline = start + std::chrono::milliseconds(50);
int iterations = 0;
while (iterations < 1000 && std::chrono::steady_clock::now() < deadline) ++iterations;
auto elapsed = std::chrono::steady_clock::now() - start;
//: For a periodic task, advance the target by the period. Sleeping for one period after the work adds the work time to every cycle, so the schedule drifts.
auto next = start;
for (int i = 0; i < 3; ++i) next += std::chrono::milliseconds(10);   // then sleep_until(next)
//@ end
    assert(std::chrono::steady_clock::is_steady && elapsed.count() >= 0 && next - start == std::chrono::milliseconds(30));
    }
    {
//@ chrono 3|Calendar dates (C++20)
//: `year_month_day` is a calendar date and `sys_days` a day count on the system clock. Convert to `sys_days` to do day arithmetic.
auto date = std::chrono::year{2028} / 2 / 28;
std::chrono::year_month_day next{std::chrono::sys_days{date} + std::chrono::days{1}};
bool leap = next.day() == std::chrono::day{29};          // true
bool valid = (std::chrono::year{2027} / 2 / 29).ok();    // false
//@ end
    assert(leap && !valid);
    }
    {
//@ chrono 4|Engines and distributions
//: An engine produces raw bits from a seed. A distribution turns them into the values you want, without the bias of `% n`. Create the engine once and reuse it.
std::mt19937 gen(42);
std::uniform_int_distribution<int> die(1, 6);            // both ends included
std::normal_distribution<double> noise(0.0, 0.1);        // mean, standard deviation
int roll = die(gen);
double reading = 5.0 + noise(gen);
//: The same seed gives the same engine sequence on every implementation. The standard even fixes the 10000th output of a default `std::mt19937`. Distributions are not specified that precisely, so their results can differ between standard libraries.
std::mt19937 ref;
ref.discard(9999);
auto tenThousandth = ref();             // 4123659995 everywhere
std::vector<int> deck{1, 2, 3, 4, 5};
std::shuffle(deck.begin(), deck.end(), gen);
//@ end
    assert(roll >= 1 && roll <= 6 && reading > 4 && reading < 6 && tenThousandth == 4123659995u);
    assert(std::is_permutation(deck.begin(), deck.end(), std::vector<int>{1, 2, 3, 4, 5}.begin()));
    }
    {
//@ io 2|Using std::from_chars and std::to_chars
auto ok = parseInt("-42");              // -42
auto junk = parseInt("12abc");          // empty
auto big = parseInt("99999999999");     // empty: out of range
auto spaced = parseInt(" 1");           // empty: no whitespace skipping
//: `std::to_chars` writes into your buffer with no terminating zero. For floating point, the form without a precision gives the shortest text that reads back as the same value.
char buf[32];
auto [end, ec] = std::to_chars(buf, buf + sizeof buf, 0.1);
std::string shortest(buf, end);         // "0.1"
//@ end
    assert(ok == -42 && !junk && !big && !spaced && ec == std::errc{} && shortest == "0.1");
    }
    {
//@ io 4|Stream state and recovery
//: Test the extraction itself. After a failure the stream ignores every read until `clear()`, and the offending characters are still there.
std::istringstream in("3,4 oops 5,6");
Cell c;
in >> c;                                // ok
bool first = static_cast<bool>(in);     // true
in >> c;                                // fails on "oops"
bool failed = in.fail() && !in.bad();   // c is still 3,4
in.clear();                             // reset the state bits
std::string skipped;
in >> skipped >> c;                     // "oops", then 5,6
std::ostringstream out;
out << c;                               // "5,6"
//: `std::getline` after `>>` would read the empty rest of the line. `std::ws` eats the pending whitespace first.
std::istringstream lines("7\nfull name\n");
int n = 0;
std::string name;
lines >> n;
std::getline(lines >> std::ws, name);   // "full name"
//@ end
    assert(first && failed && skipped == "oops" && out.str() == "5,6" && n == 7 && name == "full name");
    }
    {
//@ io 6|std::format
//: The format string is checked at compile time against the argument types. A wrong specifier is a compile error, unlike with `printf`.
std::string row = std::format("{:<5}|{:>7.2f}|{:#06x}", "ab", 3.14159, 255);
std::string v = std::format("[{:>6}]", Version{1, 4});   // [  v1.4]
//@ end
    assert(row == "ab   |   3.14|0x00ff" && v == "[  v1.4]");
    }
    {
//@ io 7|std::filesystem: replace a file safely
//: Join paths with `/`. Write a temporary file next to the target, check that the writes succeeded, then rename it over the target, so readers see the old file or the new one, never half of one. Surviving a power cut also needs an OS flush such as `fsync`, which the standard library doesn't offer.
namespace fs = std::filesystem;
const fs::path dir = fs::temp_directory_path() /
    ("cppwiki-" + std::to_string(std::random_device{}()));
fs::create_directories(dir);
const fs::path target = dir / "config.txt";
fs::path tmp = target;
tmp += ".tmp";
{
    std::ofstream file(tmp);
    file << "speed=2\n";
    file.close();                       // flush now, so errors are visible
    if (!file) throw std::runtime_error("write failed");
}
fs::rename(tmp, target);
auto bytes = fs::file_size(target);     // 8
//: Most operations have an overload taking `std::error_code` for failures you expect. Don't check `exists` first and then act: the file can change in between.
std::error_code ec;
auto missing = fs::file_size(dir / "nope", ec);          // sets ec, no throw
fs::remove_all(dir);
//@ end
    assert(bytes == 8 && ec && missing == static_cast<decltype(missing)>(-1) && !fs::exists(dir));
    }
}
