import React from 'react';
import { fetchExams, fetchStudentResults } from '../../api/teacherApi.js';

export default function StudentResults() {
  const [exams, setExams] = React.useState([]);
  const [examId, setExamId] = React.useState('');
  const [results, setResults] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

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
        const data = await fetchStudentResults(examId);
        if (!alive) return;
        setResults(data.results || data || []);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load results');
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
          <h1>Student Results</h1>
          <p className="subtle">View submitted results per exam.</p>
        </div>
      </div>

      <div className="grid-2">
        <label className="label">
          Select Exam
          <select
            className="input"
            value={examId}
            onChange={(e) => setExamId(e.target.value)}
          >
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

      {!loading && !error && examId && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r._id || `${r.studentId}-${r.examId}`}>
                  <td>{r.studentName || r.student?.name || r.studentId}</td>
                  <td>{r.score}</td>
                  <td>{r.percentage}%</td>
                  <td>
                    {r.submittedAt
                      ? new Date(r.submittedAt).toLocaleString()
                      : ''}
                  </td>
                </tr>
              ))}
              {!results.length && (
                <tr>
                  <td colSpan={4} className="muted">
                    No results found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
