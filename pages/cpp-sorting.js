module.exports = {
  sections: [
    {
      id: 'sortcmp', short: 'Comparison', title: 'Sorting algorithms compared',
      intro: [
        'Four questions separate sorting algorithms. What is the worst case, not only the average? How much extra memory is needed? Is it stable, so that equal keys keep their order? Is it adaptive, so that nearly sorted input is cheaper?',
        'A sort that only compares elements needs at least on the order of n log n comparisons in the worst case. The linear-time sorts get around this by using the key itself as an index, which works only for some kinds of key.'
      ],
      table: { head: ['Algorithm', 'Best', 'Average', 'Worst', 'Extra space', 'Stable', 'Use it when'], rows: [
        ['Insertion', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'yes', 'small or nearly sorted input'],
        ['Selection', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'no', 'swaps are very expensive'],
        ['Bubble', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'yes', 'teaching only'],
        ['Merge', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'yes', 'stability, linked lists, data on disk'],
        ['Quicksort', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'no', 'general in-memory sorting'],
        ['Heapsort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'no', 'worst-case bound with no extra memory'],
        ['Introsort (`std::sort`)', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(log n)', 'no', 'the default in C++'],
        ['Counting', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'yes', 'integer keys in a small range k'],
        ['Radix (LSD)', 'O(d(n + b))', 'O(d(n + b))', 'O(d(n + b))', 'O(n + b)', 'yes', 'many fixed-width keys'],
        ['Bucket', 'O(n + k)', 'O(n + k)', 'O(n²) or O(n log n)', 'O(n + k)', 'if the inner sort is', 'evenly spread values']
      ] },
      after: ['Here n is the number of elements, k the number of distinct key values or buckets, d the number of digits and b the number of values a digit can take. The best case for heapsort assumes distinct keys. The bounds are for the versions shown below; the bucket sort worst case depends on the sort used inside each bucket.'],
      see: ['intervals', 'two-pointers', 'heap']
    },
    {
      id: 'sortquad', short: 'Simple sorts', title: 'Quadratic sorts: insertion, selection, bubble',
      intro: ['These are short and use no extra memory. Only insertion sort earns a place in real code, for small or nearly sorted ranges: its running time is proportional to n plus the number of out-of-order pairs.']
    },
    {
      id: 'sortfast', short: 'n log n sorts', title: 'Merge sort, quicksort and heapsort',
      intro: ['These are the three to be able to write from memory and compare. Merge sort gives stability and a guaranteed bound at the price of memory. Quicksort is usually the fastest on arrays because it scans memory in order, but has a bad worst case. Heapsort has the guarantee without the memory, but poor locality.']
    },
    {
      id: 'sortlinear', short: 'Linear sorts', title: 'Counting, radix and bucket sort',
      intro: ['These don’t compare elements against each other to place them (bucket sort still compares inside a bucket), so the n log n limit doesn’t apply. Check the conditions first: a key range much larger than n makes counting sort waste time and memory.'],
      see: ['arrays-hashing']
    },
    {
      id: 'sortlib', short: 'In the library', title: 'Sorting with the standard library',
      intro: [
        'In production code, and in interviews unless asked otherwise, call the library. `std::sort` is typically an introsort: quicksort that switches to heapsort when the recursion gets too deep, with insertion sort for small ranges. The standard guarantees its O(n log n) comparisons, not the method.',
        'The comparator must be a strict weak ordering. Passing `<=` is undefined behavior. NaN values in floating-point data break the ordering too.'
      ],
      table: { head: ['Call', 'Gives', 'Cost', 'Stable'], rows: [
        ['`std::sort`', 'everything in order', 'O(n log n)', 'no'],
        ['`std::stable_sort`', 'order, keeping ties', 'O(n log n), or O(n log² n) without extra memory', 'yes'],
        ['`std::partial_sort`', 'the k smallest, in order', 'O(n log k)', 'no'],
        ['`std::nth_element`', 'the element for position k, smaller ones before it', 'O(n) on average', 'no'],
        ['`std::list::sort`', 'a sorted linked list', 'O(n log n)', 'yes']
      ] }
    }
  ],
  qa: [
    ['Why is quicksort often faster than heapsort and merge sort, despite its worse worst case?', 'It works in place and scans contiguous memory, so it uses the cache well. Heapsort jumps between distant indices, and merge sort copies through a buffer.'],
    ['When would you pick a stable sort?', 'When records with equal keys carry an order worth keeping, such as sorting by a second key and then by the first, or keeping sensor readings with the same timestamp in arrival order.'],
    ['How would you sort data that doesn’t fit in memory?', 'External merge sort: sort chunks that fit, write each to disk, then merge them with a min-heap holding one element per chunk.']
  ]
};
