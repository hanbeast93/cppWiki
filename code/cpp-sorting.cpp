#include "common.h"

// Sorting algorithms, implemented and checked against std::sort.

//@ sortquad 1| Insertion sort
//: Grow a sorted prefix: take the next element and shift larger ones right until it fits. On nearly sorted input it does almost no work, which is why library sorts use it for small ranges. Moving only past strictly larger elements keeps it stable.
template <class T, class Less = std::less<>>
void insertionSort(std::vector<T>& v, Less less = {}) {
  for (std::size_t i = 1; i < v.size(); ++i) {
    T x = std::move(v[i]);
    std::size_t j = i;
    for (; j > 0 && less(x, v[j - 1]); --j) v[j] = std::move(v[j - 1]);
    v[j] = std::move(x);
  }
}
//@ end

//@ sortquad 2| Selection sort
//: Find the smallest remaining element and swap it into place. It always makes O(n²) comparisons but at most n - 1 swaps. The long-range swap can reorder equal elements, so it isn't stable.
void selectionSort(std::vector<int>& v) {
  for (std::size_t i = 0; i + 1 < v.size(); ++i) {
    std::size_t smallest = i;
    for (std::size_t j = i + 1; j < v.size(); ++j)
      if (v[j] < v[smallest]) smallest = j;
    std::swap(v[i], v[smallest]);
  }
}
//@ end

//@ sortquad 3| Bubble sort
//: Swap neighbors that are out of order, so the largest element moves to the end on each pass. Stopping after a pass with no swap gives O(n) on sorted input. Know it, but prefer insertion sort.
void bubbleSort(std::vector<int>& v) {
  for (std::size_t end = v.size(); end > 1; --end) {
    bool swapped = false;
    for (std::size_t i = 1; i < end; ++i)
      if (v[i] < v[i - 1]) {
        std::swap(v[i], v[i - 1]);
        swapped = true;
      }
    if (!swapped) return;
  }
}
//@ end

//@ sortfast 1| Merge sort
//: Sort each half, then merge them. The work is O(n log n) on every input. One buffer is allocated once and shared by all the calls. Taking from the left half on a tie is what makes it stable.
template <class T, class Less>
void mergeRange(std::vector<T>& v, std::vector<T>& buf, std::size_t lo, std::size_t hi, Less less) {
  if (hi - lo < 2) return;  // [lo, hi) holds 0 or 1 element
  const std::size_t mid = lo + (hi - lo) / 2;
  mergeRange(v, buf, lo, mid, less);
  mergeRange(v, buf, mid, hi, less);
  std::size_t a = lo, b = mid, out = lo;
  while (a < mid && b < hi) buf[out++] = less(v[b], v[a]) ? v[b++] : v[a++];
  while (a < mid) buf[out++] = v[a++];
  while (b < hi) buf[out++] = v[b++];
  for (std::size_t i = lo; i < hi; ++i) v[i] = std::move(buf[i]);
}

template <class T, class Less = std::less<>>
void mergeSort(std::vector<T>& v, Less less = {}) {
  std::vector<T> buf(v);
  mergeRange(v, buf, 0, v.size(), less);
}
//@ end

//@ sortfast 2| Quicksort with three-way partitioning
//: Pick a random pivot, split into smaller, equal and larger, then sort the outer two parts. The random pivot makes the O(n²) case very unlikely on any particular input, including sorted input. The equal block is never visited again, so many duplicates make it faster. This split is also the answer to Sort Colors.
//: Recursing into the smaller side and looping on the larger one limits the stack to O(log n).
void quickRange(std::vector<int>& v, std::size_t lo, std::size_t hi, std::mt19937& gen) {
  while (hi - lo > 1) {
    const int pivot = v[std::uniform_int_distribution<std::size_t>(lo, hi - 1)(gen)];
    std::size_t lt = lo, i = lo, gt = hi;  // [lo,lt) < pivot, [lt,i) == pivot, [gt,hi) > pivot
    while (i < gt) {
      if (v[i] < pivot) std::swap(v[lt++], v[i++]);
      else if (pivot < v[i]) std::swap(v[i], v[--gt]);
      else ++i;
    }
    if (lt - lo < hi - gt) {
      quickRange(v, lo, lt, gen);
      lo = gt;
    } else {
      quickRange(v, gt, hi, gen);
      hi = lt;
    }
  }
}

void quickSort(std::vector<int>& v) {
  std::mt19937 gen(std::random_device{}());
  quickRange(v, 0, v.size(), gen);
}
//@ end

//@ sortfast 3| Heapsort
//: Turn the array into a max-heap, then swap the largest element to the end and repair the smaller heap. It guarantees O(n log n) with O(1) extra memory, but it jumps around the array, so it is usually slower than quicksort in practice.
void siftDown(std::vector<int>& v, std::size_t i, std::size_t size) {
  while (2 * i + 1 < size) {
    std::size_t child = 2 * i + 1;
    if (child + 1 < size && v[child] < v[child + 1]) ++child;
    if (v[i] >= v[child]) return;
    std::swap(v[i], v[child]);
    i = child;
  }
}

void heapSort(std::vector<int>& v) {
  for (std::size_t i = v.size() / 2; i-- > 0;) siftDown(v, i, v.size());  // O(n) build
  for (std::size_t end = v.size(); end > 1; --end) {
    std::swap(v[0], v[end - 1]);
    siftDown(v, 0, end - 1);
  }
}
//@ end

//@ sortlinear 1| Counting sort
//: For keys in a small range `[0, k)`. Count each key, turn the counts into starting positions, then place each record. Walking the input in order makes it stable.
struct Task {
  int priority;  // must be in [0, k)
  int id;
};

std::vector<Task> countingSort(const std::vector<Task>& in, int k) {
  std::vector<std::size_t> start(static_cast<std::size_t>(k) + 1, 0);
  for (const Task& t : in) ++start[static_cast<std::size_t>(t.priority) + 1];
  for (std::size_t i = 1; i < start.size(); ++i) start[i] += start[i - 1];
  std::vector<Task> out(in.size());
  for (const Task& t : in) out[start[static_cast<std::size_t>(t.priority)]++] = t;
  return out;
}
//@ end

//@ sortlinear 2| Radix sort for 32-bit integers
//: A stable counting pass on each byte, lowest byte first. That is four passes of O(n + 256). Flipping the sign bit makes negative numbers order before positive ones.
void radixSort(std::vector<std::int32_t>& v) {
  std::vector<std::int32_t> buf(v.size());
  for (int shift = 0; shift < 32; shift += 8) {
    const auto digit = [shift](std::int32_t x) {
      return ((static_cast<std::uint32_t>(x) ^ 0x80000000u) >> shift) & 0xFFu;
    };
    std::array<std::size_t, 257> start{};
    for (std::int32_t x : v) ++start[digit(x) + 1];
    for (std::size_t i = 1; i < start.size(); ++i) start[i] += start[i - 1];
    for (std::int32_t x : v) buf[start[digit(x)]++] = x;
    v.swap(buf);
  }
}
//@ end

//@ sortlinear 3| Bucket sort
//: For values spread evenly over a known range, here `[0, 1)`. Drop each value into one of n buckets, sort each small bucket, and join them. If the values bunch up in one bucket, the cost is that of the sort used inside it.
void bucketSort(std::vector<double>& v) {
  const std::size_t n = v.size();
  std::vector<std::vector<double>> buckets(n);
  for (double x : v) buckets[static_cast<std::size_t>(x * static_cast<double>(n))].push_back(x);
  v.clear();
  for (auto& b : buckets) {
    std::sort(b.begin(), b.end());
    v.insert(v.end(), b.begin(), b.end());
  }
}
//@ end

int main() {
  std::mt19937 gen(7);
  std::uniform_int_distribution<int> size(0, 200), narrow(-5, 5);
  std::uniform_int_distribution<std::int32_t> wide(std::numeric_limits<std::int32_t>::min(),
                                                   std::numeric_limits<std::int32_t>::max());
  for (int trial = 0; trial < 400; ++trial) {
    std::vector<int> in(static_cast<std::size_t>(size(gen)));
    for (int& x : in) x = trial % 2 ? narrow(gen) : wide(gen);
    if (trial % 5 == 0) std::sort(in.begin(), in.end());
    if (trial % 7 == 0) std::sort(in.rbegin(), in.rend());
    std::vector<int> want = in;
    std::sort(want.begin(), want.end());
    const auto check = [&](auto sorter) {
      std::vector<int> got = in;
      sorter(got);
      assert(got == want);
    };
    check([](auto& v) { insertionSort(v); });
    check(selectionSort);
    check(bubbleSort);
    check([](auto& v) { mergeSort(v); });
    check(quickSort);
    check(heapSort);
    check(radixSort);

    std::vector<double> d(in.size());
    for (double& x : d) x = std::uniform_real_distribution<double>(0.0, 1.0)(gen);
    std::vector<double> dWant = d;
    std::sort(dWant.begin(), dWant.end());
    bucketSort(d);
    assert(d == dWant);
  }
  std::vector<std::int32_t> edges{0, -1, std::numeric_limits<std::int32_t>::max(), 1,
                                  std::numeric_limits<std::int32_t>::min()};
  radixSort(edges);
  assert(std::is_sorted(edges.begin(), edges.end()));

//@ sortcmp 1| What stability means
  //: Sort by one key only. A stable sort keeps records with equal keys in the order they arrived, so `b` stays ahead of `d`, and `a` ahead of `c`.
  std::vector<std::pair<int, char>> jobs{{2, 'a'}, {1, 'b'}, {2, 'c'}, {1, 'd'}};
  std::ranges::stable_sort(jobs, {}, &std::pair<int, char>::first);
  // jobs: (1,b) (1,d) (2,a) (2,c)
//@ end
  assert((jobs == std::vector<std::pair<int, char>>{{1, 'b'}, {1, 'd'}, {2, 'a'}, {2, 'c'}}));

  const auto byKey = [](const std::pair<int, char>& a, const std::pair<int, char>& b) { return a.first < b.first; };
  for (int trial = 0; trial < 100; ++trial) {
    std::vector<std::pair<int, char>> in(static_cast<std::size_t>(size(gen)));
    std::vector<Task> tasks;
    for (std::size_t i = 0; i < in.size(); ++i) {
      in[i] = {narrow(gen), static_cast<char>(i % 100)};
      tasks.push_back({in[i].first + 5, static_cast<int>(i)});
    }
    auto want = in, a = in, b = in;
    std::stable_sort(want.begin(), want.end(), byKey);
    insertionSort(a, byKey);
    mergeSort(b, byKey);
    assert(a == want && b == want);
    const std::vector<Task> out = countingSort(tasks, 11);
    for (std::size_t i = 1; i < out.size(); ++i)
      assert(std::pair(out[i - 1].priority, out[i - 1].id) < std::pair(out[i].priority, out[i].id));
  }

//@ sortlib 1| Choosing the standard algorithm
  //: Ask for only as much order as you need. Each call here does less work than sorting everything.
  std::vector<int> v{7, 2, 9, 4, 1, 8};
  std::nth_element(v.begin(), v.begin() + 2, v.end());  // v[2] is the 3rd smallest: 4
  const int third = v[2];
  std::partial_sort(v.begin(), v.begin() + 3, v.end());  // front is 1 2 4
  std::sort(v.begin(), v.end(), std::greater<>{});       // 9 8 7 4 2 1
//@ end
  assert(third == 4 && (v == std::vector<int>{9, 8, 7, 4, 2, 1}));
}
