#include "common.h"
#include <atomic>
#include <charconv>
#include <cstring>
#include <memory_resource>
#include <new>
#include <optional>
#include <system_error>
#include <type_traits>
//@ layout 1|Padding and member order
//: Each type has an alignment: its objects must start at an address that is a multiple of it. The compiler inserts padding between members to satisfy that, and at the end so that the next element of an array is aligned too. The sizes below are those of mainstream 64-bit platforms, not guarantees of the standard.
struct Loose {
    char flag;       // 1 byte + 7 padding
    double value;    // 8
    int id;          // 4 + 4 tail padding
};
//: Ordering members from the largest alignment to the smallest usually removes most of the padding. The compiler may not reorder them for you: members with the same access control are laid out in declaration order.
struct Tight {
    double value;
    int id;
    char flag;       // + 3 tail padding
};
static_assert(sizeof(Loose) == 24);
static_assert(sizeof(Tight) == 16);
static_assert(alignof(Loose) == alignof(double));
static_assert(sizeof(Loose[4]) == 4 * sizeof(Loose));
//@ end
//@ layout 2|Over-alignment with alignas
//: `alignas` raises the alignment, for example to a cache line or to what a SIMD instruction needs. The size is rounded up to match. Since C++17, `new` and the standard allocators respect alignments larger than the default. The number 64 is a common cache line size, not a universal one.
struct alignas(64) Line {
    std::uint32_t count;
};
static_assert(alignof(Line) == 64 && sizeof(Line) == 64);
//@ end
//@ layout 3|Empty base optimization and [[no_unique_address]]
//: An object of an empty class still has size 1 or more, so that distinct objects get distinct addresses. As a base class it may take no space at all, and for standard-layout classes it must. This is why a `std::unique_ptr` with a stateless deleter is the size of a raw pointer in the common implementations.
struct NoState {};
struct AsMember {
    NoState s;
    int* p;
};
struct AsBase : NoState {
    int* p;
};
//: C++20 adds `[[no_unique_address]]`, which lets an empty member overlap other members without inheritance. It is a permission, not a requirement. MSVC ignores it for compatibility and offers `[[msvc::no_unique_address]]`.
struct Attributed {
    [[no_unique_address]] NoState s;
    int* p;
};
static_assert(std::is_empty_v<NoState> && sizeof(NoState) == 1);
static_assert(sizeof(AsMember) == 2 * sizeof(int*));
static_assert(sizeof(AsBase) == sizeof(int*));
static_assert(sizeof(Attributed) == sizeof(int*));
//@ end
//@ alloc 2|A counting memory resource
//: `std::pmr::memory_resource` is a small run-time interface: override allocate, deallocate and equality. This one counts the requests that reach it and forwards them to an upstream resource. It is a cheap way to prove in a test that a code path allocates as often as you think.
class Counting : public std::pmr::memory_resource {
public:
    int allocations = 0;
    explicit Counting(std::pmr::memory_resource* up = std::pmr::new_delete_resource()) : up_(up) {}

private:
    void* do_allocate(std::size_t bytes, std::size_t align) override {
        ++allocations;
        return up_->allocate(bytes, align);
    }
    void do_deallocate(void* p, std::size_t bytes, std::size_t align) override {
        up_->deallocate(p, bytes, align);
    }
    bool do_is_equal(const std::pmr::memory_resource& o) const noexcept override { return this == &o; }
    std::pmr::memory_resource* up_;
};
//@ end
//@ alloc 4|A fixed-capacity object pool
//: All storage is part of the object, so creating and destroying never touches the heap. Free slots form a linked list through an index array, so both operations are O(1) with no fragmentation. Exhaustion is an ordinary result, not an exception. The pool is single-threaded, and the caller must destroy every object before the pool goes away.
template <class T, std::size_t N>
class Pool {
public:
    Pool() {
        for (std::size_t i = 0; i < N; ++i) next_[i] = i + 1;
    }
    Pool(const Pool&) = delete;
    Pool& operator=(const Pool&) = delete;
    template <class... A>
    T* create(A&&... args) {
        if (head_ == N) return nullptr;
        void* slot = slots_[head_].bytes;
//: Placement new constructs an object in storage you supply. Advance the free list only after the constructor returns, so that a throwing constructor leaves the pool unchanged.
        T* object = ::new (slot) T(std::forward<A>(args)...);
        head_ = next_[head_];
        return object;
    }
//: An object made with placement new is ended by an explicit destructor call, here through `std::destroy_at`. Never `delete` it: the memory didn't come from `new`.
    void destroy(T* object) noexcept {
        const auto i = static_cast<std::size_t>(reinterpret_cast<Slot*>(object) - slots_.data());
        std::destroy_at(object);
        next_[i] = head_;
        head_ = i;
    }

private:
    struct Slot { alignas(T) std::byte bytes[sizeof(T)]; };
    std::array<Slot, N> slots_;
    std::array<std::size_t, N> next_{};
    std::size_t head_ = 0;
};
//@ end
//@ exc 1|The strong guarantee: build aside, then commit
//: A function with the strong guarantee either succeeds or leaves the state as it was. The usual recipe is to do everything that can throw on a copy, and then commit with operations that can't throw, such as `swap`.
struct Route {
    std::vector<std::string> stops;
//: Basic guarantee only: if a later `push_back` throws, the earlier ones stay. The object is still valid and nothing leaks, but it has changed.
    void appendBasic(const std::vector<std::string>& more) {
        for (const auto& s : more) stops.push_back(s);
    }
//: Strong guarantee, at the price of a copy. The `swap` of two vectors with the default allocator doesn't throw.
    void appendStrong(const std::vector<std::string>& more) {
        std::vector<std::string> next = stops;
        next.insert(next.end(), more.begin(), more.end());
        stops.swap(next);
    }
//: No-throw guarantee: `noexcept` states it in the type.
    std::size_t size() const noexcept { return stops.size(); }
};
//@ end
//@ exc 4|Errors as values
//: When failure is expected, such as parsing outside input, return it. `std::optional` says that there may be no result. `std::from_chars` reports a `std::errc` and never throws or allocates, so it also works with exceptions disabled.
std::optional<int> parsePort(std::string_view text) noexcept {
    int port = 0;
    const char* last = text.data() + text.size();
    const auto [end, ec] = std::from_chars(text.data(), last, port);
    if (ec != std::errc{} || end != last || port < 1 || port > 65535) return std::nullopt;
    return port;
}
//: `[[nodiscard]]` makes the compiler warn when a caller drops the result, which is the usual weakness of error codes.
enum class [[nodiscard]] Status { ok, full };
Status tryPush(std::vector<int>& v, int x) noexcept {
    if (v.size() == v.capacity()) return Status::full;    // never reallocates
    v.push_back(x);
    return Status::ok;
}
//@ end
//@ exc 5|assert and static_assert
//: `static_assert` checks at compile time and costs nothing. Use it for assumptions about types and layout.
static_assert(sizeof(std::uint32_t) == 4, "wire format needs 32-bit fields");
static_assert(std::is_trivially_copyable_v<std::array<int, 4>>);
//: `assert`, from `<cassert>`, checks at run time and vanishes when `NDEBUG` is defined, so its expression must have no side effects. It is for programmer errors, not for bad input or a failed sensor, which need handling in release builds too.
#include <cassert>
double meanOf(const std::vector<int>& samples) {
    assert(!samples.empty() && "caller must pass at least one sample");
    return std::accumulate(samples.begin(), samples.end(), 0.0) / samples.size();
}
// assert(queue.pop());                 // wrong: the pop vanishes in release
//@ end
//@ perf 2|Array of structures or structure of arrays
//: Array of structures keeps one particle's fields together. A loop that reads only `x` still pulls `y`, `z` and the rest through the cache.
struct Particle {
    float x, y, z, vx, vy, vz;
    int id;
    bool alive;
};
float sumX(const std::vector<Particle>& ps) {
    float s = 0;
    for (const auto& p : ps) s += p.x;
    return s;
}
//: Structure of arrays keeps each field contiguous. The same loop now reads only useful bytes, and it is easier to vectorize. The price is that code touching every field of one element reads several arrays, and you must keep their sizes equal.
struct Particles {
    std::vector<float> x, y, z;
};
float sumX(const Particles& ps) {
    float s = 0;
    for (float v : ps.x) s += v;
    return s;
}
//@ end
int main() {
    {
//@ layout 4|Reading the bytes of a value
//: Reinterpreting a `float` through a `std::uint32_t*` breaks the strict aliasing rule and is undefined behavior, even though it often appears to work. `std::bit_cast` copies the object representation into a new value. Both types must have the same size and be trivially copyable, and it works in `constexpr` for ordinary arithmetic types.
constexpr std::uint32_t bits = std::bit_cast<std::uint32_t>(1.0f);
static_assert(bits == 0x3f800000u);     // IEEE 754
// float f = 1.0f; auto u = *reinterpret_cast<std::uint32_t*>(&f);  // undefined
//: `std::memcpy` is the other correct way, and the one for byte buffers from a network or a file, which may be unaligned. Compilers turn a small fixed-size copy into a plain load.
std::array<unsigned char, 9> packet{};
const std::uint32_t sent = 123456;
std::memcpy(packet.data() + 1, &sent, sizeof sent);       // odd offset
std::uint32_t got = 0;
std::memcpy(&got, packet.data() + 1, sizeof got);         // same byte order assumed
//@ end
    assert(bits == 0x3f800000u && got == sent);
    }
    {
//@ layout 5|Object lifetime in raw storage
//: Storage is not an object. A `std::string` in a byte buffer exists only after a constructor has run, and only until its destructor is called. The buffer must be suitably aligned.
alignas(std::string) std::byte storage[sizeof(std::string)];
std::string* made = ::new (static_cast<void*>(storage)) std::string("alive");
//: The pointer returned by placement new is the one to use. If you only have the address of the buffer, `reinterpret_cast` alone doesn't give a usable pointer to the new object: pass it through `std::launder`.
std::string* found = std::launder(reinterpret_cast<std::string*>(storage));
const bool same = found == made && *found == "alive";
std::destroy_at(found);                 // lifetime ends; the bytes remain
//@ end
    assert(same);
    }
    {
//@ layout 6|Pointer arithmetic stays inside one array
//: Arithmetic is defined only within one array, from the first element to one past the last. A single object counts as an array of one. Forming a pointer outside that range is already undefined, even if it is never dereferenced. Subtracting pointers into different arrays is undefined too.
int a[4] = {1, 2, 3, 4};
int* end = a + 4;                       // fine: one past the end
std::ptrdiff_t n = end - a;             // 4
// int* bad = a + 5;                    // undefined, even unused
// if (p + len < p) ...                 // overflow test the compiler may delete
//: Check lengths, not pointers: compare the size you need with the size that is left. The built-in `<` on unrelated pointers gives an unspecified result, while `std::less<>` gives a consistent total order.
const std::size_t need = 6, left = static_cast<std::size_t>(end - a);
const bool fits = need <= left;         // false
int other = 0;
const bool ordered = std::less<>{}(a, &other) != std::less<>{}(&other, a);
//@ end
    assert(n == 4 && !fits && ordered);
    }
    {
//@ alloc 1|new, delete and operator new
//: A `new` expression does two things: it calls an allocation function, `operator new`, and then the constructor. If the constructor throws, the matching `operator delete` frees the memory. `delete` runs the destructor and then frees. These lines take the two steps apart. Code like this belongs inside an allocator or a container.
void* raw = ::operator new(sizeof(std::string));          // memory only
std::string* s = ::new (raw) std::string("two steps");    // construct only
const std::size_t length = s->size();
std::destroy_at(s);                                       // destroy only
::operator delete(raw);                                   // free only
//: Plain `new` reports failure by throwing `std::bad_alloc`. The `std::nothrow` form returns null instead. `new[]` must be paired with `delete[]`, and `new` with `delete`: a mismatch is undefined behavior.
int* many = new (std::nothrow) int[100]{};
const bool ok = many != nullptr && many[99] == 0;
delete[] many;                          // safe on null
//@ end
    assert(length == 9 && ok);
    }
    {
//@ alloc 3|An arena on the stack with std::pmr
//: A monotonic resource hands out memory by advancing a pointer. Freeing one block does nothing, and everything is released together when the resource is destroyed or `release()` is called. With `std::pmr::null_memory_resource()` as the upstream, running out throws `std::bad_alloc` instead of silently going to the heap.
alignas(std::max_align_t) std::byte buffer[4096];
std::pmr::monotonic_buffer_resource arena(buffer, sizeof buffer,
                                          std::pmr::null_memory_resource());
Counting counter(&arena);
//: `std::pmr::vector<int>` is the alias for this type. The resource is a run-time value, so containers on different arenas have the same type.
std::vector<int, std::pmr::polymorphic_allocator<int>> ids(&counter);
ids.reserve(100);                       // one request to the arena
for (int i = 0; i < 100; ++i) ids.push_back(i);           // none
const auto* at = reinterpret_cast<const std::byte*>(ids.data());
const bool onStack = at >= buffer && at < buffer + sizeof buffer;
//: A pool resource keeps free lists for several block sizes, so memory that is freed gets reused. Use `std::pmr::unsynchronized_pool_resource` from one thread and `std::pmr::synchronized_pool_resource` from several.
Counting upstream;
std::pmr::unsynchronized_pool_resource pool(&upstream);
for (int i = 0; i < 1000; ++i) {
    void* block = pool.allocate(64);
    pool.deallocate(block, 64);         // back to the pool, not upstream
}
//@ end
    assert(counter.allocations == 1 && onStack && ids.size() == 100);
    assert(upstream.allocations > 0 && upstream.allocations < 20);
    }
    {
        Pool<std::string, 2> pool;
        auto* a = pool.create("a");
        auto* b = pool.create("b");
        assert(a && b && !pool.create("c"));
        pool.destroy(a);
        auto* c = pool.create("c");
        assert(c == a && *c == "c");
        pool.destroy(b);
        pool.destroy(c);
    }
    {
        Route r{{"a"}};
        r.appendBasic({"b"});
        r.appendStrong({"c"});
        assert(r.size() == 3);
    }
    {
//@ exc 2|Stack unwinding
//: When an exception is thrown, the program looks for a matching handler and destroys the automatic objects in every scope it leaves, in reverse order of construction. That is what makes RAII exception-safe. If no handler exists, `std::terminate` is called, and whether the stack is unwound first is implementation-defined.
struct Mark {
    std::string& log;
    char c;
    ~Mark() { log += c; }
};
std::string log;
try {
    Mark a{log, 'a'};
    Mark b{log, 'b'};
    throw std::runtime_error("sensor lost");
} catch (const std::exception& e) {     // catch by const reference
    log += ':';
    log += e.what();
}
//: A constructor that throws has no object to destroy, so its destructor doesn't run. The members and bases already built are destroyed. A raw pointer member would leak here, and a `std::unique_ptr` member would not.
//@ end
    assert(log == "ba:sensor lost");
    }
    {
//@ exc 3|noexcept and why moves need it
//: `noexcept` is a promise checked at run time, not by the compiler: an exception that tries to leave such a function calls `std::terminate`. Since C++17 it is part of the function's type. The `noexcept(expr)` operator asks, without evaluating, whether an expression is declared not to throw.
struct Safe {
    Safe() = default;
    Safe(const Safe&) = default;
    Safe(Safe&&) noexcept {}
};
struct Risky {
    bool copied = false;
    Risky() = default;
    Risky(const Risky&) : copied(true) {}
    Risky(Risky&&) {}                   // may throw, as far as anyone knows
};
static_assert(noexcept(Safe(std::declval<Safe>())));
static_assert(!noexcept(Risky(std::declval<Risky>())));
//: When a `std::vector` grows, it keeps the strong guarantee. A move that might throw could leave half the elements moved, so it copies a copyable type unless the move is `noexcept`.
std::vector<Risky> v(1);
v.reserve(v.capacity() + 1);            // relocates by copying
//@ end
    assert(v[0].copied);
    }
    assert(meanOf({3, 1, 2}) == 2);
    {
        assert(parsePort("8080") == 8080 && !parsePort("80x") && !parsePort("") && !parsePort("70000"));
        std::vector<int> v;
        v.reserve(1);
        const std::size_t cap = v.capacity();
        while (v.size() < cap) assert(tryPush(v, 1) == Status::ok);
        assert(tryPush(v, 2) == Status::full);
    }
    {
//@ perf 1|A benchmark that measures something
//: The optimizer removes work whose result is unused and computes at compile time what it can. Feed the code data it can't predict, use the result, and time many runs with a monotonic clock. Report percentiles, because an average hides the slow runs that miss deadlines. A library such as Google Benchmark handles much of this.
std::vector<int> data(10000);
std::iota(data.begin(), data.end(), 0);
std::vector<double> micros;
volatile long long sink = 0;            // forces the result to be produced
for (int run = 0; run < 101; ++run) {
    const auto t0 = std::chrono::steady_clock::now();
    sink = std::accumulate(data.begin(), data.end(), 0LL);
    const auto t1 = std::chrono::steady_clock::now();
    micros.push_back(std::chrono::duration<double>(t1 - t0).count() * 1e6);
}
std::sort(micros.begin(), micros.end());
const double median = micros[50], p99 = micros[99], worst = micros.back();
//@ end
    assert(sink == 49995000 && median <= p99 && p99 <= worst);
    }
    {
        std::vector<Particle> aos(3, Particle{2, 0, 0, 0, 0, 0, 0, true});
        Particles soa{{2, 2, 2}, {}, {}};
        assert(sumX(aos) == 6 && sumX(soa) == 6);
    }
    {
//@ perf 3|Branches and predictability
//: A processor guesses the outcome of a branch and runs ahead. A wrong guess throws that work away. A branch that follows a pattern is cheap, and a random one in a hot loop can be expensive. Turning the condition into arithmetic removes the branch. Compilers often do this themselves, so measure before rewriting.
std::vector<int> v{5, 200, 17, 130, 250, 3};
long long branchy = 0;
for (int x : v) {
    if (x >= 128) branchy += x;
}
long long branchless = 0;
for (int x : v) branchless += x * (x >= 128);
//: C++20 adds `[[likely]]` and `[[unlikely]]`. They guide how the compiler lays out code. They don't program the branch predictor, and a wrong hint can make things slower. Profile-guided optimization is usually a better source of this information.
int errors = 0;
for (int x : v) {
    if (x < 0) [[unlikely]] ++errors;
}
//@ end
    assert(branchy == 580 && branchless == 580 && errors == 0);
    }
    {
//@ perf 4|The small string optimization
//: Most `std::string` implementations keep short strings inside the object, so they need no heap allocation. The limit is not specified: it is typically 15 characters in libstdc++ and MSVC, and 22 in 64-bit libc++. Check on your own toolchain before relying on it.
std::string small = "lidar";
const auto* object = reinterpret_cast<const char*>(&small);
const bool inside = !std::less<>{}(small.data(), object) &&
                    std::less<>{}(small.data(), object + sizeof small);
std::string large(100, 'x');            // too long: lives on the heap
//: A `std::string_view` parameter avoids building a temporary `std::string` from a literal at all. It doesn't own the characters, so it must not outlive them.
std::string_view view = small;
//@ end
    assert(inside && large.size() == 100 && view == "lidar");
    }
    {
//@ perf 5|Keeping writers on separate cache lines
//: If two threads write different variables that share a cache line, the line bounces between cores although no data is shared. This is false sharing. Aligning each variable to its own line prevents it. See the concurrency sections for the rest.
struct Counters {
    alignas(64) std::atomic<long> produced{0};
    alignas(64) std::atomic<long> consumed{0};
};
static_assert(sizeof(Counters) >= 128);
//@ end
    }
}
