// constants.ts
import { IssueCategory } from './types';

export const ISSUE_CATEGORIES: IssueCategory[] = [
  IssueCategory.Leakage,
  IssueCategory.Contamination,
  IssueCategory.LowPressure,
  IssueCategory.NoWaterSupply,
  IssueCategory.Other,
];

export const LOCAL_STORAGE_KEYS = {
  USERS: 'hydrohelp_users',
  ISSUES: 'hydrohelp_issues',
  CURRENT_USER: 'hydrohelp_current_user',
  AUTH_TOKEN: 'hydrohelp_auth_token',
  CHAT_HISTORY: 'hydrohelp_chat_history', // New: For AI chatbot history
  NOTIFICATIONS: 'hydrohelp_notifications', // New: For in-app notifications
};

export const DEFAULT_MAP_CENTER = {
  latitude: 20.5937, // Example center (India)
  longitude: 78.9629,
};

export const API_BASE_URL = '/api'; // Placeholder for backend API