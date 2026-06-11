import React from 'react';
import { fetchExams, fetchStudentResults, publishResults } from '../../api/teacherApi.js';

export default function PublishResults() {
  const [exams, setExams] = React.useState([]);
  const [examId, setExamId] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [publishing, setPublishing] = React.useState(false);
  const [error, setError] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [results, setResults] = React.useState([]);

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
        setError('');
        setMessage('');
        const data = await fetchStudentResults(examId);
        if (!alive) return;
        setResults(data.results || data || []);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load results');
      }
    })();

    return () => {
      alive = false;
    };
  }, [examId]);

  async function onPublish(published) {
    if (!examId) return;

    try {
      setPublishing(true);
      setError('');
      setMessage('');

      await publishResults(examId, published);

      // refresh
      const data = await fetchStudentResults(examId);
      setResults(data.results || data || []);

      setMessage(published ? 'Results published.' : 'Results unpublished.');
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to publish results');
    } finally {
      setPublishing(false);
    }
  }

  const publishedCount = results.filter((r) => r.published === true).length;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Publish Results</h1>
          <p className="subtle">Publish student results for an exam.</p>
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

      {error && <div className="error">{error}</div>}
      {message && <div className="muted">{message}</div>}

      {!loading && examId && (
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="muted small">Published results</div>
              <div className="kpi-value">{publishedCount}</div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn" type="button" onClick={() => onPublish(true)} disabled={publishing}>
                {publishing ? 'Publishing...' : 'Publish'}
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => onPublish(false)} disabled={publishing}>
                Unpublish
              </button>
            </div>
          </div>
        </div>
      )}

      {examId && results?.length ? (
        <div className="table-wrap" style={{ marginTop: 18 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Score</th>
                <th>Published</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r._id || `${r.studentId}-${r.examId}`}>
                  <td>{r.studentName || r.student?.name || r.studentId}</td>
                  <td>{r.score}</td>
                  <td>{r.published ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
