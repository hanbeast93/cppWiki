// The Testing and GoogleTest tabs of Best practices. They replace the testing section that
// opened the tooling tab. The GoogleTest listings are read from examples/gtest-project,
// a real project whose tests pass.
const fs = require('fs'), path = require('path');
const file = (f, title = f) => ({ title, cpp: /\.(h|cpp)$/.test(f), text: fs.readFileSync(path.join(__dirname, '..', 'examples', 'gtest-project', f), 'utf8').trimEnd() });

const testing = {
  id: 'testing', title: 'Testing',
  sum: 'What to test, how to write tests you can trust, and how to make code testable. The GoogleTest tab shows the same ideas in code.',
  sections: [
    { id: 'tlkinds', title: 'Levels of testing', intro: [
      'A unit test checks one function or class on its own. An integration test checks that parts work together. A system test runs the whole program. Keep most tests at the unit level: they run in milliseconds and a failure points at the fault.',
      'Autonomous-vehicle and robotics teams add more levels, because a road or a robot is slow and risky to test on.'
    ], table: { head: ['Level', 'What runs', 'Finds', 'Speed'], rows: [
      ['Unit', 'one class, dependencies faked', 'logic errors', 'milliseconds'],
      ['Integration', 'several real components', 'wrong assumptions between them', 'seconds'],
      ['Log replay', 'the software on recorded sensor data', 'regressions on real inputs', 'minutes'],
      ['Simulation (software in the loop)', 'the software in a simulated world', 'behaviour in rare or dangerous scenarios', 'minutes to hours'],
      ['Hardware in the loop', 'the real computer with simulated sensors', 'timing, drivers, resource limits', 'real time'],
      ['Field test', 'the vehicle or robot', 'everything that was not modelled', 'slowest and costliest']
    ] } },
    { id: 'tltest', title: 'Writing a good test', intro: [
      'Lay a test out in three steps: arrange the objects and inputs, act by calling one thing, assert on the result. Name it after the behaviour, such as `StopsWhenTheSensorFails`, so that a failing name already says what broke.',
      'Test behaviour through the public interface, not private details, so that a refactor doesn’t break the tests. A test should pass or fail for one reason, give the same result every run and not depend on other tests.',
      'Comparing a fast solution with a simple, slow one on random inputs finds bugs that hand-written cases miss. Use a fixed seed, so a failure can be repeated.'
    ], table: { head: ['Cases to cover', 'Examples'], rows: [
      ['Empty and smallest', 'no elements, one element, zero'],
      ['Boundaries', 'the first and last index, exactly at a limit, one either side of it'],
      ['Invalid input', 'negative sizes, NaN, a malformed message'],
      ['Large values', 'sums that overflow `int`, the biggest allowed input'],
      ['Failure paths', 'a sensor read fails, a timeout, a full queue'],
      ['State and order', 'called twice, called before initialization, out-of-order timestamps']
    ] }, after: ['For floating-point results, compare with a tolerance, never `==` on a computed value.'] },
    { id: 'tlseams', title: 'Making code testable', intro: [
      'Code is hard to test when it creates its own dependencies or reaches for global ones: the real clock, the file system, the network, hardware, a singleton. Pass those in through an interface or a template parameter, and a test can supply its own. The fake clock under Designing with classes is an example.',
      'Keep decisions separate from input and output. A function that takes a range reading and returns a speed needs no hardware to test.'
    ], table: { head: ['Test double', 'What it does', 'Use it when'], rows: [
      ['Dummy', 'fills a parameter and is never used', 'the call needs an argument'],
      ['Stub', 'returns fixed answers', 'you need to steer the code down a path'],
      ['Fake', 'a simple working version, such as an in-memory store', 'the real one is slow but its behaviour matters'],
      ['Spy', 'records the calls for you to inspect later', 'you want to check what happened'],
      ['Mock', 'is told the expected calls and fails if they differ', 'the call itself is the behaviour, such as commanding a motor']
    ] }, after: ['Prefer checking results to checking calls. Tests full of mocks break whenever the implementation changes.'] },
    { id: 'tlquality', title: 'Coverage, TDD and flaky tests', intro: [
      'Coverage measures which code the tests ran. Line coverage counts lines, branch coverage counts each outcome of each decision, and *MC/DC* requires showing that each condition can change the decision on its own. Safety standards such as ISO 26262 ask for stronger measures as the risk level rises. High coverage with weak assertions proves little.',
      'Test-driven development writes a failing test first, then just enough code to pass it, then cleans up. It is a useful habit for bug fixes in particular: the test proves the bug exists and then that it is gone.',
      'A flaky test passes and fails without a code change. The usual causes are timing and `sleep`, threads, shared global state, unseeded random numbers and test order. Fix or quarantine it quickly, or people stop trusting failures.'
    ], table: { head: ['Also worth knowing', 'What it does'], rows: [
      ['Fuzzing', 'feeds mutated input to a parser while sanitizers watch'],
      ['Property-based testing', 'checks a rule on many generated inputs, such as `decode(encode(x)) == x`'],
      ['Regression test', 'reproduces a fixed bug so that it can’t return'],
      ['Benchmark', 'tracks speed, for example with Google Benchmark, on a quiet machine']
    ] }, interview: 'Asked “how would you test this?”, go in order: the normal case, boundaries, invalid input, failures of dependencies, then performance and concurrency if they matter. Say what you would fake and why.' }
  ]
};

const gtest = {
  id: 'gtest', title: 'GoogleTest',
  sum: 'GoogleTest (gtest) is the most widely used C++ test framework. GoogleMock (gmock), in the same repository, adds mock objects. The listings come from `examples/gtest-project` in the wiki’s repository.',
  sections: [
    { id: 'gtsetup', title: 'Setting up', parts: [
      { p: ['CMake can download GoogleTest at configure time with `FetchContent`, which pins the version. Linking `GTest::gtest_main` supplies `main`. The first configure needs network access.'] },
      { code: { title: 'Project layout', text: `gtest-project/
  CMakeLists.txt
  include/robot/speed.h    code under test
  src/speed.cpp
  tests/speed_test.cpp       TEST, EXPECT_THROW, parameterized tests
  tests/filter_test.cpp      fixtures
  tests/controller_test.cpp  mocks` } },
      { code: file('CMakeLists.txt') },
      { code: { title: 'Build and run', text: `cmake -S . -B build
cmake --build build
ctest --test-dir build --output-on-failure   # through CMake
./build/robot_tests                          # or run the binary` } },
      { p: ['In Visual Studio, tests appear in Test > Test Explorer after a build. There is also a “Google Test” project template.'] }
    ] },
    { id: 'gtcode', title: 'The code under test', intro: ['A stopping-speed function, a moving-average filter, and a controller that reaches its sensor and motor only through interfaces.'], parts: [
      { code: file('include/robot/speed.h') },
      { code: file('src/speed.cpp') }
    ] },
    { id: 'gtassert', title: 'Tests and assertions', intro: [
      '`TEST(Suite, Name)` defines one test. An `EXPECT_` check records a failure and carries on, so one run shows every problem. An `ASSERT_` check leaves the current function at once: use it when going on would crash or mislead, such as before dereferencing. Both accept a message: `EXPECT_EQ(a, b) << "at index " << i;`.'
    ], table: { head: ['Check', 'Passes when'], rows: [
      ['`EXPECT_TRUE(x)`, `EXPECT_FALSE(x)`', 'the condition holds, or doesn’t'],
      ['`EXPECT_EQ(a, b)`, `EXPECT_NE`', '`a == b`, `a != b`'],
      ['`EXPECT_LT`, `EXPECT_LE`, `EXPECT_GT`, `EXPECT_GE`', 'ordering comparisons'],
      ['`EXPECT_DOUBLE_EQ(a, b)`', 'equal to within 4 units in the last place'],
      ['`EXPECT_NEAR(a, b, tol)`', 'differ by at most `tol`'],
      ['`EXPECT_STREQ(a, b)`', 'two C strings have equal contents'],
      ['`EXPECT_THROW(stmt, Type)`, `EXPECT_NO_THROW(stmt)`', 'the statement throws that type, or nothing'],
      ['`EXPECT_THAT(value, matcher)`', 'the value satisfies a matcher'],
      ['`EXPECT_DEATH(stmt, regex)`', 'the program dies, printing a matching message'],
      ['`FAIL()`, `SUCCEED()`, `GTEST_SKIP()`', 'fail here, mark success, or skip the test']
    ] }, parts: [
      { h: 'Simple and parameterized tests', p: ['`TEST_P` writes the body once and `INSTANTIATE_TEST_SUITE_P` supplies the rows. The last argument gives each row a readable name.'], code: file('tests/speed_test.cpp') },
      { h: 'What a failure looks like', p: ['The report gives the file and line, each expression and its value.'], code: { title: 'Output', text: `[ RUN      ] MovingAverageTest.DropsTheOldestSample
tests/filter_test.cpp:27: Failure
Expected equality of these values:
  *filter.value()
    Which is: 5
  4.0
    Which is: 4

[  FAILED  ] MovingAverageTest.DropsTheOldestSample (0 ms)` } }
    ] },
    { id: 'gtfixture', title: 'Fixtures', intro: [
      'A fixture holds the setup that several tests share. Derive from `testing::Test` and write `TEST_F`. GoogleTest builds a new fixture object for every test, so nothing leaks from one to the next. `SetUp` runs before each test and `TearDown` after it. `SetUpTestSuite` runs once for the suite, for something expensive: use it with care, since the tests then share state.'
    ], parts: [{ code: file('tests/filter_test.cpp') }] },
    { id: 'gtmock', title: 'Mocking with GoogleMock', intro: [
      'A mock implements an interface with `MOCK_METHOD(Return, name, (parameters), (override))`. `EXPECT_CALL` states, before the code runs, which calls should happen and what they return. Unmet expectations fail the test when the mock is destroyed. `ON_CALL` only sets a default answer and expects nothing.',
      'By default, a call with no expectation on a method warns and returns a default value. `NiceMock` silences the warning, and `StrictMock` turns it into a failure.'
    ], table: { head: ['Piece', 'Examples'], rows: [
      ['How many times', '`.Times(2)`, `.Times(testing::AtLeast(1))`, `.Times(0)`'],
      ['What happens', '`.WillOnce(Return(x))`, `.WillRepeatedly(Return(x))`, `Throw(e)`, `Invoke(f)`'],
      ['Argument matchers', '`_` (anything), `Eq`, `Gt`, `DoubleNear`, `HasSubstr`, `NotNull`'],
      ['Container matchers', '`ElementsAre(1, 2)`, `UnorderedElementsAre`, `Contains(x)`, `IsEmpty()`, `SizeIs(n)`'],
      ['Order', '`InSequence`, or `.After(expectation)`']
    ] }, parts: [
      { code: file('tests/controller_test.cpp') },
      { p: ['gMock replaces virtual functions. To mock without virtual calls, make the dependency a template parameter and pass a mock type that has the same member functions.'] }
    ] },
    { id: 'gtrun', title: 'Running and debugging tests', table: { head: ['Flag', 'Effect'], rows: [
      ['`--gtest_list_tests`', 'list the tests without running them'],
      ['`--gtest_filter=Suite.*:-*Slow*`', 'run the matching tests; patterns after `-` are excluded'],
      ['`--gtest_repeat=100`', 'run repeatedly, to catch flaky tests'],
      ['`--gtest_shuffle`', 'run in random order, to catch dependence between tests'],
      ['`--gtest_break_on_failure`', 'stop in the debugger at the first failure'],
      ['`--gtest_output=xml:report.xml`', 'write a report for CI'],
      ['`--gtest_also_run_disabled_tests`', 'include tests whose name starts with `DISABLED_`']
    ] }, after: [
      'Other tools: `TYPED_TEST` runs the same tests over several types, `SCOPED_TRACE` labels failures inside a helper or loop, and `FRIEND_TEST` reaches private members, which usually means the class should be split. Build the tests with sanitizers as well, so that a passing test can’t hide undefined behavior.'
    ] }
  ]
};
module.exports = { testing, gtest };
