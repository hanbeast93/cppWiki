#include "common.h"
#include <atomic>
#include <barrier>
#include <condition_variable>
#include <coroutine>
#include <exception>
#include <future>
#include <latch>
#include <mutex>
#include <optional>
#include <semaphore>
#include <shared_mutex>
#include <stop_token>
#include <thread>
//@ threads 1|Start, join and pass arguments
//: `std::thread` and `std::jthread` copy or move their arguments into the new thread, even when the function takes a reference. To share a caller's object, say so with `std::ref`, and make sure the object outlives the thread.
void sumInto(std::span<const int> part, long long& out) {
    out = std::accumulate(part.begin(), part.end(), 0LL);
}
long long parallelSum(const std::vector<int>& v) {
    std::span<const int> all(v);
    long long lo = 0, hi = 0;   // declared before the threads, so they outlive them
    {
//: Each thread writes its own variable, so there is no race. A `std::jthread` joins in its destructor, and the closing brace is the point after which both results may be read.
        std::jthread a(sumInto, all.first(v.size() / 2), std::ref(lo));
        std::jthread b(sumInto, all.subspan(v.size() / 2), std::ref(hi));
    }
    return lo + hi;
}
//@ end
//@ threads 2|std::thread must be joined or detached
//: Destroying a joinable `std::thread` calls `std::terminate`, including when an exception unwinds past it. Move-only arguments are handed over with `std::move`. A plain `std::thread` needs a `join` on every path, which is why `std::jthread` is the better default.
int consume(std::unique_ptr<int> p) {
    int result = 0;
    std::thread t([&result](std::unique_ptr<int> q) { result = *q; }, std::move(p));
    t.join();               // join synchronizes: result is now safe to read
    return result;
}
//@ end
//@ threads 3|thread_local: one object per thread
//: Every thread gets its own `calls`, initialized separately, so no locking is needed. In a thread pool the value persists from one task to the next, which surprises code that treats it as per-task state.
thread_local int calls = 0;
int countInNewThread() {
    int seen = 0;
    std::jthread([&seen] { ++calls; ++calls; seen = calls; }).join();
    return seen;
}
//@ end
//@ sync 1|Lock two mutexes without deadlock
//: If one thread transfers from `a` to `b` while another transfers from `b` to `a`, locking the source first can deadlock. `std::scoped_lock` acquires several mutexes with a deadlock-avoidance algorithm, and releases them all on scope exit.
struct Account {
    std::mutex m;
    long long balance = 0;
};
void transfer(Account& from, Account& to, long long amount) {
    if (&from == &to) return;   // locking one std::mutex twice is undefined
    std::scoped_lock lock(from.m, to.m);
    from.balance -= amount;
    to.balance += amount;
}
//@ end
//@ sync 2|A bounded blocking queue
//: Producers wait while the queue is full and consumers while it is empty. `wait` releases the mutex while it sleeps and holds it again when it returns, so it needs a `std::unique_lock`. The predicate form loops, which handles spurious wakeups and the case where another thread got there first.
template <class T>
class BoundedQueue {
    std::mutex m_;
    std::condition_variable notFull_, notEmpty_;
    std::deque<T> items_;
    const std::size_t cap_;
    bool closed_ = false;

public:
    explicit BoundedQueue(std::size_t cap) : cap_(cap) {}   // cap must be positive
    bool push(T x) {
        std::unique_lock lock(m_);
        notFull_.wait(lock, [&] { return closed_ || items_.size() < cap_; });
        if (closed_) return false;
        items_.push_back(std::move(x));
        lock.unlock();          // so the woken thread doesn't block at once
        notEmpty_.notify_one();
        return true;
    }
//: An empty result means closed and drained. Without `close`, a consumer would wait forever at shutdown.
    std::optional<T> pop() {
        std::unique_lock lock(m_);
        notEmpty_.wait(lock, [&] { return closed_ || !items_.empty(); });
        if (items_.empty()) return std::nullopt;
        std::optional<T> x(std::move(items_.front()));
        items_.pop_front();
        lock.unlock();
        notFull_.notify_one();
        return x;
    }
//: The flag changes under the mutex, so no waiter can check the predicate, miss the change and then sleep through the notification.
    void close() {
        { std::lock_guard lock(m_); closed_ = true; }
        notFull_.notify_all();
        notEmpty_.notify_all();
    }
};
//@ end
//@ sync 3|Many readers, one writer
//: `std::shared_lock` lets readers run together, and `std::lock_guard` gives a writer exclusive access. The mutex is `mutable` so that a `const` lookup can lock it. `find` returns a copy: a reference into the map would be used after the lock is gone.
class Registry {
    mutable std::shared_mutex m_;
    std::map<std::string, int> values_;

public:
    void set(const std::string& key, int value) {
        std::lock_guard lock(m_);
        values_[key] = value;
    }
    std::optional<int> find(const std::string& key) const {
        std::shared_lock lock(m_);
        auto it = values_.find(key);
        if (it == values_.end()) return std::nullopt;
        return it->second;
    }
};
//@ end
//@ atomics 1|Publish data with release and acquire
//: The writer fills an ordinary object, then stores the flag with `release`. A reader whose `acquire` load sees `true` also sees every write made before that store. With `relaxed` on either side, reading `data_` would be a data race.
class Mailbox {
    int data_ = 0;
    std::atomic<bool> ready_{false};

public:
    void publish(int x) {       // one writer, called once
        data_ = x;
        ready_.store(true, std::memory_order_release);
        ready_.notify_one();
    }
    int receive() {
        ready_.wait(false, std::memory_order_acquire);   // C++20: blocks while false
        return data_;
    }
};
//: `relaxed` keeps the operation atomic but orders nothing else. That is enough for a statistics counter that is read after the threads are joined.
int countHits(int threads, int perThread) {
    std::atomic<int> hits{0};
    {
        std::vector<std::jthread> pool;
        for (int t = 0; t < threads; ++t)
            pool.emplace_back([&] {
                for (int i = 0; i < perThread; ++i) hits.fetch_add(1, std::memory_order_relaxed);
            });
    }
    return hits.load(std::memory_order_relaxed);
}
//@ end
//@ atomics 2|A compare-and-swap loop
//: There is no `fetch_max` in C++20, so build it from compare-and-swap. If the value is no longer `seen`, the call fails and loads the current value into `seen`, and the loop decides again. The `weak` form may also fail spuriously, which a loop absorbs.
void storeMax(std::atomic<int>& target, int value) {
    int seen = target.load(std::memory_order_relaxed);
    while (seen < value &&
           !target.compare_exchange_weak(seen, value, std::memory_order_relaxed)) {
    }
}
//@ end
//@ atomics 3|A single-producer single-consumer ring buffer
//: Exactly one thread calls `push` and exactly one calls `pop`. Each index has a single writer, so no compare-and-swap is needed, and both operations are wait-free with no allocation. The indices only grow. Unsigned subtraction gives the size, and a power-of-two capacity keeps the slot mapping correct across wraparound.
template <class T, std::size_t N>
class SpscRing {
    static_assert(std::has_single_bit(N));
//: Separate cache lines stop the two threads from invalidating each other on every operation. 128 bytes is a conservative choice that covers Apple silicon as well as the common 64-byte line.
    std::array<T, N> slots_{};
    alignas(128) std::atomic<std::size_t> head_{0};   // written by the consumer
    alignas(128) std::atomic<std::size_t> tail_{0};   // written by the producer

public:
//: The `release` store of `tail_` publishes the slot. The `acquire` load of `head_` ensures the consumer has finished reading a slot before it is overwritten.
    bool push(const T& x) {
        const auto t = tail_.load(std::memory_order_relaxed);
        if (t - head_.load(std::memory_order_acquire) == N) return false;   // full
        slots_[t % N] = x;
        tail_.store(t + 1, std::memory_order_release);
        return true;
    }
    bool pop(T& out) {
        const auto h = head_.load(std::memory_order_relaxed);
        if (h == tail_.load(std::memory_order_acquire)) return false;       // empty
        out = slots_[h % N];
        head_.store(h + 1, std::memory_order_release);
        return true;
    }
};
//@ end
//@ async 1|async, promise and packaged_task
//: All three deliver one result, or one exception, to a `std::future`. `get` blocks, rethrows a stored exception, and may be called only once.
int checkedSquare(int x) {
    if (x < 0) throw std::invalid_argument("negative");
    return x * x;
}
int threeWays() {
//: Pass `std::launch::async` to require another thread. The default policy may defer the call until `get`. Keep the future: the destructor of a future from `std::async` waits for the task.
    auto a = std::async(std::launch::async, checkedSquare, 2);
//: A `std::promise` is the writing end, for when the result isn't simply a return value.
    std::promise<int> p;
    auto b = p.get_future();
    std::jthread t1([&p] { p.set_value(9); });
//: A `std::packaged_task` wraps a callable so that you choose where it runs. It is move-only.
    std::packaged_task<int(int)> task(checkedSquare);
    auto c = task.get_future();
    std::jthread t2(std::move(task), 4);
    return a.get() + b.get() + c.get();
}
//@ end
//@ async 2|Stop tokens, latch, barrier and semaphore
//: Cancellation is cooperative. If the thread function takes a `std::stop_token` first, `std::jthread` passes one in, and its destructor requests a stop and then joins. A stop never interrupts running code.
bool stopsOnRequest() {
    std::atomic<bool> stopped{false};
    {
        std::jthread worker([&stopped](std::stop_token st) {
            while (!st.stop_requested()) std::this_thread::yield();
            stopped = true;
        });
    }
    return stopped;
}
//: A `std::latch` counts down once. A `std::barrier` is reusable: the completion step runs when all have arrived, before any of them continues. Both synchronize the threads, so the data they order needs no mutex.
int phasedSum(int workers, int rounds) {
//: The barrier orders these accesses, so plain `int` would be correct. They are relaxed atomics only because ThreadSanitizer can't see the synchronization inside some `std::barrier` implementations, and reports a false race.
    std::vector<std::atomic<int>> slot(workers);
    std::atomic<int> total{0};
    std::latch ready(workers);
    auto combine = [&]() noexcept {
        for (auto& s : slot) total.fetch_add(s.load(std::memory_order_relaxed), std::memory_order_relaxed);
    };
    std::barrier sync(workers, combine);
    {
        std::vector<std::jthread> pool;
        for (int w = 0; w < workers; ++w)
            pool.emplace_back([&, w] {
                ready.arrive_and_wait();          // start together
                for (int r = 0; r < rounds; ++r) {
                    slot[w].store(1, std::memory_order_relaxed);
                    sync.arrive_and_wait();
                }
            });
    }
    return total;
}
//: A `std::counting_semaphore` holds permits. Here at most two of the threads are inside at once. Unlike a mutex, a permit may be released by a thread that didn't acquire it.
int peakConcurrency(int threads) {
    std::counting_semaphore<2> permits(2);
    std::atomic<int> inside{0}, peak{0};
    {
        std::vector<std::jthread> pool;
        for (int i = 0; i < threads; ++i)
            pool.emplace_back([&] {
                permits.acquire();
                const int now = ++inside;
                for (int p = peak; p < now && !peak.compare_exchange_weak(p, now);) {}
                --inside;
                permits.release();
            });
    }
    return peak;
}
//@ end
//@ async 3|A small thread pool
//: Workers sleep until there is a task or a stop request. `std::condition_variable_any` has a `wait` that accepts a stop token, so no separate shutdown flag is needed.
class ThreadPool {
    std::mutex m_;
    std::condition_variable_any cv_;
    std::deque<std::packaged_task<void()>> tasks_;
    std::vector<std::jthread> workers_;   // last: destroyed first, while the rest is alive

    void run(std::stop_token st) {
        for (;;) {
            std::packaged_task<void()> task;
            {
                std::unique_lock lock(m_);
//: `wait` returns the predicate's value. It is `false` only when a stop was requested and the queue is empty, so queued work is finished before the worker exits.
                if (!cv_.wait(lock, st, [this] { return !tasks_.empty(); })) return;
                task = std::move(tasks_.front());
                tasks_.pop_front();
            }
            task();   // never run user code under the lock
        }
    }

public:
    explicit ThreadPool(unsigned n) {
        for (unsigned i = 0; i < n; ++i)
            workers_.emplace_back([this](std::stop_token st) { run(st); });
    }
//: The inner `packaged_task` carries the result or exception to the caller's future. The outer one only type-erases it: unlike `std::function`, it accepts a move-only callable.
    template <class F>
    auto submit(F f) {
        std::packaged_task<std::invoke_result_t<F&>()> job(std::move(f));
        auto result = job.get_future();
        {
            std::lock_guard lock(m_);
            tasks_.emplace_back([job = std::move(job)]() mutable { job(); });
        }
        cv_.notify_one();
        return result;
    }
};
//@ end
//@ coro 1|A minimal generator
//: A function becomes a coroutine when its body uses `co_await`, `co_yield` or `co_return`. The return type's `promise_type` controls it. C++20 ships the machinery but no generator type, so you write one.
class Generator {
public:
    struct promise_type {
        int current = 0;
        std::exception_ptr error;
        Generator get_return_object() {
            return Generator(std::coroutine_handle<promise_type>::from_promise(*this));
        }
//: Suspending at the start makes the generator lazy. Suspending at the end keeps the frame alive, so `done` can be asked and the owner can destroy it.
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
//: `co_yield v` means `co_await promise.yield_value(v)`: store the value, then suspend.
        std::suspend_always yield_value(int v) noexcept { current = v; return {}; }
        void return_void() noexcept {}
        void unhandled_exception() { error = std::current_exception(); }
    };
//: The object owns the coroutine frame, so it is move-only and destroys the handle.
    Generator(Generator&& o) noexcept : h_(std::exchange(o.h_, {})) {}
    Generator& operator=(Generator&&) = delete;
    ~Generator() { if (h_) h_.destroy(); }

    std::optional<int> next() {
        if (!h_ || h_.done()) return std::nullopt;
        h_.resume();
        if (h_.promise().error) std::rethrow_exception(h_.promise().error);
        if (h_.done()) return std::nullopt;
        return h_.promise().current;
    }

private:
    explicit Generator(std::coroutine_handle<promise_type> h) : h_(h) {}
    std::coroutine_handle<promise_type> h_;
};
//: The locals `a` and `b` live in the coroutine frame and survive each suspension. Parameters are copied into the frame too, but a reference parameter copies only the reference, which can dangle.
Generator fibonacci(int count) {
    int a = 0, b = 1;
    for (int i = 0; i < count; ++i) {
        co_yield a;
        a = std::exchange(b, a + b);
    }
}
//@ end
//@ coro 2|co_await and co_return
//: `co_await` asks an awaiter three things: is the result ready, what to do on suspension, and what value the expression has after resumption. This awaiter parks the handle, and `fire` resumes it on the caller's thread. A real one would hand the handle to an I/O loop or a scheduler.
struct Event {
    std::coroutine_handle<> waiter;
    int value = 0;
    bool await_ready() const noexcept { return false; }
    void await_suspend(std::coroutine_handle<> h) noexcept { waiter = h; }
    int await_resume() const noexcept { return value; }
    void fire(int v) {
        value = v;
        if (auto h = std::exchange(waiter, {})) h.resume();
    }
};
//: A deliberately tiny fire-and-forget type: it starts at once and frees its own frame when it finishes. A production task type also returns a handle, so that the frame has an owner and errors reach the caller.
struct FireAndForget {
    struct promise_type {
        FireAndForget get_return_object() { return {}; }
        std::suspend_never initial_suspend() noexcept { return {}; }
        std::suspend_never final_suspend() noexcept { return {}; }
        void return_void() noexcept {}
        void unhandled_exception() { std::terminate(); }
    };
};
FireAndForget addTwo(Event& e, int& out) {
    const int first = co_await e;    // returns to the caller here
    const int second = co_await e;
    out = first + second;
    co_return;
}
//@ end
int main() {
    const std::vector<int> v = rndv(10001, -100, 100);
    assert(parallelSum(v) == std::accumulate(v.begin(), v.end(), 0LL));
    assert(consume(std::make_unique<int>(5)) == 5);
    calls = 10;
    assert(countInNewThread() == 2 && calls == 10);

    Account a, b;
    {
        std::jthread x([&] { for (int i = 0; i < 2000; ++i) transfer(a, b, 2); });
        std::jthread y([&] { for (int i = 0; i < 2000; ++i) transfer(b, a, 1); });
    }
    assert(a.balance == -2000 && b.balance == 2000);

    BoundedQueue<int> q(4);
    long long got = 0;
    {
        std::jthread consumer([&] { while (auto x = q.pop()) got += *x; });
        {
            auto produce = [&] { for (int i = 1; i <= 1000; ++i) { bool ok = q.push(i); assert(ok); } };
            std::jthread p1(produce), p2(produce);
        }
        q.close();
    }
    assert(got == 1001000);
    assert(!q.push(1) && !q.pop());

    Registry reg;
    reg.set("a", 1);
    {
        std::jthread writer([&] { for (int i = 2; i <= 200; ++i) reg.set("a", i); });
        std::jthread reader([&] {
            int last = 0;
            for (int i = 0; i < 200; ++i) { int now = *reg.find("a"); assert(now >= last); last = now; }
        });
    }
    assert(reg.find("a") == 200 && !reg.find("b"));

    for (int i = 0; i < 100; ++i) {
        Mailbox box;
        int seen = 0;
        std::jthread r([&] { seen = box.receive(); });
        box.publish(i);
        r.join();
        assert(seen == i);
    }
    assert(countHits(4, 1000) == 4000);

    std::atomic<int> high{0};
    {
        std::vector<std::jthread> pool;
        for (int t = 1; t <= 4; ++t)
            pool.emplace_back([&high, t] { for (int i = 0; i < 500; ++i) storeMax(high, t * 1000 + i); });
    }
    assert(high == 4499);

    SpscRing<int, 8> ring;
    constexpr int kItems = 20000;
    {
        std::jthread producer([&] {
            for (int i = 0; i < kItems; ++i)
                while (!ring.push(i)) std::this_thread::yield();
        });
        std::jthread consumer([&] {
            for (int i = 0; i < kItems; ++i) {
                int x = -1;
                while (!ring.pop(x)) std::this_thread::yield();
                assert(x == i);
            }
        });
    }
    int none = 0;
    assert(!ring.pop(none));
    for (int i = 0; i < 8; ++i) { bool ok = ring.push(i); assert(ok); }
    assert(!ring.push(8));

    assert(threeWays() == 4 + 9 + 16);
    bool threw = false;
    try { (void)std::async(std::launch::async, checkedSquare, -1).get(); }
    catch (const std::invalid_argument&) { threw = true; }
    assert(threw);
    assert(stopsOnRequest());
    assert(phasedSum(4, 50) == 200);
    const int peak = peakConcurrency(16);
    assert(peak >= 1 && peak <= 2);

    std::vector<std::future<int>> results;
    std::future<int> failed;
    {
        ThreadPool pool(3);
        for (int i = 0; i < 100; ++i) results.push_back(pool.submit([i] { return i; }));
        failed = pool.submit([] { return checkedSquare(-1); });
    }   // the destructor drains the queue and joins
    int sum = 0;
    for (auto& f : results) sum += f.get();
    assert(sum == 4950);
    threw = false;
    try { (void)failed.get(); }
    catch (const std::invalid_argument&) { threw = true; }
    assert(threw);

    Generator g = fibonacci(6);
    std::vector<int> fib;
    while (auto x = g.next()) fib.push_back(*x);
    assert((fib == std::vector<int>{0, 1, 1, 2, 3, 5}));
    assert(!g.next());

    Event e;
    int out = 0;
    addTwo(e, out);
    e.fire(3);
    assert(out == 0);
    e.fire(4);
    assert(out == 7 && !e.waiter);
}
