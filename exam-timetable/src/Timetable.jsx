import { useState } from 'react';
import { PALETTE } from './Graph.jsx';
import { examDates } from './coloring.js';

const fmt = (d) => d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export default function Timetable({ res, subjects, students, settings }) {
  const [view, setView] = useState('grid');
  const { perDay, startDate, skipWeekends, times } = settings;
  const dates = examDates(res.m, perDay, startDate, skipWeekends);
  const count = (s) => students.filter((st) => st.subs.includes(s)).length;
  const inSlot = (slot) => subjects.map((s, i) => ({ s, i })).filter(({ i }) => res.colors[i] === slot);

  const pill = ({ s, i }) => (
    <div className="exam" key={s} style={{ borderColor: PALETTE[(res.colors[i] - 1) % PALETTE.length], background: PALETTE[(res.colors[i] - 1) % PALETTE.length] + '22' }}>
      <b>{s}</b>
      <span>{count(s)} students</span>
    </div>
  );

  return (
    <div>
      <div className="tt-bar">
        <div className="seg" role="tablist">
          <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}>Timetable</button>
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>List</button>
        </div>
        <button onClick={() => window.print()}>Print</button>
      </div>

      {view === 'grid' ? (
        <div className="scroll">
          <table className="tt">
            <thead>
              <tr>
                <th>Date</th>
                {Array.from({ length: perDay }, (_, s) => (
                  <th key={s}>Session {s + 1}<small>{times[s]}</small></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dates.map((d, di) => (
                <tr key={di}>
                  <th scope="row">{fmt(d)}</th>
                  {Array.from({ length: perDay }, (_, s) => {
                    const slot = di * perDay + s + 1;
                    return <td key={s}>{slot <= res.m ? inSlot(slot).map(pill) : <span className="none">No exam</span>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="scroll">
          <table className="tt list">
            <thead><tr><th>Slot</th><th>Date</th><th>Time</th><th>Subjects</th></tr></thead>
            <tbody>
              {Array.from({ length: res.m }, (_, k) => k + 1).map((slot) => (
                <tr key={slot}>
                  <td>{slot}</td>
                  <td>{fmt(dates[Math.floor((slot - 1) / perDay)])}</td>
                  <td>{times[(slot - 1) % perDay]}</td>
                  <td>{inSlot(slot).map(({ s }) => s).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
