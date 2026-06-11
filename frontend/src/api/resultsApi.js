import axios from './axios';

export async function fetchMyResults() {
  const { data } = await axios.get('/results/me');
  return data.results;
}

export async function fetchMyResultForExam(examId) {
  const { data } = await axios.get(`/results/me/${examId}`);
  return data.result;
}

export async function fetchLeaderboard(examId) {
  const url = examId ? `/results/leaderboard?examId=${encodeURIComponent(examId)}` : '/results/leaderboard';
  const { data } = await axios.get(url);
  return data.leaderboard;
}

