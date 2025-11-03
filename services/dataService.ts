// services/dataService.ts
import { IssueReport, User, IssueStatus, IssueCategory, LocationData, FeedbackSentiment, Notification, UserRole } from '../types';
import { LOCAL_STORAGE_KEYS } from '../constants';

const getIssues = (): IssueReport[] => {
  const issuesJson = localStorage.getItem(LOCAL_STORAGE_KEYS.ISSUES);
  return issuesJson ? JSON.parse(issuesJson) : [];
};

const saveIssues = (issues: IssueReport[]): void => {
  localStorage.setItem(LOCAL_STORAGE_KEYS.ISSUES, JSON.stringify(issues));
};

// --- Notification Management ---
const getNotifications = (): Notification[] => {
  const notificationsJson = localStorage.getItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS);
  return notificationsJson ? JSON.parse(notificationsJson) : [];
};

const saveNotifications = (notifications: Notification[]): void => {
  localStorage.setItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
};

export const createNotification = async (userId: string, issueId: string, message: string): Promise<Notification> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const notifications = getNotifications();
      const newNotification: Notification = {
        id: `notif-${Date.now()}`,
        userId,
        issueId,
        message,
        timestamp: new Date().toISOString(),
        read: false,
      };
      notifications.unshift(newNotification); // Add to the beginning
      saveNotifications(notifications);
      resolve(newNotification);
    }, 100);
  });
};

export const fetchNotificationsForUser = async (userId: string): Promise<Notification[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const notifications = getNotifications();
      resolve(notifications.filter(n => n.userId === userId));
    }, 150);
  });
};

export const markNotificationsAsRead = async (notificationIds: string[], userId: string): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const allNotifications = getNotifications();
      const updatedNotifications = allNotifications.map(n => {
        if (n.userId === userId && notificationIds.includes(n.id)) {
          return { ...n, read: true };
        }
        return n;
      });
      saveNotifications(updatedNotifications);
      resolve();
    }, 100);
  });
};

export const markAllNotificationsAsRead = async (userId: string): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const allNotifications = getNotifications();
      const updatedNotifications = allNotifications.map(n => {
        if (n.userId === userId && !n.read) {
          return { ...n, read: true };
        }
        return n;
      });
      saveNotifications(updatedNotifications);
    }, 100);
  });
};

// --- Issue Report Management ---
export const fetchAllIssues = async (): Promise<IssueReport[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(getIssues()), 300); // Simulate API delay
  });
};

export const fetchUserIssues = async (userId: string): Promise<IssueReport[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const issues = getIssues();
      // For FieldOfficer, only show issues assigned to them
      const currentUser = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.CURRENT_USER) || '{}');
      if (currentUser && currentUser.role === 'FieldOfficer') {
        resolve(issues.filter(issue => issue.assignedTo === currentUser.username));
      } else {
        resolve(issues.filter(issue => issue.userId === userId));
      }
    }, 300); // Simulate API delay
  });
};

export const fetchIssueById = async (id: string): Promise<IssueReport | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const issues = getIssues();
      resolve(issues.find(issue => issue.id === id));
    }, 300); // Simulate API delay
  });
};

export const createIssue = async (
  userId: string,
  reporterName: string,
  reporterContact: string,
  location: LocationData,
  category: IssueCategory,
  photoBase64: string | undefined,
  description: string,
): Promise<IssueReport> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const issues = getIssues();
      const newIssue: IssueReport = {
        id: `issue-${Date.now()}`,
        userId,
        reporterName,
        reporterContact,
        location,
        category,
        photoBase64,
        description,
        status: IssueStatus.Pending,
        reportedAt: new Date().toISOString(),
      };
      issues.unshift(newIssue); // Add to the beginning
      saveIssues(issues);
      resolve(newIssue);
    }, 500); // Simulate API delay
  });
};

export const updateIssue = async (
  id: string,
  updates: Partial<IssueReport>,
): Promise<IssueReport | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const issues = getIssues();
      const index = issues.findIndex(issue => issue.id === id);
      if (index > -1) {
        const oldIssue = { ...issues[index] }; // Capture old issue state
        const updatedIssue = { ...oldIssue, ...updates };
        issues[index] = updatedIssue;
        saveIssues(issues);

        // --- Notification Logic ---
        // Only create a notification if the status has changed AND it's not a self-update by the reporter
        // (assuming status changes are driven by Admin/FieldOfficer via ReportDetails)
        if (oldIssue.status !== updatedIssue.status) {
          const notificationMessage = `Your issue #${updatedIssue.id.substring(updatedIssue.id.length - 6)} is now ${updatedIssue.status}.`;
          createNotification(updatedIssue.userId, updatedIssue.id, notificationMessage);
        }
        // --- End Notification Logic ---

        resolve(updatedIssue);
      } else {
        resolve(null);
      }
    }, 500); // Simulate API delay
  });
};

export const deleteIssue = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let issues = getIssues();
      const initialLength = issues.length;
      issues = issues.filter(issue => issue.id !== id);
      saveIssues(issues);
      resolve(issues.length < initialLength);
    }, 500); // Simulate API delay
  });
};

// --- User Management (Simulated, basic) ---
const getUsers = (): User[] => {
  const usersJson = localStorage.getItem(LOCAL_STORAGE_KEYS.USERS);
  return usersJson ? JSON.parse(usersJson) : [];
};

export const fetchUserById = async (userId: string): Promise<User | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const users = getUsers();
      resolve(users.find(u => u.id === userId));
    }, 200);
  });
};

// New: Fetch all Field Officers
export const fetchFieldOfficers = async (): Promise<User[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const users = getUsers();
      resolve(users.filter(u => u.role === UserRole.FieldOfficer));
    }, 200);
  });
};