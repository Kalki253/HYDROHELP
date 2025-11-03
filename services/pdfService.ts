// services/pdfService.ts
// Fix: Removed redundant reference directive. Modern module augmentation for 'jspdf-autotable' typically works via its direct import.
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { IssueReport } from '../types'; // Fix: Import IssueReport

export const exportIssuesToPdf = (issues: IssueReport[], title: string = 'Hydro Help Issue Report') => {
  // Use jsPDF directly, the module augmentation above will add autoTable to its type
  const doc = new jsPDF('landscape');

  // Set document properties
  doc.setFontSize(22);
  doc.setTextColor(30, 58, 138); // Blue-800
  doc.text(title, 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(75, 85, 99); // Gray-600
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  // Prepare table data
  const tableColumn = [
    "ID",
    "Reporter",
    "Contact",
    "Category",
    "Description",
    "Location (Lat, Lng)",
    "Status",
    "Reported At",
    "Assigned To",
    "Resolved At",
    "Rating", // New column
    "Sentiment", // New column
  ];
  const tableRows: string[][] = [];

  issues.forEach(issue => {
    const issueData = [
      issue.id,
      issue.reporterName,
      issue.reporterContact,
      issue.category,
      issue.description.substring(0, 50) + (issue.description.length > 50 ? '...' : ''), // Truncate description
      `${issue.location.latitude.toFixed(4)}, ${issue.location.longitude.toFixed(4)}`,
      issue.status,
      new Date(issue.reportedAt).toLocaleDateString(),
      issue.assignedTo || 'N/A',
      issue.resolvedAt ? new Date(issue.resolvedAt).toLocaleDateString() : 'N/A',
      issue.feedbackRating ? `${issue.feedbackRating}/5` : 'N/A', // New data
      issue.feedbackSentiment || 'N/A', // New data
    ];
    tableRows.push(issueData);
  });

  // AutoTable plugin for generating tables
  // Fix: Cast doc to any to resolve the `Property 'autoTable' does not exist on type 'jsPDF'` error.
  (doc as any).autoTable({
    startY: 40, // Start table after the title and date
    head: [tableColumn],
    body: tableRows,
    styles: { fontSize: 8, overflow: 'linebreak' }, // Allow text to wrap
    columnStyles: {
      0: { cellWidth: 20 }, // ID
      1: { cellWidth: 25 }, // Reporter
      2: { cellWidth: 25 }, // Contact
      3: { cellWidth: 20 }, // Category
      4: { cellWidth: 40 }, // Description
      5: { cellWidth: 30 }, // Location
      6: { cellWidth: 20 }, // Status
      7: { cellWidth: 20 }, // Reported At
      8: { cellWidth: 20 }, // Assigned To
      9: { cellWidth: 20 }, // Resolved At
      10: { cellWidth: 15 }, // Rating
      11: { cellWidth: 18 }, // Sentiment
    },
    headStyles: { fillColor: '#1e3a8a', textColor: '#ffffff' }, // Tailwind blue-800
    theme: 'striped',
    margin: { top: 10, right: 10, bottom: 10, left: 10 },
  });

  // Save the PDF
  doc.save('hydro_help_issue_report.pdf');
};