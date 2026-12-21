#include "robot/speed.h"

#include <cmath>
#include <numeric>
#include <stdexcept>

namespace robot {

double safeSpeed(double distance, double deceleration) {
    if (deceleration <= 0) throw std::invalid_argument("deceleration must be positive");
    if (distance <= 0) return 0;
    return std::sqrt(2 * deceleration * distance);
}

MovingAverage::MovingAverage(std::size_t window) : window_(window) {
    if (window == 0) throw std::invalid_argument("window must not be zero");
}

void MovingAverage::add(double sample) {
    samples_.push_back(sample);
    if (samples_.size() > window_) samples_.pop_front();
}

std::optional<double> MovingAverage::value() const {
    if (samples_.empty()) return std::nullopt;
    return std::accumulate(samples_.begin(), samples_.end(), 0.0) / samples_.size();
}

void Controller::step() {
    const std::optional<double> range = sensor_.read();
    // No reading means we don't know what is ahead, so stop.
    motor_.setSpeed(range ? safeSpeed(*range, 2.0) : 0.0);
}

}  // namespace robot
