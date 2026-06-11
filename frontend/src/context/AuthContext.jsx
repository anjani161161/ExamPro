import React, { createContext, useEffect, useMemo, useState } from 'react';
import { login as loginApi, register as registerApi, logout as logoutApi } from '../api/authApi.js';
import { clearAuth, getToken, getUser, setToken, setUser } from '../utils/tokenStorage.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);

  useEffect(() => {
    // Auto Login
    const existingUser = getUser();
    const existingToken = getToken();
    if (existingUser && existingToken) {
      setUserState(existingUser);
    }
  }, []);

  async function login(credentials) {
    const data = await loginApi(credentials);
    if (!data?.token || !data?.user) {
      throw new Error('Invalid login response');
    }

    setToken(data.token);
    setUser(data.user);
    setUserState(data.user);
    return data;
  }

  async function register(payload) {
    const data = await registerApi(payload);
    if (!data?.token || !data?.user) {
      throw new Error('Invalid register response');
    }

    setToken(data.token);
    setUser(data.user);
    setUserState(data.user);
    return data;
  }

  async function logout() {
    try {
      await logoutApi();
    } finally {
      clearAuth();
      setUserState(null);
    }
  }

  const value = useMemo(
    () => ({
      user,
      login,
      register,
      logout,
      isAuthenticated: Boolean(user)
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


