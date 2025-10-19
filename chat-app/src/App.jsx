import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import ChatLayout from './components/ChatLayout';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"; 
import './App.css';

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return isAuthenticated ? <ChatLayout /> : <Login />;
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
       <ToastContainer
        position="top-right"     
        autoClose={3000}         
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"          
      />
    </AuthProvider>
  );
}

export default App;
