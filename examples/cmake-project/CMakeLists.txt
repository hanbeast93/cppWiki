cmake_minimum_required(VERSION 3.21)
project(my_robot VERSION 1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# A library holds the logic, so the program and the tests can both use it
add_library(robot src/distance.cpp)
target_include_directories(robot PUBLIC include)
if(MSVC)
  target_compile_options(robot PRIVATE /W4)
else()
  target_compile_options(robot PRIVATE -Wall -Wextra)
endif()

add_executable(robot_app src/main.cpp)
target_link_libraries(robot_app PRIVATE robot)

include(CTest)  # defines BUILD_TESTING, ON by default
if(BUILD_TESTING)
  add_executable(distance_test tests/distance_test.cpp)
  target_link_libraries(distance_test PRIVATE robot)
  add_test(NAME distance COMMAND distance_test)
endif()
