import api from './axios';

export async function register(payload) {
  const res = await api.post('/auth/register', payload);
  return res.data;
}

export async function login(payload) {
  const res = await api.post('/auth/login', payload);
  return res.data;
}

export async function logout() {
  // backend logout is stateless; still call if token present
  const token = localStorage.getItem('exampro_token');
  if (!token) return { message: 'Logged out' };
  const res = await api.post(
    '/auth/logout',
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

