#include "common.h"
#include <any>
#include <charconv>
#include <climits>
#include <initializer_list>
#include <optional>
#include <type_traits>
#include <variant>
//@ types 3|Comparing floating-point numbers
//: No single tolerance fits every scale. Combine an absolute tolerance, which matters near zero, with a relative one, which grows with the values. Pick both from the problem: sensor noise, map resolution or accumulated error, not from machine epsilon alone.
bool nearlyEqual(double a, double b, double absTol, double relTol) {
    if (a == b) return true;            // also handles equal infinities
    if (!std::isfinite(a) || !std::isfinite(b)) return false;
    return std::abs(a - b) <= std::max(absTol, relTol * std::max(std::abs(a), std::abs(b)));
}
//: Range-check before converting to an integer, because converting a value that doesn't fit is undefined behavior. The test is written so that NaN fails it: every ordered comparison with NaN is false.
std::optional<int> toInt(double x) {
    if (!(x > -2147483649.0 && x < 2147483648.0)) return std::nullopt;
    return static_cast<int>(x);         // truncates toward zero
}
//@ end
//@ consts 3|enum class and attributes
//: A scoped enum does not convert to `int`, and its names don't leak. Fixing the underlying type sets the size, which matters in messages and register maps. `[[nodiscard]]` on a type warns whenever a returned value of that type is ignored.
enum class [[nodiscard]] Status : std::uint8_t { ok, timeout, fault };
//: A `switch` with no `default` lets `-Wswitch` report an enumerator you forgot. The `return` after it covers values that match no enumerator, which a cast or a corrupt message can produce. `using enum` is C++20.
const char* name(Status s) {
    switch (s) {
        using enum Status;
        case ok: return "ok";
        case timeout: return "timeout";
        case fault: return "fault";
    }
    return "unknown";
}
//: `[[likely]]` and `[[unlikely]]` are hints about which branch to lay out as the fast path. Add them only after measuring. `[[maybe_unused]]` silences the warning for a value used only in some builds.
[[nodiscard("check the status")]] Status poll([[maybe_unused]] int channel, bool alive) {
    if (!alive) [[unlikely]]
        return Status::fault;
    return Status::ok;
}
//@ end
//@ linkage 1|Who can see a name
//: These are namespace-scope declarations in a `.cpp` file. An unnamed namespace, or `static`, gives internal linkage: the name belongs to this translation unit, and another file may reuse it. A `const` variable at namespace scope is internal too, unless it is `extern` or `inline`.
namespace {
int callCount = 0;                      // internal
}
static int helper() { return ++callCount; }              // internal
const int kLocalLimit = 8;              // internal
extern const int kSharedLimit = 16;     // external: other files can declare it
//: An `inline` variable or function may be defined in every file that includes its header, and the program still has one entity with one address. That is how a header defines a global.
inline int nextId = 100;                // external, safe in a header
//@ end
//@ linkage 2|Argument-dependent lookup
//: An unqualified call also searches the namespaces of the argument types. That is why `swap(a, b)` finds a `swap` written next to the type, and why `std::cout << s` works for a `std::string` without qualifying the operator.
namespace geo {
struct Pose {
    double x = 0;
    int swaps = 0;
//: A friend defined inside the class is a hidden friend: only argument-dependent lookup can find it. It can't be called by accident through an implicit conversion, and it keeps overload sets small.
    friend void swap(Pose& a, Pose& b) noexcept {
        std::swap(a.x, b.x);
        ++a.swaps;
        ++b.swaps;
    }
};
double norm(const Pose& p) { return std::fabs(p.x); }
}
//: Generic code writes `using std::swap;` and then calls `swap` unqualified, so a type's own version wins and `std::swap` is the fallback. `std::ranges::swap` does this for you.
template <class T>
void exchangeValues(T& a, T& b) {
    using std::swap;
    swap(a, b);
}
//@ end
//@ linkage 3|Avoiding the initialization order problem
//: A function-local `static` is initialized the first time control reaches it, and that initialization is thread-safe since C++11. Any caller, even another global's initializer, therefore sees a constructed object.
std::vector<std::string>& registry() {
    static std::vector<std::string> names;
    return names;
}
bool registerSensor(const char* n) { registry().push_back(n); return true; }
inline const bool lidarRegistered = registerSensor("lidar");
//: `constinit` proves at compile time that a variable needs no run-time initialization, so it is ready before any dynamic initializer runs. Unlike `constexpr`, the variable stays mutable.
constinit int errorCount = 0;
//@ end
//@ ub 2|Checking before the operation
//: Signed overflow can't be detected after the fact: the compiler may assume it never happened and delete a test such as `a + b < a`. Test the operands first. GCC and Clang also offer `__builtin_add_overflow`, and C++26 adds saturating and checked library functions.
std::optional<int> checkedAdd(int a, int b) {
    constexpr int lo = std::numeric_limits<int>::min();
    constexpr int hi = std::numeric_limits<int>::max();
    if (b > 0 && a > hi - b) return std::nullopt;
    if (b < 0 && a < lo - b) return std::nullopt;
    return a + b;
}
//: Division has two bad cases, not one: a zero divisor, and `INT_MIN / -1`, whose result doesn't fit.
std::optional<int> checkedDiv(int a, int b) {
    if (b == 0 || (a == std::numeric_limits<int>::min() && b == -1)) return std::nullopt;
    return a / b;
}
//@ end
//@ vocab 1|std::optional for a value that may be absent
//: `std::from_chars` reports errors in its result, never throws and ignores the locale. The wrapper turns a failure into an empty `std::optional`, and rejects trailing characters.
std::optional<int> parseInt(std::string_view s) {
    int value = 0;
    const char* last = s.data() + s.size();
    const auto [ptr, ec] = std::from_chars(s.data(), last, value);
    if (ec != std::errc{} || ptr != last) return std::nullopt;
    return value;
}
//@ end
//@ vocab 3|std::span and std::byte
//: A `std::span` is a pointer and a length. One function then accepts a C array, a `std::array` or a `std::vector` without copying. `std::span<const T>` says that the function only reads.
int sumAll(std::span<const int> xs) {
    int sum = 0;
    for (int x : xs) sum += x;
    return sum;
}
//: `std::byte` is for raw memory. It has bit operations but no arithmetic, so a byte can't be mistaken for a small number or a character. Decoding with shifts works on any endianness.
std::uint16_t readBigEndian16(std::span<const std::byte, 2> in) {
    const unsigned high = static_cast<unsigned>(in[0]);
    const unsigned low = static_cast<unsigned>(in[1]);
    return static_cast<std::uint16_t>((high << 8) | low);
}
//@ end
//@ vocab 4|UTF-8: bytes are not characters
//: `size()` counts `char` units. In UTF-8 a code point takes one to four bytes, and continuation bytes look like `10xxxxxx`. This counts code points in valid UTF-8. It does not validate, and a user-visible character may be several code points.
std::size_t codePoints(std::string_view utf8) {
    std::size_t n = 0;
    for (unsigned char c : utf8)
        if ((c & 0xC0) != 0x80) ++n;
    return n;
}
//: The `<cctype>` functions require a value that fits in `unsigned char`, or `EOF`. A non-ASCII byte is negative where `char` is signed, so cast first.
std::string upperAscii(std::string s) {
    for (char& c : s)
        c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));
    return s;
}
//@ end
int main() {
    assert(nearlyEqual(0.1 + 0.2, 0.3, 1e-12, 1e-12) && !nearlyEqual(1, 2, 0.1, 0.1));
    assert(toInt(-3.9) == -3 && !toInt(1e10) && !toInt(std::numeric_limits<double>::quiet_NaN()));
    assert(toInt(2147483647.0) == INT_MAX && toInt(-2147483648.0) == INT_MIN && !toInt(2147483648.0));
    {
//@ types 1|Promotion and mixed signedness
//: Arithmetic never happens in a type smaller than `int`. `char`, `short` and `bool` operands are promoted first, so the sum of two bytes is an `int` and doesn't wrap until you store it back.
std::uint8_t a = 200, b = 100;
auto wide = a + b;                      // int 300
std::uint8_t narrow = static_cast<std::uint8_t>(a + b);  // 44
static_assert(std::is_same_v<decltype(a + b), int>);
//: When a signed and an unsigned operand of the same rank meet, the signed one is converted to unsigned. So -1 becomes the largest `unsigned`. `std::cmp_less` compares the mathematical values.
int minusOne = -1;
unsigned one = 1;
bool surprising = static_cast<unsigned>(minusOne) < one; // what -1 < 1u does: false
bool correct = std::cmp_less(minusOne, one);             // true
//: `size()` is unsigned, so `size() - 1` on an empty container is a huge number. Write `i + 1 < v.size()`, or use `std::ssize(v)`, which is signed.
std::vector<int> v;
std::size_t wrapped = v.size() - 1;     // the maximum std::size_t
auto last = std::ssize(v) - 1;          // -1
//@ end
    assert(wide == 300 && narrow == 44 && !surprising && correct);
    assert(wrapped == std::numeric_limits<std::size_t>::max() && last == -1);
    }
    {
//@ types 2|Overflow and floating point
//: Unsigned arithmetic wraps modulo 2^N, by definition. Signed overflow is undefined. Widen before the operation, not after: `static_cast<std::int64_t>(x * y)` is too late.
std::uint32_t u = std::numeric_limits<std::uint32_t>::max();
++u;                                    // 0, well defined
std::int32_t x = 100000, y = 100000;
std::int64_t area = std::int64_t{x} * y;                 // 10000000000
//: A `double` holds binary fractions with 53 bits of precision. Most decimal fractions are approximations, and above 2^53 not every integer is representable.
bool exact = (0.1 + 0.2 == 0.3);        // false
double big = 9007199254740992.0;        // 2^53
bool absorbed = (big + 1.0 == big);     // true
//: NaN is not equal to anything, including itself. It breaks the strict weak ordering that `std::sort` and `std::map` require, so filter it out before sorting.
double nan = std::numeric_limits<double>::quiet_NaN();
bool self = (nan == nan);               // false
bool detected = std::isnan(nan);        // true
//@ end
    assert(u == 0 && area == 10000000000LL && !exact && absorbed && !self && detected);
    }
    {
//@ types 4|The named casts
//: `static_cast` does conversions the type system knows about: numeric conversions, `void*` back to the original type, and casts along a hierarchy without a run-time check.
double ratio = static_cast<double>(1) / 2;               // 0.5
//: `const_cast` removes `const`. Writing through the result is defined only if the object itself was not declared `const`.
int count = 0;
const int& view = count;
const_cast<int&>(view) = 5;             // fine: count isn't const
//: To read the bits of one type as another, use `std::bit_cast`. Reading through a `reinterpret_cast` pointer of an unrelated type violates strict aliasing and is undefined.
float f = 1.0f;
auto bits = std::bit_cast<std::uint32_t>(f);             // 0x3f800000
//@ end
    assert(ratio == 0.5 && count == 5 && bits == 0x3f800000u);
    }
    {
//@ init 1|The forms side by side
//: `int a;` in a function is default-initialization and leaves an indeterminate value. Empty braces value-initialize, which gives zero for scalars and pointers.
int zero{};                             // value-initialization: 0
int* none{};                            // nullptr
//: Copy-initialization uses `=`, and direct-initialization uses parentheses or braces. Only direct-initialization considers `explicit` constructors.
std::string copied = "abc";             // copy-initialization
std::string direct(3, 'a');             // direct: "aaa"
//: Braces prefer a `std::initializer_list` constructor whenever one is viable, so braces and parentheses can build different objects.
std::vector<int> sized(3, 7);           // {7, 7, 7}
std::vector<int> listed{3, 7};          // {3, 7}
std::string chars{65, 'a'};             // "Aa", not 65 copies of 'a'
//: List-initialization rejects narrowing: floating to integer, a wider type to a narrower one, or an integer to a type that can't hold the constant.
int n = 1000;
// char c{n};                           // error: narrowing
long long ok{n};                        // fine: widening
//@ end
    assert(zero == 0 && !none && copied == "abc" && direct == "aaa" && sized.size() == 3 && listed.size() == 2 && chars == "Aa" && ok == 1000);
    }
    {
//@ init 2|Aggregates and designated initializers
//: An aggregate is initialized member by member. C++20 lets you name the members, which must appear in declaration order. Members you leave out use their default member initializer, or are value-initialized.
struct Config {
    int rateHz = 100;
    double timeoutS = 0.5;
    bool enabled = false;
};
Config c{.rateHz = 50, .enabled = true};                 // timeoutS stays 0.5
// Config bad{.enabled = true, .rateHz = 50};            // error: wrong order
//: C++20 also allows parentheses for aggregates. Unlike braces, they permit narrowing.
Config p(20, 1.0, true);
//@ end
    assert(c.rateHz == 50 && c.timeoutS == 0.5 && c.enabled && p.rateHz == 20);
    }
    {
#pragma clang diagnostic push
#pragma clang diagnostic ignored "-Wvexing-parse"
#pragma clang diagnostic ignored "-Wunneeded-internal-declaration"
//@ init 3|Most vexing parse
//: Anything that can be read as a declaration is one. `Timer t();` declares a function named `t`, not an object. Braces can't be read that way.
struct Timer {
    int ticks = 0;
};
Timer t();                              // a function declaration
Timer u{};                              // an object
static_assert(std::is_function_v<decltype(t)>);
static_assert(std::is_same_v<decltype(u), Timer>);
//@ end
#pragma clang diagnostic pop
    assert(u.ticks == 0);
    }
    {
//@ init 4|auto and decltype
//: `auto` deduces like a template parameter taken by value: references and top-level `const` are dropped. Write `auto&` or `const auto&` to keep them.
const int limit = 10;
const int& ref = limit;
auto a = ref;                           // int: a copy
auto& b = ref;                          // const int&
auto&& c = 5;                           // int&&
static_assert(std::is_same_v<decltype(a), int>);
static_assert(std::is_same_v<decltype(b), const int&>);
static_assert(std::is_same_v<decltype(c), int&&>);
//: Braces are special. `auto x = {1, 2}` is a `std::initializer_list`, while `auto y{1}` is an `int`.
auto list = {1, 2};
auto one{1};
static_assert(std::is_same_v<decltype(list), std::initializer_list<int>>);
static_assert(std::is_same_v<decltype(one), int>);
//: `decltype(name)` is the declared type, references and `const` included. `decltype(auto)` applies the same rule to the initializer, so it can forward a reference out of a function.
decltype(ref) same = limit;             // const int&
decltype(auto) kept = (a);              // int&: the parentheses matter
kept = 11;                              // changes a
//: Proxy types are the trap: `auto` on `std::vector<bool>` gives a proxy that still refers into the vector, not a `bool`.
std::vector<bool> flags{false};
auto proxy = flags[0];
proxy = true;                           // writes to flags[0]
//@ end
    assert(a == 11 && b == 10 && c == 5 && list.size() == 2 && one == 1 && same == 10 && flags[0]);
    }
    {
//@ consts 1|What const applies to
//: Read a pointer declaration from right to left. `const` before the `*` protects the pointee, and after it protects the pointer.
int x = 1, y = 2;
const int* toConst = &x;                // can repoint, can't write *toConst
int* const fixed = &x;                  // can write *fixed, can't repoint
toConst = &y;
*fixed = 3;
// *toConst = 0;                        // error
// fixed = &y;                          // error
//: `const` through a reference or pointer is only a promise about that path. The object may still change by another one.
const int& view = x;
x = 4;                                  // view now reads 4
//@ end
    assert(*toConst == 2 && *fixed == 4 && view == 4);
    }
    assert(std::string(name(poll(0, true))) == "ok" && std::string(name(poll(0, false))) == "fault" && std::string(name(static_cast<Status>(9))) == "unknown");
    static_assert(!std::is_convertible_v<Status, int> && sizeof(Status) == 1);
    assert(helper() == 1 && kLocalLimit < kSharedLimit && nextId == 100);
    {
//@ linkage 2|Using it
//: `norm` needs no `geo::`, because the argument's type brings its namespace into the search.
geo::Pose a{1.0}, b{2.0};
double n = norm(a);                     // finds geo::norm
exchangeValues(a, b);                   // picks geo's swap
int p = 1, q = 2;
exchangeValues(p, q);                   // falls back to std::swap
//@ end
    assert(n == 1.0 && a.x == 2.0 && a.swaps == 1 && p == 2 && q == 1);
    }
    assert(lidarRegistered && registry().size() == 1 && ++errorCount == 1);
    {
//@ ub 1|Unspecified is not undefined
//: The order in which function arguments are evaluated is unspecified: either call may run first, and the program is still valid. Don't depend on it.
std::string order;
auto note = [&order](char c) { order += c; return 0; };
auto both = [](int, int) {};
both(note('a'), note('b'));             // order is "ab" or "ba"
//: C++17 did fix some orders. The right side of an assignment is evaluated before the left, and the operands of `<<`, `>>`, `&&`, `||` and the comma are evaluated left to right. `i++ + i++` is still undefined.
int i = 0;
i = i++;                                // defined since C++17: i stays 0
//@ end
    assert((order == "ab" || order == "ba") && i == 0);
    }
    assert(checkedAdd(1, 2) == 3 && !checkedAdd(INT_MAX, 1) && !checkedAdd(INT_MIN, -1));
    assert(checkedDiv(7, 2) == 3 && !checkedDiv(1, 0) && !checkedDiv(INT_MIN, -1));
    assert(parseInt("42") == 42 && !parseInt("42x") && !parseInt("") && !parseInt("99999999999"));
    {
//@ vocab 2|variant, any and tuple
//: A `std::variant` knows its set of types. `std::get` throws on the wrong one, and `std::get_if` returns a null pointer instead. Since C++20, a string literal selects `std::string` here rather than `bool`.
std::variant<bool, std::string> value = "on";
bool isText = std::holds_alternative<std::string>(value);    // true
bool* flag = std::get_if<bool>(&value);                      // nullptr
//: A `std::any` holds any copyable type. You must ask for exactly the stored type, with no conversions.
std::any box = 42;
int* asInt = std::any_cast<int>(&box);                       // points to 42
long* asLong = std::any_cast<long>(&box);                    // nullptr
//: `std::tie` builds a tuple of references, which gives a lexicographic comparison in one line. For values that cross an interface, a named struct reads better than `.first` and `.second`.
int major = 1, minor = 5;
bool older = std::tie(major, minor) < std::make_tuple(2, 0); // true
//@ end
    assert(isText && !flag && *asInt == 42 && !asLong && older);
    }
    {
        int raw[] = {1, 2, 3};
        std::vector<int> v{4, 5};
        assert(sumAll(raw) == 6 && sumAll(v) == 9 && sumAll(std::span<const int>(raw).first(2)) == 3);
        const std::array<std::byte, 2> wire{std::byte{0x12}, std::byte{0x34}};
        assert(readBigEndian16(wire) == 0x1234);
    }
    assert(codePoints("h\xC3\xA9") == 2 && std::string_view("h\xC3\xA9").size() == 3);
    assert(upperAscii("abc\xC3\xA9") == "ABC\xC3\xA9");
}
