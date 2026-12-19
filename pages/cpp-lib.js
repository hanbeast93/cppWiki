module.exports = {
  sections: [
    {
      id: 'algos', short: 'Algorithms', title: 'The standard algorithm library',
      intro: [
        'The algorithms in `<algorithm>` and `<numeric>` are the vocabulary of C++ code review. A named algorithm states intent, gets the edge cases right and has a documented complexity, where a hand-written loop has to be read line by line. Most exist twice: the classic form takes an iterator pair, and the C++20 `std::ranges` form also takes a whole range, accepts a projection, is constrained by concepts and often returns more information. The `<numeric>` algorithms have no `std::ranges` form in C++20.',
        'Know the complexity guarantees, because they are part of the interface. Also know what an algorithm can’t do: it sees only iterators, so it can’t grow or shrink a container. Member functions such as `std::map::lower_bound` and `std::list::sort` exist where the container can do better than the generic algorithm.'],
      table: {
        head: ['Family', 'Examples', 'Guarantee worth knowing'],
        rows: [
          ['Non-modifying search', '`find_if`, `count_if`, `all_of`, `mismatch`, `search`', 'the single-range ones are at most n predicate calls; `search` is O(n·m) by default'],
          ['Modifying', '`copy`, `transform`, `replace_if`, `rotate`, `shuffle`, `unique`', 'linear; `remove` and `unique` don’t change the container size'],
          ['Partitioning', '`partition`, `stable_partition`, `partition_point`', '`partition` is linear; `partition_point` is O(log n) predicate calls'],
          ['Sorting', '`sort`, `stable_sort`, `partial_sort`, `nth_element`', '`sort` O(n log n); `stable_sort` O(n log² n) if it can’t get extra memory; `partial_sort` about O(n log k); `nth_element` linear on average'],
          ['Binary search', '`lower_bound`, `upper_bound`, `equal_range`', 'O(log n) comparisons, but O(n) iterator steps without random access'],
          ['Sorted ranges', '`merge`, `set_union`, `set_intersection`, `includes`', 'linear in the two sizes'],
          ['Heap', '`make_heap`, `push_heap`, `pop_heap`', '`make_heap` O(n), push and pop O(log n)'],
          ['Min and max', '`minmax_element`, `clamp`', '`minmax_element` uses about 1.5n comparisons'],
          ['Numeric', '`accumulate`, `reduce`, `transform_reduce`, `inclusive_scan`, `iota`, `gcd`, `midpoint`', 'linear for the range algorithms']]
      },
      after: [
        'C++17 added execution policies in `<execution>`: `std::execution::par` allows work on several threads and `std::execution::par_unseq` also allows vectorized interleaving, and C++20 added `std::execution::unseq`. You are then responsible for data races, and with `par_unseq` or `unseq` the element functions must not lock a mutex. An exception escaping an element function calls `std::terminate`. Support varies: the Apple toolchain used to check this page does not provide the policies, so no code is shown.',
        'A broken comparator is undefined behavior, not just a wrong order: `std::sort` may read past the range. Watch for `<=`, for floating-point data containing NaN, and for comparisons with a tolerance.'],
      see: ['binary-search', 'heap', 'intervals']
    },
    {
      id: 'ranges', short: 'Ranges and views', title: 'C++20 ranges and views',
      intro: [
        'A range is anything with a `begin` and an `end`, where the end may be a sentinel of a different type. A view is a range that is cheap to move, typically because it only refers to elements or computes them. Range adaptors in `std::views` compose with `|` into pipelines that run lazily, one element at a time.',
        'The risk is lifetime. Most views borrow their data, so a view is as dangerous to store or return as a reference. A temporary container piped into an adaptor is moved into the view, which owns it, but a view of a local lvalue dangles once that local dies.'],
      table: {
        head: ['Adaptor or factory', 'Gives'],
        rows: [
          ['`std::views::filter`, `std::views::transform`', 'selected or converted elements'],
          ['`std::views::take`, `std::views::drop`, `std::views::take_while`, `std::views::drop_while`', 'a prefix or a suffix'],
          ['`std::views::reverse`', 'back to front; needs a bidirectional range'],
          ['`std::views::iota`', 'a counting sequence, possibly infinite'],
          ['`std::views::keys`, `std::views::values`', 'one side of each pair, as from a map'],
          ['`std::views::split`, `std::views::join`', 'break a range apart, or flatten nested ranges'],
          ['`std::views::common`', 'the same elements with matching iterator and end types']]
      },
      after: [
        'C++23 adds `std::ranges::to`, `std::views::zip`, `std::views::enumerate`, `std::views::chunk` and `std::views::slide`. They are not available in C++20.',
        'Some views, `filter` among them, cache state on the first call to `begin()`. That is why they can’t be iterated through a `const` reference. Take views by forwarding reference in generic code, and don’t share one between threads without synchronization.']
    },
    {
      id: 'callables', short: 'Callables', title: 'Function pointers, function objects and std::function',
      intro: [
        'C++ has many things you can call: functions, function pointers, lambdas and other function objects, and pointers to members. The design question is how a function or class accepts one. It decides whether the call can be inlined, whether anything is allocated, and whether the type appears in your interface.',
        'Use a template parameter (optionally constrained with `std::invocable` or `std::predicate`) when the callable is used during the call. Use `std::function` when it must be stored and the concrete type has to disappear.'],
      table: {
        head: ['Parameter type', 'State', 'Cost', 'Use when'],
        rows: [
          ['function pointer', 'none', 'indirect call unless the compiler can see the target', 'C APIs, interrupt and dispatch tables'],
          ['template `F`', 'any', 'usually inlined; code per type', 'algorithms and hot paths; the definition is in a header'],
          ['`std::function`', 'any copyable', 'indirect call, may allocate', 'stored callbacks, non-template interfaces'],
          ['virtual interface', 'any', 'virtual call', 'several related operations']]
      },
      after: [
        'Implementations usually store small targets inside the `std::function` object, but the standard only encourages this, so don’t rely on it in code that must not allocate. Its `operator()` is `const` yet can call a `mutable` lambda, so a `const std::function&` does not promise that the state is unchanged or that concurrent calls are safe.',
        'It can’t hold a move-only callable, such as a lambda that captured a `std::unique_ptr`. C++23 adds `std::move_only_function` for that, and C++26 adds the non-owning `std::function_ref`. Prefer a lambda or `std::bind_front` to the older `std::bind`, whose placeholders and nested-bind rules are easy to get wrong.']
    },
    {
      id: 'chrono', short: 'Time and random', title: 'Time with std::chrono, and random numbers',
      intro: [
        '`std::chrono` puts units in the type system. A `duration` is a number of ticks of a known length, and a `time_point` is a duration since the epoch of a particular clock. Passing milliseconds where seconds are expected then converts correctly or fails to compile, which a bare `int timeout` never does.',
        'Random numbers are split the same way, into engines that generate bits and distributions that shape them. `std::rand` is the wrong tool: its quality and algorithm are unspecified, `RAND_MAX` may be as small as 32767, `rand() % n` is biased unless n divides the range, and it relies on hidden global state that is not guaranteed to be thread-safe.'],
      table: {
        head: ['Clock', 'Property', 'Use for'],
        rows: [
          ['`std::chrono::steady_clock`', 'monotonic; the epoch is meaningless outside the process run or machine boot', 'durations, timeouts, control loops'],
          ['`std::chrono::system_clock`', 'wall time, Unix time since C++20; can jump when the clock is set', 'log timestamps, dates, data exchanged between machines'],
          ['`std::chrono::high_resolution_clock`', 'may be an alias of either of the others', 'avoid: you don’t know which you get']]
      },
      after: [
        'Literals such as `100ms` come from `std::chrono_literals`, brought in by a using-directive. Condition variables and futures offer `wait_for` and `wait_until`; a `wait_until` with a `steady_clock` deadline stays correct across spurious wakeups. Time-zone support is in C++20 but still missing from some standard libraries. A monotonic clock does not by itself give real-time guarantees: scheduling latency comes from the operating system.',
        'For randomness: `std::random_device` is meant to be non-deterministic but the standard permits a deterministic implementation. Seeding `std::mt19937` with one 32-bit value reaches only 2³² of its states. Neither `std::mt19937` nor any other standard engine is suitable for keys or tokens, so use the platform’s cryptographic generator. Log the seed of every simulation so that a failure can be replayed.']
    },
    {
      id: 'io', short: 'I/O and files', title: 'Streams, parsing, formatting and the filesystem',
      intro: [
        'A stream records errors in state bits instead of throwing by default, so unchecked input fails silently: the program carries on with a zero or an old value. Every read and every important write needs a check.',
        'For machine formats, prefer `std::from_chars` and `std::to_chars` from `<charconv>`: they ignore the locale, don’t allocate and don’t throw. Use `std::format` for readable text with a checked format string, and `std::filesystem` for paths and directory operations.'],
      table: {
        head: ['State', 'Meaning', 'Typical cause'],
        rows: [
          ['`good()`', 'no bit set', 'normal'],
          ['`eofbit`', 'a read reached the end of input', 'the last value can still have been read successfully'],
          ['`failbit`', 'an operation failed, but the stream is usable after `clear()`', 'text that doesn’t match the type, a file that didn’t open'],
          ['`badbit`', 'the stream is broken', 'an I/O error in the underlying buffer']]
      },
      after: [
        'Write `while (std::cin >> x)`, not `while (!std::cin.eof())`: end of file is only detected by reading, so the second form processes the last item twice or loops forever on bad input. `exceptions()` can turn chosen bits into exceptions. A file stream’s destructor closes the file but can’t report a failed flush.',
        '`std::endl` writes a newline and flushes, which is slow in a loop; write `\'\\n\'` unless the flush matters. `std::ios::sync_with_stdio(false)` speeds up the standard streams, after which you must not mix them with C stdio. `std::format` returns a new string; `std::format_to` writes to an output iterator. C++23 adds `std::print` and `std::expected`, a natural return type for parsers.']
    }
  ],
  qa: [
    ['What is a strict weak ordering, and what happens if a comparator isn’t one?', 'It is irreflexive, asymmetric and transitive, and the relation “neither is less” is also transitive, so elements fall into ordered equivalence classes. Passing anything else to `std::sort`, `std::map` and the like is undefined behavior: wrong order, lost elements or out-of-bounds reads. `<=` and epsilon comparisons are the usual mistakes.'],
    ['Why might `std::reduce` give a different answer from `std::accumulate`?', '`std::accumulate` folds strictly left to right. `std::reduce` may group and permute the operands, which is what makes it parallelizable. With floating-point addition or a non-commutative operation, the results can differ, even from run to run under a parallel policy.'],
    ['What is wrong with returning a view from a function?', 'Nothing, if the data outlives it. A view over a local container or a lambda that captured a local by reference dangles exactly like a returned reference, and the compiler often says nothing. Return a view of data owned by the caller or by the object, or materialize into a container.'],
    ['When would you choose a template over `std::function`?', 'A template when the callable is only used during the call or the path is hot: no allocation and the call can be inlined, at the price of code in a header and one instantiation per type. `std::function` when callbacks are stored together, swapped at run time or cross a compiled interface.'],
    ['Why use `std::chrono::steady_clock` for a timeout?', '`std::chrono::system_clock` follows wall time, which NTP or a user can move. A backward step stretches a timeout and a forward step fires it early. `steady_clock` only moves forward at a steady rate. Use `system_clock` when the value must mean a date to another machine or a person.'],
    ['How do you make a randomized simulation reproducible across platforms?', 'Use one explicitly seeded engine per independent stream and record the seed. Engine output is fixed by the standard, but distributions and `std::shuffle` are not specified bit for bit, so implement the mapping yourself or use one library version everywhere. Don’t let thread scheduling decide who draws next.'],
    ['How do you update a file so that a crash can’t leave it half written?', 'Write a temporary file in the same directory, flush and check errors, then rename it over the target, which on POSIX systems is atomic within one filesystem. For durability across power loss, also `fsync` the file and then the directory, which needs OS calls.']
  ],
  tips: [
    ['Read the return value of an algorithm.', '`std::remove`, `std::unique` and `std::partition` return the boundary that gives the result its meaning.'],
    ['Keep `std::chrono` types in interfaces.', 'Call `count()` only at the edge, such as logging or a C API, and put the unit in the variable name there.']
  ]
};
