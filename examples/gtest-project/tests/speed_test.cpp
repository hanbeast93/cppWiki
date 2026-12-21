#include <gtest/gtest.h>

#include <stdexcept>
#include <string>

#include "robot/speed.h"

// TEST(SuiteName, TestName). One behaviour per test, named after it.
TEST(SafeSpeed, IsZeroWithNoRoomLeft) {
    EXPECT_DOUBLE_EQ(robot::safeSpeed(0.0, 2.0), 0.0);
    EXPECT_DOUBLE_EQ(robot::safeSpeed(-1.0, 2.0), 0.0);
}

TEST(SafeSpeed, RejectsNonPositiveDeceleration) {
    EXPECT_THROW(robot::safeSpeed(1.0, 0.0), std::invalid_argument);
}

// Parameterized test: one body, many rows.
struct Case {
    std::string name;  // shown in the test output
    double distance, deceleration, expected;
};

class SafeSpeedTable : public testing::TestWithParam<Case> {};

TEST_P(SafeSpeedTable, MatchesStoppingDistance) {
    const Case c = GetParam();
    EXPECT_NEAR(robot::safeSpeed(c.distance, c.deceleration), c.expected, 1e-9);
}

INSTANTIATE_TEST_SUITE_P(Examples, SafeSpeedTable,
                         testing::Values(Case{"Short", 1.0, 2.0, 2.0},
                                         Case{"Longer", 4.0, 2.0, 4.0},
                                         Case{"GentleBraking", 9.0, 0.5, 3.0}),
                         [](const testing::TestParamInfo<Case>& info) { return info.param.name; });
