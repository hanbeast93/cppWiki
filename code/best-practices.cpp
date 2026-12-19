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
}
