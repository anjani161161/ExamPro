import axios from './axios';

export async function createExam(payload) {
  const { data } = await axios.post('/exams', payload);
  return data;
}

export async function createExamWithQuestions(examId, questions) {
  // questions payload shape expected by backend: { examId, questions: [{question, options, correctAnswer}] }
  const { data } = await axios.post('/questions', { examId, questions });
  return data;
}

export async function updateExamStatus(examId, status) {
  const { data } = await axios.patch(`/exams/${examId}/status`, { status });
  return data;
}

export async function deleteExam(examId) {
  const { data } = await axios.delete(`/exams/${examId}`);
  return data;
}

export async function fetchExams() {
  const { data } = await axios.get('/exams');
  return data;
}

export async function fetchExamWithQuestions(examId) {
  const { data } = await axios.get(`/exams/${examId}`);
  return data;
}

export async function fetchQuestionBank(examId) {
  const { data } = await axios.get(`/questions/exams/${examId}`);
  return data;
}

export async function fetchStudentResults(examId) {
  const { data } = await axios.get(`/results/teacher?examId=${encodeURIComponent(examId)}`);
  return data;
}

export async function publishResults(examId, published) {
  const { data } = await axios.patch(`/results/${examId}/publish`, { published });
  return data;
}

export async function fetchAttendance(examId) {
  const { data } = await axios.get(`/attendance?examId=${encodeURIComponent(examId)}`);
  return data;
}
