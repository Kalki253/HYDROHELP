// components/Admin/AllReports.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { IssueReport, IssueStatus, IssueCategory, LocationData, User } from '../../types'; // Import User
import * as dataService from '../../services/dataService';
import Button from '../Common/Button';
import Select from '../Common/Select';
import Input from '../Common/Input';
import Spinner from '../Common/Spinner';
import Modal from '../Common/Modal';
import ReportDetails from './ReportDetails';
import { exportIssuesToPdf } from '../../services/pdfService';
import { exportIssuesToCsv } from '../../services/csvService';
import { ISSUE_CATEGORIES } from '../../constants';
import IssueMap from '../Maps/IssueMap';

const AllReports: React.FC = () => {
  const [issues, setIssues] = useState<IssueReport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterMonth, setFilterMonth] = useState<string>('All');
  const [filterYear, setFilterYear] = useState<string>('All');
  const [filterAssignedTo, setFilterAssignedTo] = useState<string>('All'); // New filter state
  const [fieldOfficers, setFieldOfficers] = useState<User[]>([]); // State for field officers
  const [loadingFieldOfficers, setLoadingFieldOfficers] = useState<boolean>(true); // Loading state for officers
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage] = useState<number>(10);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  const fetchIssues = async () => {
    setLoading(true);
    setError('');
    try {
      const fetchedIssues = await dataService.fetchAllIssues();
      setIssues(fetchedIssues);
    } catch (err) {
      console.error('Failed to fetch issues:', err);
      setError('Failed to load issues. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchOfficers = async () => {
    setLoadingFieldOfficers(true);
    try {
      const officers = await dataService.fetchFieldOfficers();
      setFieldOfficers(officers);
    } catch (err) {
      console.error('Failed to fetch field officers:', err);
      // Don't set global error, just log for this specific failure
    } finally {
      setLoadingFieldOfficers(false);
    }
  };

  useEffect(() => {
    fetchIssues();
    fetchOfficers(); // Fetch field officers on mount
  }, []);

  const filteredIssues = useMemo(() => {
    let filtered = issues;

    if (filterStatus !== 'All') {
      filtered = filtered.filter(issue => issue.status === filterStatus);
    }

    if (filterCategory !== 'All') {
      filtered = filtered.filter(issue => issue.category === filterCategory);
    }

    if (filterMonth !== 'All') {
      filtered = filtered.filter(issue => new Date(issue.reportedAt).getMonth().toString() === filterMonth);
    }

    if (filterYear !== 'All') {
      filtered = filtered.filter(issue => new Date(issue.reportedAt).getFullYear().toString() === filterYear);
    }

    // New filter by assigned officer
    if (filterAssignedTo !== 'All') {
      if (filterAssignedTo === 'Unassigned') {
        filtered = filtered.filter(issue => !issue.assignedTo);
      } else {
        filtered = filtered.filter(issue => issue.assignedTo === filterAssignedTo);
      }
    }

    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(
        issue =>
          issue.reporterName.toLowerCase().includes(lowerCaseSearchTerm) ||
          issue.description.toLowerCase().includes(lowerCaseSearchTerm) ||
          issue.id.toLowerCase().includes(lowerCaseSearchTerm) ||
          (issue.assignedTo && issue.assignedTo.toLowerCase().includes(lowerCaseSearchTerm))
      );
    }

    return filtered;
  }, [issues, filterStatus, filterCategory, filterMonth, filterYear, filterAssignedTo, searchTerm]); // Add new filter to dependencies

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredIssues.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredIssues.length / itemsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  const openIssueDetailsModal = (issueId: string) => {
    setSelectedIssueId(issueId);
    setIsModalOpen(true);
  };

  const closeIssueDetailsModal = () => {
    setIsModalOpen(false);
    setSelectedIssueId(null);
    fetchIssues(); // Refresh issues after closing modal in case of updates
  };

  const handleExportPdf = () => {
    exportIssuesToPdf(filteredIssues, 'Hydro Help Admin Report');
  };

  const handleExportCsv = () => {
    exportIssuesToCsv(filteredIssues, 'hydro_help_reports.csv');
  };

  // Generate month and year options for filters
  const monthOptions = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => ({
      value: i.toString(),
      label: new Date(0, i).toLocaleString('default', { month: 'long' }),
    }));
    return [{ value: 'All', label: 'All Months' }, ...months];
  }, []);

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => ({ // Last 5 years
      value: (currentYear - i).toString(),
      label: (currentYear - i).toString(),
    }));
    return [{ value: 'All', label: 'All Years' }, ...years.reverse()]; // Show most recent first
  }, []);

  const assignedToOptions = useMemo(() => {
    const options = [{ value: 'All', label: 'All Officers' }, { value: 'Unassigned', label: 'Unassigned' }];
    fieldOfficers.forEach(officer => {
      options.push({ value: officer.username, label: officer.username });
    });
    return options;
  }, [fieldOfficers]);


  if (loading || loadingFieldOfficers) {
    return (
      <div className="flex justify-center items-center py-10">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">All Reported Issues</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Filters & Search</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
          <Select
            id="filterStatus"
            label="Filter by Status"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1); // Reset pagination on filter change
            }}
            options={[
              { value: 'All', label: 'All Statuses' },
              ...Object.values(IssueStatus).map(status => ({ value: status, label: status })),
            ]}
          />
          <Select
            id="filterCategory"
            label="Filter by Category"
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setCurrentPage(1); // Reset pagination on filter change
            }}
            options={[
              { value: 'All', label: 'All Categories' },
              ...ISSUE_CATEGORIES.map(category => ({ value: category, label: category })),
            ]}
          />
          <Select
            id="filterMonth"
            label="Filter by Month"
            value={filterMonth}
            onChange={(e) => {
              setFilterMonth(e.target.value);
              setCurrentPage(1);
            }}
            options={monthOptions}
          />
          <Select
            id="filterYear"
            label="Filter by Year"
            value={filterYear}
            onChange={(e) => {
              setFilterYear(e.target.value);
              setCurrentPage(1);
            }}
            options={yearOptions}
          />
          <Select
            id="filterAssignedTo"
            label="Filter by Assigned To"
            value={filterAssignedTo}
            onChange={(e) => {
              setFilterAssignedTo(e.target.value);
              setCurrentPage(1);
            }}
            options={assignedToOptions}
            disabled={loadingFieldOfficers}
          />
        </div>
        <div className="flex justify-end space-x-2 mt-4">
          <Button onClick={() => setShowHeatmap(!showHeatmap)} variant="outline">
            {showHeatmap ? 'View Table' : 'View Heatmap'}
          </Button>
          <Button onClick={handleExportPdf} variant="outline">
            Export to PDF
          </Button>
          <Button onClick={handleExportCsv} variant="outline">
            Export to CSV
          </Button>
        </div>
      </div>

      {showHeatmap ? (
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Issue Heatmap</h2>
          {/* Fix: Replace showHeatmap with displayMode="heatmap" */}
          <IssueMap issues={filteredIssues} zoom={5} displayMode="heatmap" readOnly={true} />
        </div>
      ) : currentItems.length === 0 ? (
        <p className="text-center text-gray-600 py-10">No issues found matching your criteria.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reporter
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reported At
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned To
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sentiment
                </th>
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
                    {issue.reporterName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {issue.category}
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {issue.assignedTo || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {issue.feedbackRating ? `${issue.feedbackRating}/5` : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {issue.feedbackSentiment || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Button
                      onClick={() => openIssueDetailsModal(issue.id)}
                      variant="primary"
                      size="sm"
                    >
                      View/Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && !showHeatmap && ( // Hide pagination if heatmap is shown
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

      {selectedIssueId && (
        <Modal isOpen={isModalOpen} onClose={closeIssueDetailsModal} title="Issue Details & Management">
          <ReportDetails issueId={selectedIssueId} onClose={closeIssueDetailsModal} />
        </Modal>
      )}
    </div>
  );
};

export default AllReports;