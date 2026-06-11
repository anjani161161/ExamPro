import React from 'react';

import { fetchLeaderboard } from '../../api/resultsApi.js';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchLeaderboard();
        if (!alive) return;
        setLeaderboard(data);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load leaderboard');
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
          <h1>Leaderboard</h1>
          <p className="subtle">Top performers across exams.</p>
        </div>
      </div>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student</th>
                <th>Exam</th>
                <th>Subject</th>
                <th>Score</th>
                <th>Percentage</th>
              </tr>

            </thead>
            <tbody>
              {leaderboard.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.rank ?? idx + 1}</td>
                  <td>
                    <div className="cell-title">{row.studentName}</div>
                    <div className="muted small">{row.studentEmail}</div>
                  </td>
                  <td>{row.examTitle ?? row.examId}</td>
                  <td>{row.subject}</td>
                  <td>{row.score}</td>
                  <td>{row.percentage?.toFixed?.(2) ?? row.percentage}%</td>

                </tr>
              ))}
              {!leaderboard.length && (
                <tr>
                  <td colSpan={5} className="muted">
                    No leaderboard data.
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

