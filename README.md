# Rubiks-cube-solver
Rubik's Cube Solver is a web application that helps users solve a Rubik's Cube step by step. Users enter the current configuration of the cube, and the application generates a solution with the necessary moves to solve it.

## Solver
 
- Color editor: paint the 54 stickers face by face, with a color palette and previous/next face navigation.
- Camera scan: point the camera at a face and the 9 colors are detected and applied automatically.
- Cube validation: clear error messages for impossible cubes (wrong color counts, duplicate pieces, twisted corners, flipped edges, swapped pieces).
- Two-phase solver that finds a short solution and keeps improving it for a fraction of a second.
- Step by step playback with previous/next buttons, a move counter and the current move shown under the cube.
- Auto play: runs one move every N seconds, with adjustable interval and turn speed.
- Progress is saved in the browser, so a refresh keeps the cube colors, the solution, the current step, the editor state, the view and the settings.
- Clear button to reset all stickers to gray.

## Simulator
 
- Interactive 3D cube rendered on a 2D canvas.
- Drag to rotate the view, scroll or pinch to zoom.
- Face moves (U, D, L, R, F, B), middle slices (M, E, S) and their inverses.

## Notation
 
| Move | Meaning |
| --- | --- |
| U, D, L, R, F, B | Turn the Up, Down, Left, Right, Front or Back face 90° clockwise |
| R' | Counterclockwise quarter turn |
| R2 | Half turn |
| M, E, S | Middle slices between L/R, U/D and F/B |

## How the solver works

1. The cube colors are converted into a cubie representation (corner and edge permutation and orientation).
2. Phase 1 searches for moves that bring the cube into the subgroup where corner twist, edge flip and the middle-layer edges are solved.
3. Phase 2 finishes the solve using only U, D, U2, D2, R2, L2, F2 and B2.
4. Move tables and pruning tables are generated on the first solve and guide an IDA* search.
5. The result is verified by applying it to the original cube before it is shown.

## Privacy

Everything runs in the browser. Cube data and settings are stored only in local storage on your device. The camera is used only while the scanner is open, and images are never saved or uploaded.

## Report a bug

Open an issue in the [issues section](https://github.com/MihaiCulbida/Rubiks-cube-solver/issues) of the repository.

---

Simulator live at [mihaiculbida.github.io/Rubiks-cube-solver/simulator](https://mihaiculbida.github.io/Rubiks-cube-solver/simulator)

Solver live at [mihaiculbida.github.io/Rubiks-cube-solver](https://mihaiculbida.github.io/Rubiks-cube-solver)
