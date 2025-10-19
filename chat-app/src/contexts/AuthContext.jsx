import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUserStatus, setUserStatus } from '../services/rocketchat';
import webSocketService from '../services/websocket';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userStatus, setUserStatusState] = useState('online');
  const [userPresence, setUserPresence] = useState('online');

  // Check for existing auth on mount
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const userData = localStorage.getItem('user');

    if (token && userId && userData) {
      setAuthToken(token);
      setUserId(userId);
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = async (authData) => {
    const { authToken, userId, user } = authData;
    setAuthToken(authToken);
    setUserId(userId);
    setUser(user);
    
    // Store in localStorage
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('userId', userId);
    localStorage.setItem('user', JSON.stringify(user));

    // Load user status after login
    try {
      const statusResult = await getUserStatus(userId, authToken, userId);
      if (statusResult.success) {
        console.log('Status result:', statusResult);
        // Handle different response structures
        const status = statusResult.status?.status || statusResult.status?.statusText || 'online';
        const presence = statusResult.status?.presence || 'online';
        
        setUserStatusState(status);
        setUserPresence(presence);
      }
    } catch (error) {
      console.error('Failed to load user status:', error);
      // Set default status if API fails
      setUserStatusState('online');
      setUserPresence('online');
    }

    // Connect WebSocket for real-time updates
    const baseUrl = import.meta.env.VITE_ROCKETCHAT_URL || 'http://localhost:3000';
    webSocketService.connect(authToken, userId, baseUrl);
  };

  const updateUserStatus = async (status, message = '') => {
    if (!authToken || !userId) return;

    console.log('Updating status to:', status);
    
    try {
      const result = await setUserStatus(status, message, authToken, userId);
      console.log('Status update result:', result);
      
      if (result.success) {
        setUserStatusState(status);
        console.log('Status updated successfully to:', status);
        
        // Broadcast status change via WebSocket
        webSocketService.updateStatus(status, message);
        
        // Update user data if returned
        if (result.user) {
          setUser(prev => ({ ...prev, ...result.user }));
        }
      } else {
        console.error('Status update failed:', result.error);
      }
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  const logout = () => {
    // Disconnect WebSocket
    webSocketService.disconnect();
    
    setAuthToken(null);
    setUserId(null);
    setUser(null);
    setUserStatusState('online');
    setUserPresence('online');
    
    // Clear localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    authToken,
    userId,
    loading,
    userStatus,
    userPresence,
    login,
    logout,
    updateUserStatus,
    isAuthenticated: !!authToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

