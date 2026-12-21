#pragma once
#include <cstddef>
#include <deque>
#include <optional>

namespace robot {

// Highest speed (m/s) from which we can still stop within `distance` metres.
// Throws std::invalid_argument if deceleration is not positive.
double safeSpeed(double distance, double deceleration);

// Mean of the last `window` samples.
class MovingAverage {
public:
    explicit MovingAverage(std::size_t window);
    void add(double sample);
    std::optional<double> value() const;  // empty until the first sample

private:
    std::size_t window_;
    std::deque<double> samples_;
};

// Hardware sits behind interfaces, so a test can replace it.
class RangeSensor {
public:
    virtual ~RangeSensor() = default;
    virtual std::optional<double> read() = 0;  // metres; empty if the read failed
};

class Motor {
public:
    virtual ~Motor() = default;
    virtual void setSpeed(double metresPerSecond) = 0;
};

class Controller {
public:
    Controller(RangeSensor& sensor, Motor& motor) : sensor_(sensor), motor_(motor) {}
    void step();  // one control cycle

private:
    RangeSensor& sensor_;
    Motor& motor_;
};

}  // namespace robot
