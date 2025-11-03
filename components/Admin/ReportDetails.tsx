// components/Admin/ReportDetails.tsx
import React, { useEffect, useState } from 'react';
import { IssueReport, IssueStatus, UserRole, User } from '../../types'; // Import User
import * as dataService from '../../services/dataService';
import Button from '../Common/Button';
import Spinner from '../Common/Spinner';
import Input from '../Common/Input';
import Select from '../Common/Select';
import TextArea from '../Common/TextArea';
import IssueMap from '../Maps/IssueMap'; // Import the map component
import { useAuth } from '../../contexts/AuthContext';
import Modal from '../Common/Modal'; // Import Modal for confirmation dialog

interface ReportDetailsProps {
  issueId: string;
  onClose: () => void;
}

const ReportDetails: React.FC<ReportDetailsProps> = ({ issueId, onClose }) => {
  const [issue, setIssue] = useState<IssueReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [newStatus, setNewStatus] = useState<IssueStatus | ''>('');
  const [assignedTo, setAssignedTo] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [availableFieldOfficers, setAvailableFieldOfficers] = useState<User[]>([]); // New state
  const [loadingFieldOfficers, setLoadingFieldOfficers] = useState<boolean>(true); // New state
  const { user } = useAuth();

  const [showAssignmentConfirmModal, setShowAssignmentConfirmModal] = useState<boolean>(false);
  const [pendingAssignmentUpdate, setPendingAssignmentUpdate] = useState<string | undefined>(undefined);

  const fetchIssue = async () => {
    setLoading(true);
    setError('');
    try {
      const fetchedIssue = await dataService.fetchIssueById(issueId);
      if (fetchedIssue) {
        setIssue(fetchedIssue);
        setNewStatus(fetchedIssue.status);
        setAssignedTo(fetchedIssue.assignedTo || '');
      } else {
        setError('Issue not found.');
      }
    } catch (err) {
      console.error('Failed to fetch issue details:', err);
      setError('Failed to load issue details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableFieldOfficers = async () => {
    setLoadingFieldOfficers(true);
    try {
      const officers = await dataService.fetchFieldOfficers();
      setAvailableFieldOfficers(officers);
    } catch (err) {
      console.error('Failed to fetch available field officers:', err);
      // Log error but don't prevent modal from loading
    } finally {
      setLoadingFieldOfficers(false);
    }
  };

  useEffect(() => {
    fetchIssue();
    fetchAvailableFieldOfficers();
  }, [issueId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleUpdateIssue = async () => {
    if (!issue || !user || (user.role !== UserRole.Admin && user.role !== UserRole.FieldOfficer)) {
      setError('Unauthorized to update this issue or issue not loaded.');
      return;
    }

    // Field Officer can only update if assigned to this issue
    if (user.role === UserRole.FieldOfficer && issue.assignedTo !== user.username) {
        setError('You can only update issues assigned to you.');
        return;
    }

    // Determine the new assignedTo value (empty string from select means undefined)
    const newAssignedToValue = assignedTo || undefined;

    // Check if assignment has changed
    if (issue.assignedTo !== newAssignedToValue) {
      setPendingAssignmentUpdate(newAssignedToValue);
      setShowAssignmentConfirmModal(true);
      return; // Stop here, wait for confirmation
    }

    // If assignment hasn't changed or if it's not the primary change, proceed directly
    await performUpdate(newAssignedToValue);
  };

  const performUpdate = async (finalAssignedTo: string | undefined) => {
    if (!issue || !user) return; // Should not happen if handleUpdateIssue already checked

    setIsUpdating(true);
    setError('');
    try {
      const updates: Partial<IssueReport> = {
        status: newStatus as IssueStatus,
        assignedTo: finalAssignedTo, 
      };

      if (newStatus === IssueStatus.Resolved && !issue.resolvedAt) {
        updates.resolvedAt = new Date().toISOString();
      } else if (newStatus !== IssueStatus.Resolved && issue.resolvedAt) {
        updates.resolvedAt = undefined; // Clear resolvedAt if status changes from resolved
      }

      await dataService.updateIssue(issue.id, updates);
      alert('Issue updated successfully! User has been notified (simulated in-app).');
      onClose(); // Close modal and refresh parent list
    } catch (err) {
      console.error('Failed to update issue:', err);
      setError('Failed to update issue. Please try again.');
    } finally {
      setIsUpdating(false);
      setShowAssignmentConfirmModal(false); // Close confirmation modal
      setPendingAssignmentUpdate(undefined); // Clear pending update
    }
  };

  if (loading || loadingFieldOfficers) {
    return <Spinner className="w-full py-10" />;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (!issue) {
    return <p className="text-center text-gray-600">Issue details could not be loaded.</p>;
  }

  // Determine if the current user has permission to edit this issue
  const canEdit = user?.role === UserRole.Admin || (user?.role === UserRole.FieldOfficer && issue.assignedTo === user.username);

  const assignedToOptions = [
    { value: '', label: 'Unassigned' }, // Option to unassign
    ...availableFieldOfficers.map(officer => ({ value: officer.username, label: officer.username }))
  ];

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Issue #{issue.id.substring(issue.id.length - 6)}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-semibold text-gray-700">Reporter Name:</p>
          <p className="text-gray-900">{issue.reporterName}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-700">Reporter Contact:</p>
          <p className="text-gray-900">{issue.reporterContact}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-700">Category:</p>
          <p className="text-gray-900">{issue.category}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-700">Reported At:</p>
          <p className="text-gray-900">{new Date(issue.reportedAt).toLocaleString()}</p>
        </div>
        {issue.resolvedAt && (
          <div>
            <p className="text-sm font-semibold text-gray-700">Resolved At:</p>
            <p className="text-gray-900">{new Date(issue.resolvedAt).toLocaleString()}</p>
          </div>
        )}
        {issue.assignedTo && (
          <div>
            <p className="text-sm font-semibold text-gray-700">Assigned To:</p>
            <p className="text-gray-900">{issue.assignedTo}</p>
          </div>
        )}
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-gray-700">Description:</p>
        <p className="text-gray-900">{issue.description}</p>
      </div>

      {issue.photoBase64 && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">Attached Photo:</p>
          <img src={issue.photoBase64} alt="Issue" className="max-w-xs h-auto rounded-md shadow-md" />
        </div>
      )}

      <div className="mt-4">
        <p className="text-sm font-semibold text-gray-700 mb-2">Location:</p>
        <p className="text-gray-900">Lat: {issue.location.latitude.toFixed(6)}, Lng: {issue.location.longitude.toFixed(6)}</p>
        <div className="mt-2">
          <IssueMap
            initialCenter={issue.location}
            issues={[issue]} // Display only this issue on the map
            zoom={15}
            readOnly={true}
          />
        </div>
      </div>

      {(issue.feedback || issue.feedbackRating !== undefined) && (
        <div className="mt-4 p-4 bg-gray-100 rounded-md">
          <p className="text-sm font-semibold text-gray-700 mb-2">User Feedback:</p>
          {issue.feedbackRating !== undefined && (
            <p className="text-gray-800 mb-1">Rating: {issue.feedbackRating}/5</p>
          )}
          {issue.feedbackSentiment && (
            <p className="text-gray-800 mb-1">Sentiment: <span className={`font-semibold ${
              issue.feedbackSentiment === 'Positive' ? 'text-green-500' :
              issue.feedbackSentiment === 'Negative' ? 'text-red-500' :
              issue.feedbackSentiment === 'Neutral' ? 'text-yellow-500' : 'text-gray-500'
            }`}>{issue.feedbackSentiment}</span></p>
          )}
          {issue.feedback && <p className="italic text-gray-800">"{issue.feedback}"</p>}
        </div>
      )}

      <hr className="my-6 border-gray-200" />

      <h3 className="text-xl font-semibold text-gray-900 mb-4">Update Status & Assignment</h3>
      {error && <p className="text-red-600 mb-4">{error}</p>}

      <Select
        id="newStatus"
        label="Update Status"
        value={newStatus}
        onChange={(e) => setNewStatus(e.target.value as IssueStatus)}
        options={Object.values(IssueStatus).map(status => ({ value: status, label: status }))}
        className="mb-4"
        disabled={!canEdit || isUpdating}
      />

      <Select
        id="assignedTo"
        label="Assign Worker/Technician"
        value={assignedTo}
        onChange={(e) => setAssignedTo(e.target.value)}
        options={assignedToOptions}
        className="mb-4"
        disabled={!canEdit || loadingFieldOfficers || isUpdating}
      />

      <Button onClick={handleUpdateIssue} loading={isUpdating} disabled={isUpdating || !canEdit} className="w-full mt-4">
        {isUpdating ? 'Updating...' : 'Save Updates'}
      </Button>

      {/* Confirmation Modal for Assignment Change */}
      <Modal
        isOpen={showAssignmentConfirmModal}
        onClose={() => {
          setShowAssignmentConfirmModal(false);
          setPendingAssignmentUpdate(undefined);
          // Revert assignedTo state to original if user cancels
          setAssignedTo(issue.assignedTo || ''); 
        }}
        title="Confirm Assignment Change"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setShowAssignmentConfirmModal(false);
                setPendingAssignmentUpdate(undefined);
                // Revert assignedTo state to original if user cancels
                setAssignedTo(issue.assignedTo || ''); 
              }}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => performUpdate(pendingAssignmentUpdate)}
              loading={isUpdating}
              disabled={isUpdating}
            >
              {isUpdating ? 'Confirming...' : 'Confirm'}
            </Button>
          </>
        }
      >
        <p className="text-gray-700 mb-4">
          You are about to change the assignment for this issue.
          The issue will be assigned to{' '}
          <span className="font-semibold">
            {pendingAssignmentUpdate ? pendingAssignmentUpdate : 'Unassigned'}
          </span>
          . Do you want to proceed?
        </p>
        <p className="text-sm text-gray-600">
          This action will notify the user who reported the issue.
        </p>
      </Modal>
    </div>
  );
};

export default ReportDetails;