// Graph coloring with backtracking (DAA project: exam timetable generation)

// Subjects = vertices, common student = edge (conflict).
export function buildGraph(subjects, students) {
  const n = subjects.length;
  const g = Array.from({ length: n }, () => Array(n).fill(0));
  students.forEach((st) => {
    const ids = st.subs.map((s) => subjects.indexOf(s)).filter((i) => i >= 0);
    for (let a = 0; a < ids.length; a++)
      for (let b = a + 1; b < ids.length; b++) g[ids[a]][ids[b]] = g[ids[b]][ids[a]] = 1;
  });
  return g;
}

// Try m = 1, 2, 3 ... colors; the first m that works is the minimum number of slots.
export function solve(g) {
  const n = g.length;
  let steps = 0;
  if (n === 0) return { m: 0, colors: [], steps };
  const deg = g.map((r) => r.reduce((a, b) => a + b, 0));
  const order = [...Array(n).keys()].sort((a, b) => deg[b] - deg[a]); // highest degree first

  for (let m = 1; m <= n; m++) {
    const colors = Array(n).fill(0);
    const rec = (pos) => {
      if (pos === n) return true;
      const v = order[pos];
      for (let c = 1; c <= m; c++) {
        steps++;
        if (g[v].every((e, u) => !(e && colors[u] === c))) { // is_safe
          colors[v] = c;
          if (rec(pos + 1)) return true;
          colors[v] = 0; // backtrack
        }
      }
      return false;
    };
    if (rec(0)) return { m, colors, steps };
  }
  return { m: 0, colors: [], steps };
}

export function verify(g, colors) {
  return g.every((row, i) => row.every((e, j) => !(e && colors[i] === colors[j])));
}

// Turn slot numbers into real exam days (optionally skipping weekends).
export function examDates(m, perDay, startDate, skipWeekends) {
  const days = Math.ceil(m / perDay);
  const out = [];
  const cur = new Date(startDate + 'T00:00:00');
  while (out.length < days) {
    const wd = cur.getDay();
    if (!(skipWeekends && (wd === 0 || wd === 6))) out.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}
