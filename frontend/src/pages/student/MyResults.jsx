import React from 'react';

import { fetchMyResults } from '../../api/resultsApi.js';

export default function MyResults() {
  const [results, setResults] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchMyResults();
        if (!alive) return;
        setResults(data);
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
  }, []);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Results</h1>
          <p className="subtle">Your latest submissions.</p>
        </div>
      </div>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r._id}>
                  <td>
                    <div className="cell-title">{r.examId?.title}</div>
                    <div className="muted small">{r.examId?.subject}</div>
                  </td>
                  <td>{r.score}</td>
                  <td>{r.percentage?.toFixed?.(2) ?? r.percentage}%</td>
                  <td>{new Date(r.submittedAt).toLocaleString()}</td>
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

