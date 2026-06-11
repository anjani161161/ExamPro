import React from 'react';
import { fetchExams } from '../../api/examsApi.js';
import { fetchMyResults } from '../../api/resultsApi.js';

export default function TeacherDashboard() {
  const [exams, setExams] = React.useState([]);
  const [results, setResults] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const [examsData, resultsData] = await Promise.all([fetchExams(), fetchMyResults()]);
        if (!alive) return;
        setExams(examsData.exams || []);
        // Backend returns results with populate; for teacher it will return results where req.user is teacher.
        setResults(resultsData.results || []);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load dashboard');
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
          <h1>Teacher Dashboard</h1>
          <p className="subtle">Create exams, manage content, and review student outcomes.</p>
        </div>
      </div>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <div className="grid-2">
          <div className="card">
            <h3>Exams</h3>
            <div className="kpi-value">{exams.length}</div>
            <div className="kpi-label">Total available exams</div>
          </div>
          <div className="card">
            <h3>My Results</h3>
            <div className="kpi-value">{results.length}</div>
            <div className="kpi-label">Teacher role results via /results/me</div>
          </div>
        </div>
      )}
    </div>
  );
}

