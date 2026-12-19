module.exports = {
  sections: [
  {
    id: 'threads', short: 'Threads', title: 'Threads and data races',
    intro: [
      'A `std::thread` starts running as soon as it is constructed. Before it is destroyed you must `join` it, which waits for it to finish, or `detach` it, which gives up the handle. Destroying a joinable thread calls `std::terminate`. C++20 adds `std::jthread`, which requests a stop and joins in its destructor, so it is safe on early returns and exceptions.',
      'A data race is two accesses to the same memory location from different threads, at least one of them a write, at least one of them not atomic, with neither happening before the other. It is undefined behavior, not just a stale value: the compiler may cache the variable in a register, reorder the accesses or assume a loop never sees a change. A race condition is broader: a result that depends on timing. A program can be free of data races and still have one, for example by checking a balance under one lock and withdrawing under another.',
      'Lifetime is where most thread bugs start. A thread that captures a local by reference must be joined before that local is destroyed. Objects are destroyed in reverse order of declaration, so declare the data first and the thread after it. The same applies to members: a class that owns a thread should declare the thread last. A constructor or destructor that shares `this` with a running thread can expose a partly built or partly destroyed object.'
    ],
    table: { head: ['Pitfall', 'What happens', 'Fix'], rows: [
      ['Reference parameter, plain argument', 'the thread gets a copy; a non-const `T&` parameter fails to compile', '`std::ref`, or capture by reference in a lambda'],
      ['Passing a `char*` buffer where the function takes `std::string`', 'the pointer is copied, and converted later in the new thread', 'convert first: `std::string(buf)`'],
      ['`detach` with references to locals', 'use after scope exit', 'join, or give the thread ownership of its data'],
      ['Exception leaves the thread function', '`std::terminate`', 'catch inside, or return it through a `std::future`'],
      ['Exception before `join`', 'joinable `std::thread` destroyed, so `std::terminate`', '`std::jthread`']
    ] },
    after: [
      'Avoid `detach` in long-running systems: nothing can wait for the thread, and it may still be running while static objects are destroyed. `std::thread::hardware_concurrency` is only a hint and may return 0.',
      'A `thread_local` variable has one instance per thread. It suits per-thread caches, random engines and scratch buffers. On a real-time path, initialize it before the loop starts, because first use can run a constructor or allocate.'
    ]
  },
  {
    id: 'sync', short: 'Locks', title: 'Mutexes, condition variables and deadlock',
    intro: [
      'A mutex protects an invariant, not a variable. Every access to the guarded state, reads included, must hold the same mutex, and the invariant must be restored before unlocking. Unlocking synchronizes with the next lock, so everything written inside one critical section is visible in the next. Lock through an RAII type, never by calling `lock` and `unlock` by hand.',
      'A condition variable lets a thread sleep until shared state changes. It has no memory: a notification with no waiter is lost. A wait may also return without any notification, a spurious wakeup. So the condition is always a predicate over state guarded by the mutex, rechecked in a loop. Change that state while holding the mutex, even if it is atomic. You may notify after unlocking, provided the condition variable is certain to still exist.',
      'Deadlock needs four conditions at once: exclusive ownership, holding one lock while waiting for another, no preemption, and a cycle of waiters. Breaking the cycle is the usual cure: take locks in one global order, or take them together with `std::scoped_lock`. Do not call callbacks, virtual functions or blocking I/O while holding a lock, because they may take other locks or take arbitrarily long.'
    ],
    table: { head: ['Type', 'Use it for', 'Note'], rows: [
      ['`std::lock_guard`', 'one mutex for one scope', 'cannot unlock early or move'],
      ['`std::unique_lock`', 'condition variables, early unlock, deferred or timed locking', 'movable, tracks whether it owns the lock'],
      ['`std::scoped_lock`', 'zero or more mutexes for one scope', 'deadlock avoidance when given several'],
      ['`std::shared_lock`', 'the read side of a `std::shared_mutex`', 'cannot be upgraded to exclusive'],
      ['`std::call_once` or a function-local `static`', 'one-time initialization', 'static initialization is thread-safe since C++11']
    ] },
    after: [
      '`std::shared_mutex` is not automatically faster. Readers still write to the lock word, so for very short critical sections a plain `std::mutex` often wins. Measure. Whether waiting writers can be starved is implementation-defined.',
      'For real-time work, know priority inversion: a high-priority thread waits for a lock held by a low-priority thread that a medium-priority thread keeps preempting. `std::mutex` offers no priority inheritance. On POSIX you configure it on a `pthread_mutex_t` with `PTHREAD_PRIO_INHERIT`, where the platform supports it.'
    ]
  },
  {
    id: 'atomics', short: 'Atomics', title: 'Atomics and the memory model',
    intro: [
      'Operations on a `std::atomic` never tear and are not data races. The memory model then says which writes a thread is guaranteed to see. Within one thread, statements are sequenced. Between threads, order comes from synchronization: a release store that an acquire load reads from, a mutex unlock and the next lock, thread creation and join. Together these build the happens-before relation. Without it, the compiler and the CPU may reorder ordinary reads and writes as long as a single thread cannot tell.',
      'The default order is `std::memory_order_seq_cst`: acquire and release, plus one total order of all `seq_cst` operations that every thread agrees on. Start there. Use weaker orders only on a measured hot path, with a comment saying which store pairs with which load. x86 gives ordinary loads and stores strong ordering, so a wrong `relaxed` can pass every test there and fail on ARM, which most robots and phones use. The compiler may also reorder on any CPU.',
      '`std::atomic<T>` works for trivially copyable types, but it may use an internal lock. Check `is_lock_free` or `is_always_lock_free`. Lock-free means that some thread always makes progress. Wait-free means that every thread finishes its operation in a bounded number of steps. Neither means fast: a contended atomic still moves a cache line between cores.'
    ],
    table: { head: ['Order', 'Guarantees', 'Typical use'], rows: [
      ['`relaxed`', 'atomicity, and one modification order per object', 'counters and statistics'],
      ['`release` (store)', 'earlier writes cannot move after it', 'publish data'],
      ['`acquire` (load)', 'later accesses cannot move before it', 'consume published data'],
      ['`acq_rel`', 'both, on a read-modify-write', 'reference count decrement, lock-free links'],
      ['`seq_cst`', 'acquire/release plus a single total order', 'the default; needed when two threads each store one flag and then read the other']
    ] },
    after: [
      '`volatile` is not for threads. It makes the compiler perform each access, which suits memory-mapped I/O, but it gives neither atomicity nor inter-thread ordering. `volatile int` shared between threads is still a data race. Use `std::atomic`.',
      'False sharing happens when threads write different variables that sit on the same cache line. The program is correct, but the line bounces between cores. Separate hot data with `alignas`. C++17 names the distance `std::hardware_destructive_interference_size`, but library support varies and it is fixed at compile time.',
      'Lock-free structures with pointers have two hard problems. ABA: a compare-and-swap succeeds because the value is A again, although it changed to B in between. Reclamation: a node cannot be freed while another thread may still read it. Tagged pointers address ABA; hazard pointers or epochs address reclamation. C++20 also offers `std::atomic<std::shared_ptr<T>>`, but not every standard library implements it, and it need not be lock-free. Prefer a mutex or a proven library unless you can show it is not enough.'
    ]
  },
  {
    id: 'async', short: 'Tasks and sync', title: 'Futures, cancellation, coordination and thread pools',
    intro: [
      'A future is the reading end of a one-time channel. `std::async`, `std::promise` and `std::packaged_task` are three ways to write to it. They suit one result per task. They are not a scheduler: standard C++20 futures have no continuations, no timeout cancellation and no executor. Destroying a `std::promise` or `std::packaged_task` before it delivers stores a `std::future_error` with `broken_promise`.',
      'C++20 adds cooperative cancellation with `std::stop_source`, `std::stop_token` and `std::stop_callback`, and three coordination types. A thread blocked in a plain wait or in blocking I/O does not notice a stop request. Use the stop-token overload of `std::condition_variable_any`, or a `std::stop_callback` that wakes it.',
      'A thread pool reuses a fixed set of threads, which bounds memory and avoids the cost of creating threads. Size CPU-bound pools near the core count. A task that blocks waiting on another task in the same pool can deadlock it, once every worker is waiting.'
    ],
    table: { head: ['Primitive', 'Reusable', 'Use it for'], rows: [
      ['`std::latch`', 'no', 'wait until N events have happened, such as start-up'],
      ['`std::barrier`', 'yes', 'phases in which a fixed group of threads meets repeatedly'],
      ['`std::counting_semaphore`', 'yes', 'limit access to N resources, or signal availability'],
      ['`std::binary_semaphore`', 'yes', 'signal from one thread to another'],
      ['`std::condition_variable`', 'yes', 'wait for any predicate over locked state']
    ] },
    after: [
      'ThreadSanitizer finds data races at run time: compile and link with `-fsanitize=thread -g`. It reports the two conflicting stacks, but only for code paths that actually ran, so stress tests matter. It cannot be combined with AddressSanitizer in one build, and it slows the program several times over. It does not prove the absence of races or deadlocks, and it says nothing about a wrong atomic algorithm that has no data race.',
      'Library support for the newer C++20 pieces varies by toolchain version. `std::jthread` and stop tokens arrived late in libc++, so check the compiler you ship with. C++23 adds `std::move_only_function`, which removes the type-erasure workaround in pools.'
    ]
  },
  {
    id: 'coro', short: 'Coroutines', title: 'C++20 coroutines',
    intro: [
      'A coroutine is a function that can suspend and be resumed later. C++20 coroutines are stackless: locals that live across a suspension go into a coroutine frame, usually on the heap, and suspension is only possible in the coroutine body itself, not in a function it calls. The compiler turns the body into a state machine.',
      'Coroutines are not threads and do not make anything run in parallel. Code runs on whichever thread calls `resume`, so after a `co_await` it may continue on a different thread. Do not hold a mutex across a suspension.',
      'The language provides the mechanism, and the types that make it pleasant come from libraries. C++23 adds `std::generator`. A task type and a scheduler still come from a library such as Asio or from your own code.'
    ],
    table: { head: ['Keyword', 'What it does'], rows: [
      ['`co_await x`', 'ask the awaiter whether to suspend; on resumption, produce its result'],
      ['`co_yield v`', 'hand a value to the promise and suspend'],
      ['`co_return v`', 'give the final result to the promise and finish']
    ] },
    after: [
      'They fit lazy sequences, asynchronous I/O, and protocols or state machines that read naturally as straight-line code. On hard real-time paths, be careful: the frame allocation may be elided but is not guaranteed to be. A `promise_type` can provide its own `operator new` to draw from a pool.',
      'The common bug is lifetime. A coroutine that takes `const std::string&` or a lambda with captures may resume after the referenced object is gone. Take parameters by value in coroutines that outlive the full expression that created them.'
    ]
  }
  ],
  qa: [
    ['Is `i++` on a shared `int` safe if only approximate counts matter?', 'No. An unsynchronized concurrent write is a data race and undefined behavior, not just lost increments. Use `std::atomic<int>` with `fetch_add` and `std::memory_order_relaxed`, or per-thread counters combined at the end, which also avoids contention.'],
    ['Why does `condition_variable::wait` take a predicate?', 'A wait can wake spuriously, another consumer may take the item first, and a notification sent before the wait is not stored. The predicate form is a loop, `while (!pred()) wait(lock);`, so it handles all three, provided the state is changed under the same mutex.'],
    ['Explain acquire and release with an example.', 'A producer writes a payload, then does a release store to a flag. A consumer does an acquire load of the flag. If the load reads the value the release wrote, the store synchronizes with the load, so the payload write happens before the consumer reads it. It orders only the threads that pair up through that atomic.'],
    ['When is `relaxed` not enough, and when is acquire/release not enough?', '`relaxed` is not enough when the atomic is used to hand over other data. Acquire/release is not enough when two threads each store their own flag and then load the other one: both may read the old value. Only `seq_cst` on those operations (or `seq_cst` fences) rules that out.'],
    ['`compare_exchange_weak` or `compare_exchange_strong`?', '`weak` may fail even when the value matches, which on some CPUs makes it cheaper. Use it in a retry loop. Use `strong` for a single attempt, or when recomputing the desired value is expensive. Both write the observed value into `expected` on failure.'],
    ['Is `std::shared_ptr` thread-safe?', 'The control block is: different `std::shared_ptr` objects that share ownership can be copied and destroyed concurrently. One `std::shared_ptr` object modified by one thread and accessed by another needs synchronization. The pointed-to object gets no protection at all.'],
    ['How would you pass sensor data to a real-time control loop?', 'Avoid anything with unbounded blocking or allocation in the loop. With one producer and one consumer, use a preallocated SPSC ring buffer, and decide what to do when it is full: drop new data, or for latest-value semantics use a triple buffer or sequence lock instead. A mutex with priority inheritance can be acceptable if the critical section is short and bounded.'],
    ['How do you find and prevent deadlocks?', 'Prevent them with a documented lock order, `std::scoped_lock` for multiple locks, small critical sections and no callbacks under a lock. To diagnose a hang, attach a debugger and print all thread stacks. ThreadSanitizer can report lock-order inversions on some platforms before they hang.'],
    ['What happens if you discard the result of `std::async(std::launch::async, f)`?', 'The temporary future is destroyed at the end of the statement, and its destructor waits for the task. The call is effectively synchronous. This waiting is specific to futures from `std::async`.'],
    ['How do coroutines differ from threads?', 'A thread is scheduled preemptively by the OS and has its own stack. A C++20 coroutine switches only at explicit suspension points, has just a frame for its own locals, and runs on whichever thread resumes it. Thousands of them can share one thread, but a blocking call in one blocks them all.']
  ],
  tips: [
    ['Share less.', 'Data owned by one thread, or immutable after publication, needs no lock. Passing messages through a queue is easier to review than shared state.'],
    ['Say which mutex guards which data.', 'A comment next to the member lets reviewers and tools check every access.']
  ]
};
