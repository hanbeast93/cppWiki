#include "common.h"
#include <concepts>
#include <numbers>
#include <type_traits>
#include <variant>
//@ params Choosing parameter types
//: Read-only input goes by `const&`, so nothing is copied, and the reference binds to temporaries too. Use a plain `&` only when the function is meant to change the caller's object, so the signature itself says “this is modified”.
long long total(const std::vector<int>& v) {
    return std::accumulate(v.begin(), v.end(), 0LL);
}
void appendOne(std::vector<int>& v) { v.push_back(1); }
//: If the function needs its own copy anyway, take the parameter by value. A caller with an lvalue pays one copy, and a caller with an rvalue pays one move. That is never worse than `const&` plus a copy inside. Return the local by name: that is at worst a move, and `return std::move(v)` would block copy elision.
std::vector<int> sorted(std::vector<int> v) {
    std::sort(v.begin(), v.end());
    return v;
}
//: Small, cheap-to-copy types such as `int`, `double`, iterators, `std::string_view` and `std::span` go by value. A reference to them would add an indirection and save nothing.
bool isComment(std::string_view line) { return line.starts_with("//"); }
//@ end
//@ rule 3|A class that owns a resource
//: Rule of zero: if every member manages itself (a vector, a string, a `std::unique_ptr`), write no destructor, copy or move. The compiler-generated ones are correct. Rule of five: if you must write one of the five, think about all of them. This class owns a raw buffer, so it needs them.
class Buffer {
    std::size_t n_ = 0;
    int* p_ = nullptr;

public:
    explicit Buffer(std::size_t n) : n_(n), p_(new int[n]{}) {}
    ~Buffer() { delete[] p_; }
//: The copy constructor makes a deep copy. The implicit one would copy the pointer, and two destructors would then free the same block.
    Buffer(const Buffer& o) : n_(o.n_), p_(new int[o.n_]) {
        std::copy_n(o.p_, n_, p_);
    }
//: The move constructor steals the pointer and leaves the source empty but valid. Mark it `noexcept`: when a `std::vector<Buffer>` reallocates, it moves elements only if moving can't throw. Otherwise it copies them, to keep its strong exception guarantee.
    Buffer(Buffer&& o) noexcept
        : n_(std::exchange(o.n_, 0)), p_(std::exchange(o.p_, nullptr)) {}
//: Copy-and-swap covers copy and move assignment in one function. The parameter is built by copy or by move, depending on the argument. Swapping hands the old buffer to the parameter, which frees it on return. Self-assignment is safe with no special case.
    Buffer& operator=(Buffer o) noexcept {
        std::swap(n_, o.n_);
        std::swap(p_, o.p_);
        return *this;
    }
    std::size_t size() const noexcept { return n_; }
};
//@ end
//@ values 2|Overloads show the category
//: An overload set makes value categories visible. A `T&` binds only to modifiable lvalues, and a `T&&` only to rvalues. A `const T&` accepts both, but overload resolution prefers an exact match.
std::string kind(int&) { return "lvalue"; }
std::string kind(const int&) { return "const lvalue"; }
std::string kind(int&&) { return "rvalue"; }
//@ end
//@ values 4|Forwarding references and std::forward
//: `T&&` with a deduced `T` is a forwarding reference, not an rvalue reference. Given an lvalue, `T` deduces to `int&`, and `int& &&` collapses to `int&`. Given an rvalue, `T` is `int` and the parameter is `int&&`.
template <typename T>
std::string relay(T&& x) {
//: Inside the function, `x` has a name, so it is an lvalue either way. `std::forward<T>(x)` restores the original category: it casts to an rvalue only if `T` isn't a reference. Without it, `relay(42)` would call the lvalue overload.
    return kind(std::forward<T>(x));
}
//@ end
//@ values 6|Dangling references
//: A reference never extends the life of a local. Returning one, as in this commented-out line, compiles with only a warning and leaves the caller with a dangling reference. Return by value instead. Copy elision makes that free.
// const std::string& bad() { std::string s = "x"; return s; }
std::string good() { std::string s = "x"; return s; }
//: Binding a `const&` directly to a temporary extends its lifetime to the reference's. The extension doesn't pass through a function's return value: here `first` refers into a vector that is destroyed at the end of the full expression.
const int& front(const std::vector<int>& v) { return v.front(); }
// const int& first = front(std::vector<int>{1, 2});   // dangles
//@ end
//@ smart 1|The classes used below
//: The examples in this section own these two small classes. `alive` counts live objects, so the tests can check that each one is destroyed exactly once. The destructor is `virtual` because a `Gadget` is deleted through a `Widget` pointer.
struct Widget {
    static inline int alive = 0;
    int id;
    explicit Widget(int i) : id(i) { ++alive; }
    virtual ~Widget() { --alive; }
};
struct Gadget : Widget { using Widget::Widget; };
//@ end
//@ smart 4|Passing smart pointers
//: Pass a smart pointer only when the function deals with ownership. A function that merely uses the object takes a reference, or a pointer if null is allowed. It then works with any owner: stack, `std::unique_ptr`, `std::shared_ptr` or a member.
int use(const Widget& w) { return w.id; }
//: By value: the function takes ownership, and the caller must write `std::move`, which makes the transfer visible at the call site.
void sink(std::unique_ptr<Widget> w) { /* w is destroyed here */ }
//: By non-const reference: the function may replace or reset the caller's pointer.
void reseat(std::unique_ptr<Widget>& w) { w = std::make_unique<Widget>(9); }
//: Return a `std::unique_ptr` from a factory. The caller can keep it as it is, or convert it to a `std::shared_ptr` implicitly, because the conversion takes an rvalue.
std::unique_ptr<Widget> make(int id) { return std::make_unique<Gadget>(id); }
//@ end
//@ rule 1|RAII: tie a resource to a scope
//: RAII (resource acquisition is initialization) means that an object acquires a resource in its constructor and releases it in its destructor. The destructor runs when the object leaves its scope, on every path: a normal exit, an early `return` or an exception. That is why `std::vector`, `std::unique_ptr` and `std::lock_guard` need no cleanup code at the call site. This class does the same for a flag.
class ScopedFlag {
public:
    explicit ScopedFlag(bool& flag) : flag_(flag) { flag_ = true; }
    ~ScopedFlag() { flag_ = false; }
//: Deleting the copy operations keeps the type safe. A copy would run the destructor twice, and the first one would clear the flag too early.
    ScopedFlag(const ScopedFlag&) = delete;
    ScopedFlag& operator=(const ScopedFlag&) = delete;

private:
    bool& flag_;
};
//@ end
//@ classes 1|A class protects its invariant
//: An invariant is something that is true of every object between calls. Here it is “the balance is never negative”. The data is private, so only the member functions can change it, and each one checks before it acts. Callers can't break the invariant, because they have no way to write to the field.
class Account {
public:
//: A constructor that can be called with one argument should be `explicit`, so that a `std::string` can't silently turn into an `Account`. The member initializer list after the colon constructs each member directly. Without it, a member is default-constructed first and then assigned. Members are always initialized in the order they are declared, whatever the order in the list.
    explicit Account(std::string owner, long long cents = 0)
        : owner_(std::move(owner)), cents_(cents) {}

    void deposit(long long cents) {
        if (cents > 0) cents_ += cents;
    }
    bool withdraw(long long cents) {
        if (cents <= 0 || cents > cents_) return false;
        cents_ -= cents;
        return true;
    }
//: Queries are `const` member functions. A `const` function can't modify the members, and it is the only kind you may call on a `const Account&`. Mark every function that only reads.
    long long balance() const { return cents_; }
    const std::string& owner() const { return owner_; }

private:
    std::string owner_;
    long long cents_;
};
//@ end
//@ classes 3|Construction and destruction order
//: Objects in a scope are destroyed in the reverse order of their construction, so an object may always rely on the ones created before it. This class records its life in a string, which makes the order visible.
class Tracer {
public:
    Tracer(std::string& events, char name) : events_(events), name_(name) {
        events_ += '+';
        events_ += name_;
    }
    ~Tracer() {
        events_ += '-';
        events_ += name_;
    }

private:
    std::string& events_;
    char name_;
};
//@ end
//@ classes 5|Controlling the special member functions
//: The compiler writes the destructor and the copy and move operations for you when every member can be copied or moved. You can also say what you want. `= default` asks for the generated version, and `= delete` turns the operation into a compile error. A type that must have exactly one owner, such as a file handle, deletes copying and keeps moving.
class Handle {
public:
    Handle() = default;
    explicit Handle(int fd) : fd_(fd) {}
    Handle(const Handle&) = delete;
    Handle& operator=(const Handle&) = delete;
//: A move must leave the source in a state where it no longer owns the resource. `std::exchange(x, v)` returns the old value of `x` and stores `v`, so it reads and resets in one step.
    Handle(Handle&& o) noexcept : fd_(std::exchange(o.fd_, -1)) {}
    Handle& operator=(Handle&& o) noexcept {
        fd_ = std::exchange(o.fd_, -1);
        return *this;
    }
    int fd() const { return fd_; }

private:
    int fd_ = -1;
};
//@ end
static_assert(!std::is_copy_constructible_v<Handle> && std::is_nothrow_move_constructible_v<Handle>);
//@ classes 6|Comparison and arithmetic operators
//: C++20 can generate every comparison from one line. The defaulted `operator<=>` compares the members in declaration order, and also declares `==`. That makes `Point` usable as a key in `std::set` and `std::map`, and with `std::sort`, with no comparator.
struct Point {
    int x = 0;
    int y = 0;
    auto operator<=>(const Point&) const = default;
//: Overload an operator only when its meaning is obvious, and keep the usual conventions. Write `+=` as a member that returns `*this`. Then write `+` as a free function on top of it, taking its left operand by value, so that a conversion can apply to either side.
    Point& operator+=(const Point& o) {
        x += o.x;
        y += o.y;
        return *this;
    }
};
inline Point operator+(Point a, const Point& b) { return a += b; }
//@ end
//@ inherit 1|Base first, then members, then the derived body
//: A derived object contains a complete base object, and it must be built first. If the base has no default constructor, name it in the derived constructor's initializer list. Then the members are built, in declaration order, and then the body runs. Destruction runs in exactly the reverse order. This is also why a virtual call inside a constructor can't reach the derived class (see Polymorphism).
struct Part {
    explicit Part(std::string& log) : log_(log) { log_ += 'P'; }
    ~Part() { log_ += 'p'; }
    std::string& log_;
};
struct Gear {
    explicit Gear(std::string& log) : log_(log) { log_ += 'G'; }
    ~Gear() { log_ += 'g'; }
    std::string& log_;
};
struct Assembly : Part {
    explicit Assembly(std::string& log) : Part(log), gear_(log) { log_ += 'A'; }
    ~Assembly() { log_ += 'a'; }
    Gear gear_;
};
//@ end
//@ inherit 3|A derived name hides every base overload
//: Name lookup stops at the first class that has a member with that name. So a function in the derived class hides all the base functions with the same name, whatever their parameters. A `using` declaration brings the base overloads back.
struct Printer {
    std::string print(int) const { return "int"; }
};
struct Hiding : Printer {
    std::string print(const std::string&) const { return "string"; }
};
struct Fixed : Printer {
    using Printer::print;
    std::string print(const std::string&) const { return "string"; }
};
//@ end
//@ poly 1|An interface and two implementations
//: `virtual` in the base declares a function that derived classes may replace. `= 0` makes it pure: the base gives no body, so `Shape` is abstract and can't be instantiated. It only states what every shape must be able to do. The destructor is virtual so that deleting a derived object through a `Shape*` or a `std::unique_ptr<Shape>` runs the derived destructor too.
class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual std::string name() const { return "shape"; }
};
//: A derived class writes `override`. The compiler then checks that some base function really has this signature. Without it, a typo or a missing `const` silently declares a new, unrelated function.
class Rect : public Shape {
public:
    Rect(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
    std::string name() const override { return "rect"; }

private:
    double w_, h_;
};
class Circle : public Shape {
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return std::numbers::pi * r_ * r_; }

private:
    double r_;
};
//@ end
//@ poly 4|override and final
//: `override` asks the compiler to check. `final` on a class forbids deriving from it, and `final` on a function forbids overriding it further. When the compiler can see a `final` type, it can skip the table lookup and call the function directly.
class Animal {
public:
    virtual ~Animal() = default;
    virtual std::string sound() const { return "..."; }
};
class Dog : public Animal {
public:
    std::string sound() const override { return "woof"; }
//  std::string sound() override;       // error: nothing to override, as it isn't const
};
class Puppy final : public Dog {
public:
    std::string sound() const override { return "yip"; }
};
//@ end
//@ poly 5|Virtual calls in constructors and destructors
//: While a base constructor runs, the object is only a base: the derived part doesn't exist yet. So a virtual call in a constructor or destructor runs the version belonging to the class under construction, never a derived one. It is legal, but rarely what you want. Compute the value in the derived constructor, or add an `init()` function that the caller invokes after construction.
class Greeter {
public:
    Greeter() : greeting_("hello from " + name()) {}
    virtual ~Greeter() = default;
    virtual std::string name() const { return "Greeter"; }
    const std::string& greeting() const { return greeting_; }

private:
    std::string greeting_;
};
class Loud : public Greeter {
public:
    std::string name() const override { return "Loud"; }
};
//@ end
//@ poly 8|Compile-time polymorphism with concepts
//: A template accepts any type that supports the operations it uses. A concept names that requirement, so a mismatch produces one clear error instead of pages of template output. Nothing is virtual here. The compiler generates one version of the function for each type, so calls can be inlined and the objects carry no hidden pointer.
template <typename T>
concept HasArea = requires(const T& t) {
    { t.area() } -> std::convertible_to<double>;
};
template <HasArea S>
double twiceArea(const S& s) { return 2 * s.area(); }
//: `Square` has no base class and no virtual functions. It satisfies the concept because it has a suitable `area()`.
struct Square {
    double side;
    double area() const { return side * side; }
};
//@ end
static_assert(HasArea<Square> && !HasArea<int>);
//@ poly 9|std::variant: a run-time choice from a closed set
//: When you know every type in advance, a `std::variant` holds exactly one of them, inline, with no heap allocation and no base class. `std::visit` calls the right overload for the type it currently holds. Adding a type means adding it to the variant, and the compiler then rejects every `visit` that can't handle it.
struct Tri {
    double base, height;
    double area() const { return 0.5 * base * height; }
};
using AnyShape = std::variant<Square, Tri>;
double areaOf(const AnyShape& s) {
    return std::visit([](const auto& shape) { return shape.area(); }, s);
}
//@ end
//@ design 1|Depend on an interface, not a concrete class
//: `RateLimiter` needs the current time, but reading the system clock directly would make it impossible to test. So it depends on a small interface, `Clock`. Production code passes a real clock, and a test passes a fake one that it controls. The limiter doesn't own the clock, so it holds a reference, and the caller guarantees that the clock outlives it.
class Clock {
public:
    virtual ~Clock() = default;
    virtual long long nowMs() const = 0;
};
class RateLimiter {
public:
    RateLimiter(const Clock& clock, long long windowMs, std::size_t limit)
        : clock_(clock), windowMs_(windowMs), limit_(limit) {}
//: At most `limit` calls are allowed in any window. Timestamps that have left the window are dropped from the front of a deque, so each call is O(1) amortized. This is the structure behind Logger Rate Limiter and Design Hit Counter.
    bool allow() {
        const long long now = clock_.nowMs();
        while (!hits_.empty() && hits_.front() <= now - windowMs_) hits_.pop_front();
        if (hits_.size() >= limit_) return false;
        hits_.push_back(now);
        return true;
    }

private:
    const Clock& clock_;
    long long windowMs_;
    std::size_t limit_;
    std::deque<long long> hits_;
};
//@ end
//@ design 2|A fake clock for tests
//: The fake is a few lines, and the test controls time exactly. No sleeping, and no flaky timing.
class FakeClock : public Clock {
public:
    long long now = 0;
    long long nowMs() const override { return now; }
};
//@ end
//@ design 4|Implementing several interfaces
//: C++ allows multiple inheritance. It is safe and common when the bases are pure interfaces with no data: each one says what the class can do, and the class implements all of them. Trouble starts when two bases share a common base that has data (the diamond). That needs `virtual` inheritance, and is best avoided.
class Drawable {
public:
    virtual ~Drawable() = default;
    virtual std::string draw() const = 0;
};
class Serializable {
public:
    virtual ~Serializable() = default;
    virtual std::string save() const = 0;
};
class Icon : public Drawable, public Serializable {
public:
    std::string draw() const override { return "icon"; }
    std::string save() const override { return "icon.png"; }
};
//@ end
int main() {
    { std::vector<int> v{2, 1}; appendOne(v); assert(total(v) == 4 && sorted(v)[0] == 1 && isComment("// x")); }
    { Buffer a(3), b(a), c(std::move(a)); assert(a.size() == 0 && b.size() == 3 && c.size() == 3); a = b; assert(a.size() == 3); a = std::move(c); assert(c.size() == 0); static_assert(std::is_nothrow_move_constructible_v<Buffer>); }
    assert(good() == "x"); { int x = 1; assert(front({x}) == 1); }
    {
//@ iter A half-open range
//: An iterator is a generalized pointer into a container. `*it` reads or writes the element, `++it` moves to the next one, and `==` compares positions. `begin()` is the first element. `end()` is one past the last. It is a position, not an element, and must never be dereferenced.
std::vector<int> v{10, 20, 30};
for (auto it = v.begin(); it != v.end(); ++it)
    *it += 1;                           // {11, 21, 31}
//: `[begin, end)` is half-open, which makes the edge cases disappear. An empty range has `begin() == end()`, so the loop body never runs. The length is `end - begin`, and splitting `[a, c)` at `b` gives `[a, b)` and `[b, c)` with no overlap.
std::vector<int> none;
bool empty = none.begin() == none.end();                 // true
//: The range-for loop is shorthand for exactly this loop, with `begin()` and `end()` evaluated once. That's why changing the container's size inside it is a bug.
int sum = 0;
for (int x : v) sum += x;               // 63
//@ end
    assert(empty && sum == 63);
    }
    {
//@ iter Iterator categories
//: What an iterator can do depends on how the container stores its elements. A `std::vector` iterator is random access: `it + 5`, `it[2]`, `it2 - it` and `<` all take O(1). A `std::list` or `std::map` iterator is only bidirectional. It can step with `++` and `--`, and nothing more.
std::vector<int> v{1, 2, 3, 4, 5};
auto third = v.begin() + 2;             // O(1)
std::ptrdiff_t gap = v.end() - third;   // 3
//: `std::next`, `std::prev`, `std::advance` and `std::distance` work with every category, so generic code uses them. On a list they take O(n) steps, so the uniform syntax hides the cost.
std::list<int> l{1, 2, 3, 4, 5};
auto mid = std::next(l.begin(), 2);     // walks 2 nodes
auto steps = std::distance(l.begin(), mid);              // 2
//: Algorithms state the category they need. `std::sort` needs random access, so `std::sort(l.begin(), l.end())` doesn't compile. Lists have their own `sort` member, a merge sort that relinks the nodes.
l.sort(std::greater<>{});               // {5, 4, 3, 2, 1}
//@ end
    assert(*third == 3 && gap == 3 && steps == 2 && l.front() == 5);
    }
    {
//@ iter const and reverse iterators
//: A `const_iterator` can read but not write. `cbegin()` gives one even on a non-const container, which documents intent and lets the compiler stop accidental writes. On a `const` container, `begin()` already returns a `const_iterator`.
std::vector<int> v{1, 2, 3};
auto read = v.cbegin();
// *read = 5;                           // error: read-only
//: `rbegin()` and `rend()` walk backward, with `++` moving toward the front. Any algorithm runs in reverse this way, such as sorting in descending order.
std::vector<int> d{3, 1, 2};
std::sort(d.rbegin(), d.rend());        // {3, 2, 1}
//: A reverse iterator's `base()` is the plain iterator one position to its right. `*r` is the element just before `r.base()`. So erasing through a reverse iterator needs `std::next(r).base()`.
auto r = std::find(v.rbegin(), v.rend(), 2);
v.erase(std::next(r).base());           // removes the 2: {1, 3}
//@ end
    assert(*read == 1 && d[0] == 3 && (v == std::vector<int>{1, 3}));
    }
    {
//@ iter Iterators and algorithms
//: Algorithms take a pair of iterators, so one implementation works for every container. A search returns the end of the range when nothing is found. Always compare with `end()` before dereferencing.
std::vector<int> v{4, 7, 4, 9};
auto hit = std::find(v.begin(), v.end(), 7);
bool found = hit != v.end();            // true
std::size_t at = hit - v.begin();       // 1
//: Algorithms can't change a container's size, because they see only iterators. `std::remove` moves the kept elements forward and returns the new logical end, and `erase` cuts off the tail. In C++20, `std::erase` and `std::erase_if` do both steps.
v.erase(std::remove(v.begin(), v.end(), 4), v.end());    // {7, 9}
//: To write into a container that has no room yet, use an insert iterator. `std::back_inserter(out)` turns each assignment into `push_back`.
std::vector<int> out;
std::copy_if(v.begin(), v.end(), std::back_inserter(out),
             [](int x) { return x > 8; });               // {9}
//: The `std::ranges` versions take the container itself and return the same kinds of iterators.
auto big = std::ranges::find(v, 9);     // points to 9
//@ end
    assert(found && at == 1 && (v == std::vector<int>{7, 9}) && out.size() == 1 && *big == 9);
    }
    {
//@ iter Map iterators
//: A map's iterator points to a `std::pair<const Key, Value>`. The key is `const` because changing it would break the tree's order. `it->first` is the key and `it->second` the value, which you may modify.
std::map<std::string, int> stock{{"apple", 3}, {"pear", 0}};
auto it = stock.find("apple");
it->second += 2;                        // apple: 5
//: `insert` and `try_emplace` return a pair: an iterator to the element, and whether it was inserted. Structured bindings give both names. This replaces a lookup followed by an insert.
auto [pos, added] = stock.try_emplace("kiwi", 7);
//: Iterating a `std::map` visits keys in sorted order. Each `++` takes amortized O(1), so a full walk is O(n), not O(n log n).
std::string firstKey = stock.begin()->first;             // "apple"
//@ end
    assert(stock["apple"] == 5 && added && pos->second == 7 && firstKey == "apple");
    }
    {
//@ invalid Vector reallocation
//: A vector stores its elements in one block. When `size()` would exceed `capacity()`, it allocates a larger block, moves the elements and frees the old one. Every iterator, pointer and reference into the old block now dangles. Using one is undefined behavior, which often seems to work in tests.
std::vector<int> v{1, 2, 3};
const int* before = v.data();
v.reserve(v.capacity() + 1);            // forces a new block
bool moved = v.data() != before;        // true: old pointers dangle
//: Two safe fixes. Keep an index rather than a pointer, since indices survive reallocation. Or `reserve` the final size first, so no reallocation happens. Without a reallocation, inserting at the end leaves earlier iterators valid.
v.reserve(10);
int* first = &v[0];
v.push_back(4);                         // within capacity: first stays valid
//: Growing while you iterate is a common bug, for example in BFS. A range-for keeps the old `end()`. A loop by index works, because `v[i]` is looked up again each time and `size()` is reread.
for (std::size_t i = 0; i < v.size() && v.size() < 8; ++i)
    v.push_back(v[i] * 10);             // reads by index after each growth
//@ end
    assert(moved && *first == 1 && v.size() == 8);
    }
    {
//@ invalid Erasing while iterating
//: `erase` invalidates the iterator you pass it, so `++it` afterward is undefined behavior. Every container's `erase` returns the iterator to the next element. Continue from that one.
std::map<int, char> m{{1, 'a'}, {2, 'b'}, {3, 'c'}};
for (auto it = m.begin(); it != m.end(); ) {
    if (it->first % 2) it = m.erase(it);                 // continue after it
    else ++it;
}                                       // {2, 'b'}
//: For a `std::vector`, the same loop is O(n²), because each `erase` shifts the tail. `std::erase_if` makes one pass and is O(n). It also exists for maps and sets.
std::vector<int> v{1, 2, 3, 4, 5, 6};
std::erase_if(v, [](int x) { return x % 2; });           // {2, 4, 6}
//@ end
    assert(m.size() == 1 && m.begin()->second == 'b' && (v == std::vector<int>{2, 4, 6}));
    }
    {
//@ invalid Node-based containers keep their references
//: In `std::map`, `std::set`, `std::list` and the unordered containers, each element lives in its own node. Inserting elsewhere never moves it. In an unordered container, a rehash rebuilds the bucket array and invalidates iterators, but the nodes stay put, so pointers and references remain valid.
std::unordered_map<int, int> h;
int& slot = h[0];
const auto buckets = h.bucket_count();
for (int i = 1; i < 1000; ++i) h[i] = i;                 // several rehashes
bool rehashed = h.bucket_count() != buckets;             // true
slot = 42;                              // still refers to h[0]
//: `std::deque` is a special case. Adding at either end invalidates all iterators but no references, because the elements stay in their blocks and only the block index is reallocated. Inserting in the middle invalidates both.
std::deque<int> d{7};
int& head = d.front();
for (int i = 0; i < 1000; ++i) d.push_back(i);
head += 1;                              // still d.front(): 8
//@ end
    assert(rehashed && h[0] == 42 && d.front() == 8);
    }
    {
//@ values 1|Every expression has a category
//: An lvalue designates an object that has an identity: you can take its address, and it exists beyond the expression. A prvalue is a pure value, such as a literal or a temporary. An xvalue is an object whose resources may be taken, typically the result of `std::move`. lvalues and xvalues are glvalues; prvalues and xvalues are rvalues.
int x = 1;
int* address = &x;                      // x is an lvalue
// int* bad = &(x + 1);                 // error: x + 1 is a prvalue
//: `decltype((e))`, with the extra parentheses, reports the category: `T&` for an lvalue, `T&&` for an xvalue, plain `T` for a prvalue. Some results may surprise you: `++x` is an lvalue but `x++` is a prvalue, and a string literal is an lvalue.
static_assert(std::is_same_v<decltype((x)), int&>);
static_assert(std::is_same_v<decltype((++x)), int&>);
static_assert(std::is_same_v<decltype((x++)), int>);
static_assert(std::is_same_v<decltype((std::move(x))), int&&>);
static_assert(std::is_same_v<decltype(("hi")), const char(&)[3]>);
//@ end
    assert(*address == 1);
    }
    {
//@ values 3|Binding references
//: The category decides which overload runs. A named variable is an lvalue. A literal is an rvalue. `std::move(x)` changes nothing at run time: it is only a cast that turns `x` into an xvalue.
int x = 1;
const int c = 2;
std::string a = kind(x);                // "lvalue"
std::string b = kind(c);                // "const lvalue"
std::string r = kind(42);               // "rvalue"
std::string m = kind(std::move(x));     // "rvalue"
//: The most common confusion: a variable declared as an rvalue reference is itself an lvalue, because it has a name. To pass it on as an rvalue, move it again.
int&& ref = 5;
std::string named = kind(ref);          // "lvalue"
//: With a forwarding reference, `std::forward` passes the argument on with the category it arrived with.
std::string f1 = relay(x);              // "lvalue"
std::string f2 = relay(42);             // "rvalue"
//@ end
    assert(a == "lvalue" && b == "const lvalue" && r == "rvalue" && m == "rvalue" && named == "lvalue" && f1 == "lvalue" && f2 == "rvalue");
    }
    {
//@ values 5|Moving and moved-from objects
//: Moving transfers the contents. For a `std::string` or a `std::vector`, that means copying a few pointers instead of the data. The source is left valid but in an unspecified state: you may assign to it or destroy it, but don't rely on its value.
std::vector<int> big(1000, 7);
std::vector<int> taken = std::move(big);  // O(1): steals the buffer
big.assign({1, 2});                     // fine: give it a new value
//: Moving from a `const` object silently copies, because `const T&&` can't bind to the move constructor's `T&&`. It falls back to the copy constructor.
const std::string label = "keep";
std::string copy = std::move(label);    // a copy; label is unchanged
//: Since C++17, a prvalue initializes its target directly. `T x = T{};` and returning a temporary involve no copy and no move, even for types that can't be moved.
auto made = std::vector<int>(3, 1);     // constructed in place
//@ end
    assert(taken.size() == 1000 && big.size() == 2 && label == "keep" && copy == "keep" && made.size() == 3);
    }
    {
//@ smart 2|std::unique_ptr
//: A `std::unique_ptr` is the sole owner of a heap object, and deletes it when it is destroyed. In practice it is the size of a raw pointer, and it costs nothing at run time. Create it with `std::make_unique`, so that no `new` is left unpaired.
auto p = std::make_unique<Widget>(1);
int id = p->id;                         // -> and * work as usual
//: It can't be copied, since there would be two owners. It can be moved, which transfers ownership and leaves the source null.
std::unique_ptr<Widget> q = std::move(p);
bool empty = (p == nullptr);            // true
//: `get()` returns a raw pointer for code that only observes. `reset()` deletes the object now. `release()` gives up ownership without deleting, so the caller is then responsible. It is rarely right.
Widget* view = q.get();
q.reset();                              // deletes Widget 1
//: Owning through a base pointer works if the base has a virtual destructor. Without it, `delete` through the base pointer would be undefined behavior.
std::unique_ptr<Widget> base = std::make_unique<Gadget>(2);
//: The array form calls `delete[]`. `std::make_unique<int[]>(n)` value-initializes the elements, so they start at zero. Usually a `std::vector` is the better choice.
auto arr = std::make_unique<int[]>(4);
//: A custom deleter turns any cleanup into RAII, for example closing a C file handle. Its type is part of the `std::unique_ptr` type.
int closed = 0;
auto close = [&closed](int* h) { ++closed; delete h; };
{
    std::unique_ptr<int, decltype(close)> handle(new int(5), close);
}                                       // deleter ran: closed == 1
//@ end
    assert(id == 1 && empty && view && Widget::alive == 1 && arr[3] == 0 && closed == 1);
    }
    assert(Widget::alive == 0);
    {
//@ smart 3|std::shared_ptr and std::weak_ptr
//: A `std::shared_ptr` shares ownership. A separate control block counts the owners, and the last one to go deletes the object. `std::make_shared` puts the object and the control block in one allocation.
auto s = std::make_shared<Widget>(3);
auto t = s;                             // two owners
long owners = s.use_count();            // 2
//: The count is updated atomically, so it is safe to copy `shared_ptr`s from several threads. The object itself is not protected. Each copy costs an atomic operation, so pass `const std::shared_ptr<T>&`, or better a `T&`, when you don't keep a copy.
t.reset();                              // one owner left
//: A `std::weak_ptr` observes without owning. `lock()` returns a `shared_ptr` that is null once the object is gone. This is how you safely hold on to something that someone else may free.
std::weak_ptr<Widget> watch = s;
bool alive = watch.lock() != nullptr;   // true
s.reset();                              // the last owner: deletes Widget 3
bool gone = watch.expired();            // true
//: Two objects that own each other through `shared_ptr` never reach a count of zero, so both leak. Make one direction a `weak_ptr`, typically the back pointer to a parent.
struct Node {
    std::shared_ptr<Node> next;
    std::weak_ptr<Node> prev;           // weak: breaks the cycle
};
auto a = std::make_shared<Node>();
auto b = std::make_shared<Node>();
a->next = b;
b->prev = a;                            // both are freed at scope exit
//@ end
    assert(owners == 2 && alive && gone && Widget::alive == 0 && b.use_count() == 2 && a.use_count() == 1);
    }
    {
        auto w = make(4); assert(use(*w) == 4); reseat(w); assert(w->id == 9); sink(std::move(w)); assert(!w && Widget::alive == 0);
        std::shared_ptr<Widget> sh = make(5); assert(sh.use_count() == 1 && Widget::alive == 1);
    }
    {
//@ lambdas Range-for and structured bindings
//: Choose the binding on purpose. `const auto&` reads without copying, `auto&` modifies in place, and plain `auto` copies each element, which is a hidden cost with strings.
std::map<std::string, int> age{{"ann", 30}, {"bob", 41}};
for (auto& [name, years] : age) ++years;                 // edits the map
int oldest = 0;
for (const auto& [name, years] : age) oldest = std::max(oldest, years);
//: The range-for is an iterator loop in disguise, with the same invalidation rules. Remove elements with `std::erase_if` rather than inside the loop.
std::erase_if(age, [](const auto& kv) { return kv.second > 40; });
//@ end
    assert(oldest == 42 && age.size() == 1);
    }
    {
//@ lambdas Lambdas and captures
//: A lambda is an unnamed class with an `operator()`. Each capture becomes a member. `[x]` copies `x` when the lambda is created, and `[&x]` stores a reference. Capturing by reference is right for a lambda used before the function returns. It dangles if the lambda outlives the locals.
int limit = 3;
auto below = [limit](int x) { return x < limit; };       // copy
auto raise = [&limit] { ++limit; };                      // reference
raise();
bool r = below(3);                      // false: its copy is still 3
//: An init-capture creates a new member, for example to move a `std::unique_ptr` into the lambda. Captured copies are `const` unless the lambda is declared `mutable`.
auto data = std::make_unique<int>(7);
auto owner = [p = std::move(data)] { return *p; };
auto counter = [n = 0]() mutable { return ++n; };
counter();
int second = counter();                 // 2
//@ end
    assert(!r && limit == 4 && owner() == 7 && second == 2 && !data);
    }
    {
//@ rule 2|The destructor runs on every path
bool busy = false;
try {
    ScopedFlag guard(busy);             // busy is true in here
    throw 42;                           // leave the scope early
} catch (int) {
}                                       // guard's destructor has already run
//@ end
    assert(!busy);
    }
    {
//@ classes 2|Using it
//: Callers use only the public interface. A refused withdrawal leaves the balance unchanged. A `const` reference can call `const` functions only.
Account a("ann", 500);
bool ok = a.withdraw(200);              // true: 300 left
bool refused = !a.withdraw(1000);       // true: balance unchanged
// a.cents_ = -5;                       // error: cents_ is private
const Account& view = a;
long long left = view.balance();        // fine: balance() is const
// view.deposit(1);                     // error: deposit() isn't const
//@ end
    assert(ok && refused && left == 300 && view.owner() == "ann");
    }
    {
//@ classes 4|Lifetimes in a scope
//: The second object is destroyed first. Read the string as “+a created, +b created, then -b, then -a”.
std::string events;
{
    Tracer a(events, 'a');
    Tracer b(events, 'b');
}
//@ end
    assert(events == "+a+b-b-a");
    Handle h(7), g = std::move(h);
    assert(h.fd() == -1 && g.fd() == 7);
    }
    {
//@ classes 7|Points as keys
std::set<Point> seen{{1, 2}, {0, 5}};
bool has = seen.contains({1, 2});       // uses the generated comparison
Point moved = Point{1, 2} + Point{3, 4};                 // {4, 6}
bool ordered = Point{1, 9} < Point{2, 0};                // compares x first
//@ end
    assert(has && moved == (Point{4, 6}) && ordered && seen.begin()->x == 0);
    }
    {
//@ inherit 2|The order in a trace
//: Read it as “Part, Gear, Assembly” while building and “Assembly, Gear, Part” while destroying, in lowercase.
std::string events;
{
    Assembly a(events);
}
//@ end
    assert(events == "PGAagp");
    }
    {
//@ inherit 4|Reaching a hidden function
Hiding h;
Fixed f;
// h.print(1);                          // error: Printer::print(int) is hidden
std::string a = h.Printer::print(1);    // "int": name the base explicitly
std::string b = f.print(1);             // "int": brought back by using
std::string c = f.print(std::string("x"));               // "string"
//@ end
    assert(a == "int" && b == "int" && c == "string");
    }
    {
//@ poly 2|Dispatch through a base pointer or reference
//: The caller sees only `Shape`. Each call to `area()` runs the function of the object's real type, chosen at run time. Adding a triangle later needs no change in this loop. The container holds pointers, because the elements have different sizes. Calling `name()` on the circle runs the base version, since `Circle` doesn't override it.
std::vector<std::unique_ptr<Shape>> shapes;
shapes.push_back(std::make_unique<Rect>(2, 3));
shapes.push_back(std::make_unique<Circle>(1));
double sum = 0;
for (const auto& s : shapes) sum += s->area();
std::string first = shapes[0]->name();  // "rect"
std::string second = shapes[1]->name(); // "shape"
//@ end
    assert(std::abs(sum - (6 + std::numbers::pi)) < 1e-9 && first == "rect" && second == "shape");
    }
    {
//@ poly 3|What virtual costs
//: A class with a virtual function gets a hidden pointer in every object, the vptr. It points to a table of function addresses that the compiler builds once for each class, the vtable. A virtual call loads the vptr, loads the function address from the table and jumps to it. That is two dependent memory reads and an indirect jump, and the compiler can rarely inline through it. One call costs little, but it adds up in a hot loop. Each object also grows by one pointer.
struct Plain { int x; void f() {} };
struct Virt { int x; virtual void f() {} };
static_assert(sizeof(Virt) > sizeof(Plain));
static_assert(std::is_polymorphic_v<Virt> && !std::is_polymorphic_v<Plain>);
static_assert(std::is_abstract_v<Shape>);
//@ end
    }
    {
//@ poly 6|Slicing
//: Virtual dispatch needs a pointer or a reference. Copying a derived object into a base object by value keeps only the base part, which is called slicing. The copy is a plain `Animal`, and it stays one. Pass polymorphic objects by reference, store them by pointer, and consider deleting the copy operations in a polymorphic base.
Dog rex;
Animal copy = rex;                      // sliced: only the Animal part is kept
const Animal& ref = rex;                // no copy: still the Dog
std::string a = copy.sound();           // "..."
std::string b = ref.sound();            // "woof"
//@ end
    assert(a == "..." && b == "woof");
    }
    {
//@ poly 7|Checked downcasts
//: `dynamic_cast` asks at run time whether an object really has a given derived type. On a pointer it gives `nullptr` if not. On a reference it throws `std::bad_cast`. It needs a polymorphic base. A cast that you must check often means the base interface lacks a virtual function, so consider adding one.
std::unique_ptr<Animal> pet = std::make_unique<Dog>();
const Dog* dog = dynamic_cast<const Dog*>(pet.get());    // it is a Dog: not null
const Puppy* puppy = dynamic_cast<const Puppy*>(pet.get());   // not a Puppy: null
//@ end
    assert(dog && !puppy);
    Loud l;
    assert(l.greeting() == "hello from Greeter" && l.name() == "Loud");
    assert(twiceArea(Square{3}) == 18 && areaOf(Tri{3, 4}) == 6 && areaOf(Square{2}) == 4);
    Icon icon; const Drawable& dr = icon; const Serializable& se = icon;
    assert(dr.draw() == "icon" && se.save() == "icon.png" && Puppy().sound() == "yip");
    }
    {
//@ design 3|Testing against the fake
//: Time is now a plain value. After a second, the earlier calls have left the window.
FakeClock fake;
RateLimiter limiter(fake, 1000, 2);
bool a = limiter.allow();               // true
bool b = limiter.allow();               // true
bool c = limiter.allow();               // false: two calls are in the window
fake.now = 1000;                        // the first two have expired
bool d = limiter.allow();               // true
//@ end
    assert(a && b && !c && d);
    }
}
