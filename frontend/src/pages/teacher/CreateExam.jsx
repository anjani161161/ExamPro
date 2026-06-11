import React from 'react';
import { createExam, createExamWithQuestions, fetchExamWithQuestions } from '../../api/teacherApi.js';

export default function CreateExam() {
  const [form, setForm] = React.useState({ title: '', subject: '', duration: 60, totalMarks: 100 });
  const [questionsText, setQuestionsText] = React.useState(
    JSON.stringify(
      [
        {
          question: 'Example question?',
          options: ['A', 'B', 'C', 'D'],
          correctAnswer: 'A'
        }
      ],
      null,
      2
    )
  );
  const [examId, setExamId] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState('');

  async function onCreate(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    let parsedQuestions;
    try {
      parsedQuestions = JSON.parse(questionsText);
    } catch {
      setError('Questions must be valid JSON array');
      return;
    }

    setLoading(true);
    try {
      // 1) create exam
      const created = await createExam(form);
      const newExamId = created?.exam?._id || created?.examId || created?._id;
      if (!newExamId) throw new Error('Exam create failed (missing exam id)');
      setExamId(newExamId);

      // 2) add questions
      await createExamWithQuestions(newExamId, parsedQuestions);

      setSuccess('Exam created and questions added');
    } catch (e2) {
      setError(e2?.response?.data?.message || e2.message || 'Failed to create exam');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Create Exam</h1>
          <p className="subtle">Create an exam and upload questions.</p>
        </div>
      </div>

      <form className="form" onSubmit={onCreate}>
        <label className="label">
          Title
          <input className="input" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
        </label>

        <label className="label">
          Subject
          <input className="input" value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} required />
        </label>

        <div className="grid-2">
          <label className="label">
            Duration (seconds)
            <input
              className="input"
              type="number"
              value={form.duration}
              onChange={(e) => setForm((p) => ({ ...p, duration: Number(e.target.value) }))}
              required
            />
          </label>

          <label className="label">
            Total Marks
            <input
              className="input"
              type="number"
              value={form.totalMarks}
              onChange={(e) => setForm((p) => ({ ...p, totalMarks: Number(e.target.value) }))}
              required
            />
          </label>
        </div>

        <label className="label">
          Questions JSON (array)
          <textarea
            className="input"
            style={{ minHeight: 160, fontFamily: 'monospace' }}
            value={questionsText}
            onChange={(e) => setQuestionsText(e.target.value)}
            required
          />
        </label>

        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Exam'}
        </button>

        {error ? <div className="error">{error}</div> : null}
        {success ? <div className="muted">{success}</div> : null}
        {examId ? <div className="muted small">Created examId: {examId}</div> : null}
      </form>
    </div>
  );
}

