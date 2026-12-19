#include "common.h"
//@ brute
std::vector<int> dailyTemperaturesNaive(const std::vector<int>& t) {
    const int n = std::ssize(t);
    std::vector<int> wait(n, 0);
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)
            if (t[j] > t[i]) { wait[i] = j - i; break; }
    return wait;
}
//@ end
//@ example
//: Default every answer to 0, which is also the right answer for days that never get warmer. The stack holds indices of days still waiting. An index gives both the temperature, `t[i]`, and the distance.
std::vector<int> dailyTemperatures(const std::vector<int>& t) {
    const int n = std::ssize(t);
    std::vector<int> wait(n, 0);
    std::vector<int> pending;              // temperatures never increase
//: Today answers every waiting day that is colder. Those days are all on top, because the stack never increases from bottom to top. Stop at the first day that is at least as warm.
    for (int i = 0; i < n; ++i) {
        while (!pending.empty() && t[pending.back()] < t[i]) {
            wait[pending.back()] = i - pending.back();
            pending.pop_back();
        }
//: Now today starts waiting. The invariant holds, because everything colder than today has just been removed.
        pending.push_back(i);
    }
    return wait;
}
//@ end
//@ pattern Match the most recent opener
//: Push the closer you expect instead of the opener you saw. The check becomes a single comparison and needs no lookup table. Remember the final `empty()` check, or `"(("` passes.
bool isValid(std::string_view s) {
    std::stack<char> expected;
    for (char c : s) {
        switch (c) {
            case '(': expected.push(')'); break;
            case '[': expected.push(']'); break;
            case '{': expected.push('}'); break;
            default:
                if (expected.empty() || expected.top() != c) return false;
                expected.pop();
        }
    }
    return expected.empty();
}
//@ end
//@ pattern Carry extra state with each element
//: Min Stack. Each entry stores the minimum at the time it was pushed, so popping restores the previous minimum for free. The same trick works for a running max, gcd or bitwise OR: anything you can't undo after a pop.
class MinStack {
    struct Entry { int value, min; };
    std::vector<Entry> data_;

public:
    void push(int x) {
        data_.push_back({x, data_.empty() ? x : std::min(x, data_.back().min)});
    }
    void pop() { data_.pop_back(); }
    int top() const { return data_.back().value; }
    int getMin() const { return data_.back().min; }
};
//@ end
//@ pattern Largest rectangle: settle a bar when it is popped
//: Keep bars with increasing heights. When a lower bar arrives, the popped bar can't extend further right, and the new top marks its left limit. Appending a height of 0 flushes the stack at the end. The vector is taken by value for that reason.
int largestRectangleArea(std::vector<int> h) {
    h.push_back(0);
    std::vector<int> st;
    int best = 0;
    for (int i = 0; i < std::ssize(h); ++i) {
        while (!st.empty() && h[st.back()] >= h[i]) {
            const int height = h[st.back()];
            st.pop_back();
            const int left = st.empty() ? -1 : st.back();
            best = std::max(best, height * (i - left - 1));
        }
        st.push_back(i);
    }
    return best;
}
//@ end
int main() {
    assert((dailyTemperatures({73,75,71,72,76}) == std::vector<int>{1,3,1,1,0}));
    for (int t = 0; t < 500; t++) { auto v = rndv(rnd(0, 15), 1, 9); assert(dailyTemperatures(v) == dailyTemperaturesNaive(v));
        int b = 0; for (size_t i = 0; i < v.size(); i++) { int m = 99; for (size_t j = i; j < v.size(); j++) { m = std::min(m, v[j]); b = std::max(b, m * int(j - i + 1)); } } assert(b == largestRectangleArea(v)); }
    assert(isValid("{[]}") && !isValid("(]") && !isValid("(") && !isValid(")"));
    MinStack m; m.push(3); m.push(1); m.push(2); assert(m.getMin() == 1 && m.top() == 2); m.pop(); m.pop(); assert(m.getMin() == 3);
    { std::vector<int> v(50000); for (int i = 0; i < 50000; i++) v[i] = 50000 - i; bench("50,000 falling temperatures", [&] { return dailyTemperaturesNaive(v)[0]; }, [&] { return dailyTemperatures(v)[0]; }); }
    {
//@ syntax std::stack is an adapter
//: `std::stack` isn't a container. It wraps one (`std::deque` by default) and exposes only the top. There are no iterators, no indexing and no `clear()`. The restriction documents your intent.
std::stack<int> st;
st.push(1);
st.emplace(2);                          // constructs in place
//: `pop()` returns `void`. If it returned the element by value and the copy threw, the element would be lost. So read `top()` first, then pop. Both are undefined behavior on an empty stack and throw nothing.
int x = st.top();                       // 2
st.pop();
//: `top()` returns a reference, so you can change the element in place. That is handy when entries hold counters.
st.top() += 10;                         // the remaining element is 11
//: The second template argument swaps the underlying container. A vector gives contiguous storage, and is often faster than the default.
std::stack<int, std::vector<int>> fast;
//@ end
    assert(x == 2 && st.top() == 11 && fast.empty());
    }
    {
//@ syntax std::vector or std::string as a stack
//: In practice, use a vector directly. You keep `reserve`, `clear` and indexing, and can look below the top. Monotonic-stack solutions often need `v[v.size() - 2]` or a binary search over the stack.
std::vector<int> st;
st.reserve(64);
st.push_back(4);
st.push_back(9);
int below = st[st.size() - 2];          // 4: std::stack can't do this
//: `std::string` has `push_back`, `pop_back` and `back` too. When the stack is the answer, as in Decode String or Remove K Digits, build it as a string and return it.
std::string out;
for (char c : std::string{"ab#c"}) {    // '#' is a backspace
    if (c != '#') out.push_back(c);
    else if (!out.empty()) out.pop_back();
}                                       // "ac"
//@ end
    assert(below == 4 && out == "ac");
    }
    {
//@ syntax Tokenizing input
//: Expression problems need parsing. `operator>>` skips whitespace, and the stream converts to false at the end of input. `std::getline` with a delimiter splits on one character and keeps empty fields.
std::istringstream path("/a//b");
std::vector<std::string> parts;
for (std::string part; std::getline(path, part, '/'); )
    if (!part.empty()) parts.push_back(part);       // {"a", "b"}
//: `std::stoi` throws `std::invalid_argument` if there is no number. When a token may be `-` or `-3`, test for operators by comparing the whole token, not its first character.
int value = std::stoi("-3");
//@ end
    assert(parts.size() == 2 && value == -3);
    }
}
