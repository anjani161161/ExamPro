import axios from './axios';

export async function fetchExams() {
  const { data } = await axios.get('/exams');
  return data.exams;
}

export async function fetchExamWithQuestions(examId) {
  const { data } = await axios.get(`/exams/${examId}`);
  return data;
}

export async function submitExam(examId, body) {
  const { data } = await axios.post(`/exams/${examId}/submit`, body);
  return data.result;
}

