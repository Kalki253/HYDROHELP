// components/User/UserDashboard.tsx
import React, { useEffect, useState } from 'react';
import { IssueReport, IssueStatus, UserRole } from '../../types';
import * as dataService from '../../services/dataService';
import { useAuth } from '../../contexts/AuthContext';
import Spinner from '../Common/Spinner';
import Button from '../Common/Button';
import { NavLink } from 'react-router-dom';
import IssueMap from '../Maps/IssueMap'; // Import IssueMap

const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const [userIssues, setUserIssues] = useState<IssueReport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchUserSpecificIssues = async () => {
      if (!user) {
        setError('User not logged in.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      try {
        // Data service handles filtering for FieldOfficer role by assignedTo
        const fetchedIssues = await dataService.fetchUserIssues(user.id);
        setUserIssues(fetchedIssues);
      } catch (err) {
        console.error('Failed to fetch user issues:', err);
        setError('Failed to load your reports. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchUserSpecificIssues();
  }, [user]);

  const totalReports = userIssues.length;
  const pendingReports = userIssues.filter(issue => issue.status === IssueStatus.Pending).length;
  const inProgressReports = userIssues.filter(issue => issue.status === IssueStatus.InProgress).length;
  const resolvedReports = userIssues.filter(issue => issue.status === IssueStatus.Resolved).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  const isFieldOfficer = user?.role === UserRole.FieldOfficer;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Welcome, {user?.username}!</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-600 text-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <h2 className="text-lg font-semibold mb-2">{isFieldOfficer ? 'Total Assigned' : 'Total Reports'}</h2>
          <p className="text-5xl font-extrabold">{totalReports}</p>
        </div>
        <div className="bg-yellow-500 text-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <h2 className="text-lg font-semibold mb-2">Pending</h2>
          <p className="text-5xl font-extrabold">{pendingReports}</p>
        </div>
        <div className="bg-purple-600 text-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <h2 className="text-lg font-semibold mb-2">In Progress</h2>
          <p className="text-5xl font-extrabold">{inProgressReports}</p>
        </div>
        <div className="bg-green-600 text-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <h2 className="text-lg font-semibold mb-2">Resolved</h2>
          <p className="text-5xl font-extrabold">{resolvedReports}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!isFieldOfficer && ( // Only regular users can report new issues
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Report a New Issue</h3>
              <p className="text-gray-700 mb-4">
                Have you identified a new water supply problem? Report it now.
              </p>
              <NavLink to="/user/report">
                <Button variant="primary">Submit New Report</Button>
              </NavLink>
            </div>
          )}
          <div className="bg-gray-50 p-4 rounded-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {isFieldOfficer ? 'View My Assigned Issues' : 'View My Reports'}
            </h3>
            <p className="text-gray-700 mb-4">
              Check the status of your {isFieldOfficer ? 'assigned issues' : 'previously submitted issues'} and
              {isFieldOfficer ? ' update their status.' : ' provide feedback.'}
            </p>
            <NavLink to={isFieldOfficer ? "/field-officer/issues" : "/user/issues"}>
              <Button variant="secondary">{isFieldOfficer ? 'View Assigned Issues' : 'View My Reports'} ({totalReports})</Button>
            </NavLink>
          </div>
        </div>
      </div>

      {userIssues.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your Issues on Map</h2>
          <div className="h-[400px] w-full rounded-md overflow-hidden">
            <IssueMap
              issues={userIssues}
              readOnly={true}
              displayMode="markers"
              zoom={userIssues.length === 1 ? 15 : 10}
              initialCenter={userIssues.length > 0 ? userIssues[0].location : undefined}
            />
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Click on a marker to view basic issue details and a link to its full report.
          </p>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;