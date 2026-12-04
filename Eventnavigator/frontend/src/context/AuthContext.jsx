import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('en_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('en_auth_token'));
  const [loading, setLoading] = useState(true);

  // Sync session on mount
  useEffect(() => {
    const verifySession = async () => {
      const savedToken = localStorage.getItem('en_auth_token');
      if (savedToken) {
        try {
          const res = await authService.getCurrentUser();
          if (res.data?.user) {
            setUser(res.data.user);
            localStorage.setItem('en_auth_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn('[AuthContext] Session expired or invalid');
          logout();
        }
      }
      setLoading(false);
    };

    verifySession();

    const handleExternalLogout = () => logout();
    window.addEventListener('en_auth_logout', handleExternalLogout);
    return () => window.removeEventListener('en_auth_logout', handleExternalLogout);
  }, []);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    const { user: userData, token: jwtToken } = res.data;
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('en_auth_token', jwtToken);
    localStorage.setItem('en_auth_user', JSON.stringify(userData));
    return userData;
  };

  const registerStudent = async (studentData) => {
    const res = await authService.registerStudent(studentData);
    const { user: userData, token: jwtToken } = res.data;
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('en_auth_token', jwtToken);
    localStorage.setItem('en_auth_user', JSON.stringify(userData));
    return userData;
  };

  const registerOrganizer = async (organizerData) => {
    const res = await authService.registerOrganizer(organizerData);
    const { user: userData, token: jwtToken } = res.data;
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('en_auth_token', jwtToken);
    localStorage.setItem('en_auth_user', JSON.stringify(userData));
    return userData;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('en_auth_token');
    localStorage.removeItem('en_auth_user');
  };

  const updateUserProfile = async (profileData) => {
    const res = await authService.updateProfile(profileData);
    const updated = res.data.user;
    setUser(updated);
    localStorage.setItem('en_auth_user', JSON.stringify(updated));
    return updated;
  };

  const value = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isAdmin: user?.role === 'admin',
    isOrganizer: user?.role === 'organizer',
    isStudent: user?.role === 'student',
    loading,
    login,
    registerStudent,
    registerOrganizer,
    logout,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
