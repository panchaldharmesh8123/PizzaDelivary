import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('slicehaven_token') || null);
  const [adminToken, setAdminToken] = useState(localStorage.getItem('slicehaven_admin_token') || null);
  const [loading, setLoading] = useState(true);

  // Restore sessions on initial load
  useEffect(() => {
    const initAuth = async () => {
      // 1. Check user token
      const storedUser = localStorage.getItem('slicehaven_user');
      if (storedUser && token) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          localStorage.removeItem('slicehaven_user');
        }
      }

      // 2. Check admin token
      const storedAdmin = localStorage.getItem('slicehaven_admin_user');
      if (storedAdmin && adminToken) {
        try {
          setAdminUser(JSON.parse(storedAdmin));
        } catch {
          localStorage.removeItem('slicehaven_admin_user');
        }
      }

      setLoading(false);
    };

    initAuth();
  }, [token, adminToken]);

  // User Login
  const login = async (email, password) => {
    const data = await api.auth.login({ email, password });
    if (data.success && data.token) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('slicehaven_token', data.token);
      localStorage.setItem('slicehaven_user', JSON.stringify(data.user));
    }
    return data;
  };

  // Dedicated Admin Login
  const adminLogin = async (email, password) => {
    const data = await api.adminAuth.login({ email, password });
    if (data.success && data.token) {
      setAdminToken(data.token);
      setAdminUser(data.user);
      localStorage.setItem('slicehaven_admin_token', data.token);
      localStorage.setItem('slicehaven_admin_user', JSON.stringify(data.user));
    }
    return data;
  };

  // User Register
  const register = async (userData) => {
    return await api.auth.register(userData);
  };

  // Logout user
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('slicehaven_token');
    localStorage.removeItem('slicehaven_user');
  };

  // Logout admin
  const adminLogout = () => {
    setAdminUser(null);
    setAdminToken(null);
    localStorage.removeItem('slicehaven_admin_token');
    localStorage.removeItem('slicehaven_admin_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      adminUser,
      token,
      adminToken,
      loading,
      isAuthenticated: !!user,
      isAdminAuthenticated: !!adminUser,
      login,
      adminLogin,
      register,
      logout,
      adminLogout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
