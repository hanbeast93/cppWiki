# C++ reference sections

The C++ reference page is built from `pages.js` (tab groups and core sections, code in
`code/cpp-basics.cpp`) plus one pair of files per area: `pages/cpp-<area>.js` (text) and
`code/cpp-<area>.cpp` (snippets).

```js
module.exports = {
  sections: [{
    id: 'word',                 // unique across all files; also the region kind in the .cpp
    short: 'Short name', title: 'Section title',
    intro: ['paragraph', 'paragraph'],
    table: { head: ['A', 'B'], rows: [['a', 'b']] },   // optional
    after: ['paragraph after the table'],                // optional
    see: ['binary-search']                                // optional DSA topic ids to reference
  }],
  qa: [['Interview question?', 'Answer.']],
  tips: [['Short tip.', 'Why.']]                          // optional
};
```

Text supports `code` in backticks and `[text](https://...)` links.

## Code files

- Start with `#include "common.h"`, then `#include <...>` for any header it lacks. End with `int main()`.
- A region is `//@ <section id> <order>| Title` ... `//@ end`. Lines starting `//: ` are prose shown beside the
  code that follows. Keep other comments short.
- Regions before `int main()` are top-level snippets. Earlier top-level regions are prepended as context
  when a later snippet is compiled. Regions inside `main` are compiled inside a function body, with the
  top-level regions as context, so they can't use locals declared outside the region.
- Put checking `assert`s outside the markers. Every claim in the text that can be tested should be.
- Always write `std::` in full. The page's `#include` list is inferred from those names (`headers.js`).
- C++20 only. Mention C++23 features in prose, not in code.

Check with `node pages/check.js cpp-<area>`, then compile and run:

```bash
clang++ -std=c++20 -Wall -Wextra -fsanitize=address,undefined code/cpp-<area>.cpp -o /tmp/t && /tmp/t
```
