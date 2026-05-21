import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('podcast_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { loginEmail: email, loginPassword: password });
    const { token, user: userEnt } = response.data;
    localStorage.setItem('podcast_token', token);
    localStorage.setItem('podcast_user', JSON.stringify(userEnt));
    setUser(userEnt);
    return userEnt;
  };

  const signup = async (email, password, name, role = 'viewer') => {
    const response = await api.post('/auth/signup', { email, password, name, role });
    // Usually signup doesn't log in immediately in some systems, but we'll return the user
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('podcast_token');
    localStorage.removeItem('podcast_user');
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
