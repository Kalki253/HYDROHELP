// components/User/FeedbackForm.tsx
import React, { useState } from 'react';
import { IssueReport } from '../../types';
import * as dataService from '../../services/dataService';
import * as geminiService from '../../services/geminiService'; // Import Gemini service
import TextArea from '../Common/TextArea';
import Button from '../Common/Button';
import Spinner from '../Common/Spinner';

interface FeedbackFormProps {
  issue: IssueReport;
  onClose: () => void;
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({ issue, onClose }) => {
  const [feedbackText, setFeedbackText] = useState<string>(issue.feedback || '');
  const [feedbackRating, setFeedbackRating] = useState<number | null>(issue.feedbackRating || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim() && feedbackRating === null) {
      setError('Please provide feedback text or a rating.');
      return;
    }

    if (feedbackRating === null || feedbackRating < 1 || feedbackRating > 5) {
      setError('Please provide a rating between 1 and 5 stars.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      let sentiment = issue.feedbackSentiment;
      if (feedbackText.trim()) { // Only analyze if there's text feedback
        sentiment = await geminiService.analyzeFeedbackSentiment(feedbackText.trim());
      }
      
      await dataService.updateIssue(issue.id, { 
        feedback: feedbackText.trim(), 
        feedbackRating: feedbackRating,
        feedbackSentiment: sentiment,
      });
      alert('Feedback submitted successfully!');
      onClose(); // Close modal and trigger re-fetch of issues
    } catch (err) {
      console.error('Failed to submit feedback:', err);
      setError('Failed to submit feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingChange = (rating: number) => {
    if (!issue.feedback && issue.feedbackRating === undefined) { // Allow changing rating only if not already given
      setFeedbackRating(rating);
      setError('');
    }
  };

  const hasFeedback = !!issue.feedback || issue.feedbackRating !== undefined;

  return (
    <div className="p-4">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">
        Feedback for Issue #{issue.id.substring(issue.id.length - 6)}
      </h3>
      <p className="text-gray-700 mb-4">
        We value your input on the resolution of your report: "{issue.description}".
      </p>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmitFeedback}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Overall Satisfaction Rating (1-5 Stars)
          </label>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className={`w-6 h-6 cursor-pointer ${
                  feedbackRating && star <= feedbackRating ? 'text-yellow-400' : 'text-gray-300'
                } ${hasFeedback ? 'cursor-not-allowed' : 'hover:text-yellow-500'}`}
                fill="currentColor"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
                onClick={() => handleRatingChange(star)}
                aria-label={`${star} star${star > 1 ? 's' : ''}`}
                role="button"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.538 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.783.57-1.838-.197-1.538-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z"></path>
              </svg>
            ))}
          </div>
        </div>

        <TextArea
          id="feedback"
          label="Your Comments (Optional)"
          value={feedbackText}
          onChange={(e) => {
            setFeedbackText(e.target.value);
            setError('');
          }}
          placeholder="e.g., 'The issue was resolved quickly and efficiently. Great job!'"
          rows={4}
          maxLength={500}
          disabled={hasFeedback || loading} // Disable if feedback already exists or loading
        />
        <div className="flex justify-end gap-2 mt-4">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          {!hasFeedback && ( // Only show submit if no feedback is provided yet
            <Button type="submit" variant="primary" loading={loading} disabled={loading || (feedbackRating === null && !feedbackText.trim())}>
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default FeedbackForm;