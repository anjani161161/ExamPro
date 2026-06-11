import axios from './axios';

// Student-specific aliases (currently same backend APIs)
export async function fetchUpcomingExams() {
  // No exam schedule stored yet; endpoint is reused as /exams
  const { data } = await axios.get('/exams');
  return data.exams;
}

