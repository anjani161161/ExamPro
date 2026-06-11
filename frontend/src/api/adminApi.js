import api from './axios';

export async function getAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

export async function getAdminAnalytics() {
  const { data } = await api.get('/admin/analytics');
  return data;
}

export async function listUsers({ search, role, page = 1, limit = 10 } = {}) {
  const { data } = await api.get('/admin/users', {
    params: { search, role, page, limit }
  });
  return data;
}

export async function deleteUser(userId) {
  const { data } = await api.delete(`/admin/users/${userId}`);
  return data;
}

export async function updateUserRole(userId, role) {
  const { data } = await api.patch(`/admin/users/${userId}/role`, { role });
  return data;
}

export async function listStudents() {
  const { data } = await api.get('/admin/students');
  return data;
}

export async function deleteStudent(studentId) {
  const { data } = await api.delete(`/admin/students/${studentId}`);
  return data;
}

export async function listTeachers() {
  const { data } = await api.get('/admin/teachers');
  return data;
}

export async function deleteTeacher(teacherId) {
  const { data } = await api.delete(`/admin/teachers/${teacherId}`);
  return data;
}

export async function listExams() {
  const { data } = await api.get('/admin/exams');
  return data;
}

export async function deleteExam(examId) {
  const { data } = await api.delete(`/admin/exams/${examId}`);
  return data;
}

export async function updateExamStatus(examId, status) {
  const { data } = await api.patch(`/admin/exams/${examId}/status`, { status });
  return data;
}

