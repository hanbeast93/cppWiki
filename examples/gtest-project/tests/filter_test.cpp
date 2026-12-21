#include <gtest/gtest.h>

#include <stdexcept>

#include "robot/speed.h"

// A fixture: every TEST_F gets a freshly built object, so tests can't affect each other.
class MovingAverageTest : public testing::Test {
protected:
    void SetUp() override {  // runs before each test
        filter.add(1.0);
        filter.add(2.0);
    }

    robot::MovingAverage filter{3};
};

TEST_F(MovingAverageTest, AveragesWhatItHas) {
    ASSERT_TRUE(filter.value().has_value());  // stop here if empty
    EXPECT_DOUBLE_EQ(*filter.value(), 1.5);
}

TEST_F(MovingAverageTest, DropsTheOldestSample) {
    filter.add(3.0);
    filter.add(10.0);  // 1.0 falls out: (2 + 3 + 10) / 3
    ASSERT_TRUE(filter.value().has_value());
    EXPECT_DOUBLE_EQ(*filter.value(), 5.0);
}

TEST(MovingAverage, IsEmptyBeforeTheFirstSample) {
    EXPECT_FALSE(robot::MovingAverage{3}.value().has_value());
}

TEST(MovingAverage, RejectsAnEmptyWindow) {
    EXPECT_THROW(robot::MovingAverage{0}, std::invalid_argument);
}
