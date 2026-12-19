// Object layout, allocation, errors and performance. Code is in code/cpp-memory.cpp.
module.exports = {
  sections: [
    {
      id: 'layout',
      short: 'Object layout',
      title: 'Object layout, lifetime and aliasing',
      intro: [
        'An object is a region of storage with a type, a size, an alignment and a lifetime. `sizeof` includes padding, and is what an array steps by. `alignof` is the multiple of which the address must be. Layout matters when a struct is stored by the million, sent over a wire, mapped onto hardware or shared with C.',
        'Don\'t treat a struct\'s bytes as a portable file or network format. Padding, integer widths, byte order and `bool` representation can differ between compilers and targets, and padding bytes hold unspecified values, so comparing structs with `std::memcmp` can fail for equal objects. Serialize field by field.',
        'The rules below are about what the compiler may assume. It assumes that you access an object only while it is alive, only through a compatible type, and only inside its bounds. Code that breaks an assumption may work in a debug build and fail after an unrelated change at `-O2`.'
      ],
      table: {
        head: ['Term', 'Meaning', 'What it allows'],
        rows: [
          ['Trivially copyable', 'copy, move and destroy do nothing beyond copying bytes', '`std::memcpy` and `std::bit_cast`'],
          ['Standard layout', 'no virtual functions or virtual bases, one access level for data, and data declared in only one class of the hierarchy, among other rules', '`offsetof`, and layout compatible with C for C-like members'],
          ['Aggregate', 'no user-declared constructors, no private data, no virtual functions, among other rules', 'brace and designated initialization'],
          ['Implicit-lifetime type', 'scalars, arrays, and classes such as simple aggregates', 'created implicitly by `std::malloc`, `operator new` or `std::memcpy` (C++20)']
        ]
      },
      after: [
        'Strict aliasing: an object may be read through its own type, the signed or unsigned version of it, or `char`, `unsigned char` and `std::byte`. Reading it through an unrelated type is undefined behavior. The exception for byte types works one way: a `char` array is not thereby a `float`. C++23 adds `std::start_lifetime_as` for viewing received bytes as an implicit-lifetime type in place. In C++20, copy them into a real object.'
      ]
    },
    {
      id: 'alloc',
      short: 'Allocation',
      title: 'Allocation: stack, heap, placement new and arenas',
      intro: [
        'Automatic storage, the stack, costs almost nothing: space is reserved by moving the stack pointer, and released when the scope ends. Its size is limited, often a few megabytes for the main thread and less for others, and overflow usually crashes. Dynamic storage, the heap, outlives the scope that created it and can be sized at run time, but a general-purpose allocator has to search, keep books and often synchronize between threads.',
        'For a real-time system the problem with the heap is less the average cost than the bound. A call to `new` may take a lock, ask the operating system for pages or walk free lists, and a long-running process can fragment its heap until a large request fails although enough memory is free in total. External fragmentation is free memory in pieces too small to use. Internal fragmentation is space wasted inside a block, by rounding up sizes and alignment.',
        'The usual rule is to allocate during startup and not in the steady state. `reserve` containers, use `std::array` or fixed-capacity types, and draw objects from pools and arenas sized for the worst case. Watch for hidden allocations: `std::string`, `std::function`, `std::make_shared`, node-based containers and exception objects.'
      ],
      table: {
        head: ['Strategy', 'Allocate and free', 'Good for', 'Limitation'],
        rows: [
          ['Stack, `std::array`', 'constant, very cheap', 'small buffers of known size', 'size fixed at compile time, limited stack'],
          ['General heap', 'variable, no useful bound', 'startup and non-critical code', 'locking, fragmentation'],
          ['Monotonic arena', 'bump a pointer; free does nothing', 'data that dies together, such as one frame', 'memory isn\'t reused until release'],
          ['Fixed-size pool', 'pop and push a free list, O(1)', 'many objects of one size', 'capacity must be chosen up front'],
          ['Pool resource', 'free lists by block size', 'mixed small sizes with reuse', 'may go upstream for more memory']
        ]
      },
      after: [
        'A `std::pmr` container keeps a pointer to its resource, so the resource must outlive it. The allocator does not propagate: a copy-constructed `std::pmr` container uses the default resource unless you pass one, and move assignment between different resources moves element by element and may allocate. A classic allocator, a type with `value_type`, `allocate` and `deallocate` given as a template argument, avoids the virtual call but makes the allocator part of the container type.'
      ]
    },
    {
      id: 'exc',
      short: 'Errors',
      title: 'Errors and exceptions',
      intro: [
        'First separate the kinds of failure. A broken precondition is a bug: assert it, and fix the caller. An expected outcome, such as a missing key or malformed input, belongs in the return type. A rare failure that the immediate caller can\'t handle, such as running out of memory or a failed constructor, is what exceptions are for.',
        'Exception safety describes what a function leaves behind when something inside it throws. State the level for each operation that changes state. It applies to error codes too: an early return halfway through an update leaves the same half-done object.',
        'In the common table-based implementations, code that doesn\'t throw pays little or nothing at run time for `try`, at the price of extra tables in the binary. Throwing is expensive and its timing is hard to bound, which is why many real-time and safety-critical projects forbid exceptions and build with `-fno-exceptions`. The Google style guide also disallows them.'
      ],
      table: {
        head: ['Guarantee', 'If an exception escapes', 'Example'],
        rows: [
          ['No-throw', 'none can: the operation succeeds', 'destructors, `swap`, moving a `std::unique_ptr`'],
          ['Strong', 'state is as before the call', '`std::vector::push_back` for types with a copy constructor or a `noexcept` move'],
          ['Basic', 'invariants hold and nothing leaks, but state may have changed', 'inserting a range of elements in a loop'],
          ['None', 'corrupted state or leaks', 'a raw `new` followed by code that throws']
        ]
      },
      after: [
        'Without exceptions, a constructor can\'t report failure. Use a factory function that returns `std::optional` or an error, or a constructor that can\'t fail. The standard library\'s behavior when it would throw is then implementation-specific, usually an abort, so check sizes and keys before calls such as `at()` or `std::stoi`. C++23 adds `std::expected<T, E>`, which holds either a value or an error. In C++20, use `std::variant`, a small result type of your own, or `std::error_code`.',
        'Destructors are `noexcept` by default. If one throws while the stack is already unwinding, the program terminates, so a destructor must handle its own failures. When a close or flush can fail and the caller needs to know, offer an explicit function for it.'
      ]
    },
    {
      id: 'perf',
      short: 'Performance',
      title: 'Performance and determinism',
      intro: [
        'Measure before changing anything. Build with optimization, use realistic data, and find the hot spot with a profiler such as `perf` on Linux, Instruments on macOS or VTune. A sampling profiler shows where time goes, hardware counters show why (cache misses, branch misses), and a heap profiler shows who allocates. Microbenchmarks can mislead: a warm cache, a tiny input, a result the optimizer discarded, frequency scaling or a different allocator state can all change the answer.',
        'After the algorithm, memory access usually matters most. Data is fetched in cache lines, and a miss to main memory costs far more than an arithmetic instruction. Keep hot data contiguous and small, visit it in order, and separate fields that are read every iteration from those that are rarely read. Data-oriented design starts from how the data is accessed, not from which object it belongs to.',
        'Let the compiler do the routine work. The `inline` keyword is about allowing the same definition in several translation units; the optimizer decides what to inline, and needs to see the body. Copy elision and moves, covered under values, already make returning large objects cheap. A virtual or indirect call costs mainly when it blocks inlining.',
        'Real-time means meeting a deadline every time, so judge by the worst case, not the mean. A faster average with an occasional long pause is a failure. Remove unbounded work from the critical path: heap allocation, blocking locks, file and console output, page faults, unbounded loops or recursion, and exceptions. On Linux that also means locking memory with `mlockall`, touching it before the loop starts, using a real-time scheduling policy, and measuring under load.'
      ],
      table: {
        head: ['Option (GCC and Clang)', 'Effect', 'Caution'],
        rows: [
          ['`-O0`', 'little optimization; the default', 'never benchmark it'],
          ['`-Og`', 'optimization that stays debugger-friendly', 'not the speed of a release build'],
          ['`-O2`', 'the usual release level', 'exposes latent undefined behavior'],
          ['`-O3`', 'more inlining, unrolling and vectorization', 'bigger code, not always faster'],
          ['`-Os`', 'optimize for size', 'may give up speed'],
          ['`-ffast-math`', 'relaxes floating-point rules', 'can break NaN checks and change results'],
          ['`-march=native`', 'use every instruction of the build machine', 'the binary may not run elsewhere'],
          ['`-flto`', 'link-time optimization: inline across files', 'slower links'],
          ['`-fprofile-generate`, then `-fprofile-use`', 'profile-guided optimization from a training run', 'the training data must resemble production']
        ]
      }
    }
  ],
  qa: [
    ['Why can reordering the members of a struct change its size?', 'Each member must sit at a multiple of its alignment, and the struct\'s size must be a multiple of the strictest one, so a small member before a large one leaves padding. Ordering by decreasing alignment usually minimizes it. Balance that against keeping fields that are used together close, and against a layout fixed by hardware or a protocol.'],
    ['What is the difference between `reinterpret_cast` and `std::bit_cast`?', '`reinterpret_cast` on a pointer changes the type of the pointer, not the object, so reading through it can break strict aliasing and alignment rules. `std::bit_cast` creates a new value of the destination type with the same bytes. It requires equal sizes and trivially copyable types.'],
    ['How would you remove heap allocation from a 1 kHz control loop?', 'Find the allocations first, with a heap profiler or by trapping `operator new` in the loop during tests. Then size everything at startup: reserved vectors, fixed-capacity buffers, object pools and per-cycle arenas reset at the end of each cycle. Decide what happens when a capacity is exceeded, and test that path. Check for hidden allocations in strings, `std::function` and logging.'],
    ['What does placement new do, and what are your obligations?', 'It constructs an object in storage you already have, without allocating. The storage must be large and aligned enough. You must end the object\'s lifetime yourself by calling its destructor, or `std::destroy_at`, before reusing or releasing the storage, and release the storage the way it was obtained, never with `delete` on the object.'],
    ['How do you make a copy assignment strongly exception-safe?', 'Do everything that can throw before touching the object. Copy-and-swap does this: copy the source into a temporary, then swap with a `noexcept` swap. The old contents are destroyed with the temporary. The price is that existing capacity isn\'t reused and both copies exist at once.'],
    ['What happens if a `noexcept` function throws?', '`std::terminate` is called. The exception doesn\'t propagate to any caller, and whether the stack is unwound first is implementation-defined. A `noexcept` function may still call functions that throw, as long as it catches them.'],
    ['Why might a team ban exceptions, and what replaces them?', 'The time to throw and unwind is hard to bound, the tables add binary size, the hidden control-flow paths are harder to analyze and cover in tests, and some targets or legacy codebases don\'t support them. Errors become return values, marked `[[nodiscard]]`, constructors that can fail become factories, and bugs are handled by assertions that stop or restart the component.'],
    ['AoS or SoA?', 'It depends on the access pattern. An array of structures suits code that uses most fields of one element at a time. A structure of arrays suits loops that process one or a few fields over many elements, because it wastes less of each cache line and vectorizes more easily. Measure on realistic sizes.'],
    ['A benchmark shows your function takes no time at all. Why?', 'The optimizer most likely removed it, because the result is unused, or computed it at compile time, because the inputs are constants. Supply inputs at run time, consume the result, for example with a `volatile` write or a benchmark library\'s `DoNotOptimize`, and check the generated code if in doubt.']
  ],
  tips: [
    ['Reserve what you can, once, up front.', 'It removes repeated reallocations and keeps iterators valid while you stay within capacity.'],
    ['Run tests with AddressSanitizer and UndefinedBehaviorSanitizer.', 'They catch out-of-bounds access, use after free, misaligned access and more, on the paths the tests reach.']
  ]
};
