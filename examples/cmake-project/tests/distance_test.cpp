#include <cstdlib>

#include "robot/distance.h"

// A test is a program that returns non-zero when something is wrong.
// Real projects use GoogleTest or Catch2.
int main() {
    return robot::distance(0, 0, 3, 4) == 5.0 ? EXIT_SUCCESS : EXIT_FAILURE;
}
