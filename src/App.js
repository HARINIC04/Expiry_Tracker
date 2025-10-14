// src/App.js
import React, { useState, Fragment } from 'react';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import ShopDashboard from './components/ShopDashboard';
import HouseholdDashboard from './components/HouseholdDashboard';
import ScrollToTopButton from './components/ScrollToTopButton';
import setAuthToken from './utils/setAuthToken';
import Header from './components/Header'; // Import the new Header
import './App.css';

// Check for token on initial load
if (localStorage.token) {
  setAuthToken(localStorage.token);
}

function App() {
  const [userRole, setUserRole] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  
  const loadUser = (role) => {
    if (localStorage.token) {
      setAuthToken(localStorage.token);
    }
    setUserRole(role);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setAuthToken(null);
    setUserRole(null);
  };

  const handleSignupSuccess = () => {
    alert('Signup successful! Please log in to continue.');
    setAuthMode('login');
  };

  const renderContent = () => {
    if (userRole) {
      return (
        <Fragment>
          {/* Use the new Header component and pass the logout function */}
          <Header handleLogout={handleLogout} />
          
          {userRole === 'shop' && <ShopDashboard />}
          {userRole === 'household' && <HouseholdDashboard />}
        </Fragment>
      );
    }
    
    if (authMode === 'login') {
      return <LoginPage onLogin={loadUser} onSwitchToSignup={() => setAuthMode('signup')} />;
    } else {
      return <SignupPage onSignupSuccess={handleSignupSuccess} onSwitchToLogin={() => setAuthMode('login')} />;
    }
  };

  return (
    <div className={userRole ? 'App' : 'App logged-out'}>
      {renderContent()}
      <ScrollToTopButton />
    </div>
  );
}

export default App;