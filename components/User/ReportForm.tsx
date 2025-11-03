// components/User/ReportForm.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Input from '../Common/Input';
import Select from '../Common/Select';
import TextArea from '../Common/TextArea';
import Button from '../Common/Button';
import Spinner from '../Common/Spinner';
import IssueMap from '../Maps/IssueMap';
import { useAuth } from '../../contexts/AuthContext';
import * as dataService from '../../services/dataService';
import * as geminiService from '../../services/geminiService'; // For AI suggestion
import { IssueReport, IssueReportFormInputs, IssueCategory, LocationData } from '../../types';
import { ISSUE_CATEGORIES } from '../../constants';

const ReportForm: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  // Fix: Changed useParams() back to useParams<{ issueId?: string }>() for type safety and to resolve the error.
  const { issueId } = useParams<{ issueId?: string }>(); // For editing existing reports

  const [formData, setFormData] = useState<IssueReportFormInputs>({
    reporterName: user?.username || '',
    reporterContact: '',
    latitude: 0,
    longitude: 0,
    category: '',
    photo: null,
    description: '',
  });

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [aiSuggesting, setAiSuggesting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const isEditMode = Boolean(issueId);
  const mapCenterRef = useRef<LocationData>();

  useEffect(() => {
    if (!user) {
      navigate('/login'); // Redirect if not logged in
      return;
    }

    // Prefill name if user is logged in
    setFormData((prev) => ({ ...prev, reporterName: user.username }));

    if (isEditMode && issueId) {
      const fetchIssueForEdit = async () => {
        setLoading(true);
        try {
          const fetchedIssue = await dataService.fetchIssueById(issueId);
          if (fetchedIssue && fetchedIssue.userId === user.id) {
            setFormData({
              reporterName: fetchedIssue.reporterName,
              reporterContact: fetchedIssue.reporterContact,
              latitude: fetchedIssue.location.latitude,
              longitude: fetchedIssue.location.longitude,
              category: fetchedIssue.category,
              photo: null, // Photo won't be prefilled for re-upload for simplicity
              description: fetchedIssue.description,
            });
            setPhotoPreview(fetchedIssue.photoBase64 || null);
            mapCenterRef.current = fetchedIssue.location;
          } else {
            setError('Issue not found or you do not have permission to edit.');
            navigate('/user/issues'); // Redirect if issue not found or not owned
          }
        } catch (err) {
          setError('Failed to load issue for editing.');
        } finally {
          setLoading(false);
        }
      };
      fetchIssueForEdit();
    } else {
      setLoading(false); // No need to load if it's a new report
      // Try to get current geolocation for new reports
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const userLocation = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            setFormData((prev) => ({ ...prev, ...userLocation }));
            mapCenterRef.current = userLocation; // Set initial map center
          },
          (error) => {
            console.warn('Geolocation failed or permission denied:', error);
            // Fallback to default in map component
          },
          { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
      }
    }
  }, [issueId, isEditMode, user, navigate]);

  const validateForm = useCallback(() => {
    const errors: { [key: string]: string } = {};
    if (!formData.reporterName) errors.reporterName = 'Reporter name is required.';
    if (!formData.reporterContact) errors.reporterContact = 'Contact information is required.';
    if (!formData.category) errors.category = 'Issue category is required.';
    if (!formData.description) errors.description = 'Issue description is required.';
    if (formData.latitude === 0 && formData.longitude === 0) errors.location = 'Please select a location on the map.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setFormErrors((prev) => ({ ...prev, [id]: '' })); // Clear error on change
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, photo: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFormData((prev) => ({ ...prev, photo: null }));
      setPhotoPreview(null);
    }
    setFormErrors((prev) => ({ ...prev, photo: '' }));
  };

  const handleMapLocationSelect = useCallback((location: LocationData) => {
    setFormData((prev) => ({
      ...prev,
      latitude: location.latitude,
      longitude: location.longitude,
    }));
    setFormErrors((prev) => ({ ...prev, location: '' }));
  }, []);

  const handleAiSuggestCategory = async () => {
    if (!formData.description.trim()) {
      alert('Please enter an issue description before getting AI suggestions.');
      return;
    }
    setAiSuggesting(true);
    try {
      const suggestedCategory = await geminiService.suggestIssueCategory(formData.description);
      setFormData((prev) => ({ ...prev, category: suggestedCategory }));
      alert(`AI suggested category: ${suggestedCategory}`);
    } catch (err) {
      console.error('AI suggestion failed:', err);
      setError('Failed to get AI suggestion. Please try again.');
    } finally {
      setAiSuggesting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm()) {
      setError('Please correct the errors in the form.');
      return;
    }

    if (!user) {
      setError('User not logged in. Please log in again.');
      navigate('/login');
      return;
    }

    setSubmitting(true);
    setError('');

    let photoBase64: string | undefined;
    if (formData.photo) {
      try {
        photoBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(formData.photo!);
        });
      } catch (err) {
        setError('Failed to read photo file.');
        setSubmitting(false);
        return;
      }
    } else if (photoPreview && isEditMode) {
      // If in edit mode and no new photo uploaded, retain existing preview (base64)
      photoBase64 = photoPreview;
    }


    const location: LocationData = {
      latitude: formData.latitude,
      longitude: formData.longitude,
    };

    try {
      if (isEditMode && issueId) {
        // Update existing issue
        const updates: Partial<IssueReport> = {
          reporterName: formData.reporterName,
          reporterContact: formData.reporterContact,
          location,
          category: formData.category as IssueCategory,
          description: formData.description,
          photoBase64, // Update photo if new one selected, or retain existing if photoPreview is present
        };
        await dataService.updateIssue(issueId, updates);
        alert('Issue updated successfully!');
      } else {
        // Create new issue
        await dataService.createIssue(
          user.id,
          formData.reporterName,
          formData.reporterContact,
          location,
          formData.category as IssueCategory,
          photoBase64,
          formData.description,
        );
        alert('Issue reported successfully!');
      }
      navigate('/user/issues'); // Redirect to user's reports
    } catch (err) {
      console.error('Form submission failed:', err);
      setError(`Failed to ${isEditMode ? 'update' : 'report'} issue. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {isEditMode ? 'Edit Issue Report' : 'Report a New Water Supply Issue'}
      </h1>

      <div className="bg-white p-6 rounded-lg shadow-md">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              id="reporterName"
              label="Your Name"
              type="text"
              value={formData.reporterName}
              onChange={handleChange}
              error={formErrors.reporterName}
              disabled={isEditMode} // Name can't be changed after initial report for simplicity
            />
            <Input
              id="reporterContact"
              label="Contact Information (Phone/Email)"
              type="text"
              value={formData.reporterContact}
              onChange={handleChange}
              error={formErrors.reporterContact}
            />
          </div>

          <TextArea
            id="description"
            label="Issue Description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Please describe the issue in detail (e.g., 'There's a large burst pipe near Main Street, water is gushing onto the road.')."
            rows={5}
            error={formErrors.description}
          />
          <div className="mb-4 flex items-end">
            <Select
              id="category"
              label="Issue Category"
              value={formData.category}
              onChange={handleChange}
              options={[
                { value: '', label: 'Select a category' },
                ...ISSUE_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
              ]}
              className="flex-grow mr-2"
              error={formErrors.category}
            />
            <Button
              type="button"
              onClick={handleAiSuggestCategory}
              variant="secondary"
              loading={aiSuggesting}
              disabled={aiSuggesting || !formData.description.trim()}
              className="whitespace-nowrap"
            >
              {aiSuggesting ? 'Suggesting...' : 'AI Suggest Category'}
            </Button>
          </div>

          <div className="mb-4">
            <label htmlFor="photo" className="block text-sm font-medium text-gray-700 mb-1">
              Upload Photo (Optional)
            </label>
            <input
              type="file"
              id="photo"
              accept="image/*"
              onChange={handlePhotoChange}
              className="block w-full text-sm text-gray-900 border border-gray-300 rounded-md cursor-pointer bg-gray-50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
            />
            {formErrors.photo && <p className="mt-1 text-sm text-red-600">{formErrors.photo}</p>}
            {photoPreview && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Photo Preview:</p>
                <img src={photoPreview} alt="Issue Preview" className="max-w-xs h-auto rounded-md shadow-md" />
              </div>
            )}
          </div>

          <div className="mb-4">
            <h3 className="block text-sm font-medium text-gray-700 mb-1">
              Select Issue Location on Map
            </h3>
            <IssueMap
              onSelectLocation={handleMapLocationSelect}
              selectedLocation={
                formData.latitude !== 0 || formData.longitude !== 0
                  ? { latitude: formData.latitude, longitude: formData.longitude }
                  : undefined
              }
              initialCenter={mapCenterRef.current}
            />
            {formErrors.location && <p className="mt-1 text-sm text-red-600">{formErrors.location}</p>}
          </div>

          <Button type="submit" className="w-full mt-6" loading={submitting} disabled={submitting}>
            {submitting ? (isEditMode ? 'Updating...' : 'Submitting...') : (isEditMode ? 'Update Report' : 'Submit Report')}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ReportForm;