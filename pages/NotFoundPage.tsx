// pages/NotFoundPage.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import Button from '../components/Common/Button';

const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-16rem)] p-4 text-center">
      <h1 className="text-6xl font-extrabold text-blue-600 mb-4">404</h1>
      <p className="text-3xl font-semibold text-gray-900 mb-4">Page Not Found</p>
      <p className="text-lg text-gray-700 mb-8">
        Oops! The page you're looking for doesn't exist.
      </p>
      <NavLink to="/">
        <Button variant="primary" size="lg">
          Go to Home
        </Button>
      </NavLink>
    </div>
  );
};

export default NotFoundPage;