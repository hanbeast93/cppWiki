#include "common.h"
//@ brute
double myPowNaive(double x, int n) {
    double result = 1;
    for (long long i = 0; i < std::abs(static_cast<long long>(n)); ++i)
        result *= x;                       // up to 2 billion multiplications
    return n < 0 ? 1 / result : result;
}
//@ end
//@ example
//: Widen the exponent before negating it. The smallest `int` is -2147483648, and its positive counterpart doesn't fit, so `-n` would be undefined behavior.
double myPow(double x, int n) {
    long long e = n;
    if (e < 0) { x = 1 / x; e = -e; }
//: Read the exponent in binary. `x` takes the values x, x², x⁴, x⁸ and so on. Multiply one into the result whenever its bit is set. For n = 10, binary 1010, that gives x² · x⁸.
    double result = 1;
    while (e > 0) {
        if (e & 1) result *= x;
        x *= x;
        e >>= 1;
    }
    return result;
}
//@ end
//@ pattern Rotate in place: transpose, then mirror
//: Rotate Image. A clockwise turn is a flip over the diagonal followed by reversing each row. Start the inner loop at `r + 1`, or you swap every pair twice and end where you started. For counterclockwise, reverse the rows first.
void rotate(std::vector<std::vector<int>>& m) {
    const int n = std::ssize(m);
    for (int r = 0; r < n; ++r)
        for (int c = r + 1; c < n; ++c) std::swap(m[r][c], m[c][r]);
    for (auto& row : m) std::reverse(row.begin(), row.end());
}
//@ end
//@ pattern Spiral: walk, turn, shrink
//: One direction table replaces four loops. The step counts alternate: first a full row of `cols`, then `rows - 1`, then `cols - 1`, and so on until one reaches zero.
std::vector<int> spiralOrder(const std::vector<std::vector<int>>& m) {
    constexpr std::array<std::pair<int, int>, 4> dirs{{{0, 1}, {1, 0}, {0, -1}, {-1, 0}}};
    std::array<int, 2> steps{static_cast<int>(std::ssize(m[0])),
                             static_cast<int>(std::ssize(m)) - 1};
    std::vector<int> out;
    int r = 0, c = -1;
    for (int d = 0; steps[d % 2] > 0; ++d) {
        const auto [dr, dc] = dirs[d % 4];
        for (int i = 0; i < steps[d % 2]; ++i)
            out.push_back(m[r += dr][c += dc]);
        --steps[d % 2];
    }
    return out;
}
//@ end
//@ pattern Cycle detection on numbers
//: Happy Number. Any process that maps a number to the next one eventually repeats. Fast and slow pointers find the cycle in O(1) space, just as on a linked list.
int digitSquares(int n) {
    int sum = 0;
    for (; n > 0; n /= 10) sum += (n % 10) * (n % 10);
    return sum;
}
bool isHappy(int n) {
    int slow = n, fast = digitSquares(n);
    while (fast != 1 && slow != fast) {
        slow = digitSquares(slow);
        fast = digitSquares(digitSquares(fast));
    }
    return fast == 1;
}
//@ end
int main() {
    assert(myPow(2, 10) == 1024 && myPow(2, -2) == 0.25 && myPow(1, std::numeric_limits<int>::min()) == 1);
    for (int t = 0; t < 300; t++) { double x = rnd(1, 30) / 10.0; int n = rnd(-15, 15); double a = myPow(x, n), b = myPowNaive(x, n); assert(std::abs(a - b) <= 1e-9 * b); }
    { std::vector<std::vector<int>> m{{1,2,3},{4,5,6},{7,8,9}}; assert((spiralOrder(m) == std::vector<int>{1,2,3,6,9,8,7,4,5})); rotate(m); assert((m == std::vector<std::vector<int>>{{7,4,1},{8,5,2},{9,6,3}})); }
    assert(spiralOrder({{1,2,3}}).size() == 3 && spiralOrder({{1},{2}}).size() == 2 && (spiralOrder({{1,2},{3,4},{5,6}}) == std::vector<int>{1,2,4,6,5,3}));
    assert(isHappy(19) && !isHappy(2) && isHappy(1));
    { static volatile double x = 1.00000001; bench("n = 100,000,000", [&] { return (long long)(myPowNaive(x, 100000000) * 1e6); }, [&] { return (long long)(myPow(x, 100000000) * 1e6); }); }
    {
//@ syntax Integer arithmetic
//: Division rounds toward zero, and `%` takes the sign of the left operand. To get a result in `[0, m)`, add `m` and reduce again.
int q = -7 / 2;                         // -3
int r = -7 % 3;                         // -1
int wrapped = (-7 % 3 + 3) % 3;         // 2
int roundedUp = (7 + 2 - 1) / 2;        // 4: ceil(7 / 2), positives only
//: The type of an expression comes from its operands, not from the variable that receives it. `a * b` with two ints overflows before the result is widened. Widen one operand first.
const int a = 1'000'000, b = 1'000'000;
long long product = 1LL * a * b;        // 1000000000000
//@ end
    assert(q == -3 && r == -1 && wrapped == 2 && roundedUp == 4 && product == 1000000000000LL);
    }
    {
//@ syntax <numeric> and <cmath>
//: `std::gcd` and `std::lcm` (C++17) work on integers, in O(log n). `lcm` can overflow even when both inputs are small enough, so pass a wide type.
int g = std::gcd(12, 18);               // 6
long long l = std::lcm(100'000LL, 99'999LL);             // 9999900000
//: Keep floating point out of integer answers. `std::sqrt` and `std::pow` may land just below the true value, and conversion to `int` then cuts off a whole unit. For an integer root, round and correct with integer tests.
const long long n = 1'000'000LL * 1'000'000LL;
long long root = std::llround(std::sqrt(static_cast<double>(n)));
while (root * root > n) --root;         // 1000000
//: Compare doubles with a tolerance. `0.1 + 0.2 == 0.3` is false.
bool close = std::abs(0.1 + 0.2 - 0.3) < 1e-9;           // true
//@ end
    assert(g == 6 && l == 9999900000LL && root == 1000000 && close);
    }
    {
//@ syntax Numbers as text
//: Problems such as Multiply Strings use digits as characters. `c - '0'` gives the value and `'0' + d` the character, which needs a cast back to `char`. The standard guarantees that the digits are consecutive.
std::string digits = "408";
int value = 0;
for (char c : digits) value = value * 10 + (c - '0');    // 408
//: Detect overflow before it happens. Testing afterward is too late, because signed overflow is undefined and the compiler may remove the test.
constexpr int kMax = std::numeric_limits<int>::max();
int next = 7;
bool overflows = value > (kMax - next) / 10;             // false
//@ end
    assert(value == 408 && !overflows);
    }
}
