import React from 'react';
import { fetchExams, fetchAttendance } from '../../api/teacherApi.js';

export default function Attendance() {
  const [exams, setExams] = React.useState([]);
  const [examId, setExamId] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const [attendance, setAttendance] = React.useState(null);

  React.useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setError('');
        const data = await fetchExams();
        if (!alive) return;
        setExams(data.exams || []);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load exams');
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  React.useEffect(() => {
    if (!examId) return;

    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await fetchAttendance(examId);
        if (!alive) return;
        setAttendance(data.attendance || data || null);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load attendance');
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [examId]);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Attendance</h1>
          <p className="subtle">Attendance summary for a selected exam.</p>
        </div>
      </div>

      <div className="grid-2">
        <label className="label">
          Select Exam
          <select className="input" value={examId} onChange={(e) => setExamId(e.target.value)}>
            <option value="">-- choose --</option>
            {exams.map((ex) => (
              <option key={ex._id} value={ex._id}>
                {ex.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {attendance && !loading && (
        <div className="grid-3" style={{ marginTop: 14 }}>
          <div className="card">
            <h3>Submitted</h3>
            <div className="kpi-value">{attendance.submitted || 0}</div>
          </div>
          <div className="card">
            <h3>In Progress</h3>
            <div className="kpi-value">{attendance.inProgress || attendance.in_progress || 0}</div>
          </div>
          <div className="card">
            <h3>Expired</h3>
            <div className="kpi-value">{attendance.expired || 0}</div>
          </div>
        </div>
      )}
    </div>
  );
}
