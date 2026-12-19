module.exports = {
  sections: [{
    id: 'types', short: 'Types', title: 'Fundamental types, conversions and overflow',
    intro: [
      'The standard fixes minimum widths, not exact ones. `sizeof(char)` is 1 by definition, a byte has at least 8 bits, `short` and `int` have at least 16, `long` at least 32 and `long long` at least 64. 64-bit Linux and macOS make `long` 64 bits (LP64), while 64-bit Windows keeps it at 32 (LLP64). Whether plain `char` is signed is implementation-defined. Use `std::int32_t` and its relatives where the width is part of the contract, such as in messages, files and registers.',
      'Most bugs come from conversions you didn\'t write. First, integer promotion turns anything smaller than `int` into `int` (or `unsigned int` if `int` can\'t hold its values). Then the usual arithmetic conversions pick a common type: a floating type wins over an integer. Between two integers of the same signedness, the higher rank wins. Otherwise the unsigned type wins if its rank is at least as high; if not, the signed type wins when it can hold every value of the unsigned one, and failing that the unsigned version of the signed type is used.',
      'Promotion can even turn unsigned arithmetic into signed overflow. With 32-bit `int`, two `std::uint16_t` values of 65535 are multiplied as `int`, and the product doesn\'t fit: undefined behavior. Since C++20 signed integers are two\'s complement and converting an out-of-range integer to a signed type wraps, but signed arithmetic overflow is still undefined.',
      'Floating point has its own limits. Rounding makes addition non-associative, so the order of a sum changes the result. `std::numeric_limits<double>::min()` is the smallest positive normal value, not the most negative one, which is `lowest()`. Flags such as `-ffast-math` let the compiler assume there is no NaN or infinity, which can remove the checks that look for them.'
    ],
    table: { head: ['Cast', 'Does', 'Checked'], rows: [
      ['`static_cast`', 'related types: numbers, enums, up and down a hierarchy, `void*` back', 'compile time only'],
      ['`dynamic_cast`', 'safe down and cross casts in a polymorphic hierarchy', 'at run time'],
      ['`const_cast`', 'adds or removes `const` and `volatile`', 'no'],
      ['`reinterpret_cast`', 'reinterprets pointers, and converts between pointers and integers', 'no, and aliasing rules still apply'],
      ['`std::bit_cast`', 'copies the object representation into a same-sized, trivially copyable type', 'size and copyability, at compile time'],
      ['`(T)x`', 'tries `const_cast`, `static_cast` and `reinterpret_cast` forms, and ignores base class access', 'no: avoid it']
    ] }
  }, {
    id: 'init', short: 'Initialization', title: 'Initialization, auto and decltype',
    intro: [
      'C++ has several ways to initialize, and they differ in whether the value is zeroed, whether `explicit` constructors count and whether narrowing is allowed. A local scalar declared with no initializer holds an indeterminate value, and reading it is undefined behavior (C++26 downgrades this to erroneous behavior). Objects with static storage are zero-initialized first.',
      'The reliable habit is to initialize every variable where it is declared, with braces or `=`, and to give members default member initializers. Value-initialization of a class zeroes the members only when the class has no user-provided default constructor. If you write `T() {}`, a member you forget stays uninitialized even with `T{}`.',
      'An aggregate is an array, or a class with no user-declared or inherited constructors, no private or protected non-static data members, no virtual functions and no virtual, private or protected bases. Designated initializers work only on aggregates. Unlike C, C++20 does not allow reordering, nesting as `.a.b`, or mixing named and positional initializers.'
    ],
    table: { head: ['Form', 'Name', 'Note'], rows: [
      ['`T x;`', 'default-initialization', 'scalars are indeterminate in a function'],
      ['`T x{};`', 'value-initialization, or aggregate initialization', 'zeroes scalars'],
      ['`T x(a);`', 'direct-initialization', 'allows narrowing and `explicit` constructors'],
      ['`T x = a;`', 'copy-initialization', 'skips `explicit` constructors; also used to pass and return by value'],
      ['`T x{a, b};`', 'list-initialization', 'no narrowing; prefers `std::initializer_list`'],
      ['`T x{.m = a};`', 'designated initializers', 'aggregates only, in declaration order']
    ] }
  }, {
    id: 'consts', short: 'const and constexpr', title: 'const, constexpr, enum class and attributes',
    intro: [
      'The four keywords answer different questions. `const` says that this name can\'t modify the object. `constexpr` says the value is, or the function can be, computed at compile time. `consteval` says it must be. `constinit` says a global is initialized before the program runs, and nothing about later changes.',
      'Modifying an object that was defined `const` is undefined behavior, even through `const_cast`. A `mutable` member can change inside a `const` member function, which suits caches and mutexes. By convention `const` member functions are safe to call concurrently, as standard library types are, so a `mutable` cache needs synchronization.',
      'Prefer `enum class`: no implicit conversion to integers and no names spilling into the enclosing scope. Its underlying type is `int` unless you choose one, so every value of that type is valid to cast to it. For an unscoped enum with no fixed underlying type, casting a value outside its range is undefined behavior.'
    ],
    table: { head: ['Declaration', 'Compile time', 'Can change later'], rows: [
      ['`const` variable', 'only if the initializer is constant', 'no'],
      ['`constexpr` variable', 'required', 'no'],
      ['`constexpr` function', 'when a constant is needed, otherwise either', 'not applicable'],
      ['`consteval` function', 'every call', 'not applicable'],
      ['`constinit` variable (static or thread storage)', 'initialization required', 'yes']
    ] },
    after: ['Attributes worth knowing: `[[nodiscard]]` (with an optional reason in C++20) for error codes and resource handles, `[[maybe_unused]]`, `[[fallthrough]]` for a deliberate fall through in a `switch`, `[[noreturn]]`, `[[deprecated]]`, `[[likely]]` and `[[unlikely]]`, and `[[no_unique_address]]` to let an empty member take no space (MSVC needs `[[msvc::no_unique_address]]`). C++23 adds `[[assume(expr)]]`, where a false assumption is undefined behavior.', 'Compile-time evaluation with `constexpr` and `consteval` is shown under Compile-time programming, on the Templates and generics tab.']
  }, {
    id: 'linkage', short: 'Linkage and lookup', title: 'Storage duration, linkage, ADL and the ODR',
    intro: [
      'Storage duration says how long an object lives. Linkage says where its name can be referred to: nowhere else (no linkage, as for locals), only in this translation unit (internal) or across the program (external). C++20 modules add module linkage.',
      '`static` means different things by place: internal linkage at namespace scope, static storage for a local, and one shared member for a class. `inline` today is mainly about definitions, not about inlining calls: it permits the same definition in many translation units. `constexpr` functions and `static constexpr` data members are implicitly inline. A namespace-scope `constexpr` variable is not, and has internal linkage, so each file gets its own copy unless you write `inline constexpr`.',
      'The One Definition Rule requires exactly one definition of each non-inline function or variable that is used. Classes, templates and inline entities may be defined in several translation units only if the definitions match token for token and mean the same thing. Breaking this is ill-formed with no diagnostic required: typically the linker keeps one copy, and code built against the other, for example with a different macro or struct layout, misbehaves.',
      'Dynamic initialization of globals in different translation units happens in no guaranteed order, so one global that reads another may see it unconstructed. This is the static initialization order fiasco. Fix it with constant initialization (`constexpr`, `constinit`) or a function-local `static`. Destruction runs in reverse order, so a destructor that uses another static object has the mirror problem.'
    ],
    table: { head: ['Duration', 'Lives', 'Examples'], rows: [
      ['automatic', 'until its block ends', 'locals, parameters'],
      ['static', 'the whole program', 'globals, `static` locals and members'],
      ['thread', 'as long as its thread', '`thread_local` variables'],
      ['dynamic', 'until you release it', '`new`, `std::make_unique`']
    ] },
    after: ['Argument-dependent lookup is skipped when ordinary lookup finds a class member, a block-scope function declaration or something that isn\'t a function. A `using std::swap;` declaration doesn\'t disable it. Unnamed namespaces belong in `.cpp` files: in a header, every includer gets its own separate copy.']
  }, {
    id: 'ub', short: 'Undefined behavior', title: 'Undefined, unspecified and implementation-defined behavior',
    intro: [
      'Three categories are often confused. Implementation-defined behavior varies between platforms, but each must document its choice: the size of `int`, or whether `char` is signed. Unspecified behavior allows several outcomes and needs no documentation: the order of evaluating function arguments. Undefined behavior has no requirements at all, for the whole execution, including what happens before the bad operation.',
      'The optimizer assumes that undefined behavior never happens. It can delete a null check that follows a dereference, or an overflow test written after the overflow. This is why code that works in a debug build can fail only when optimized, or only after a compiler upgrade. Trivial infinite loops with no side effects were also undefined until C++26.',
      'No single tool finds everything, and run-time tools see only the paths you execute. A safety-critical build combines strict warnings, static analysis, sanitized tests and fuzzing. Code evaluated in a constant expression is the one place where the compiler must reject most core-language undefined behavior.'
    ],
    table: { head: ['Undefined behavior', 'Caught by'], rows: [
      ['Out-of-bounds access on heap, stack or globals', 'AddressSanitizer; hardened standard library modes'],
      ['Use after free, double free, use after scope', 'AddressSanitizer'],
      ['Signed overflow, bad shift count, division by zero', 'UndefinedBehaviorSanitizer (`-fsanitize=undefined`)'],
      ['Null or misaligned pointer access, out-of-range float to integer', 'UndefinedBehaviorSanitizer'],
      ['Reading an uninitialized value', 'MemorySanitizer (Clang, mainly Linux), Valgrind, `-Wuninitialized` for simple cases'],
      ['Data race', 'ThreadSanitizer, built separately from AddressSanitizer'],
      ['Strict aliasing violation', 'static analysis at best; prevent it with `std::bit_cast` or `std::memcpy`'],
      ['Invalid iterator, broken comparator in `std::sort`', 'debug or hardened library modes, sometimes AddressSanitizer'],
      ['Falling off the end of a value-returning function', '`-Wreturn-type`, UndefinedBehaviorSanitizer'],
      ['ODR violation', '`-Wodr` with link-time optimization, AddressSanitizer\'s ODR check for some globals']
    ] }
  }, {
    id: 'vocab', short: 'Vocabulary types', title: 'Vocabulary types, views and text',
    intro: [
      'Vocabulary types let a signature say what it means: a value that may be missing, one of several types, a borrowed string or array. `std::optional` and `std::variant` store their value inside the object with no allocation. `std::any` is type-erased and may allocate.',
      '`std::string_view` and `std::span` don\'t own anything. They are excellent parameters and risky members or return values, because nothing keeps the data alive. `std::string_view v = makeString();` dangles at the end of that statement. A `std::string_view` also need not be null-terminated, so don\'t pass `data()` to a C API. Indexing either one out of range is undefined, as is `*` on an empty `std::optional`; `value()` throws instead.',
      'A `std::string` is a sequence of `char` with no encoding attached. `char`, `signed char` and `unsigned char` are three distinct types. `wchar_t` is 16 bits on Windows and 32 on Linux and macOS. C++20 added `char8_t`, so a `u8""` literal no longer converts to `const char*` or initializes a `std::string`.'
    ],
    table: { head: ['Type', 'Use it for', 'Watch out for'], rows: [
      ['`std::optional<T>`', 'maybe a value, when why it is missing doesn\'t matter', '`optional<bool>` in an `if` tests presence, not the value'],
      ['`std::variant<A, B>`', 'exactly one of a closed set', 'can become `valueless_by_exception` if changing type throws'],
      ['`std::any`', 'a value whose type the container can\'t know', '`std::any_cast` needs the exact type'],
      ['`std::pair`, `std::tuple`', 'small ad hoc groups and multiple returns', 'unnamed fields; prefer a struct in interfaces'],
      ['`std::string_view`', 'read-only string parameters', 'dangling; no null terminator'],
      ['`std::span<T>`', 'a view of contiguous elements', 'dangling after the vector reallocates'],
      ['`std::byte`', 'raw memory and wire data', 'convert explicitly to do arithmetic']
    ] },
    after: ['C++23 adds `std::expected<T, E>` for a value or an error, and monadic operations such as `and_then` on `std::optional`.']
  }],
  qa: [
    ['Why is `-1 < 1u` false?', 'The usual arithmetic conversions turn both operands into `unsigned int`, so -1 becomes the largest unsigned value. Compare with `std::cmp_less`, keep the types signed, and compile with `-Wsign-compare`.'],
    ['How do `constexpr`, `consteval` and `constinit` differ?', 'A `constexpr` variable is a compile-time constant, and a `constexpr` function may run at compile time or at run time. A `consteval` function must be evaluated at compile time. `constinit` requires static initialization of a variable with static or thread storage, and leaves it mutable.'],
    ['What is the static initialization order fiasco, and how do you prevent it?', 'Globals in different translation units have no guaranteed order of dynamic initialization, so one may use another before it is constructed. Make the dependency constant-initialized with `constexpr` or `constinit`, or wrap it in a function that returns a local `static`. Fewer globals is better still.'],
    ['What is the difference between undefined, unspecified and implementation-defined behavior?', 'Implementation-defined: the platform picks and documents it. Unspecified: one of several valid outcomes, undocumented and free to vary. Undefined: no requirements on the program at all, so the compiler may assume it never happens.'],
    ['How do you compare two floating-point numbers?', 'With a tolerance chosen for the problem, usually an absolute one for values near zero plus a relative one for large values. Handle NaN and infinity on purpose. Don\'t use a tolerance comparison as the ordering for `std::sort` or `std::map`: it isn\'t transitive.'],
    ['Why can `std::vector<int>{3, 7}` and `std::vector<int>(3, 7)` differ?', 'Braces prefer the `std::initializer_list` constructor, giving two elements, 3 and 7. Parentheses call the count-and-value constructor, giving three sevens.'],
    ['When is returning a `std::string_view` or `std::span` safe?', 'When the data it views outlives every use: a string literal, a subrange of an argument the caller owns, or a member of an object that stays alive and unmodified. Returning a view of a local or of a temporary dangles.'],
    ['What does `static` mean in C++?', 'At namespace scope it gives internal linkage. On a local it gives static storage duration, initialized on first use, thread-safely. In a class it makes a member that belongs to the class rather than to each object.']
  ],
  tips: [
    ['Widen before you multiply.', 'The type of the operands decides the arithmetic, not the type you assign the result to.'],
    ['Put units and widths in interface types.', 'A fixed-width integer or a small struct prevents conversions that compile and are wrong.']
  ]
};
