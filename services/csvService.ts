// services/csvService.ts
import { IssueReport } from '../types';

export const exportIssuesToCsv = (issues: IssueReport[], filename: string = 'hydro_help_issue_report.csv') => {
  if (issues.length === 0) {
    alert('No data to export.');
    return;
  }

  const headers = [
    "ID",
    "Reporter Name",
    "Reporter Contact",
    "User ID",
    "Category",
    "Description",
    "Latitude",
    "Longitude",
    "Status",
    "Reported At",
    "Assigned To",
    "Resolved At",
    "Feedback",
    "Feedback Rating", // New header
    "Feedback Sentiment", // New header
  ];

  const rows = issues.map(issue => [
    `"${issue.id}"`, // Ensure IDs with special chars are quoted
    `"${issue.reporterName.replace(/"/g, '""')}"`,
    `"${issue.reporterContact.replace(/"/g, '""')}"`,
    `"${issue.userId}"`,
    `"${issue.category}"`,
    `"${issue.description.replace(/"/g, '""')}"`,
    issue.location.latitude,
    issue.location.longitude,
    `"${issue.status}"`,
    `"${new Date(issue.reportedAt).toLocaleString()}"`,
    `"${(issue.assignedTo || 'N/A').replace(/"/g, '""')}"`,
    `"${issue.resolvedAt ? new Date(issue.resolvedAt).toLocaleString() : 'N/A'}"`,
    `"${(issue.feedback || 'N/A').replace(/"/g, '""')}"`,
    issue.feedbackRating || 'N/A', // New data
    `"${issue.feedbackSentiment || 'N/A'}"`, // New data
  ].join(','));

  const csvContent = [headers.join(','), ...rows].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    alert('Your browser does not support downloading files directly. Please copy the content.');
  }
};