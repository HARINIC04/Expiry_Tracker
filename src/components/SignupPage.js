// src/components/SignupPage.js
import React, { useState } from 'react';
import axios from 'axios'; // Import axios

function SignupPage({ onSwitchToLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('household');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      return alert("Passwords don't match!");
    }

    const newUser = { name, email, password, role };

    try {
      // Send a POST request to the backend's register endpoint
      await axios.post('http://localhost:8080/api/auth/register', newUser);
      alert('Registration successful! Please log in.');
      onSwitchToLogin(); // Switch to the login view
    } catch (err) {
      console.error(err.response.data);
      alert(err.response.data.msg || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="login-container">
      <h2>Create Account</h2>
      <form className="login-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input type="text" id="name" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input type="email" id="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input type="password" id="password" placeholder="Enter a password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input type="password" id="confirmPassword" placeholder="Confirm your password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="role">Account Type</label>
          <select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="household">Household User</option>
            <option value="shop">Shop Owner</option>
          </select>
        </div>
        <button type="submit">Sign Up</button>
      </form>
      <p style={{ marginTop: '20px' }}>
        Already have an account?{' '}
        <button onClick={onSwitchToLogin} style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', padding: 0 }}>
          Login
        </button>
      </p>
    </div>
  );
}

export default SignupPage;