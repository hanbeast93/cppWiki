cmake_minimum_required(VERSION 3.21)
project(robot_tests LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)
FetchContent_Declare(
  googletest
  GIT_REPOSITORY https://github.com/google/googletest.git
  GIT_TAG        v1.17.0)
# Windows: use the same C runtime as the rest of the project
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

add_library(robot src/speed.cpp)
target_include_directories(robot PUBLIC include)

enable_testing()
include(GoogleTest)

add_executable(robot_tests
  tests/speed_test.cpp
  tests/filter_test.cpp
  tests/controller_test.cpp)
target_link_libraries(robot_tests PRIVATE robot GTest::gtest_main GTest::gmock)
gtest_discover_tests(robot_tests)  # each TEST becomes a CTest test
