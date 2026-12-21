#include "robot/distance.h"

#include <cmath>

namespace robot {

double distance(double x1, double y1, double x2, double y2) {
    return std::hypot(x2 - x1, y2 - y1);
}

}  // namespace robot
