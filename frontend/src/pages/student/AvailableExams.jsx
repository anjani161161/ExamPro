import React from 'react';

import { fetchExams } from '../../api/examsApi.js';

export default function AvailableExams() {
  const [exams, setExams] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchExams();
        if (!alive) return;
        setExams(data);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load exams');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Available Exams</h1>
          <p className="subtle">Select an exam to take (UI scaffold).</p>
        </div>
      </div>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Duration</th>
                <th>Total Marks</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e._id}>
                  <td>{e.title}</td>
                  <td>{e.subject}</td>
                  <td>{e.duration} sec</td>
                  <td>{e.totalMarks}</td>
                </tr>
              ))}
              {!exams.length && (
                <tr>
                  <td colSpan={4} className="muted">
                    No exams found.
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

