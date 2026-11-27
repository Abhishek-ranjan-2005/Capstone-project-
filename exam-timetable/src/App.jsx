import { useState, useMemo, useEffect, useRef } from 'react';
import Graph from './Graph.jsx';
import Timetable from './Timetable.jsx';
import EditableText from './EditableText.jsx';
import { buildGraph, solve, verify } from './coloring.js';

const DEMO_SUBJECTS = ['Maths', 'Physics', 'Chemistry', 'English', 'CS', 'Biology'];
const DEMO_STUDENTS = [
  ['Maths', 'Physics', 'CS'], ['Maths', 'Chemistry'], ['Physics', 'English'], ['Chemistry', 'Biology'],
  ['English', 'CS'], ['Biology', 'Maths'], ['Physics', 'Chemistry'],
].map((subs, i) => ({ id: i + 1, name: 'Student ' + (i + 1), subs }));

const today = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);
const DEFAULT_SETTINGS = {
  perDay: 2, startDate: today(), skipWeekends: true,
  times: ['09:00 – 12:00', '14:00 – 17:00', '17:30 – 20:30'],
};
const KEY = 'exam-timetable-v2';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}

export default function App() {
  const saved = useRef(load()).current;
  const [subjects, setSubjects] = useState(saved.subjects || []);
  const [students, setStudents] = useState(saved.students || []);
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS, ...(saved.settings || {}) });
  const [generated, setGenerated] = useState(!!saved.generated);
  const [text, setText] = useState('');
  const resultRef = useRef(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ subjects, students, settings, generated })); } catch {}
  }, [subjects, students, settings, generated]);

  /* ---------- subjects ---------- */
  const addSubject = () => {
    const t = text.trim();
    if (t && !subjects.includes(t)) setSubjects([...subjects, t]);
    setText('');
  };
  const renameSubject = (old, name) => {
    if (subjects.includes(name)) return false; // names must be unique
    setSubjects(subjects.map((s) => (s === old ? name : s)));
    setStudents(students.map((st) => ({ ...st, subs: st.subs.map((s) => (s === old ? name : s)) })));
  };
  const removeSubject = (s) => {
    setSubjects(subjects.filter((x) => x !== s));
    setStudents(students.map((st) => ({ ...st, subs: st.subs.filter((x) => x !== s) })));
  };

  /* ---------- students ---------- */
  const addStudent = () =>
    setStudents([...students, { id: Date.now() + Math.random(), name: 'Student ' + (students.length + 1), subs: [] }]);
  const patchStudent = (id, fn) => setStudents(students.map((st) => (st.id === id ? fn(st) : st)));

  const loadDemo = () => { setSubjects(DEMO_SUBJECTS); setStudents(DEMO_STUDENTS); setGenerated(false); };
  const clearAll = () => { setSubjects([]); setStudents([]); setGenerated(false); };

  /* ---------- result (recomputed live after every edit) ---------- */
  const res = useMemo(() => {
    if (!generated || subjects.length === 0) return null;
    const graph = buildGraph(subjects, students);
    const out = solve(graph);
    return { ...out, graph, ok: verify(graph, out.colors), edges: graph.flat().reduce((a, b) => a + b, 0) / 2 };
  }, [generated, subjects, students]);

  const generate = () => {
    setGenerated(true);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };
  const setTime = (i, v) => setSettings({ ...settings, times: settings.times.map((t, k) => (k === i ? v : t)) });

  return (
    <div className="wrap">
      <header>
        <h1>Exam timetable generator</h1>
        <p className="sub">
          Subjects that share a student can’t be on the same slot. Graph coloring with backtracking
          finds the fewest slots, then lays them out as a dated timetable.
        </p>
        <div className="actions">
          <button onClick={loadDemo}>Load sample data</button>
          <button onClick={clearAll}>Clear all</button>
        </div>
      </header>

      <div className="grid">
        <section className="card">
          <h2><span className="num">1</span> Subjects <small>{subjects.length}</small></h2>
          <div className="row">
            <input value={text} onChange={(e) => setText(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && addSubject()}
                   placeholder="Type a subject, press Enter" aria-label="New subject" />
            <button className="primary" onClick={addSubject}>Add</button>
          </div>
          {subjects.length === 0 && <p className="empty">No subjects yet.</p>}
          <ul className="list-rows">
            {subjects.map((s) => (
              <li key={s}>
                <EditableText value={s} onCommit={(v) => renameSubject(s, v)} label={'Rename ' + s} />
                <span className="meta">{students.filter((st) => st.subs.includes(s)).length} students</span>
                <button className="x" onClick={() => removeSubject(s)} aria-label={'Delete ' + s}>Delete</button>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2><span className="num">2</span> Students <small>{students.length}</small></h2>
          {students.length === 0 && <p className="empty">Add students, then choose the subjects each one writes.</p>}
          {students.map((st) => {
            const free = subjects.filter((s) => !st.subs.includes(s));
            return (
              <div className="stu" key={st.id}>
                <div className="stu-h">
                  <EditableText className="name" value={st.name} label="Student name"
                                onCommit={(v) => patchStudent(st.id, (x) => ({ ...x, name: v }))} />
                  <button className="x" onClick={() => setStudents(students.filter((x) => x.id !== st.id))}>Delete</button>
                </div>
                <div className="chips">
                  {st.subs.map((s) => (
                    <button key={s} className="chip on" title="Remove from this student"
                            onClick={() => patchStudent(st.id, (x) => ({ ...x, subs: x.subs.filter((y) => y !== s) }))}>
                      {s} ×
                    </button>
                  ))}
                  {free.length > 0 && (
                    <select className="add-sub" value="" aria-label={'Add subject to ' + st.name}
                            onChange={(e) => e.target.value && patchStudent(st.id, (x) => ({ ...x, subs: [...x.subs, e.target.value] }))}>
                      <option value="">+ Add subject</option>
                      {free.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}
                  {st.subs.length === 0 && free.length === 0 && <span className="empty">Add subjects first.</span>}
                </div>
              </div>
            );
          })}
          <div className="actions">
            <button onClick={addStudent} disabled={subjects.length === 0}>Add student</button>
          </div>
        </section>
      </div>

      <section className="card">
        <h2><span className="num">3</span> Exam days</h2>
        <div className="form">
          <label>First exam day
            <input type="date" value={settings.startDate} onChange={(e) => setSettings({ ...settings, startDate: e.target.value })} />
          </label>
          <label>Sessions per day
            <select value={settings.perDay} onChange={(e) => setSettings({ ...settings, perDay: +e.target.value })}>
              <option value={1}>1</option><option value={2}>2</option><option value={3}>3</option>
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={settings.skipWeekends} onChange={(e) => setSettings({ ...settings, skipWeekends: e.target.checked })} />
            Skip Saturday and Sunday
          </label>
        </div>
        <div className="form">
          {Array.from({ length: settings.perDay }, (_, i) => (
            <label key={i}>Session {i + 1} time
              <input value={settings.times[i]} onChange={(e) => setTime(i, e.target.value)} />
            </label>
          ))}
        </div>
        <div className="actions">
          <button className="primary big" onClick={generate} disabled={subjects.length === 0}>Generate timetable</button>
        </div>
      </section>

      <div ref={resultRef}>
        {res && (
          <section className="card result">
            <h2><span className="num">4</span> Your timetable</h2>
            <div className="stats">
              <div className="stat"><b>{res.m}</b>slots needed</div>
              <div className="stat"><b>{res.edges}</b>conflicts</div>
              <div className="stat"><b>{res.steps}</b>backtracking steps</div>
              <div className="stat"><b className={res.ok ? 'ok' : 'bad'}>{res.ok ? 'Pass' : 'Fail'}</b>clash check</div>
            </div>
            <Timetable res={res} subjects={subjects} students={students} settings={settings} />
            <h3>Conflict graph</h3>
            <p className="empty">Each circle is a subject, each line means a student takes both, and each color is one slot.</p>
            <Graph subjects={subjects} graph={res.graph} colors={res.colors} />
          </section>
        )}
      </div>
    </div>
  );
}
