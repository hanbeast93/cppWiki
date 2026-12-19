module.exports = {
  sections: [
    {
      id: 'patterns', short: 'Design patterns', title: 'Design patterns in modern C++',
      intro: [
        'A design pattern is a named answer to a recurring design problem. Many of the classic object-oriented forms shrink in modern C++: lambdas replace one-method class hierarchies, `std::variant` replaces some visitors, and smart pointers make ownership between the participants explicit. Interviewers for senior roles care less about the diagram than about the trade-off: which type set is open, who owns whom, what happens across threads, and what it costs.',
        'Reach for a pattern when you can name the change it protects you from. An interface with one implementation and no test fake is only indirection. In real-time code, also check where each form allocates: `std::function` and type erasure may use the heap, while `std::variant` stores its value inline.'
      ],
      table: { head: ['Pattern', 'Problem it solves', 'Modern C++ form'], rows: [
        ['Strategy', 'swap an algorithm without editing its user', 'template parameter, lambda, or `std::function`'],
        ['Observer', 'notify interested parties without knowing them', 'list of `std::weak_ptr` or an RAII subscription token'],
        ['Factory', 'choose the concrete type from run-time data', 'function returning `std::unique_ptr<Base>`'],
        ['Singleton', 'exactly one instance, globally reachable', 'function-local static, or better, one object passed in'],
        ['PIMPL', 'hide members, cut compile dependencies, keep object layout stable', '`std::unique_ptr<Impl>` with out-of-line special members'],
        ['Visitor', 'add operations over a fixed set of types', '`std::variant` with `std::visit`'],
        ['Decorator', 'add behavior around an object, in layers', 'same interface, holding a wrapped object'],
        ['Adapter', 'make an existing interface fit the one you need', 'thin wrapper class or lambda'],
        ['State machine', 'behavior that depends on history, with legal transitions', '`enum class` and one transition function, or `std::variant` of states'],
        ['Type erasure', 'one value type for unrelated types with the same operations', 'private virtual model behind a concrete wrapper']
      ] },
      after: [
        'On Singleton: it hides a dependency, shares mutable state between tests, and its destruction order relative to other statics can bite, for example a destructor that logs through a logger already destroyed. It is defensible for a true process-wide resource with little or no state. Otherwise construct the object near `main` and pass a reference down.'
      ]
    },
    {
      id: 'solid', short: 'SOLID and API design', title: 'SOLID and API design',
      intro: [
        'SOLID is five guidelines for keeping change local. Single responsibility: a class has one reason to change. Open–closed: add behavior by adding code, not by editing working code. Liskov substitution: a derived type honors the base contract, including preconditions, postconditions and errors. Interface segregation: clients don\'t depend on functions they never call. Dependency inversion: high-level policy depends on an abstraction, not on a driver or a database. In C++ the abstraction can be a virtual interface or a template constrained by a concept.',
        'A good C++ API is easy to use correctly and hard to use wrong. Let the type system carry what a comment would otherwise ask for: units, valid ranges, ownership, nullability and mutability. Make `const` mean logically unchanged, and remember that `const` member functions of a shared object are expected to be safe to call concurrently, so a `mutable` cache needs synchronization.',
        'A library shipped as a binary also has an ABI to keep. Adding a data member or a virtual function, reordering members or changing an inline function can break programs built against the old version, even though they would still compile. Use PIMPL or a C interface at such boundaries, and version the interface.'
      ],
      table: { head: ['Smell', 'What it suggests', 'Refactoring'], rows: [
        ['A function with several `bool` or same-typed parameters', 'calls are easy to get wrong', 'strong types, `enum class`, or an options struct'],
        ['The same group of values passed around together', 'a missing type', 'introduce a struct or class'],
        ['A class edited for unrelated reasons', 'several responsibilities', 'split it along the reasons for change'],
        ['A `switch` on a type tag repeated in several places', 'behavior separated from type', 'virtual functions, or one `std::variant` visitor per operation'],
        ['A method that mostly uses another object\'s data', 'it is in the wrong class', 'move the method'],
        ['Calls that must happen in a fixed order, such as `init()` then `run()`', 'the object exists in an invalid state', 'do it in the constructor or a factory'],
        ['Raw pointers with ownership explained in comments', 'ownership not in the types', 'values or `std::unique_ptr`'],
        ['A change that touches many files', 'a leaking abstraction', 'put the decision behind one interface']
      ] },
      after: [
        'Refactor in small steps with tests in place. For legacy code without tests, first pin down current behavior at a seam, an interface or a link-time substitute, and only then change the structure.'
      ]
    },
    {
      id: 'build', short: 'Build and linking', title: 'Compilation, linking and build systems',
      intro: [
        'Linkage, unnamed namespaces and the static initialization order problem are covered under Storage duration, linkage, ADL and the ODR, on the Types and basics tab. This section is about turning those files into a program.',
        'A build has stages. The preprocessor expands `#include` and macros, producing one translation unit per source file. The compiler checks and optimizes each translation unit on its own and writes an object file with machine code and a symbol table. The linker resolves each referenced symbol to a definition and produces an executable or a library. A compile error is about one translation unit; a linker error is about how they fit together.',
        'A static library is an archive of object files, and the linker copies the ones it needs into the program. A shared library is loaded at run time and can be shared between processes and replaced on its own, which is why its ABI matters. It adds load-time work and deployment versioning, and calls across it usually can\'t be inlined.',
        'The one definition rule: a non-inline function or variable that is used has exactly one definition in the program. Classes, templates and inline functions may be defined in several translation units, but the definitions must be identical. Breaking this, often through different macros or compiler flags in different files, needs no diagnostic: the linker may silently keep either copy. Link-time optimization and AddressSanitizer\'s ODR check catch some cases.',
        'ABI compatibility is about compiled code agreeing on object layout, calling convention, name mangling and library types. The C++ standard does not define an ABI; it comes from the platform and toolchain. `extern "C"` turns off C++ name mangling for a function, so C and other languages can link to it. It also means such functions can\'t be overloaded.',
        'C++20 modules replace textual inclusion with a compiled interface: `export module geometry;` declares it and `import geometry;` uses it. Macros don\'t leak out of a named module, and the interface isn\'t re-parsed in every file. The build system has to compile module units in dependency order, and compiler and build-tool support still varies, so check your toolchain before adopting them.'
      ],
      table: { head: ['Linker error', 'Usual cause', 'Fix'], rows: [
        ['Undefined reference, or undefined symbol, for a function', 'declared but never defined, or the object file or library is not linked, or the signature differs', 'define it, or add it to the link'],
        ['Undefined reference to a template instance', 'the template body is in a `.cpp` file', 'move it to the header, or instantiate explicitly'],
        ['Undefined reference to `vtable for X`', 'a non-inline virtual function, often the first one or the destructor, has no definition', 'define every non-pure virtual function'],
        ['Multiple definition, or duplicate symbol', 'a non-inline function or variable defined in a header', 'mark it `inline`, or move it to one source file'],
        ['Undefined symbol for a C function called from C++', 'the declaration lacks C linkage', 'wrap the declarations in `extern "C"`'],
        ['Symbols missing from a static library that is on the command line', 'traditional Unix linkers scan archives left to right', 'put a library after the objects that use it']
      ] },
      after: [
        'CMake generates build files for tools such as Ninja, Make or Visual Studio. A small project is: `cmake_minimum_required(VERSION 3.20)`, `project(robot LANGUAGES CXX)`, `add_library(nav src/planner.cpp)`, `target_include_directories(nav PUBLIC include)`, `target_compile_features(nav PUBLIC cxx_std_20)`, `add_executable(robot src/main.cpp)` and `target_link_libraries(robot PRIVATE nav)`.',
        'Attach settings to targets, not globally. `PRIVATE` applies to the target itself, `INTERFACE` to those that link it, and `PUBLIC` to both. So an include directory needed by your public headers is `PUBLIC`, and one needed only by your `.cpp` files is `PRIVATE`. Use `find_package` for dependencies, `enable_testing()` with `add_test` for tests, and build out of tree with `cmake -S . -B build` then `cmake --build build`.'
      ]
    },
    {
      id: 'std', short: 'C++11 to C++23', title: 'What each standard added',
      intro: [
        'Senior engineers are expected to know which standard a feature needs, because embedded and safety-critical projects are often pinned to an older one by their compiler, certification or coding standard. C++11 was the large change in how the language is written; C++14 polished it; C++17 added vocabulary types; C++20 added concepts, ranges, coroutines and modules.',
        'The table lists highlights, not everything. Compiler and library support for the newest features arrives gradually, so check the toolchain you ship with.'
      ],
      table: { head: ['Standard', 'Language', 'Library'], rows: [
        ['C++11', 'move semantics, lambdas, `auto`, `decltype`, range-for, `nullptr`, `constexpr`, variadic templates, `override` and `final`, `= default` and `= delete`, `enum class`, `noexcept`, `static_assert`, a memory model', '`std::unique_ptr`, `std::shared_ptr`, `std::thread`, `std::mutex`, `std::atomic`, unordered containers, `std::chrono`, `std::function`'],
        ['C++14', 'generic lambdas, init-captures, return type deduction, relaxed `constexpr`, variable templates, binary literals, digit separators', '`std::make_unique`, `std::shared_timed_mutex`, `std::exchange`'],
        ['C++17', 'structured bindings, `if constexpr`, `if` with initializer, class template argument deduction, fold expressions, inline variables, guaranteed copy elision, `[[nodiscard]]`', '`std::optional`, `std::variant`, `std::any`, `std::string_view`, `std::filesystem`, parallel algorithms, `std::scoped_lock`, `std::shared_mutex`, `std::from_chars`'],
        ['C++20', 'concepts, coroutines, modules, `<=>`, `consteval`, `constinit`, designated initializers', 'ranges, `std::span`, `std::format`, `std::jthread` and stop tokens, `std::latch`, `std::barrier`, semaphores, `std::atomic_ref`, `std::erase_if`, `std::source_location`, calendars and time zones'],
        ['C++23', 'explicit object parameter (“deducing this”), `if consteval`, multidimensional `operator[]`', '`std::expected`, `std::print`, `std::mdspan`, `std::flat_map`, `std::generator`, `std::move_only_function`, `std::stacktrace`, `std::ranges::to`, `import std;`']
      ] },
      after: [
        'Migration notes. C++17 removed `std::auto_ptr` and `std::random_shuffle`, and made `noexcept` part of a function\'s type. C++20 removed `std::result_of` (use `std::invoke_result`), changed `u8` literals to `char8_t`, and rewrites `==` with reversed arguments, which can make some old asymmetric comparison operators ambiguous.',
        'Upgrade one step at a time: fix warnings on the old standard first, change the flag, run the full test suite with sanitizers, and rebuild every library that shares an ABI boundary with consistent settings. Modernize code separately from the flag change, for example with the `modernize-*` checks of `clang-tidy`.'
      ]
    }
  ],
  qa: [
    ['Your observer crashes now and then after a component is shut down. Why, and how do you fix it?', 'The subject still holds a pointer or a `this`-capturing callback to a destroyed object. Tie the subscription to lifetime: the subscriber holds an RAII token that unsubscribes in its destructor, or the subject holds `std::weak_ptr` and locks it before each call. With threads, unsubscribing must also wait for, or tolerate, a callback already in progress, and callbacks should run outside the subject\'s lock to avoid deadlock.'],
    ['Why does a PIMPL class with `std::unique_ptr<Impl>` fail to compile if you don\'t declare a destructor?', 'The implicit destructor is generated where the class is used, and there `Impl` is incomplete, so the deleter can\'t delete it. Declare the destructor in the header and define it, even as `= default`, in the source file. Declaring it suppresses the implicit moves, so declare and define those too.'],
    ['When would you choose `std::variant` over virtual functions?', 'When the set of types is closed and known, and operations are added more often than types. Values are stored inline with no allocation, and a missing case is a compile error. Virtual functions fit an open set, such as plugins, where types are added without recompiling the callers. A variant is as large as its largest alternative.'],
    ['What is an ODR violation you could ship without noticing?', 'Two translation units see different definitions of the same class or inline function, for example because a macro such as a debug flag adds a member in one of them. It usually links, and the linker keeps one copy of each inline function, so code may use the wrong layout. Compile everything that shares headers with the same definitions and settings.'],
    ['Why can changing a private member break users of your shared library?', 'Callers compiled the class layout into their code: its size, member offsets and any inline functions. Adding or reordering members changes those, so an old binary with a new library misbehaves without a relink error. Hide the layout behind PIMPL or an opaque handle, or treat it as a new ABI version and rebuild the users.'],
    ['How would you make a function with two `double` parameters hard to call wrongly?', 'Give each quantity its own type with an `explicit` constructor, so swapped or raw arguments don\'t compile. A struct of named fields with designated initializers is a lighter option that documents the call but does less to stop omissions.'],
    ['What problem does type erasure solve that a base class doesn\'t?', 'It gives value semantics and one type to unrelated classes, including ones you can\'t modify, as long as they support the required operations. The inheritance is an implementation detail inside the wrapper. The costs are indirection, a possible heap allocation and more boilerplate.'],
    ['You inherit a large class with no tests and need to change it. How do you start?', 'Find a seam where dependencies can be replaced, add characterization tests that record what it does now, then refactor in small, separately reviewable steps, running the tests and sanitizers each time. Keep behavior changes in different commits from restructuring.']
  ],
  tips: [
    ['Name the pattern only after the problem.', 'Say what varies and who owns what, then name the pattern. Interviewers read a pattern with no stated problem as over-design.']
  ]
};
