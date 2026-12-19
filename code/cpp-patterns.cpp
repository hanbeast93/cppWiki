#include "common.h"
#include <optional>
#include <stdexcept>
#include <type_traits>
#include <variant>
//@ patterns 1|Strategy: swap the algorithm
//: A strategy is behavior passed in from outside. In modern C++ it is often just a callable, with no class hierarchy. Take a template parameter when the choice is fixed at compile time and the call can be inlined. Store a `std::function` when the choice is made or changed at run time.
class Planner {
public:
    using Cost = std::function<double(double dist, double risk)>;
    explicit Planner(Cost cost) : cost_(std::move(cost)) {}
    bool prefers(double d1, double r1, double d2, double r2) const {
        return cost_(d1, r1) < cost_(d2, r2);
    }

private:
    Cost cost_;
};
//: The compile-time form of the same idea: the comparator is part of the call, as in `std::sort`.
template <class Cost>
double cheapest(const std::vector<double>& dists, Cost cost) {
    double best = std::numeric_limits<double>::infinity();
    for (double d : dists) best = std::min(best, cost(d));
    return best;
}
//@ end
//@ patterns 2|Observer that survives dead subscribers
//: The classic bug is a subject that keeps a raw pointer to an observer that has been destroyed. Here the subject holds `std::weak_ptr`, so it never extends an observer's life and can tell when one is gone.
struct Listener {
    virtual ~Listener() = default;
    virtual void onValue(int v) = 0;
};
class Feed {
public:
    void subscribe(std::weak_ptr<Listener> l) { subs_.push_back(std::move(l)); }
//: Lock everything into a local list first, then call. A callback may subscribe again, which would invalidate iterators into `subs_`, and each `std::shared_ptr` keeps its listener alive for the duration of the call. This class is not thread-safe: with threads, copy the list under a mutex and call outside the lock.
    std::size_t publish(int v) {
        std::vector<std::shared_ptr<Listener>> live;
        std::vector<std::weak_ptr<Listener>> keep;
        for (auto& w : subs_)
            if (auto s = w.lock()) {
                live.push_back(std::move(s));
                keep.push_back(w);
            }
        subs_ = std::move(keep);
        for (auto& s : live) s->onValue(v);
        return live.size();
    }

private:
    std::vector<std::weak_ptr<Listener>> subs_;
};
struct LastValue : Listener {
    int last = 0;
    void onValue(int v) override { last = v; }
};
//@ end
//@ patterns 3|Factory: choose the type at run time
//: A factory turns data, such as a configuration string, into an object behind an interface. Return `std::unique_ptr` so the signature says who owns the result. Decide how failure is reported: here an unknown name gives a null pointer.
struct Sensor {
    virtual ~Sensor() = default;
    virtual std::string name() const = 0;
};
struct Lidar : Sensor { std::string name() const override { return "lidar"; } };
struct Radar : Sensor { std::string name() const override { return "radar"; } };
std::unique_ptr<Sensor> makeSensor(std::string_view kind) {
    if (kind == "lidar") return std::make_unique<Lidar>();
    if (kind == "radar") return std::make_unique<Radar>();
    return nullptr;
}
//@ end
//@ patterns 4|Singleton, and the alternative
//: Since C++11 a function-local static is initialized exactly once, even if several threads arrive together. That makes the initialization thread-safe, not the object: `next()` still needs an atomic or a mutex if threads share it.
class IdSource {
public:
    static IdSource& instance() {
        static IdSource s;
        return s;
    }
    IdSource() = default;
    IdSource(const IdSource&) = delete;
    IdSource& operator=(const IdSource&) = delete;
    int next() { return ++last_; }

private:
    int last_ = 0;
};
//: Prefer to create one object in `main` and pass it in. The dependency then shows in the signature, each test gets a fresh one, and you control when it is destroyed. The constructor above is public so that this remains possible.
int newOrderId(IdSource& ids) { return ids.next(); }
//@ end
//@ patterns 5|PIMPL: hide the members
//: The header declares only a pointer to an undefined `Impl`. Private members can then change without recompiling callers, and the size of `Odometer` stays the same, which helps ABI stability. The cost is a heap allocation and an indirection.
// odometer.h
class Odometer {
public:
    Odometer();
    ~Odometer();
    Odometer(Odometer&&) noexcept;
    Odometer& operator=(Odometer&&) noexcept;
    void add(double meters);
    double total() const;

private:
    struct Impl;
    std::unique_ptr<Impl> impl_;
};
//: The destructor and moves must be defined where `Impl` is complete, so declare them in the header and `= default` them in the source file. A moved-from object holds a null pointer: only destroy it or assign to it.
// odometer.cpp
struct Odometer::Impl {
    double total = 0;
};
Odometer::Odometer() : impl_(std::make_unique<Impl>()) {}
Odometer::~Odometer() = default;
Odometer::Odometer(Odometer&&) noexcept = default;
Odometer& Odometer::operator=(Odometer&&) noexcept = default;
void Odometer::add(double meters) { impl_->total += meters; }
//: `const` doesn't propagate through `std::unique_ptr`, so the compiler would let a `const` member function modify `*impl_`. Keep that honest yourself.
double Odometer::total() const { return impl_->total; }
//@ end
//@ patterns 6|Visitor over a closed set of types
//: With `std::variant` the set of types is closed and each operation is a function. `std::visit` fails to compile if an alternative has no handler, unless a generic one catches it. The classic virtual `accept` / `visit` pair solves the same problem for an existing class hierarchy.
struct Move { double meters; };
struct Turn { double degrees; };
struct Stop {};
using Command = std::variant<Move, Turn, Stop>;
template <class... Fs> struct Overloaded : Fs... { using Fs::operator()...; };
template <class... Fs> Overloaded(Fs...) -> Overloaded<Fs...>;
std::string describe(const Command& c) {
    return std::visit(Overloaded{
        [](const Move& m) { return "move " + std::to_string(static_cast<int>(m.meters)); },
        [](const Turn& t) { return "turn " + std::to_string(static_cast<int>(t.degrees)); },
        [](const Stop&) { return std::string("stop"); },
    }, c);
}
//@ end
//@ patterns 7|Decorator and Adapter
//: A decorator implements an interface and wraps another object with the same interface, adding behavior around the call. An adapter wraps something with a different interface so that it fits yours.
struct Sink {
    virtual ~Sink() = default;
    virtual void write(std::string_view msg) = 0;
};
struct MemorySink : Sink {
    std::string text;
    void write(std::string_view msg) override { text += msg; }
};
class Prefixed : public Sink {
public:
    Prefixed(Sink& next, std::string prefix) : next_(next), prefix_(std::move(prefix)) {}
    void write(std::string_view msg) override { next_.write(prefix_ + std::string(msg)); }

private:
    Sink& next_;  // borrowed: must outlive this object
    std::string prefix_;
};
//: The adapter below turns a C-style callback API, a function pointer plus `void*`, into a `Sink`.
using LegacyWrite = void (*)(void* ctx, const char* data, std::size_t len);
class LegacySink : public Sink {
public:
    LegacySink(LegacyWrite fn, void* ctx) : fn_(fn), ctx_(ctx) {}
    void write(std::string_view msg) override { fn_(ctx_, msg.data(), msg.size()); }

private:
    LegacyWrite fn_;
    void* ctx_;
};
//@ end
//@ patterns 8|State machine as a pure function
//: Keep the states and events as `enum class` values and put every transition in one function. A pure function is easy to test exhaustively and can be `constexpr`. Leaving out `default` lets `-Wswitch` report a state that nobody handled.
enum class State { Idle, Running, Fault };
enum class Event { Start, Halt, Error, Reset };
constexpr State step(State s, Event e) {
    if (e == Event::Error) return State::Fault;
    switch (s) {
        case State::Idle: return e == Event::Start ? State::Running : s;
        case State::Running: return e == Event::Halt ? State::Idle : s;
        case State::Fault: return e == Event::Reset ? State::Idle : s;
    }
    return State::Fault;  // out-of-range value: fail safe
}
static_assert(step(State::Fault, Event::Start) == State::Fault);
//@ end
//@ patterns 9|Type erasure: polymorphism without a base class
//: The wrapper accepts any type that has `area()`, with no common base. The virtual functions are a private detail: a template derives one model per wrapped type. Callers get value semantics. `std::function` and `std::any` are built on the same idea.
class AnyShape {
public:
    template <class T>
        requires(!std::is_same_v<T, AnyShape>)
    AnyShape(T shape) : self_(std::make_unique<Model<T>>(std::move(shape))) {}
    AnyShape(const AnyShape& o) : self_(o.self_->clone()) {}
    AnyShape(AnyShape&&) noexcept = default;
    AnyShape& operator=(AnyShape o) noexcept {
        self_ = std::move(o.self_);
        return *this;
    }
    double area() const { return self_->area(); }

private:
    struct Concept {
        virtual ~Concept() = default;
        virtual double area() const = 0;
        virtual std::unique_ptr<Concept> clone() const = 0;
    };
    template <class T>
    struct Model final : Concept {
        T shape;
        explicit Model(T s) : shape(std::move(s)) {}
        double area() const override { return shape.area(); }
        std::unique_ptr<Concept> clone() const override { return std::make_unique<Model>(shape); }
    };
    std::unique_ptr<Concept> self_;
};
struct Square { double side; double area() const { return side * side; } };
struct Plot { double w, h; double area() const { return w * h; } };
//@ end
//@ solid 1|Strong types make wrong calls fail to compile
//: `setLimit(double, double)` accepts its arguments in either order and in any unit. A small type per quantity turns both mistakes into compile errors, at no run-time cost in optimized builds. An `explicit` constructor stops a bare number from converting.
struct Meters { explicit Meters(double v) : value(v) {} double value; };
struct Seconds { explicit Seconds(double v) : value(v) {} double value; };
struct Speed { double metersPerSecond; };
[[nodiscard]] Speed speed(Meters d, Seconds t) { return {d.value / t.value}; }
static_assert(!std::is_invocable_v<decltype(&speed), Seconds, Meters>);
static_assert(!std::is_invocable_v<decltype(&speed), double, double>);
//: The same applies to flags. `open(path, true, false)` says nothing at the call site, but an `enum class` does.
enum class Access { ReadOnly, ReadWrite };
bool canWrite(Access a) { return a == Access::ReadWrite; }
//@ end
//@ solid 2|Make invalid objects impossible
//: Check once, at the boundary, and return a type that can only hold a valid value. Code that receives a `Percent` doesn't have to check it again. `[[nodiscard]]` makes the compiler warn if the result is ignored.
class Percent {
public:
    [[nodiscard]] static std::optional<Percent> make(int v) {
        if (v < 0 || v > 100) return std::nullopt;
        return Percent(v);
    }
    int value() const noexcept { return v_; }

private:
    explicit Percent(int v) : v_(v) {}
    int v_;
};
//@ end
//@ solid 3|Signatures that state ownership and mutation
//: Read a signature as a contract. `std::span<const int>` borrows and reads. `std::span<int>` borrows and writes. A `std::unique_ptr` by value takes ownership. A `const` member function returns `const` access, so a caller can't change the object through it.
struct Frame { std::vector<int> samples; };
long long energy(std::span<const int> s) {
    long long e = 0;
    for (int x : s) e += 1LL * x * x;
    return e;
}
class Recorder {
public:
    void take(std::unique_ptr<Frame> f) { frames_.push_back(std::move(f)); }
    const Frame& latest() const { return *frames_.back(); }  // precondition: not empty

private:
    std::vector<std::unique_ptr<Frame>> frames_;
};
//@ end
//@ solid 4|Interface segregation
//: A client should depend only on what it calls. A monitor that reads a motor gets the read interface, so it can't command the motor even by mistake, and its test fake has one function, not two.
struct SpeedReader {
    virtual double rpm() const = 0;

protected:
    ~SpeedReader() = default;
};
struct SpeedCommander {
    virtual void setRpm(double rpm) = 0;

protected:
    ~SpeedCommander() = default;
};
class Motor final : public SpeedReader, public SpeedCommander {
public:
    double rpm() const override { return rpm_; }
    void setRpm(double rpm) override { rpm_ = rpm; }

private:
    double rpm_ = 0;
};
bool overSpeed(const SpeedReader& m, double limit) { return m.rpm() > limit; }
//@ end
//@ solid 5|A C interface for a stable ABI
//: Across a shared-library boundary, C++ types such as `std::string` tie both sides to compatible compilers, standard libraries and settings. A C interface passes only plain types and an opaque handle. Exceptions must not cross it, so each function reports failure in its return value.
extern "C" {
struct Counter;
Counter* counter_create(void) noexcept;
int counter_add(Counter* c, int delta) noexcept;  // returns 0 on success
int counter_value(const Counter* c) noexcept;
void counter_destroy(Counter* c) noexcept;
}
struct Counter { int value = 0; };
Counter* counter_create(void) noexcept { return new (std::nothrow) Counter; }
int counter_add(Counter* c, int delta) noexcept {
    if (!c) return -1;
    c->value += delta;
    return 0;
}
int counter_value(const Counter* c) noexcept { return c ? c->value : 0; }
void counter_destroy(Counter* c) noexcept { delete c; }
//: A C++ caller restores RAII on its side with a custom deleter.
using CounterPtr = std::unique_ptr<Counter, decltype(&counter_destroy)>;
//@ end
//@ build 1|Include guards and forward declarations
//: A guard stops the same header being processed twice in one translation unit. It does nothing across translation units. `#pragma once` is widely supported but not standard.
#ifndef WIKI_ROUTE_H
#define WIKI_ROUTE_H
//: A forward declaration is enough to declare pointers, references and function signatures. The full definition is needed for members held by value, base classes, `sizeof` and member access. Fewer includes in headers means fewer files to recompile.
class Map;
class Route {
public:
    explicit Route(const Map& map) : map_(&map) {}
    const Map& map() const { return *map_; }

private:
    const Map* map_;
};
#endif
//: Normally in the source file, which includes the full definition.
class Map {
public:
    int width = 10;
};
//@ end
//@ build 2|What may be defined in a header
//: A header's content is copied into every file that includes it. An ordinary non-inline function or variable there is defined once per file, and the linker rejects the duplicates. `inline` permits one identical definition per translation unit, and the linker keeps one. `constexpr` functions and `static constexpr` data members are implicitly inline.
inline int clampPercent(int v) { return std::clamp(v, 0, 100); }
inline int buildCount = 0;
constexpr int kMaxRobots = 16;  // const at namespace scope: internal linkage
//: A template is only a pattern until it is instantiated, so its definition must be visible where it is used. That is why templates live in headers.
template <class T>
T twice(T x) { return x + x; }
//: The alternative is explicit instantiation: define the template in one source file and instantiate the types you support there. Headers then declare `extern template` to suppress implicit instantiation elsewhere.
template int twice<int>(int);
//@ end
//@ std 1|Old style: C++98
//: Explicit iterator types, a hand-written comparator far from its use, `NULL`-style checks, and results passed back through pointers.
struct ByScoreDesc {
    bool operator()(const std::pair<std::string, int>& a, const std::pair<std::string, int>& b) const {
        return a.second > b.second;
    }
};
bool topOld(std::vector<std::pair<std::string, int> >& v, std::string* out) {
    if (v.empty()) return false;
    std::sort(v.begin(), v.end(), ByScoreDesc());
    *out = v.front().first;
    return true;
}
//@ end
//@ std 2|New style: C++20
//: A lambda or projection sits where it is used, `std::optional` puts “no result” in the return type, and the input is no longer reordered as a side effect.
struct Entry { std::string name; int score; };
std::optional<std::string> topNew(const std::vector<Entry>& v) {
    if (v.empty()) return std::nullopt;
    return std::ranges::max_element(v, {}, &Entry::score)->name;
}
//@ end

int main() {
    {
        Planner safe([](double d, double r) { return d + 10 * r; });
        assert(safe.prefers(5, 0, 1, 1));
        assert(cheapest({3, 1, 2}, [](double d) { return d * 2; }) == 2);
    }
    {
        Feed feed;
        auto a = std::make_shared<LastValue>();
        auto b = std::make_shared<LastValue>();
        feed.subscribe(a);
        feed.subscribe(b);
        assert(feed.publish(4) == 2 && a->last == 4 && b->last == 4);
        b.reset();
        assert(feed.publish(5) == 1 && a->last == 5);
    }
    assert(makeSensor("lidar")->name() == "lidar" && makeSensor("radar")->name() == "radar");
    assert(!makeSensor("sonar"));
    {
        assert(&IdSource::instance() == &IdSource::instance());
        IdSource ids;
        assert(newOrderId(ids) == 1 && newOrderId(ids) == 2);
    }
    {
        Odometer o;
        o.add(2);
        Odometer p = std::move(o);
        p.add(3);
        assert(p.total() == 5);
    }
    assert(describe(Move{2}) == "move 2" && describe(Turn{90}) == "turn 90" && describe(Stop{}) == "stop");
    {
        MemorySink mem;
        Prefixed p(mem, "[a] ");
        p.write("hi");
        assert(mem.text == "[a] hi");
        std::string got;
        LegacySink legacy([](void* ctx, const char* d, std::size_t n) {
            static_cast<std::string*>(ctx)->append(d, n);
        }, &got);
        Prefixed(legacy, "> ").write("x");
        assert(got == "> x");
    }
    assert(step(State::Idle, Event::Start) == State::Running);
    assert(step(State::Running, Event::Error) == State::Fault);
    assert(step(State::Fault, Event::Reset) == State::Idle);
    {
        std::vector<AnyShape> shapes{Square{2}, Plot{2, 3}};
        auto copy = shapes;
        copy[0] = copy[1];
        assert(shapes[0].area() == 4 && copy[0].area() == 6);
    }
    assert(speed(Meters{10}, Seconds{2}).metersPerSecond == 5);
    assert(canWrite(Access::ReadWrite) && !canWrite(Access::ReadOnly));
    assert(Percent::make(100)->value() == 100 && !Percent::make(101) && !Percent::make(-1));
    {
        Recorder r;
        r.take(std::make_unique<Frame>(Frame{{3, 4}}));
        assert(energy(r.latest().samples) == 25);
        Motor m;
        m.setRpm(100);
        assert(overSpeed(m, 50) && !overSpeed(m, 100));
    }
    {
        CounterPtr c(counter_create(), &counter_destroy);
        assert(c && counter_add(c.get(), 3) == 0 && counter_value(c.get()) == 3);
        assert(counter_add(nullptr, 1) == -1);
    }
    {
        Map map;
        assert(Route(map).map().width == 10);
        assert(clampPercent(120) == 100 && twice(4) == 8);
        assert(buildCount == 0 && kMaxRobots == 16);
    }
    {
        std::vector<std::pair<std::string, int>> v{{"a", 1}, {"b", 3}};
        std::string out;
        assert(topOld(v, &out) && out == "b");
        assert(topNew({{"a", 1}, {"b", 3}}) == "b" && !topNew({}));
    }
}
