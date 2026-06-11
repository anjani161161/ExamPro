import axios from './axios';

export async function getProfile() {
  const { data } = await axios.get('/users/me');
  return data.user;
}

export async function updateProfile(payload) {
  const { data } = await axios.patch('/users/me', payload);
  return data.user;
}

