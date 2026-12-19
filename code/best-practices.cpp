#include "common.h"
#include <optional>
//@ names Names that tell you what something is
//: Types and functions use PascalCase. Variables, parameters and struct members use snake_case. Class data members add a trailing underscore, so a member is never mistaken for a local. Constants with a value fixed for the whole program start with `k`.
namespace inventory {

constexpr int kMaxItems = 100;

enum class Status { kOk, kFull };

class Shelf {
 public:
  Status AddItem(std::string_view item_name);
//: Accessors and mutators may use snake_case and match the member they wrap: `count()` and `set_count()`.
  int count() const { return static_cast<int>(items_.size()); }

 private:
  std::vector<std::string> items_;
};

//: A struct is for passive data with no invariants. Its members are public and have no trailing underscore.
struct Delivery {
  std::string supplier;
  int item_count = 0;
};

}  // namespace inventory
//@ end
namespace inventory {
Status Shelf::AddItem(std::string_view item_name) {
  if (count() >= kMaxItems) return Status::kFull;
  items_.emplace_back(item_name);
  return Status::kOk;
}
}  // namespace inventory
//@ classes One-argument constructors are explicit
//: Without `explicit`, a constructor that can take one argument is also an implicit conversion. Then `Reserve(5)` would quietly build a `Seats` from the 5. The guide requires `explicit` here and on conversion operators. Copy and move constructors are exempt, because they don't convert.
class Seats {
 public:
  explicit Seats(int count) : count_(count) {}
  int count() const { return count_; }

 private:
  int count_;
};

int Reserve(const Seats& seats) { return seats.count(); }
// Reserve(5);  // Doesn't compile: the conversion must be written out.
//@ end
//@ classes Say which copy and move operations exist
//: Every class's public interface should make its copy and move behavior obvious. A move-only type declares its moves and deletes its copies. Writing them out costs four lines and spares readers from deducing the rules for implicit members.
class Connection {
 public:
  explicit Connection(std::string host) : host_(std::move(host)) {}

  Connection(const Connection&) = delete;
  Connection& operator=(const Connection&) = delete;
  Connection(Connection&&) = default;
  Connection& operator=(Connection&&) = default;

  const std::string& host() const { return host_; }

 private:
  std::string host_;
};
//@ end
//@ classes Overrides say override
//: Mark every override with exactly one of `override` or `final`, and don't repeat `virtual`. If the base signature changes, the derived function then fails to compile instead of silently becoming a new, unrelated function.
class Shape {
 public:
  virtual ~Shape() = default;
  virtual double Area() const = 0;
};

class Square final : public Shape {
 public:
  explicit Square(double side) : side_(side) {}
  double Area() const override { return side_ * side_; }

 private:
  double side_;
};
//@ end
//@ functions Return values, not output parameters
//: Return results by value. It reads better, and copy elision usually makes it as fast as filling an output parameter. Several results go in a struct with named fields, not a `std::pair`, whose `.first` and `.second` say nothing.
struct MinMax {
  int low;
  int high;
};

MinMax FindRange(const std::vector<int>& values) {
  auto [low, high] = std::minmax_element(values.begin(), values.end());
  return {*low, *high};
}
//: A result that may be missing is a `std::optional`. Plain inputs are values or `const&`. An optional input that would otherwise be a reference becomes a `const` pointer that may be null. Use a non-const reference only for an in-out parameter.
std::optional<int> FindIndex(const std::vector<int>& values, int target) {
  for (int i = 0; i < static_cast<int>(values.size()); ++i) {
    if (values[i] == target) return i;
  }
  return std::nullopt;
}
//@ end
//@ owner Make ownership visible in the signature
//: Prefer single ownership with `std::unique_ptr`. A factory returns one, and a function that takes ownership accepts one by value, so the caller must write `std::move`. Shared ownership needs a strong reason. When it is used for an immutable object shared to avoid copies, the guide suggests `std::shared_ptr<const T>`.
class Report {
 public:
  explicit Report(std::string title) : title_(std::move(title)) {}
  const std::string& title() const { return title_; }

 private:
  std::string title_;
};

std::unique_ptr<Report> MakeReport(std::string title) {
  return std::make_unique<Report>(std::move(title));
}

void Archive(std::unique_ptr<Report> report,
             std::vector<std::unique_ptr<Report>>& archive) {
  archive.push_back(std::move(report));
}
//@ end
//@ errors Errors without exceptions
//: Google's code doesn't use exceptions. With so much existing code that isn't exception-safe, adding them would be risky, though the guide grants that they have real benefits in new projects. Errors travel as return values instead. In the standard library alone, `std::optional` signals “no value”. Google's code uses `absl::Status` and `absl::StatusOr<T>` when a reason is needed.
enum class ParseError { kEmpty, kNotADigit, kOverflow };

struct ParseResult {
  int value = 0;
  std::optional<ParseError> error;
};

ParseResult ParseDigits(std::string_view text) {
  if (text.empty()) return {0, ParseError::kEmpty};
  int value = 0;
  for (char c : text) {
    if (c < '0' || c > '9') return {0, ParseError::kNotADigit};
    if (value > (std::numeric_limits<int>::max() - (c - '0')) / 10) {
      return {0, ParseError::kOverflow};
    }
    value = value * 10 + (c - '0');
  }
  return {value, std::nullopt};
}
//@ end
//@ casts Casts that say what they do
//: Avoid C-style casts like `(int)x`. They can silently do any of several conversions. Brace initialization such as `int64_t{x}` converts arithmetic types, and refuses to compile if the conversion could lose information. `static_cast` is for value conversions that may narrow, where you accept the loss.
inline int64_t Widen(int x) { return int64_t{x}; }
inline int Truncate(double d) { return static_cast<int>(d); }
// int64_t bad{2.5};  // Doesn't compile: double to int64_t narrows.
//@ end
//@ psstyles Code written to pass the usual rules
//: A small controller written the way MISRA C++, AUTOSAR C++14 and CERT ask for. The comments name the habit, not a rule number. Constants are `constexpr` and fixed-width. The enum is scoped, so its names can't leak or convert to `int`.
namespace planning {

constexpr std::int32_t kMaxWaypoints{64};

enum class Mode : std::uint8_t { kIdle, kFollowing };

//: An interface owns nothing and has a virtual destructor. All five special members are declared, here deleted, so nobody can slice it or copy it by accident.
class Controller {
 public:
  Controller() = default;
  virtual ~Controller() = default;
  Controller(const Controller&) = delete;
  Controller& operator=(const Controller&) = delete;
  Controller(Controller&&) = delete;
  Controller& operator=(Controller&&) = delete;

  virtual double Command(double error) const = 0;
};

//: `explicit` stops a stray `double` from becoming a controller. `override` and `final` say exactly one thing about each function. Immutable data is `const`. Initialization uses braces, which reject narrowing.
class ProportionalController final : public Controller {
 public:
  explicit ProportionalController(double gain) : gain_{gain} {}
  double Command(double error) const override { return gain_ * error; }
  Mode mode() const { return mode_; }

 private:
  const double gain_;
  Mode mode_{Mode::kIdle};
};

//: Conversions are written out with `static_cast` and clamped first, so the result can't leave the range. No C-style casts, no `goto`, no recursion, and no heap allocation anywhere.
inline std::int32_t ToWaypointIndex(double progress) {
  const double last{static_cast<double>(kMaxWaypoints - 1)};
  const double scaled{std::clamp(progress * last, 0.0, last)};
  return static_cast<std::int32_t>(scaled);
}

}  // namespace planning
//@ end
//@ cmapi Documenting an interface
//: A comment on a declaration is the contract. It names the units and the frame, which a type can't say, then the preconditions the caller must meet, and then what comes back. The tags are Doxygen's, which many safety-critical teams use because tools can turn them into reference pages.
struct Point2 {
  double x;
  double y;
};

/// @brief Shortest distance from a point to a line segment.
///
/// @param p  Query point, in the map frame, in meters.
/// @param a  First end of the segment, same frame and unit.
/// @param b  Second end of the segment. May equal @p a, which makes the
///           segment a single point.
/// @return   Distance in meters, never negative.
/// @note     O(1), no allocation, never throws.
inline double DistanceToSegment(Point2 p, Point2 a, Point2 b) {
  const double dx{b.x - a.x};
  const double dy{b.y - a.y};
  const double length_sq{dx * dx + dy * dy};
//: Implementation comments explain why a line exists, not what it does. This one covers the case that would otherwise divide by zero.
  // A zero-length segment has no direction, so project onto its only point.
  const double t{length_sq == 0.0
                     ? 0.0
                     : std::clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / length_sq, 0.0, 1.0)};
  return std::hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
//@ end
//@ cmwhy2 Comments that carry an invariant
//: In interview code, the most useful comment states the invariant: the fact that is true at the top of every loop pass. It is the proof of correctness in one line, and it is what the interviewer wants to hear. Put the complexity and the one assumption you made next to the signature.
// Returns the first index whose value is >= target, or size() if none is.
// Assumes `sorted` is in non-decreasing order. O(log n), no allocation.
inline std::size_t FirstAtLeast(const std::vector<int>& sorted, int target) {
  std::size_t lo = 0;
  std::size_t hi = sorted.size();
  // Invariant: sorted[i] < target for all i < lo, and >= target for all i >= hi.
  while (lo < hi) {
    const std::size_t mid = lo + (hi - lo) / 2;  // not (lo + hi) / 2: can't overflow
    if (sorted[mid] < target) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}
//: Compare what a comment should not do. It repeats the code, and it will be wrong the day someone changes the code and not the comment.
inline int Increment(int count) {
  // Bad: add one to count.
  return count + 1;
}
//@ end
//@ cgcode Following the Core Guidelines
//: The unsafe version passes a pointer and a count that can disagree, returns a sentinel that callers forget to check, and doesn't say what the `double` measures.
// double nearest(const double* d, int n);            // -1 means "no data"
//: The better version takes a `std::span`, so the size can't be wrong (I.13). It returns a `std::optional`, so the empty case can't be ignored by accident. A small type names the unit (I.4).
struct Meters {
  double value;
};

[[nodiscard]] std::optional<Meters> Nearest(std::span<const Meters> ranges) {
  if (ranges.empty()) return std::nullopt;
  const auto it = std::ranges::min_element(ranges, {}, &Meters::value);
  return *it;
}
//@ end
//@ tltest Checking a fast solution against a brute-force one
//: The fast version is what you ship. The brute-force version is obviously correct and only the test uses it. Running both on many small random inputs, with a fixed seed so that a failure can be repeated, finds edge cases you wouldn't think to write down.
int MaxSubarrayFast(const std::vector<int>& v) {
  int best = v.at(0), here = v.at(0);
  for (std::size_t i = 1; i < v.size(); ++i) {
    here = std::max(v[i], here + v[i]);
    best = std::max(best, here);
  }
  return best;
}

int MaxSubarraySlow(const std::vector<int>& v) {
  int best = v.at(0);
  for (std::size_t i = 0; i < v.size(); ++i) {
    int sum = 0;
    for (std::size_t j = i; j < v.size(); ++j) best = std::max(best, sum += v[j]);
  }
  return best;
}

bool AgreeOnRandomInputs(int trials) {
  std::mt19937 gen(42);  // fixed seed: failures are reproducible
  std::uniform_int_distribution<int> size(1, 8), value(-5, 5);
  for (int t = 0; t < trials; ++t) {
    std::vector<int> v(static_cast<std::size_t>(size(gen)));
    for (int& x : v) x = value(gen);
    if (MaxSubarrayFast(v) != MaxSubarraySlow(v)) return false;
  }
  return true;
}
//@ end
int main() {
  inventory::Shelf shelf; assert(shelf.AddItem("pen") == inventory::Status::kOk && shelf.count() == 1); inventory::Delivery d{"acme", 3}; assert(d.item_count == 3);
  assert(Reserve(Seats(5)) == 5); static_assert(!std::is_convertible_v<int, Seats>);
  { Connection a("db"); Connection b(std::move(a)); assert(b.host() == "db"); static_assert(!std::is_copy_constructible_v<Connection> && std::is_move_constructible_v<Connection>); }
  { std::unique_ptr<Shape> s = std::make_unique<Square>(3); assert(s->Area() == 9); }
  { auto r = FindRange({4, 1, 9}); assert(r.low == 1 && r.high == 9); assert(FindIndex({4, 1}, 1) == 1 && !FindIndex({4}, 2)); }
  { std::vector<std::unique_ptr<Report>> arc; auto r = MakeReport("q3"); Archive(std::move(r), arc); assert(!r && arc[0]->title() == "q3"); }
  assert(ParseDigits("42").value == 42 && !ParseDigits("42").error && ParseDigits("").error == ParseError::kEmpty && ParseDigits("4x").error == ParseError::kNotADigit && ParseDigits("99999999999").error == ParseError::kOverflow && ParseDigits("2147483647").value == 2147483647);
  assert(Widen(7) == 7 && Truncate(2.9) == 2);
  {
//@ locals Narrow scope, initialized at once
//: Declare a variable where it is first needed, and give it its value in the declaration. A variable needed only by an `if`, `while` or `for` belongs in that statement, so its scope ends with the statement.
std::vector<int> scores = {70, 85, 92};
std::map<std::string, int> ages = {{"ann", 30}};
if (auto it = ages.find("ann"); it != ages.end()) {
  ++it->second;
}
//: Use `auto` where the type is obvious or adds nothing, as with iterators and `std::make_unique`. Write the type when it helps the reader, for example to show that a result is a `double` and not an `int`.
auto best = std::max_element(scores.begin(), scores.end());
double average =
    std::accumulate(scores.begin(), scores.end(), 0.0) / scores.size();
//: Prefer `++i` to `i++` unless you need the old value. For an `int` it makes no difference, but for iterators the postfix form must copy the old one.
for (auto it = scores.begin(); it != scores.end(); ++it) {
  *it += 1;
}
//@ end
    assert(ages["ann"] == 31 && *best == 93 && average > 82 && scores[0] == 71);
  }
  {
//@ ints Integer types
//: Use plain `int` for ordinary counts and indices, and the `<cstdint>` types when the size matters: `int64_t` for anything that can grow large. Avoid `short`, `long` and `long long`, whose sizes vary across platforms.
int64_t total_bytes = int64_t{1} << 40;
int loop_count = 0;
for (int i = 0; i < 10; ++i) ++loop_count;
//: Don't use an unsigned type just to say a number can't be negative. Unsigned arithmetic wraps instead of failing, so `count - 1` on zero silently becomes a huge value. Unsigned types are for bit patterns and arithmetic that is meant to wrap. Mixing signed and unsigned is a bug of its own, which is why this wiki converts `size()` with `std::ssize`.
uint32_t mask = 0xFFu;  // a bit pattern: unsigned is right
//@ end
    assert(total_bytes == 1099511627776LL && loop_count == 10 && mask == 255);
  }
  {
//@ lambdas Explicit captures when a lambda escapes
//: `[&]` is fine when a lambda runs before the current scope ends, as with `std::sort`. If it may be stored and run later, name each capture. A reader then sees what is referenced, and an accidental capture of `this` doesn't compile.
std::vector<std::function<int()>> tasks;
int base = 10;
tasks.push_back([base] { return base * 2; });  // stored: capture by copy
std::vector<int> v = {3, 1, 2};
std::sort(v.begin(), v.end(), [&](int a, int b) { return a < b; });
//: Ranges views and the `|` pipe syntax are banned. Eager algorithms such as `std::ranges::sort` and `std::ranges::find` are allowed.
std::ranges::sort(v, std::greater<>());
//@ end
    assert(tasks[0]() == 20 && v[0] == 3);
  }
  {
    planning::ProportionalController c{2.0};
    assert(c.Command(1.5) == 3.0 && c.mode() == planning::Mode::kIdle);
    assert(planning::ToWaypointIndex(0.5) == 31 && planning::ToWaypointIndex(9.0) == 63 && planning::ToWaypointIndex(-1.0) == 0);
    static_assert(!std::is_copy_constructible_v<planning::Controller>);
    assert(std::abs(DistanceToSegment({0, 1}, {0, 0}, {2, 0}) - 1.0) < 1e-12);
    assert(std::abs(DistanceToSegment({5, 0}, {0, 0}, {2, 0}) - 3.0) < 1e-12);
    assert(std::abs(DistanceToSegment({3, 4}, {0, 0}, {0, 0}) - 5.0) < 1e-12);
    assert(FirstAtLeast({1, 3, 3, 7}, 3) == 1 && FirstAtLeast({1, 3}, 9) == 2 && FirstAtLeast({}, 1) == 0 && Increment(1) == 2);
  }
  {
    const std::vector<Meters> r{{3.0}, {1.5}, {2.0}};
    assert(Nearest(r)->value == 1.5 && !Nearest({}));
    assert(AgreeOnRandomInputs(2000));
  }
}
