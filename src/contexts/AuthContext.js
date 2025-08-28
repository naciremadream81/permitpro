import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../api';

/**
 * Authentication Context
 * Manages user authentication state, login/logout operations, and user data
 */
const AuthContext = createContext();

/**
 * Authentication Provider Component
 * Wraps the app and provides authentication context
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Initialize authentication state on app load
   */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if user is already authenticated
        if (authAPI.isAuthenticated()) {
          const token = authAPI.getToken();
          if (token) {
            // In a real app, you would validate the token with the backend
            // For now, we'll check if the token exists and is not expired
            try {
              // Basic JWT validation - check if token is not expired
              const payload = JSON.parse(atob(token.split('.')[1]));
              if (payload.exp * 1000 > Date.now()) {
                // Token is valid, set user from token payload
                setUser({
                  id: payload.id,
                  email: payload.email || 'user@permitpro.com',
                  role: payload.role || 'User',
                  name: (payload.email || 'user@permitpro.com').split('@')[0],
                });
              } else {
                // Token expired, clear it
                console.log('Token expired, clearing authentication');
                authAPI.logout();
              }
            } catch (err) {
              console.warn('Invalid token format, clearing authentication');
              authAPI.logout();
            }
          } else {
            // No token found, ensure we're logged out
            authAPI.logout();
          }
        }
      } catch (err) {
        console.error('Auth initialization failed:', err);
        setError('Failed to initialize authentication');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Login user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} Login result
   */
  const login = useCallback(async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      const response = await authAPI.login(email, password);
      
      // Set user data
      setUser({
        id: response.id,
        email: response.email,
        role: response.role,
        name: response.email.split('@')[0], // Simple name extraction
      });

      return response;
    } catch (err) {
      const errorMessage = err.message || 'Login failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Register new user
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} role - User role
   * @returns {Promise} Registration result
   */
  const register = useCallback(async (email, password, role = 'User') => {
    try {
      setLoading(true);
      setError(null);

      const response = await authAPI.register(email, password, role);
      
      // Set user data
      setUser({
        id: response.id,
        email: response.email,
        role: response.role,
        name: response.email.split('@')[0], // Simple name extraction
      });

      return response;
    } catch (err) {
      const errorMessage = err.message || 'Registration failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Logout user
   */
  const logout = useCallback(() => {
    try {
      authAPI.logout();
      setUser(null);
      setError(null);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  }, []);

  /**
   * Clear authentication error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  const isAuthenticated = useCallback(() => {
    return !!user && authAPI.isAuthenticated();
  }, [user]);

  /**
   * Check if user has admin role
   * @returns {boolean} Admin status
   */
  const isAdmin = useCallback(() => {
    return user?.role === 'Admin';
  }, [user]);

  /**
   * Get current user
   * @returns {Object|null} Current user object
   */
  const getCurrentUser = useCallback(() => {
    return user;
  }, [user]);

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    clearError,
    isAuthenticated,
    isAdmin,
    getCurrentUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to use authentication context
 * @returns {Object} Authentication context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * Higher-order component to protect routes
 * @param {React.Component} Component - Component to wrap
 * @param {Object} options - Protection options
 * @returns {React.Component} Protected component
 */
export const withAuth = (Component, options = {}) => {
  const { requireAuth = true, requireAdmin = false, redirectTo = '/login' } = options;

  const ProtectedComponent = (props) => {
    const { isAuthenticated, isAdmin, loading } = useAuth();

    if (loading) {
      return <div>Loading...</div>; // You can replace this with a proper loading component
    }

    if (requireAuth && !isAuthenticated()) {
      // Redirect to login
      window.location.href = redirectTo;
      return null;
    }

    if (requireAdmin && !isAdmin()) {
      // Redirect to unauthorized page or show error
      return <div>Access denied. Admin privileges required.</div>;
    }

    return <Component {...props} />;
  };

  return ProtectedComponent;
};
