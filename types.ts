// types.ts

export enum UserRole {
  User = 'User',
  Admin = 'Admin',
  FieldOfficer = 'FieldOfficer', // New role for technicians/workers
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void; // Token for simulated auth
  logout: () => void;
  loading: boolean;
}

export enum IssueCategory {
  Leakage = 'Leakage',
  Contamination = 'Contamination',
  LowPressure = 'Low Pressure',
  NoWaterSupply = 'No Water Supply',
  Other = 'Other',
}

export enum IssueStatus {
  Pending = 'Pending',
  InProgress = 'In Progress',
  Resolved = 'Resolved',
}

export type FeedbackSentiment = 'Positive' | 'Negative' | 'Neutral' | 'Unknown';

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface IssueReport {
  id: string;
  reporterName: string;
  reporterContact: string;
  location: LocationData;
  category: IssueCategory;
  photoBase64?: string;
  description: string;
  status: IssueStatus;
  reportedAt: string; // ISO string
  resolvedAt?: string; // ISO string
  assignedTo?: string; // Admin/Worker name
  feedback?: string;
  feedbackRating?: number; // New: 1-5 star rating
  feedbackSentiment?: FeedbackSentiment; // New: AI-analyzed sentiment
  userId: string; // ID of the user who reported it
}

export interface IssueReportFormInputs {
  reporterName: string;
  reporterContact: string;
  latitude: number;
  longitude: number;
  category: IssueCategory | '';
  photo: File | null;
  description: string;
}

export interface ChartData {
  name: string;
  value: number;
}

// Types for AI Chatbot
export type ChatRole = 'user' | 'model';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

// New: Types for Notifications
export interface Notification {
  id: string;
  userId: string; // The user who should receive this notification
  issueId: string; // The issue related to this notification
  message: string;
  timestamp: string; // ISO string
  read: boolean;
}