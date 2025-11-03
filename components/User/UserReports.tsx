// components/User/UserReports.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { IssueReport, IssueStatus, UserRole } from '../../types';
import * as dataService from '../../services/dataService';
import { useAuth } from '../../contexts/AuthContext';
import Spinner from '../Common/Spinner';
import Button from '../Common/Button';
import { NavLink } from 'react-router-dom';
import Modal from '../Common/Modal';
import FeedbackForm from './FeedbackForm';

const UserReports: React.FC = () => {
  const { user } = useAuth();
  const [userIssues, setUserIssues] = useState<IssueReport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage] = useState<number>(10);

  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState<boolean>(false);
  const [selectedIssueForFeedback, setSelectedIssueForFeedback] = useState<IssueReport | null>(null);

  const fetchUserSpecificIssues = async () => {
    if (!user) {
      setError('User not logged in.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const fetchedIssues = await dataService.fetchUserIssues(user.id);
      // Sort issues by reportedAt, newest first
      fetchedIssues.sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
      setUserIssues(fetchedIssues);
    } catch (err) {
      console.error('Failed to fetch user issues:', err);
      setError('Failed to load your reports. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserSpecificIssues();
  }, [user]); // eslint-disable-next-line react-hooks/exhaustive-deps

  const handleDeleteIssue = async (issueId: string) => {
    if (!window.confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
      return;
    }
    try {
      await dataService.deleteIssue(issueId);
      alert('Issue deleted successfully!');
      fetchUserSpecificIssues(); // Refresh list
    } catch (err) {
      console.error('Failed to delete issue:', err);
      alert('Failed to delete issue. Please try again.');
    }
  };

  const openFeedbackModal = (issue: IssueReport) => {
    setSelectedIssueForFeedback(issue);
    setIsFeedbackModalOpen(true);
  };

  const closeFeedbackModal = () => {
    setIsFeedbackModalOpen(false);
    setSelectedIssueForFeedback(null);
    fetchUserSpecificIssues(); // Refresh list to show updated feedback
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = userIssues.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(userIssues.length / itemsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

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
  const pageTitle = isFieldOfficer ? 'My Assigned Issues' : 'My Reported Issues';

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">{pageTitle}</h1>

      {userIssues.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-lg shadow-md">
          <p className="text-xl text-gray-600 mb-4">
            {isFieldOfficer ? "No issues have been assigned to you yet." : "You haven't reported any issues yet."}
          </p>
          {!isFieldOfficer && (
            <NavLink to="/user/report">
              <Button variant="primary">Report Your First Issue</Button>
            </NavLink>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reported At
                </th>
                {!isFieldOfficer && (
                  <>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rating
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sentiment
                    </th>
                  </>
                )}
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentItems.map((issue) => (
                <tr key={issue.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {issue.id.substring(issue.id.length - 6)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {issue.category}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800 truncate max-w-xs">
                    {issue.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        issue.status === IssueStatus.Resolved
                          ? 'bg-green-100 text-green-800'
                          : issue.status === IssueStatus.InProgress
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {issue.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {new Date(issue.reportedAt).toLocaleDateString()}
                  </td>
                  {!isFieldOfficer && (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {issue.feedbackRating ? `${issue.feedbackRating}/5` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {issue.feedbackSentiment || 'N/A'}
                      </td>
                    </>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex space-x-2">
                    {isFieldOfficer ? (
                      <NavLink to={`/admin/issues/${issue.id}`}> {/* Field officers use the same report details view as admins */}
                        <Button variant="outline" size="sm">
                          View/Update
                        </Button>
                      </NavLink>
                    ) : (
                      <>
                        {issue.status !== IssueStatus.Resolved ? (
                          <NavLink to={`/user/report/${issue.id}`}>
                            <Button variant="outline" size="sm">
                              Edit
                            </Button>
                          </NavLink>
                        ) : (
                          <Button
                            onClick={() => openFeedbackModal(issue)}
                            variant="secondary"
                            size="sm"
                            disabled={!!issue.feedback && issue.feedbackRating !== undefined} // Disable if both feedback and rating exist
                          >
                            {issue.feedback || issue.feedbackRating !== undefined ? 'Feedback Given' : 'Give Feedback'}
                          </Button>
                        )}
                        <Button onClick={() => handleDeleteIssue(issue.id)} variant="danger" size="sm">
                          Delete
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <nav className="flex justify-center mt-6">
          <ul className="flex items-center -space-x-px h-10 text-base">
            <li>
              <Button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                variant="ghost"
                className="rounded-l-lg"
              >
                Previous
              </Button>
            </li>
            {[...Array(totalPages)].map((_, index) => (
              <li key={index}>
                <Button
                  onClick={() => paginate(index + 1)}
                  variant={currentPage === index + 1 ? 'primary' : 'secondary'}
                  className={`rounded-none ${currentPage === index + 1 ? 'z-10 ring-2 ring-blue-500' : ''}`}
                >
                  {index + 1}
                </Button>
              </li>
            ))}
            <li>
              <Button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                variant="ghost"
                className="rounded-r-lg"
              >
                Next
              </Button>
            </li>
          </ul>
        </nav>
      )}

      {selectedIssueForFeedback && (
        <Modal isOpen={isFeedbackModalOpen} onClose={closeFeedbackModal} title="Provide Feedback">
          <FeedbackForm issue={selectedIssueForFeedback} onClose={closeFeedbackModal} />
        </Modal>
      )}
    </div>
  );
};

export default UserReports;