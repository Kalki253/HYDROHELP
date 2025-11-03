// components/Auth/Login.tsx
import React, { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import Input from '../Common/Input';
import Button from '../Common/Button';
import { useAuth } from '../../contexts/AuthContext';
import * as authService from '../../services/authService';
import { UserRole } from '../../types';

const Login: React.FC = () => {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Please enter both username and password.');
      setLoading(false);
      return;
    }

    try {
      // Simulate API call
      const user = await authService.login(username, password);
      if (user) {
        // In a real app, a token would be returned from the backend
        login(user, 'simulated-jwt-token');
        if (user.role === UserRole.Admin) {
          navigate('/admin/dashboard');
        } else if (user.role === UserRole.FieldOfficer) {
          navigate('/field-officer/dashboard');
        }
        else {
          navigate('/user/dashboard');
        }
      } else {
        setError('Invalid credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-16rem)] p-4">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">Login to Hydro Help</h2>
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <Input
            id="username"
            label="Username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
          />
          <Input
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          <Button type="submit" className="w-full mt-4" loading={loading} disabled={loading}>
            {loading ? 'Logging In...' : 'Login'}
          </Button>
        </form>
        <p className="mt-6 text-center text-gray-600">
          Don't have an account?{' '}
          <NavLink to="/register" className="text-blue-600 hover:underline">
            Register here
          </NavLink>
        </p>
        <div className="mt-8 text-sm text-gray-500 text-center">
          <p>For testing, you can use:</p>
          <p><strong>Admin:</strong> username 'admin', password 'admin'</p>
          <p><strong>Field Officer:</strong> username 'fieldofficer', password 'fieldofficer'</p>
          <p><strong>User:</strong> register a new user, then login with those credentials</p>
        </div>
      </div>
    </div>
  );
};

export default Login;