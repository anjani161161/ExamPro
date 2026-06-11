import React from 'react';
import { fetchQuestionBank, fetchExams } from '../../api/teacherApi.js';

export default function QuestionBank() {
  const [exams, setExams] = React.useState([]);
  const [selectedExamId, setSelectedExamId] = React.useState('');
  const [questions, setQuestions] = React.useState([]);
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
    if (!selectedExamId) return;

    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await fetchQuestionBank(selectedExamId);
        if (!alive) return;
        setQuestions(data.questions || data || []);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load questions');
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [selectedExamId]);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Question Bank</h1>
          <p className="subtle">View questions per exam.</p>
        </div>
      </div>

      <div className="grid-2">
        <label className="label">
          Select Exam
          <select
            className="input"
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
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

      {!loading && !error && selectedExamId && (
        <div className="card">
          <h3>Questions</h3>
          {!questions.length ? (
            <div className="muted">No questions found.</div>
          ) : (
            <div className="question-list">
              {questions.map((q) => (
                <div key={q._id} className="question-item">
                  <div className="question-text">{q.question}</div>
                  {Array.isArray(q.options) && (
                    <div className="question-options">
                      {q.options.map((opt, idx) => (
                        <div key={idx} className="muted small">
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}
                  {q.correctAnswer ? (
                    <div className="muted small">Correct: {q.correctAnswer}</div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
