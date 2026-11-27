"""
Project 8: Exam Timetable Generation Using Graph Coloring (Backtracking)
Subject: Design and Analysis of Algorithms (DAA)

Idea
----
- Each SUBJECT is a VERTEX.
- If two subjects have at least one COMMON STUDENT, add an EDGE (conflict).
- Assign each vertex a COLOR (= exam slot) so that no two adjacent vertices
  share a color. The minimum number of colors = chromatic number = minimum
  number of exam slots needed.
- The m-coloring problem is solved with BACKTRACKING. We try m = 1, 2, 3, ...
  and the first m that works is the minimum number of slots.

Run:
    python exam_timetable.py          -> interactive mode
    python exam_timetable.py --demo   -> built-in sample data
"""

import sys
from datetime import date, timedelta
from itertools import combinations


# --------------------------------------------------------------------------
# 1. Build the conflict graph
# --------------------------------------------------------------------------
def build_graph(subjects, enrollments):
    """
    subjects    : list of subject names
    enrollments : dict  student -> list of subjects that student writes
    returns     : adjacency matrix (n x n) with 1 where a conflict exists
    """
    idx = {s: i for i, s in enumerate(subjects)}
    n = len(subjects)
    graph = [[0] * n for _ in range(n)]
    for student, subs in enrollments.items():
        for a, b in combinations(set(subs), 2):
            i, j = idx[a], idx[b]
            graph[i][j] = graph[j][i] = 1
    return graph


# --------------------------------------------------------------------------
# 2. Backtracking graph coloring
# --------------------------------------------------------------------------
def is_safe(v, color, graph, colors):
    """Can vertex v take 'color'? (no adjacent vertex already has it)"""
    for u in range(len(graph)):
        if graph[v][u] == 1 and colors[u] == color:
            return False
    return True


def color_util(pos, order, graph, m, colors):
    """Recursively color vertices in 'order' using at most m colors."""
    if pos == len(order):                 # all vertices colored
        return True
    v = order[pos]
    for c in range(1, m + 1):
        if is_safe(v, c, graph, colors):
            colors[v] = c                 # choose
            if color_util(pos + 1, order, graph, m, colors):
                return True
            colors[v] = 0                 # un-choose (BACKTRACK)
    return False


def graph_coloring(graph):
    """
    Finds the minimum number of colors by trying m = 1, 2, ... n.
    Vertices are processed in decreasing order of degree (pruning heuristic).
    returns (min_colors, colors list)
    """
    n = len(graph)
    if n == 0:
        return 0, []
    degree = [sum(row) for row in graph]
    order = sorted(range(n), key=lambda v: -degree[v])

    for m in range(1, n + 1):
        colors = [0] * n
        if color_util(0, order, graph, m, colors):
            return m, colors
    return n, list(range(1, n + 1))       # unreachable safety net


# --------------------------------------------------------------------------
# 3. Verification and display
# --------------------------------------------------------------------------
def verify(graph, colors):
    n = len(graph)
    return all(not (graph[i][j] and colors[i] == colors[j])
               for i in range(n) for j in range(i + 1, n))


def print_matrix(subjects, graph):
    w = max(len(s) for s in subjects) + 2
    print("\nConflict (Adjacency) Matrix")
    print(" " * w + "".join(f"{s:>{w}}" for s in subjects))
    for i, s in enumerate(subjects):
        print(f"{s:<{w}}" + "".join(f"{graph[i][j]:>{w}}" for j in range(len(subjects))))


def print_conflicts(subjects, graph):
    print("\nConflicts (edges):")
    found = False
    for i in range(len(subjects)):
        for j in range(i + 1, len(subjects)):
            if graph[i][j]:
                print(f"  {subjects[i]} -- {subjects[j]}")
                found = True
    if not found:
        print("  None (all exams can be in one slot)")


def print_timetable(subjects, m, colors, sessions_per_day=2, start=None):
    """Print a dated timetable: Day | Date | Session | Subjects."""
    start = start or date.today() + timedelta(days=1)
    times = ["09:00-12:00", "14:00-17:00", "17:30-20:30"]
    days, d = [], start
    while len(days) < -(-m // sessions_per_day):          # ceil division
        if d.weekday() < 5:                                # skip Sat/Sun
            days.append(d)
        d += timedelta(days=1)

    rows = []
    for slot in range(1, m + 1):
        day = days[(slot - 1) // sessions_per_day]
        session = (slot - 1) % sessions_per_day
        group = ", ".join(subjects[i] for i in range(len(subjects)) if colors[i] == slot)
        rows.append((day.strftime("%a"), day.strftime("%d-%b-%Y"), times[session], group))

    head = ("Day", "Date", "Time", "Subjects")
    widths = [max(len(str(r[c])) for r in rows + [head]) for c in range(4)]
    line = "+" + "+".join("-" * (w + 2) for w in widths) + "+"
    fmt = lambda r: "| " + " | ".join(str(v).ljust(w) for v, w in zip(r, widths)) + " |"

    print(f"\nMinimum number of exam slots required = {m}\n")
    print(line); print(fmt(head)); print(line)
    for r in rows:
        print(fmt(r))
    print(line)


# --------------------------------------------------------------------------
# 4. Input handling
# --------------------------------------------------------------------------
def demo_data():
    subjects = ["Maths", "Physics", "Chemistry", "English", "CS", "Biology"]
    enrollments = {
        "S1": ["Maths", "Physics", "CS"],
        "S2": ["Maths", "Chemistry"],
        "S3": ["Physics", "English"],
        "S4": ["Chemistry", "Biology"],
        "S5": ["English", "CS"],
        "S6": ["Biology", "Maths"],
        "S7": ["Physics", "Chemistry"],
    }
    return subjects, enrollments


def read_input():
    n = int(input("Number of subjects: "))
    subjects = []
    for i in range(n):
        subjects.append(input(f"  Name of subject {i + 1}: ").strip())

    k = int(input("Number of students: "))
    enrollments = {}
    print("For each student enter subjects separated by commas.")
    for i in range(k):
        raw = input(f"  Student {i + 1} subjects: ")
        subs = [s.strip() for s in raw.split(",") if s.strip()]
        for s in subs:
            if s not in subjects:
                print(f"    '{s}' is not in the subject list - ignored.")
        enrollments[f"S{i + 1}"] = [s for s in subs if s in subjects]
    return subjects, enrollments


# --------------------------------------------------------------------------
# 5. Main
# --------------------------------------------------------------------------
def main():
    if "--demo" in sys.argv:
        subjects, enrollments = demo_data()
        print("Using built-in demo data.")
    else:
        subjects, enrollments = read_input()

    graph = build_graph(subjects, enrollments)
    print_matrix(subjects, graph)
    print_conflicts(subjects, graph)

    m, colors = graph_coloring(graph)
    print_timetable(subjects, m, colors)
    print("Verification:", "PASSED - no clashes" if verify(graph, colors) else "FAILED")


if __name__ == "__main__":
    main()
