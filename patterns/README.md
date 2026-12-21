# Patterns tab content

One file per topic: `patterns/<topic-id>.js`. `build.js` renders it as the **Tips & patterns** tab of that
topic's page. `patterns/arrays-hashing.js` is the model: copy its depth and tone.

```js
module.exports = {
  concept: {                       // the topic explained from zero, shown first
    text: ["2 to 4 short paragraphs"],
    fig: { title: "...", frames: [ ... ] }      // see Diagrams below
  },
  intro: "2 to 3 sentences: what this topic's problems have in common, and what each pattern stores or decides.",
  patterns: [
    {
      name: "Short pattern name",
      idea: "The pattern in plain words, before any detail: what problem shape it solves and the trick, 3 to 5 sentences.",
      fig:  { title: "...", frames: [ ... ] },    // one small worked example; leave out only if a picture adds nothing
      code: "Exact title of a `//@ pattern` region in code/<id>.cpp",   // optional; see rule 4
      when: "How to recognise it: the wording and constraints that point to this pattern, with a few example phrasings.",
      why:  "Why it works and why the naive version is slow. State the invariant or the fact that makes it correct.",
      how:  ["Step 1", "Step 2", "Step 3"],        // 2 to 5 short steps
      watch: "The mistakes that fail interviews: off-by-one, ordering, overflow, duplicates, when NOT to use it.",
      cost: "O(n) time, O(1) space",
      problems: ["slug", "slug"]                  // 2 to 7 problems from the practice list that use this pattern
    }
  ],
  tips: [ ["slug", "slug"], ... ]   // one list per tip in content.js, same order, 1 to 4 slugs each
};
```

## Rules

1. Cover 4 to 7 patterns per topic, including every `//@ pattern` region in `code/<id>.cpp`, and add the
   patterns the topic is really known for even if there is no code for them yet.
2. `problems` and `tips` slugs must exist in `code/practice.json` (any topic). Choose problems that really
   use the pattern. Read each problem's name and note in that file. Prefer a mix of Easy to Hard, and
   include the problems named in `content.js` `practice` for the topic where they fit.
3. Each tip in `content.js` gets the problems where that tip actually matters. If you cannot name a real
   one, pick the closest, but never pad.
4. `code` attaches an existing code region to a pattern. Each `//@ pattern` region must be attached to
   exactly one pattern. Do not edit the `.cpp` files, `content.js` or any other file.
5. Facts must be correct. Check complexities, edge cases and C++ details against the code in
   `code/<id>.cpp`. Do not mention which company asks what; that data is added separately.
6. Tone: informative but clear. Short sentences, concrete examples, no hype. Backticks for code and for
   C++ names (`std::` prefix as elsewhere in the wiki). Backticks must be balanced in every string.
   Plain `-` or commas instead of long dashes where you can, to match the rest of the wiki.
7. Length: `when`, `why` and `watch` are 2 to 4 sentences each. Not bullet lists, not one-liners.

Check your file with `node patterns/check.js <topic-id>` (it does not need the full build).

## Explaining first

The reader is meeting the idea for the first time. `concept.text` and each `idea` use everyday words,
define a term the first time it appears, and use an analogy only when it helps. No invariants, edge cases
or C++ types there; those belong in `why`, `how` and `watch`. Do not repeat `when` or `why` in `idea`.

## Diagrams

A figure is a title and up to 16 frames that the reader steps or plays through (aim for 3 to 9).
Each frame has `say` (one or two sentences, what happens in this step) and `rows`, drawn top to bottom.
Keep the same rows in every frame so the picture doesn't jump. `diagrams.js` draws them and rejects bad input.

States: `hl` (blue, looking at now), `hl2` (amber, second thing), `done` (teal, settled or answer),
`dim` (ruled out). Each is a list of indices (`[row, col]` pairs for grids).

| type | fields |
|---|---|
| `array`, `stack`, `queue` | `v: [..]`, `ptr: {L: 0, R: 4}` (-1 or v.length is allowed), `index: true` to number cells. Stack top and queue back are on the right |
| `set` | `v: ['2 → index 0', ...]`, for hash maps, sets, counts |
| `list` | linked list: `v`, `links: ['>', '<', '-']` (length v.length - 1, optional), `ptr` (-1 and v.length draw a null node) |
| `grid` | `v: [[..], [..]]`, optional `rows` and `cols` header labels |
| `tree` | binary tree, `v` in level order with `null` for a missing child, at most 5 levels, `ptr` |
| `graph` | `nodes: [[x, y, label]]` within 600 x 320 (keep x, y at least 25), `edges: [[a, b, weight?]]`, `directed`, `hlEdges`, `dimEdges`, `ptr` |
| `intervals` | `v: [[start, end, label?]]`, `min`, `max` |
| `text` | `text: 'sum = 9'` for running values |

Every row also takes `label`. Pattern files are JavaScript: build the frames by actually running the
algorithm in a small function and pushing a frame at each step, so the pictures can't disagree with the
algorithm. Use small inputs (about 4 to 9 elements).
