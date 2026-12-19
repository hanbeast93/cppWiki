module.exports = {
  sections: [{
    id: 'tmpl',
    short: 'Templates',
    title: 'Function and class templates',
    intro: [
      'A template is not code but a recipe for code. Each distinct set of arguments instantiates a separate function or class, type-checked at that point, and only the members of a class template that are actually used are instantiated (virtual functions are the usual exception).',
      'The compiler needs the whole definition wherever it instantiates, which is why templates live in headers. A definition hidden in a `.cpp` file compiles there and then fails at link time for other files, unless that file explicitly instantiates every argument set it has to serve. Identical instantiations in many translation units are merged by the linker, provided the definitions follow the one-definition rule. A full specialization is no longer a template, so a function specialization defined in a header needs `inline`.',
      'Templates are checked in two phases. At the definition, the compiler parses the body and binds the names that don\'t depend on the parameters. At instantiation, it resolves the dependent ones.'
    ],
    table: {
      head: ['Parameter', 'Argument', 'Deduced', 'Note'],
      rows: [
        ['`T x`', '`const int&` or `int[3]`', '`int` or `int*`', 'decays: drops reference and top-level `const`'],
        ['`T& x`', '`const int` lvalue', '`const int`', 'binds lvalues, unless `T` comes out `const`'],
        ['`const T& x`', 'any `int`', '`int`', 'binds to everything'],
        ['`T&& x`', '`int` lvalue', '`int&`', 'forwarding reference, see the value categories section'],
        ['`T&& x`', '`int` rvalue', '`int`', 'the parameter is `int&&`'],
        ['`T x`', '`{1, 2}`', 'fails', 'a braced list has no type, although `auto x = {1, 2}` gives `std::initializer_list<int>`']
      ]
    },
    after: [
      'CTAD (C++17) deduces class arguments from a constructor call, using implicit and user-written deduction guides. It is all or nothing: you can\'t give some arguments and have the rest deduced. C++20 extends it to aggregates and alias templates, though compiler support for the alias form arrived late. Watch `std::vector v{other}`: when `other` is a vector, this copies it rather than making a vector of vectors.',
      'Function templates can be fully specialized but not partially: overload them instead, or delegate to a class template that can be partially specialized. A specialization must be declared before the first use that would otherwise instantiate the primary template, or the program is ill-formed with no diagnostic required.'
    ]
  }, {
    id: 'variadic',
    short: 'Variadics',
    title: 'Variadic templates and folds',
    intro: [
      'A parameter pack stands for zero or more arguments. You can count it with `sizeof...`, expand a pattern over it with `...`, or fold an operator across it. Before C++17 packs were processed by recursion with a base-case overload. Folds replace most of that, compile faster and read better.',
      'Perfect forwarding of a pack is what factories and `emplace` functions do: `Args&&... args` accepts anything, and `std::forward<Args>(args)...` passes each argument on as it came. Forwarding has known gaps: a braced list can\'t be deduced, `0` and `NULL` arrive as integers rather than null pointers, and bit-fields and overloaded function names can\'t be passed. Forward each argument only once, since the first use may move from it.'
    ],
    table: {
      head: ['Fold', 'Expands to', 'Empty pack'],
      rows: [
        ['`(... op xs)`', '`((x1 op x2) op x3)`', 'error, except `&&`, `||` and `,`'],
        ['`(xs op ...)`', '`(x1 op (x2 op x3))`', 'error, except `&&`, `||` and `,`'],
        ['`(init op ... op xs)`', '`(((init op x1) op x2) op x3)`', '`init`'],
        ['`(xs op ... op init)`', '`(x1 op (x2 op (x3 op init)))`', '`init`']
      ]
    },
    after: [
      'For an empty pack, a unary `&&` fold is `true`, a unary `||` fold is `false`, and a unary comma fold is `void()`. The factory below uses `new T(...)` with parentheses, as `std::make_unique` does. So `makeOwned<std::vector<int>>(3, 7)` makes three sevens, not the two-element list that braces would give.'
    ]
  }, {
    id: 'constraints',
    short: 'Concepts and SFINAE',
    title: 'Constraining templates',
    intro: [
      'An unconstrained template accepts any type and fails somewhere inside its body, often with a long error. Constraints move the requirement into the signature: the error names the unmet requirement, and overload resolution can use it.',
      'SFINAE (substitution failure is not an error) was the pre-C++20 tool. It applies only to the immediate context of the signature. An error inside the body, or inside something instantiated on the way, is a hard error. Concepts express the same thing directly and are the default in C++20 code.',
      'A concept checks syntax, not meaning: a type can satisfy `std::totally_ordered` and still have an inconsistent `<`. Constraints also check only the caller\'s side. The body can use operations the concept never asked for, and you find out at instantiation.'
    ],
    table: {
      head: ['Tool', 'Use it for', 'Limit'],
      rows: [
        ['Concept or `requires` clause', 'which types may call, and choosing an overload', 'needs C++20'],
        ['`if constexpr`', 'small differences inside one function', 'does not remove the function from overload resolution'],
        ['Tag dispatch or overloading', 'separate implementations for known categories', 'extra helper functions'],
        ['`std::enable_if`', 'maintaining pre-C++20 code', 'noisy, and the conditions must be mutually exclusive by hand'],
        ['`static_assert`', 'a clear message for a type you never support', 'the overload is still selected']
      ]
    },
    after: [
      'Subsumption compares named concepts after breaking `&&` and `||` apart. Two identical expressions written separately, such as `std::is_arithmetic_v<T>` in two `requires` clauses, are different constraints, so neither overload is more constrained and the call is ambiguous. Name the shared part as a concept.',
      'A discarded `if constexpr` branch must still be valid for some instantiation. A plain `static_assert(false)` there was ill-formed under the original C++20 wording. P2593, adopted for C++23 as a defect report, allows it in recent compilers. The portable idiom is a condition that depends on `T`.',
      '`requires requires` is not a typo: the first word starts a clause and the second an expression. It usually means the constraint deserves a name.'
    ]
  }, {
    id: 'meta',
    short: 'Compile time',
    title: 'Compile-time programming and static polymorphism',
    intro: [
      'Modern C++ computes at compile time with ordinary-looking functions rather than recursive class templates. Constant evaluation also rejects undefined behavior that it reaches, such as signed overflow or an out-of-bounds read, with a compile error.',
      '`constexpr` on a function permits compile-time evaluation but doesn\'t force it: a call with constant arguments in an ordinary initializer may still run at run time. Force it by storing the result in a `constexpr` variable, or make the function `consteval`. `constinit` is different: it guarantees that a static or thread-local variable is initialized statically, without making it `const`, which avoids the static initialization order problem for that variable.',
      'Templates also give compile-time polymorphism. CRTP lets a base class use its derived class without virtual calls, and type erasure goes the other way, turning a compile-time set of types into one run-time type. A worked type erasure example is under Design patterns.'
    ],
    table: {
      head: ['Keyword', 'Applies to', 'Guarantee'],
      rows: [
        ['`const`', 'objects', 'not modified through this name; the value may be computed at run time'],
        ['`constexpr`', 'variables', 'constant initializer, and `const`'],
        ['`constexpr`', 'functions', 'usable at compile time, also callable at run time'],
        ['`consteval`', 'functions', 'every call produces a compile-time constant'],
        ['`constinit`', 'static and thread-local variables', 'static initialization; the variable stays mutable']
      ]
    },
    after: [
      'Templates cost build time and binary size: every argument set is instantiated, optimized and, in debug builds, emitted with long symbol names. The remedies are to factor type-independent code out, to use `extern template` for common arguments, to keep heavy headers out of other headers, and to erase the type where a virtual call is cheap enough. Measure first: clang\'s `-ftime-trace` shows where compile time goes. `extern template` does not stop inline functions from being instantiated for inlining, so it saves less for small ones.',
      'C++23 adds explicit object parameters (“deducing this”), which cover many uses of CRTP with less ceremony, and `if consteval`.'
    ]
  }],
  qa: [
    ['Why must a template definition usually be in a header?', 'Instantiation needs the full definition in the translation unit that uses it. The alternative is to explicitly instantiate the supported arguments in one `.cpp` file, optionally with `extern template` in the header. Any other argument then fails at link time.'],
    ['Why is specializing a function template often surprising?', 'Specializations take no part in overload resolution. The compiler first picks among the primary templates and non-template functions, and only then looks for a specialization of the winner. Which primary a specialization belongs to also depends on what was declared before it. Prefer overloading.'],
    ['What is two-phase lookup, and why do you write `this->member` in a derived template?', 'Non-dependent names are bound where the template is defined, dependent ones at instantiation. A dependent base class is not searched for unqualified names, because a later specialization could change its members. `this->` makes the name dependent.'],
    ['How does SFINAE differ from a concept?', 'SFINAE removes a candidate as a side effect of a failed substitution, only in the immediate context. A concept is a named predicate in the signature: it reads directly, gives better errors, and takes part in ordering overloads through subsumption.'],
    ['When would you choose CRTP, virtual functions or type erasure?', 'CRTP when types are known at compile time and you want inlining or a mixin, but different derived classes share no common base type. Virtual functions when you need heterogeneous objects and control the class hierarchy. Type erasure when you need the same without making types inherit from your base, and with value semantics, at the price of boilerplate and often an allocation.'],
    ['What is the difference between `constexpr` and `consteval`?', 'A `constexpr` function can run at compile time or run time, depending on the context. A `consteval` function is an immediate function: every call must be a constant expression, so it never runs at run time.'],
    ['Your templated library made builds slow and binaries large. What do you do?', 'Measure with build traces and symbol sizes. Then hoist code that doesn\'t depend on the parameters into non-template functions, explicitly instantiate common cases, reduce header dependencies, limit the number of distinct argument sets, and replace templates with type erasure or virtual calls on cold paths.'],
    ['Why does a constructor taking `T&&` hijack copying?', 'A constructor template with a forwarding reference deduces `T` as `X&` for a non-const lvalue of its own class `X`, which is a better match than the copy constructor\'s `const X&`. Constrain it, for example with `requires (!std::same_as<std::remove_cvref_t<T>, X>)`.']
  ],
  tips: [
    ['Constrain public templates with concepts.', 'Errors point at the call, and the signature documents the contract.'],
    ['Overload function templates rather than specializing them.', 'Overloads take part in overload resolution; specializations don\'t.']
  ]
};
