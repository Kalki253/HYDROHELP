// pages/HomePage.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import Button from '../components/Common/Button';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';

const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-12 text-center">
      <h1 className="text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
        Hydro Help: Your Community, Your Water.
      </h1>
      <p className="text-xl text-gray-700 mb-10 max-w-3xl mx-auto">
        Report water supply issues, track their resolution, and help build a better water infrastructure for everyone.
        Together, we ensure a reliable and clean water supply for our community.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <div className="bg-white p-8 rounded-lg shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <h2 className="text-3xl font-bold text-blue-600 mb-4">For Citizens</h2>
          <p className="text-lg text-gray-700 mb-6">
            Easily report leakages, contamination, low pressure, or no water supply in your area.
            Track the status of your reports live and provide feedback.
          </p>
          {isAuthenticated && user?.role === UserRole.User ? (
            <NavLink to="/user/report">
              <Button variant="primary" size="lg">
                Report an Issue Now
              </Button>
            </NavLink>
          ) : (
            <NavLink to="/register">
              <Button variant="primary" size="lg">
                Join & Report
              </Button>
            </NavLink>
          )}
        </div>

        <div className="bg-white p-8 rounded-lg shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <h2 className="text-3xl font-bold text-green-600 mb-4">For Municipality/Water Board</h2>
          <p className="text-lg text-gray-700 mb-6">
            Efficiently manage and respond to community-reported issues.
            Access detailed reports, assign workers, and view comprehensive analytics.
          </p>
          {isAuthenticated && user?.role === UserRole.Admin ? (
            <NavLink to="/admin/dashboard">
              <Button variant="secondary" size="lg">
                Go to Admin Dashboard
              </Button>
            </NavLink>
          ) : (isAuthenticated && user?.role === UserRole.FieldOfficer ? (
            <NavLink to="/field-officer/dashboard">
              <Button variant="secondary" size="lg">
                Go to Field Officer Dashboard
              </Button>
            </NavLink>
          ) : (
            <NavLink to="/login">
              <Button variant="secondary" size="lg">
                Admin/Field Officer Login
              </Button>
            </NavLink>
          ))}
        </div>
      </div>

      <div className="mt-16 bg-gray-100 p-8 rounded-lg shadow-inner max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Community Awareness</h2>
        <p className="text-lg text-gray-700 leading-relaxed mb-6">
          Learn how you can contribute to water conservation, detect common issues, and understand your local water system better.
        </p>
        <NavLink to="/community-tips">
          <Button variant="outline" size="lg">
            View Community Tips
          </Button>
        </NavLink>
      </div>

      <div className="mt-16 bg-gray-100 p-8 rounded-lg shadow-inner max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Commitment</h2>
        <p className="text-lg text-gray-700 leading-relaxed">
          Hydro Help is dedicated to fostering a proactive community in managing water resources.
          By empowering residents to report issues and providing authorities with tools for efficient response,
          we aim to reduce water wastage, improve service delivery, and enhance public health.
        </p>
      </div>
    </div>
  );
};

export default HomePage;