import React from 'react';
import { fetchExams, fetchExamWithQuestions } from '../../api/examsApi.js';
import { updateExamStatus, deleteExam } from '../../api/teacherApi.js';

export default function ManageExams() {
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
        setExams(data.exams || []);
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

  async function onToggleStatus(examId, status) {
    try {
      await updateExamStatus(examId, status);
      const data = await fetchExams();
      setExams(data.exams || []);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to update status');
    }
  }

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Manage Exams</h1>
          <p className="subtle">Activate/deactivate and delete exams.</p>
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
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e._id}>
                  <td>{e.title}</td>
                  <td>{e.subject}</td>
                  <td>{e.status || 'active'}</td>
                  <td>
                    <div className="toolbar">
                      <button className="btn" type="button" onClick={() => onToggleStatus(e._id, (e.status || 'active') === 'active' ? 'inactive' : 'active')}>
                        Toggle Status
                      </button>
                      <button
                        className="btn"
                        type="button"
                        onClick={async () => {
                          if (!confirm('Delete this exam?')) return;
                          try {
                            await deleteExam(e._id);
                            const data = await fetchExams();
                            setExams(data.exams || []);
                          } catch (ex) {
                            setError(ex?.response?.data?.message || ex.message || 'Delete failed');
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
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

