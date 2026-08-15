import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if the user is already logged in (JWT cookie is present and valid)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await authService.getMe();
        if (response.user) {
          setUser(response.user);
        }
      } catch (error) {
        // Suppress expected errors (e.g. 401 when not logged in) from spamming the console
        if (error.response?.status !== 401 && error.response?.status !== 404) {
           console.error("Auth check failed:", error.response?.data?.message || error.message);
        }
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      // Ensure we use the correct structure. Backend returns { message, user: {...} } or { success: true, data: { user: {...} } } ? Wait, the backend returns: { message: 'Logged in successfully', user: { ... } }
      if (response.user) {
        setUser(response.user);
        return { success: true };
      }
      return { success: false, message: 'Unexpected response format' };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed. Please try again.' 
      };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
