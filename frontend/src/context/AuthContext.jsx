import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await API.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
          } else {
            localStorage.removeItem('token');
            setUser(null);
          }
        } catch (error) {
          console.error('Authentication verification failed:', error);
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkLoggedIn();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await API.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser({
          id: res.data._id,
          name: res.data.name,
          email: res.data.email,
          role: res.data.role,
        });
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check your credentials.',
      };
    }
  };

  const register = async (name, email, password, confirmPassword) => {
    try {
      const res = await API.post('/auth/register', {
        name,
        email,
        password,
        confirmPassword,
      });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser({
          id: res.data._id,
          name: res.data.name,
          email: res.data.email,
          role: res.data.role,
        });
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.',
      };
    }
  };

  const updateProfile = async (name, email, password, confirmPassword) => {
    try {
      const res = await API.put('/auth/profile', {
        name,
        email,
        password,
        confirmPassword,
      });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser({
          id: res.data._id,
          name: res.data.name,
          email: res.data.email,
          role: res.data.role,
        });
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Profile update failed.',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
