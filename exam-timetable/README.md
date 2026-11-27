# Exam Timetable Generation Using Graph Coloring (DAA Project 8)

Subjects are vertices, shared students create edges (conflicts). Backtracking
m-coloring finds the minimum number of exam slots.

## Run the React app
Requires Node.js 18+ (https://nodejs.org).

    npm install
    npm run dev

Open the URL shown in the terminal (usually http://localhost:5173).

## Run the Python version (console)

    python backend/exam_timetable.py --demo

## Files
- src/coloring.js  - graph building + backtracking algorithm
- src/Graph.jsx    - SVG conflict graph
- src/App.jsx      - UI
- backend/exam_timetable.py - same algorithm in Python

## Complexity
Time O(m^n) worst case (graph coloring is NP-complete); space O(n^2) for the adjacency matrix.
