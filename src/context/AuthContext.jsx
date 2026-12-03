import React, { createContext, useContext, useEffect, useState } from 'react';
import { getAuthToken, removeAuthToken, setAuthToken } from '../auth/authToken';
import { decodeToken } from '../auth/decodeToken';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      try {
        const decodedUser = decodeToken(token);
        setUser(decodedUser);
      } catch (error) {
        console.error('Error decoding token:', error);
        removeAuthToken();
        setError('Error decoding token');
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (token) => {
    try {
      const decodedUser = decodeToken(token);
      setAuthToken(token);
      setUser(decodedUser);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      setError('Login error');
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    removeAuthToken();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, error }}>
      {!isLoading && children}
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
