// components/Common/Header.tsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';
import Button from './Button';
import NotificationBell from './NotificationBell'; // Import new component

const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm p-4 sticky top-0 z-40">
      <div className="container mx-auto flex justify-between items-center">
        <NavLink to="/" className="text-2xl font-bold text-blue-600">
          Hydro Help
        </NavLink>

        <nav className="hidden md:flex items-center space-x-4">
          <NavLink to="/" className="text-gray-700 hover:text-blue-600 transition-colors">
            Home
          </NavLink>
          <NavLink to="/community-tips" className="text-gray-700 hover:text-blue-600 transition-colors">
            Community Tips
          </NavLink>
          {isAuthenticated && user?.role === UserRole.User && (
            <>
              <NavLink to="/user/dashboard" className="text-gray-700 hover:text-blue-600 transition-colors">
                My Dashboard
              </NavLink>
              <NavLink to="/user/report" className="text-gray-700 hover:text-blue-600 transition-colors">
                Report Issue
              </NavLink>
            </>
          )}
          {isAuthenticated && user?.role === UserRole.Admin && (
            <NavLink to="/admin/dashboard" className="text-gray-700 hover:text-blue-600 transition-colors">
              Admin Dashboard
            </NavLink>
          )}
          {isAuthenticated && user?.role === UserRole.FieldOfficer && (
            <NavLink to="/field-officer/dashboard" className="text-gray-700 hover:text-blue-600 transition-colors">
              Field Officer Dashboard
            </NavLink>
          )}
        </nav>

        <div className="flex items-center space-x-4">
          {isAuthenticated && <NotificationBell />} {/* New: Notification bell */}
          {isAuthenticated ? (
            <div className="flex items-center space-x-2">
              <span className="text-gray-700 hidden sm:inline">Hello, {user?.username}!</span>
              <Button onClick={handleLogout} variant="secondary" size="sm">
                Logout
              </Button>
            </div>
          ) : (
            <>
              <NavLink to="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </NavLink>
              <NavLink to="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;