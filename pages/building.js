// "Building a project" on the C++ reference page: the basics, then a Visual Studio tab and a CMake tab.
// The CMake listings are read from examples/cmake-project, which is a real project that builds.
const fs = require('fs'), path = require('path');
const file = f => fs.readFileSync(path.join(__dirname, '..', 'examples', 'cmake-project', f), 'utf8').trimEnd();

// one frame per build stage, moving along the pipeline
const files = ['distance.cpp', 'main.cpp'], objects = ['distance.obj', 'main.obj'];
const stage = (at, say, out) => ({ say, rows: [
  { type: 'set', label: 'Source files', v: files, [at < 2 ? 'hl' : 'done']: [0, 1] },
  { type: 'set', label: 'Object files, one per source file', v: at < 2 ? [] : objects, [at == 2 ? 'hl' : 'done']: at < 2 ? [] : [0, 1] },
  { type: 'set', label: 'Program', v: out, hl: out.map((_, i) => i) }
] });

module.exports = {
  section: {
    id: 'building', short: 'Building a project', title: 'Building a C++ project',
    intro: [
      'Building turns the text you write into a program the machine can run. It happens in three steps. The preprocessor pastes each `#include`d header into the file that asks for it. The compiler then translates each `.cpp` file, on its own, into an object file of machine code. Last, the linker joins the object files and libraries into one executable or library.',
      'A header (`.h`) declares what exists, so that other files can call it. A source file (`.cpp`) defines it. A “cannot open include file” error means the compiler couldn’t find a header. An “unresolved external symbol” or “undefined reference” error means the linker couldn’t find a definition.',
      'A build system remembers which files exist, which settings to use and what depends on what, so that only changed files are rebuilt. A Debug build keeps information for the debugger and does little optimization. A Release build optimizes. Test both.'
    ],
    table: { head: ['Term', 'Meaning', 'Windows', 'Linux and macOS'], rows: [
      ['object file', 'one compiled source file', '`.obj`', '`.o`'],
      ['static library', 'object files bundled, copied into the program at link time', '`.lib`', '`.a`'],
      ['shared library', 'code loaded when the program runs', '`.dll` (plus an import `.lib`)', '`.so`, `.dylib`'],
      ['executable', 'the program', '`.exe`', 'no extension']
    ] }
  },
  fig: { title: 'From two source files to a program', frames: [
    stage(0, 'Each source file, with the headers it includes, is a separate unit of work.', []),
    stage(2, 'Compile: each `.cpp` becomes its own object file. `main.obj` only knows that `distance` is declared somewhere.', []),
    stage(3, 'Link: the linker connects the call in `main.obj` to the definition in `distance.obj` and writes the program.', ['robot_app'])
  ] },
  tabs: [
    { id: 'vs', title: 'Visual Studio', parts: [
      { p: [
        'Visual Studio is Microsoft’s IDE for Windows. It bundles the editor, the MSVC compiler, the MSBuild build system and the debugger. Install the “Desktop development with C++” workload.',
        'A *solution* is a set of related projects. A *project* builds one thing: an `.exe`, a static library or a DLL. The settings live in the project file, and you normally edit them through the property pages, not by hand.'
      ] },
      { h: 'File structure', p: ['The same small program as on the CMake tab, as a solution with a library, an application and a test project.'],
        code: { title: 'Folder layout', text: `MyRobot/
  MyRobot.sln              solution: lists the projects (newer versions can use .slnx)
  include/robot/distance.h
  Robot/                   static library project
    Robot.vcxproj          MSBuild settings and the list of files
    Robot.vcxproj.filters  folders shown in Solution Explorer only, not on disk
    distance.cpp
  App/                     console application project
    App.vcxproj
    main.cpp
  Tests/
    Tests.vcxproj
    distance_test.cpp
  x64/Debug/               built .exe and .lib files (not committed)
  .vs/                     local IDE state (not committed)
  *.vcxproj.user           your own debug settings (not committed)` } },
      { h: 'Create and build', steps: [
        'File > New > Project, choose Console App (C++), and name the solution.',
        'Right-click the solution > Add > New Project > Static Library for the shared logic.',
        'In the app project, Add > Reference and tick the library. This sets the build order and links it.',
        'Add the shared `include` folder to each project, as shown under Include directories below.',
        'Set C/C++ > Language > C++ Language Standard to C++20 (`/std:c++20`); the default is older. Set the warning level to `/W4`.',
        'Pick Debug or Release and x64 in the toolbar, then Build > Build Solution.'
      ] },
      { h: 'Project properties', p: ['Right-click the project > Properties (Alt+Enter). At the top, choose *All Configurations* and *All Platforms* before editing, or the setting applies only to the configuration shown and the next Release build fails. Settings belong to a project, not to the solution.'],
        table: { head: ['Setting', 'Where, under Configuration Properties', 'Compiler or linker flag'], rows: [
          ['Include directories', 'C/C++ > General > Additional Include Directories', '`/I`'],
          ['Preprocessor macros', 'C/C++ > Preprocessor > Preprocessor Definitions', '`/D`'],
          ['C++ standard', 'C/C++ > Language > C++ Language Standard', '`/std:c++20`'],
          ['Warnings', 'C/C++ > General > Warning Level, Treat Warnings As Errors', '`/W4`, `/WX`'],
          ['Optimization', 'C/C++ > Optimization > Optimization', '`/Od` in Debug, `/O2` in Release'],
          ['Runtime library', 'C/C++ > Code Generation > Runtime Library', '`/MDd` in Debug, `/MD` in Release'],
          ['Library directories', 'Linker > General > Additional Library Directories', '`/LIBPATH:`'],
          ['Libraries to link', 'Linker > Input > Additional Dependencies', '`foo.lib`'],
          ['Console or window program', 'Linker > System > SubSystem', '`/SUBSYSTEM:CONSOLE`'],
          ['Output folder', 'General > Output Directory', '']
        ] } },
      { h: 'Include directories', steps: [
        'Open the properties of the project that has the `#include`, with All Configurations and All Platforms selected.',
        'Go to C/C++ > General > Additional Include Directories and choose Edit.',
        'Add one folder per line, such as `$(SolutionDir)include` or `$(SolutionDir)third_party\\foo\\include`.',
        'Include relative to that folder: `#include "robot/distance.h"`.'
      ] },
      { h: 'Library directories and dependencies', p: ['Using a library that is not a project in your solution takes three settings: the include directory for its headers, the folder that holds its `.lib`, and the name of the `.lib`. The folder alone links nothing.'], steps: [
        'Linker > General > Additional Library Directories: add the folder, such as `$(SolutionDir)third_party\\foo\\lib\\$(Platform)\\$(Configuration)`.',
        'Linker > Input > Additional Dependencies: add the file name, such as `foo.lib`. Keep the `%(AdditionalDependencies)` entry that is already there.',
        'If the library is a DLL, the `.dll` must also be found when the program runs. Copy it next to the `.exe` with Build Events > Post-Build Event, for example `xcopy /y /d "$(SolutionDir)third_party\\foo\\bin\\*.dll" "$(OutDir)"`.'
      ] },
      { table: { head: ['Macro', 'Expands to'], rows: [
          ['`$(SolutionDir)`', 'the folder of the `.sln`, ending in a backslash'],
          ['`$(ProjectDir)`', 'the folder of the `.vcxproj`, ending in a backslash'],
          ['`$(Configuration)`', '`Debug` or `Release`'],
          ['`$(Platform)`', '`x64`, `Win32` or `ARM64`'],
          ['`$(OutDir)`', 'where this project’s output goes']
        ] } },
      { p: ['Use these macros, not absolute paths, so the solution builds on another machine. To share settings between projects, make a property sheet (`.props`) in View > Other Windows > Property Manager.'] },
      { code: { title: 'The same settings inside App.vcxproj', text: `<ItemDefinitionGroup>
  <ClCompile>
    <AdditionalIncludeDirectories>$(SolutionDir)include;$(SolutionDir)third_party\\foo\\include;%(AdditionalIncludeDirectories)</AdditionalIncludeDirectories>
    <LanguageStandard>stdcpp20</LanguageStandard>
    <WarningLevel>Level4</WarningLevel>
  </ClCompile>
  <Link>
    <AdditionalLibraryDirectories>$(SolutionDir)third_party\\foo\\lib\\$(Platform)\\$(Configuration);%(AdditionalLibraryDirectories)</AdditionalLibraryDirectories>
    <AdditionalDependencies>foo.lib;%(AdditionalDependencies)</AdditionalDependencies>
  </Link>
</ItemDefinitionGroup>` } },
      { h: 'Build a library instead of an exe', p: ['For a new project, pick the *Static Library* or *Dynamic-Link Library (DLL)* template. For an existing one, change Configuration Properties > General > *Configuration Type*, for all configurations and platforms, and remove the file that has `main`.'],
        table: { head: ['Configuration Type', 'Produces', 'The user of it needs'], rows: [
          ['Application (.exe)', 'a program, with `main`', ''],
          ['Static library (.lib)', 'one `.lib`, copied into the program at link time', 'headers and the `.lib`'],
          ['Dynamic Library (.dll)', 'a `.dll`, plus an import `.lib` if it exports anything', 'headers and the `.lib` to build, the `.dll` to run']
        ] } },
      { p: ['A library in the same solution needs only the include directory and Add > Reference: the reference links the `.lib` for you. For a library used elsewhere, hand over the headers and the `.lib` (and `.dll`), built for each configuration and platform. A static library has a Librarian page in place of the Linker page.'] },
      { h: 'Exporting from a DLL', p: ['A DLL exports nothing unless you say so, and the program that uses it then fails to link. Mark the public functions and classes with a macro that means export while building the DLL and import everywhere else. Define `ROBOT_BUILD_DLL` in the DLL project’s Preprocessor Definitions only.'],
        code: { title: 'include/robot/distance.h for a DLL', text: `#pragma once

#ifdef ROBOT_BUILD_DLL
#define ROBOT_API __declspec(dllexport)
#else
#define ROBOT_API __declspec(dllimport)
#endif

namespace robot {

ROBOT_API double distance(double x1, double y1, double x2, double y2);

}  // namespace robot` } },
      { h: 'The same from the command line', p: ['Run these in an “x64 Native Tools Command Prompt”, from the solution folder. These are Release builds.'],
        code: { title: 'Commands', text: `rem static library
cl /c /std:c++20 /EHsc /O2 /MD /I include Robot\\distance.cpp
lib /OUT:robot.lib distance.obj

rem program that links it
cl /std:c++20 /EHsc /O2 /MD /I include App\\main.cpp /link /LIBPATH:. robot.lib

rem DLL instead: writes robot.dll and the import library robot.lib
rem (needs the ROBOT_API header above; compile main.cpp against it too)
cl /LD /std:c++20 /EHsc /O2 /MD /DROBOT_BUILD_DLL /I include Robot\\distance.cpp /Fe:robot.dll` } },
      { h: 'Run, debug and command line', table: { head: ['Action', 'Key or command'], rows: [
        ['Build the solution', 'Ctrl+Shift+B'],
        ['Run with the debugger, or without it', 'F5, or Ctrl+F5'],
        ['Set a breakpoint, step over, step into', 'F9, F10, F11'],
        ['Run tests', 'Test > Test Explorer'],
        ['Build from a Developer Command Prompt', '`msbuild MyRobot.sln /p:Configuration=Release /p:Platform=x64 /m`']
      ] } },
      { h: 'Common errors', table: { head: ['Error', 'Usual cause'], rows: [
        ['`C1083` cannot open include file', 'the include directory is missing for this configuration'],
        ['`LNK2019` unresolved external symbol', 'no reference to the library, or a `.cpp` file not added to the project'],
        ['`LNK2005` already defined', 'a definition in a header that several files include'],
        ['`LNK2038` mismatch detected', 'Debug and Release code, or different runtime libraries, linked together']
      ] }, p: ['Visual Studio can also open a CMake project directly (File > Open > Folder), using the same `CMakeLists.txt` and presets as every other platform.'] }
    ] },
    { id: 'cmake', title: 'CMake', parts: [
      { p: [
        'CMake is not a compiler or a build tool. It reads `CMakeLists.txt` and *generates* files for one: Ninja, Make or a Visual Studio solution. One description then works on every platform.',
        'It works in two steps. *Configure* finds the compiler and writes the build files into a build folder. *Build* runs the build tool. The central idea is the *target*: a library or executable, with its own sources, include folders, options and dependencies.'
      ] },
      { h: 'File structure', code: { title: 'Folder layout', text: `my_robot/
  CMakeLists.txt           what to build
  CMakePresets.json        named settings: debug, release
  include/robot/distance.h public headers
  src/distance.cpp         library code
  src/main.cpp             the program
  tests/distance_test.cpp
  build/                   generated output: never edit or commit, safe to delete` } },
      { h: 'The project files', code: { title: 'CMakeLists.txt', text: file('CMakeLists.txt') } },
      { code: { title: 'CMakePresets.json', text: file('CMakePresets.json') } },
      { code: { title: 'include/robot/distance.h', text: file('include/robot/distance.h') } },
      { code: { title: 'src/distance.cpp', text: file('src/distance.cpp') } },
      { code: { title: 'src/main.cpp', text: file('src/main.cpp') } },
      { code: { title: 'tests/distance_test.cpp', text: file('tests/distance_test.cpp') } },
      { h: 'Build, test and run', p: ['The presets use Ninja, so install CMake and Ninja first. On Windows, run these from a Developer Command Prompt so that the compiler is found. The same project is in the wiki’s repository under `examples/cmake-project`.'],
        code: { title: 'Commands', text: `cmake --preset debug          # configure
cmake --build --preset debug  # build
ctest --preset debug          # run the tests
./build/debug/robot_app       # run (build\\debug\\robot_app.exe on Windows)

# without presets
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release` } },
      { h: 'What PUBLIC and PRIVATE mean', table: { head: ['Keyword', 'Used by this target', 'Passed on to targets that link it'], rows: [
        ['`PRIVATE`', 'yes', 'no'],
        ['`PUBLIC`', 'yes', 'yes'],
        ['`INTERFACE`', 'no', 'yes']
      ] }, p: ['`include` is `PUBLIC` because users of the library need its headers. The warning flags are `PRIVATE` because they are nobody else’s business. Set things on targets with the `target_` commands, not with global ones. Add libraries from elsewhere with `find_package`, or with `FetchContent` to download them at configure time.'] }
    ] }
  ]
};
