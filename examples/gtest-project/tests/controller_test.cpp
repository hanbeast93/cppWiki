#include <gmock/gmock.h>
#include <gtest/gtest.h>

#include <optional>

#include "robot/speed.h"

using testing::DoubleNear;
using testing::InSequence;
using testing::Return;
using testing::StrictMock;

class MockSensor : public robot::RangeSensor {
public:
    MOCK_METHOD(std::optional<double>, read, (), (override));
};

class MockMotor : public robot::Motor {
public:
    MOCK_METHOD(void, setSpeed, (double), (override));
};

TEST(Controller, DrivesAtTheSafeSpeed) {
    MockSensor sensor;
    MockMotor motor;
    // Expectations come before the code that should meet them.
    EXPECT_CALL(sensor, read()).WillOnce(Return(4.0));
    EXPECT_CALL(motor, setSpeed(DoubleNear(4.0, 1e-9)));

    robot::Controller{sensor, motor}.step();
}

TEST(Controller, StopsWhenTheSensorFailsThenRecovers) {
    StrictMock<MockSensor> sensor;  // any unexpected call fails the test
    StrictMock<MockMotor> motor;
    InSequence order;               // the calls must happen in this order

    EXPECT_CALL(sensor, read()).WillOnce(Return(std::nullopt));
    EXPECT_CALL(motor, setSpeed(0.0));
    EXPECT_CALL(sensor, read()).WillOnce(Return(1.0));
    EXPECT_CALL(motor, setSpeed(DoubleNear(2.0, 1e-9)));

    robot::Controller controller{sensor, motor};
    controller.step();
    controller.step();
}
