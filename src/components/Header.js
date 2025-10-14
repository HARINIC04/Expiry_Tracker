// src/components/Header.js
import React from 'react';
import './Header.css'; // We will create this file next

// The component accepts the handleLogout function from App.js
function Header({ handleLogout }) {
    return (
        <header className="app-header">
            <div className="header-logo">
                <span role="img" aria-label="logo">🛒</span>
                STOCKWATCH
            </div>
            <nav className="header-nav">
                {/* We can add links like Dashboard, Reports etc. here later */}
            </nav>
            <div className="header-profile">
                <div className="profile-icon">👤</div>
                <div className="profile-dropdown">
                    <a href="#profile">View Profile</a>
                    <a href="#edit">Edit Name</a>
                    <a href="#upload">Upload Photo</a>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </div>
        </header>
    );
}

export default Header;