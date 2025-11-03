// components/Admin/Analytics.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { IssueReport, IssueStatus, IssueCategory, ChartData, FeedbackSentiment } from '../../types';
import * as dataService from '../../services/dataService';
import Spinner from '../Common/Spinner';
import IssueTypeChart from './Charts/IssueTypeChart';
import StatusRatioChart from './Charts/StatusRatioChart';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'; // For sentiment chart

const Analytics: React.FC = () => {
  const [issues, setIssues] = useState<IssueReport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const textColor = '#1F2937'; // gray-800

  useEffect(() => {
    const fetchIssues = async () => {
      setLoading(true);
      setError('');
      try {
        const fetchedIssues = await dataService.fetchAllIssues();
        setIssues(fetchedIssues);
      } catch (err) {
        console.error('Failed to fetch issues for analytics:', err);
        setError('Failed to load analytics data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  const totalIssues = issues.length;
  const pendingIssues = issues.filter(issue => issue.status === IssueStatus.Pending).length;
  const inProgressIssues = issues.filter(issue => issue.status === IssueStatus.InProgress).length;
  const resolvedIssues = issues.filter(issue => issue.status === IssueStatus.Resolved).length;

  const issuesByTypeData: ChartData[] = useMemo(() => {
    const categoryCounts: { [key in IssueCategory]: number } = {
      [IssueCategory.Leakage]: 0,
      [IssueCategory.Contamination]: 0,
      [IssueCategory.LowPressure]: 0,
      [IssueCategory.NoWaterSupply]: 0,
      [IssueCategory.Other]: 0,
    };

    issues.forEach(issue => {
      if (categoryCounts.hasOwnProperty(issue.category)) {
        categoryCounts[issue.category]++;
      } else {
        categoryCounts[IssueCategory.Other]++;
      }
    });

    return Object.entries(categoryCounts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [issues]);

  const statusRatioData: ChartData[] = useMemo(() => {
    return [
      { name: 'Pending', value: pendingIssues },
      { name: 'In Progress', value: inProgressIssues },
      { name: 'Resolved', value: resolvedIssues },
    ].filter(data => data.value > 0);
  }, [pendingIssues, inProgressIssues, resolvedIssues]);

  const averageResolutionTime = useMemo(() => {
    const resolvedIssueTimes = issues.filter(issue => issue.status === IssueStatus.Resolved && issue.reportedAt && issue.resolvedAt);

    if (resolvedIssueTimes.length === 0) {
      return 'N/A';
    }

    const totalMinutes = resolvedIssueTimes.reduce((sum, issue) => {
      const reported = new Date(issue.reportedAt).getTime();
      const resolved = new Date(issue.resolvedAt!).getTime();
      return sum + (resolved - reported) / (1000 * 60); // Difference in minutes
    }, 0);

    const avgMinutes = totalMinutes / resolvedIssueTimes.length;

    if (avgMinutes < 60) {
      return `${avgMinutes.toFixed(0)} minutes`;
    } else if (avgMinutes < 60 * 24) {
      return `${(avgMinutes / 60).toFixed(1)} hours`;
    } else {
      return `${(avgMinutes / (60 * 24)).toFixed(1)} days`;
    }
  }, [issues]);

  // New: Feedback analytics
  const feedbackIssues = issues.filter(issue => issue.feedbackRating !== undefined && issue.feedbackRating !== null);
  const totalFeedbackGiven = feedbackIssues.length;
  const averageFeedbackRating = totalFeedbackGiven > 0
    ? (feedbackIssues.reduce((sum, issue) => sum + (issue.feedbackRating || 0), 0) / totalFeedbackGiven).toFixed(1)
    : 'N/A';

  const sentimentData: ChartData[] = useMemo(() => {
    const sentimentCounts: { [key in FeedbackSentiment]: number } = {
      'Positive': 0,
      'Negative': 0,
      'Neutral': 0,
      'Unknown': 0,
    };
    feedbackIssues.forEach(issue => {
      if (issue.feedbackSentiment && sentimentCounts.hasOwnProperty(issue.feedbackSentiment)) {
        sentimentCounts[issue.feedbackSentiment]++;
      } else {
        sentimentCounts['Unknown']++;
      }
    });
    return Object.entries(sentimentCounts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [feedbackIssues]);

  const SENTIMENT_COLORS = {
    'Positive': '#10B981', // green-500
    'Negative': '#EF4444', // red-500
    'Neutral': '#F59E0B',  // amber-500
    'Unknown': '#6B7280',  // gray-500
  };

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

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Analytics Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-600 text-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <h2 className="text-lg font-semibold mb-2">Total Issues</h2>
          <p className="text-5xl font-extrabold">{totalIssues}</p>
        </div>
        <div className="bg-yellow-500 text-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <h2 className="text-lg font-semibold mb-2">Pending Issues</h2>
          <p className="text-5xl font-extrabold">{pendingIssues}</p>
        </div>
        <div className="bg-purple-600 text-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <h2 className="text-lg font-semibold mb-2">In Progress</h2>
          <p className="text-5xl font-extrabold">{inProgressIssues}</p>
        </div>
        <div className="bg-green-600 text-white p-6 rounded-lg shadow-md flex flex-col justify-between">
          <h2 className="text-lg font-semibold mb-2">Resolved Issues</h2>
          <p className="text-5xl font-extrabold">{resolvedIssues}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <IssueTypeChart data={issuesByTypeData} />
        <StatusRatioChart data={statusRatioData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* New Chart: Feedback Sentiment */}
        <div className="bg-white p-4 rounded-lg shadow-md h-80">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Feedback Sentiment Breakdown</h3>
          {sentimentData.length > 0 ? (
            <ResponsiveContainer width="100%" height="calc(100% - 30px)">
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={SENTIMENT_COLORS[entry.name as FeedbackSentiment] || SENTIMENT_COLORS['Unknown']} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', color: textColor }} />
                <Legend wrapperStyle={{ color: textColor }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-600 py-10">No feedback data to display sentiment.</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Key Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Average Resolution Time</h3>
              <p className="text-gray-700 text-3xl font-bold">{averageResolutionTime}</p>
              <p className="text-sm text-gray-500">Based on resolved issues</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Resolution Rate</h3>
              <p className="text-gray-700 text-3xl font-bold">
                {totalIssues > 0 ? ((resolvedIssues / totalIssues) * 100).toFixed(1) : '0.0'}%
              </p>
              <p className="text-sm text-gray-500">Percentage of all issues resolved</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Feedback Given</h3>
              <p className="text-gray-700 text-3xl font-bold">{totalFeedbackGiven}</p>
              <p className="text-sm text-gray-500">Number of issues with feedback</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Average Feedback Rating</h3>
              <p className="text-gray-700 text-3xl font-bold">{averageFeedbackRating} / 5</p>
              <p className="text-sm text-gray-500">Based on user ratings</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;