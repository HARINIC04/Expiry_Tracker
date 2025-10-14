// src/components/LoginPage.js
import React, { useState } from 'react';
import axios from 'axios';

function LoginPage({ onLogin, onSwitchToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const user = { email, password };
    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', user);
      const { token, role } = response.data;
      localStorage.setItem('token', token);
      onLogin(role);
    } catch (err) {
      // --- THIS IS THE CORRECTED ERROR HANDLING ---
      if (err.response) {
        // The server responded with an error (e.g., "Invalid credentials")
        console.error(err.response.data);
        alert(err.response.data.msg || 'Login failed. Please check your credentials.');
      } else {
        // There was a network error (server is down, etc.)
        console.error('Error:', err.message);
        alert('Could not connect to the server. Please ensure it is running.');
      }
    }
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      <form className="login-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input 
            type="email" 
            id="email" 
            placeholder="Enter your email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input 
            type="password" 
            id="password" 
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit">Login</button>
      </form>
      <p style={{ marginTop: '20px' }}>
        Don't have an account?{' '}
        <button onClick={onSwitchToSignup} style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', padding: 0 }}>
          Sign Up
        </button>
      </p>
    </div>
  );
}

export default LoginPage;