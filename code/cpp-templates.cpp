#include "common.h"
#include <concepts>
#include <type_traits>
//@ tmpl 1|Deduction: what T becomes
//: By value, the argument decays: references and top-level `const` are dropped, and arrays become pointers. By reference, `const` and the array type survive, so `N` can be deduced from an array's bound.
template <class T> T byValue(T x) { return x; }
template <class T> std::size_t boundOf(const T&) { return std::extent_v<T>; }
template <class T, std::size_t N> constexpr std::size_t length(const T (&)[N]) { return N; }
//: Deduction applies no implicit conversions, and every parameter that mentions `T` must agree. `std::type_identity_t` puts a parameter in a non-deduced context, so only the first argument decides `T` and the second one converts.
template <class T> T scale(T value, std::type_identity_t<T> factor) { return value * factor; }
//@ end
//@ tmpl 2|CTAD and deduction guides
//: Class template argument deduction builds an imaginary function for each constructor and deduces the class arguments from the initializer. Without a guide, `Name{"ada"}` would deduce `T` as `const char*`. The guide after the class redirects that case to `std::string`.
template <class T> struct Name {
    T value;
    explicit Name(T v) : value(std::move(v)) {}
};
Name(const char*) -> Name<std::string>;
//@ end
//@ tmpl 3|Primary, partial and full specialization
//: A class template can be specialized fully, or partially for a family of arguments. The most specialized match wins, and the specializations may have completely different members.
template <class T> struct Kind { static constexpr int value = 0; };
template <class T> struct Kind<T*> { static constexpr int value = 1; };
template <class T> struct Kind<std::vector<T>> { static constexpr int value = 2; };
template <> struct Kind<std::vector<bool>> { static constexpr int value = 3; };
//@ end
//@ tmpl 4|Specializations don't overload
//: Only the two primary templates, #1 and #3, take part in overload resolution. #2 specializes #1, the only template declared before it. For an `int*`, #3 wins as the more specialized template, and #2 is never considered.
template <class T> int pick(T) { return 1; }         // #1
template <> int pick<int*>(int*) { return 2; }       // #2
template <class T> int pick(T*) { return 3; }        // #3
//: To customize a function for one type, write a plain overload. It takes part in overload resolution directly, and a non-template beats a template when both match equally well.
int pick(double*) { return 4; }
//@ end
//@ tmpl 5|Two-phase lookup
//: A name that doesn't depend on `T` is looked up where the template is defined. `describe(int)` is declared too late to be seen, so `describe(1)` converts to `double`.
std::string describe(double) { return "double"; }
template <class T> std::string early(T) { return describe(1); }
std::string describe(int) { return "int"; }
//: A call that depends on `T` is resolved at instantiation, where argument-dependent lookup also searches the namespaces of the argument types.
template <class T> std::string late(const T& x) { return label(x); }
namespace geo {
struct Point {};
std::string label(const Point&) { return "point"; }
}
//: Members of a dependent base are not found by unqualified lookup, because a specialization of `Base<T>` might not have them. Write `this->size` or `Base<T>::size`.
template <class T> struct Base { int size = 3; };
template <class T> struct Derived : Base<T> {
    int twice() const { return 2 * this->size; }
};
//@ end
//@ tmpl 6|The typename and template disambiguators
//: Inside a template, a dependent qualified name is assumed to be a value. `typename` says it is a type. After `.`, `->` or `::` on something dependent, `template` says that the following `<` opens an argument list and is not less-than.
template <class C> typename C::value_type firstOf(const C& c) {
    typename C::const_iterator it = c.begin();
    return *it;
}
struct Reader {
    template <class U> U as() const { return static_cast<U>(65); }
};
template <class R> char letter(const R& r) { return r.template as<char>(); }
//@ end
//@ variadic 1|Parameter packs and fold expressions
//: `Ts...` is a pack of types and `xs...` a pack of values. A fold applies a binary operator across the pack with no recursion. The form with an initial value, `(0LL + ... + xs)`, also works for an empty pack.
template <class... Ts> long long sumAll(Ts... xs) { return (0LL + ... + xs); }
template <class... Ts> bool allPositive(Ts... xs) { return ((xs > 0) && ...); }
template <class... Ts> constexpr std::size_t countOf(Ts...) { return sizeof...(Ts); }
//: A comma fold runs one expression per element, strictly left to right. It is the usual way to “loop” over a pack.
template <class... Ts> std::string joined(const Ts&... xs) {
    std::ostringstream out;
    const char* sep = "";
    ((out << sep << xs, sep = ", "), ...);
    return out.str();
}
//@ end
//@ variadic 2|Left and right folds differ
//: `(... - xs)` groups from the left, `((a - b) - c)`. `(xs - ...)` groups from the right, `(a - (b - c))`. It matters for any operator that isn't associative.
template <class... Ts> int leftSub(Ts... xs) { return (... - xs); }
template <class... Ts> int rightSub(Ts... xs) { return (xs - ...); }
//@ end
//@ variadic 3|A make_unique-like factory
//: `Args&&...` is a pack of forwarding references. The expansion `std::forward<Args>(args)...` repeats the whole pattern for each element, so every argument keeps its own value category.
template <class T, class... Args>
std::unique_ptr<T> makeOwned(Args&&... args) {
    return std::unique_ptr<T>(new T(std::forward<Args>(args)...));
}
struct Probe {
    std::string how;
    Probe(const std::string&, int) : how("copied") {}
    Probe(std::string&&, int) : how("moved") {}
};
//@ end
//@ variadic 4|Expanding a tuple with an index sequence
//: To use a tuple's elements as a pack, generate the indexes `0, 1, 2, …` and deduce them in a helper. `std::apply` does this for you. Writing it once shows how.
template <class Tuple, std::size_t... I>
auto sumTupleImpl(const Tuple& t, std::index_sequence<I...>) {
    return (std::get<I>(t) + ...);
}
template <class... Ts> auto sumTuple(const std::tuple<Ts...>& t) {
    return sumTupleImpl(t, std::make_index_sequence<sizeof...(Ts)>{});
}
//@ end
//@ constraints 1|SFINAE with enable_if (legacy)
//: If substituting the deduced types into a signature produces an invalid type or expression, that candidate is silently removed. Here `std::enable_if_t` has no type when the condition is false. You will meet this in pre-C++20 code.
template <class T, std::enable_if_t<std::is_integral_v<T>, int> = 0>
std::string numberKind(T) { return "integral"; }
template <class T, std::enable_if_t<std::is_floating_point_v<T>, int> = 0>
std::string numberKind(T) { return "floating"; }
//: The detection idiom asks whether an expression is valid. The partial specialization is chosen only if `decltype(...)` compiles.
template <class T, class = void> struct HasSize : std::false_type {};
template <class T>
struct HasSize<T, std::void_t<decltype(std::declval<const T&>().size())>> : std::true_type {};
//@ end
//@ constraints 2|if constexpr and type traits
//: `if constexpr` chooses a branch at compile time, and in a template the other branch is not instantiated. So each branch may use operations that only its types support. Traits such as `std::is_arithmetic_v` supply the conditions.
template <class T> std::string show(const T& x) {
    if constexpr (std::is_same_v<T, bool>) {
        return x ? "true" : "false";
    } else if constexpr (std::is_arithmetic_v<T>) {
        return std::to_string(x);
    } else if constexpr (std::is_pointer_v<T>) {
        return x ? show(*x) : "null";
    } else {
        return std::string(x);
    }
}
//@ end
//@ constraints 3|Writing concepts and requires expressions
//: A requires expression can hold four kinds of requirement: a simple expression that must be valid, a `typename` for a type that must exist, a compound `{ expr } -> concept` that also checks the result, and a nested `requires` that must be true.
template <class C>
concept SizedContainer = requires(const C& c) {
    c.begin();
    typename C::value_type;
    { c.size() } -> std::convertible_to<std::size_t>;
    requires std::copyable<typename C::value_type>;
};
//: A concept can constrain a template parameter directly, follow the parameters as a `requires` clause, or stand before `auto`.
template <SizedContainer C> std::size_t countA(const C& c) { return c.size(); }
template <class C> requires SizedContainer<C> std::size_t countB(const C& c) { return c.size(); }
std::size_t countC(const SizedContainer auto& c) { return c.size(); }
//@ end
//@ constraints 4|The more constrained overload wins
//: `Signed` includes `Number` by name, so the compiler knows that it is stricter. That relation is called subsumption. An `int` satisfies both overloads and picks the stricter one, with no ambiguity and no negated conditions.
template <class T> concept Number = std::is_arithmetic_v<T>;
template <class T> concept Signed = Number<T> && std::is_signed_v<T>;
std::string rank(Number auto) { return "number"; }
std::string rank(Signed auto) { return "signed"; }
//@ end
//@ meta 1|constexpr and consteval
//: A `constexpr` function may run at compile time, and must do so when its result is needed there, such as in an array bound or a `static_assert`. A `consteval` function can only run at compile time.
constexpr bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d <= n / d; ++d)
        if (n % d == 0) return false;
    return true;
}
consteval std::array<int, 10> firstPrimes() {
    std::array<int, 10> out{};
    for (int n = 2, k = 0; k < 10; ++n)
        if (isPrime(n)) out[k++] = n;
    return out;
}
inline constexpr auto kPrimes = firstPrimes();
static_assert(kPrimes[9] == 29);
//: C++20 allows allocation during constant evaluation, so a `std::vector` works inside, as long as its memory is freed before the evaluation ends.
constexpr int sumOfPrimesBelow(int n) {
    std::vector<int> v;
    for (int i = 0; i < n; ++i)
        if (isPrime(i)) v.push_back(i);
    return std::accumulate(v.begin(), v.end(), 0);
}
static_assert(sumOfPrimesBelow(10) == 17);
//@ end
//@ meta 2|Non-type template parameters
//: A template parameter can be a value, which becomes part of the type: capacity here, with no heap. In C++20 it can also be a class whose bases and members are all public, which makes string literals usable as arguments.
template <class T, std::size_t Cap> class FixedStack {
    std::array<T, Cap> data_{};
    std::size_t n_ = 0;

public:
    bool push(const T& x) {
        if (n_ == Cap) return false;
        data_[n_++] = x;
        return true;
    }
    std::size_t size() const { return n_; }
};
template <std::size_t N> struct FixedString {
    char s[N]{};
    constexpr FixedString(const char (&src)[N]) { std::copy_n(src, N, s); }
};
template <FixedString Tag> struct Id {
    int value;
    static std::string_view tag() { return Tag.s; }
};
//@ end
//@ meta 3|CRTP: static polymorphism and mixins
//: In the curiously recurring template pattern, a class passes itself to its base. The base can then call the derived class with a `static_cast` and no virtual call. The private constructor and the `friend` stop `struct B : Shape<A>` from constructing by mistake.
template <class D> class Shape {
    Shape() = default;
    friend D;

public:
    double twiceArea() const { return 2 * static_cast<const D&>(*this).area(); }
};
struct Square : Shape<Square> {
    double side = 0;
    explicit Square(double s) : side(s) {}
    double area() const { return side * side; }
};
//@ end
//@ meta 5|Keeping code bloat down
//: Each set of template arguments produces its own copy of the code. Move the parts that don't depend on them into a non-template function, and keep only a thin typed layer in the template.
void rotateBytes(unsigned char* first, std::size_t len, std::size_t mid) {
    std::rotate(first, first + mid, first + len);
}
template <class T> requires std::is_trivially_copyable_v<T>
void rotateLeft(std::vector<T>& v, std::size_t k) {
    if (v.empty()) return;
    rotateBytes(reinterpret_cast<unsigned char*>(v.data()), v.size() * sizeof(T),
                k % v.size() * sizeof(T));
}
//: `extern template` tells the including files not to instantiate these arguments, and one `.cpp` file provides them with an explicit instantiation. Both are shown here in one file.
template <class T> T twice(T x) { return x + x; }
extern template int twice<int>(int);   // header
template int twice<int>(int);          // one .cpp
//@ end

int main() {
    int arr[3] = {1, 2, 3};
    const int ci = 5;
    static_assert(std::is_same_v<decltype(byValue(ci)), int>);
    static_assert(std::is_same_v<decltype(byValue(arr)), int*>);
    assert(boundOf(arr) == 3 && length(arr) == 3);
    assert(scale(1.5, 2) == 3.0);

    Name name{"ada"};
    static_assert(std::is_same_v<decltype(name), Name<std::string>>);
    std::vector<int> source{1, 2};
    std::vector copy{source};
    static_assert(std::is_same_v<decltype(copy), std::vector<int>>);
    assert(name.value == "ada" && copy == source);

    static_assert(Kind<int>::value == 0 && Kind<int*>::value == 1);
    static_assert(Kind<std::vector<int>>::value == 2 && Kind<std::vector<bool>>::value == 3);
    int n = 0;
    int* pn = &n;
    double d = 0;
    assert(pick(n) == 1 && pick(pn) == 3 && pick(&d) == 4);
    assert(pick<int*>(pn) == 2);

    assert(early(0) == "double" && late(geo::Point{}) == "point");
    assert(Derived<int>{}.twice() == 6);
    assert(firstOf(std::vector<int>{7}) == 7 && letter(Reader{}) == 'A');

    assert(sumAll() == 0 && sumAll(1, 2, 3) == 6 && allPositive() && !allPositive(1, -1));
    assert(countOf(1, "a", 2.0) == 3);
    assert(joined(1, "a", 2) == "1, a, 2" && joined() == "");
    assert(leftSub(10, 4, 3) == 3 && rightSub(10, 4, 3) == 9);

    std::string s = "x";
    assert(makeOwned<Probe>(s, 1)->how == "copied" && s == "x");
    assert(makeOwned<Probe>(std::string("y"), 1)->how == "moved");
    assert((makeOwned<std::vector<int>>(3, 7)->size() == 3));
    assert(sumTuple(std::tuple{1, 2.5}) == 3.5);

    assert(numberKind(1) == "integral" && numberKind(1.0) == "floating");
    static_assert(HasSize<std::string>::value && !HasSize<int>::value);
    int five = 5;
    assert(show(true) == "true" && show(&five) == "5" && show("hi") == "hi");
    static_assert(SizedContainer<std::vector<int>> && !SizedContainer<int>);
    static_assert(!SizedContainer<std::vector<std::unique_ptr<int>>>);
    assert(countA(source) == 2 && countB(source) == 2 && countC(source) == 2);
    assert(rank(1) == "signed" && rank(1u) == "number");

    assert(kPrimes[0] == 2);
    FixedStack<int, 2> st;
    assert(st.push(1) && st.push(2) && !st.push(3) && st.size() == 2);
    static_assert(!std::is_same_v<Id<"user">, Id<"order">>);
    assert(Id<"user">::tag() == "user");
    assert(Square{3}.twiceArea() == 18);
    std::vector<int> r{1, 2, 3, 4};
    rotateLeft(r, 5);
    assert((r == std::vector<int>{2, 3, 4, 1}));
    assert(twice(4) == 8);
    std::puts("templates ok");
}
