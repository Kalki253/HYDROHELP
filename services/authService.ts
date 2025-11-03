// services/authService.ts
import { User, UserRole } from '../types';
import { LOCAL_STORAGE_KEYS } from '../constants';

let users: User[] = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.USERS) || '[]');

// Add a default admin user if none exists
if (!users.some(u => u.role === UserRole.Admin)) {
  const adminUser: User = {
    id: 'admin-123',
    username: 'admin',
    email: 'admin@hydrohelp.com',
    role: UserRole.Admin,
  };
  users.push(adminUser);
}

// Add a default field officer user if none exists
if (!users.some(u => u.role === UserRole.FieldOfficer)) {
  const fieldOfficerUser: User = {
    id: 'fieldofficer-456',
    username: 'fieldofficer',
    email: 'field@hydrohelp.com',
    role: UserRole.FieldOfficer,
  };
  users.push(fieldOfficerUser);
}

// Save initial/updated users list to local storage
localStorage.setItem(LOCAL_STORAGE_KEYS.USERS, JSON.stringify(users));


export const register = (username: string, email: string, password: string): User | null => {
  // In a real app, password would be hashed. Here, it's just for demo.
  if (users.some(user => user.username === username || user.email === email)) {
    throw new Error('Username or email already exists.');
  }

  const newUser: User = {
    id: `user-${Date.now()}`,
    username,
    email,
    role: UserRole.User, // New registrations are always regular users
  };
  users.push(newUser);
  localStorage.setItem(LOCAL_STORAGE_KEYS.USERS, JSON.stringify(users));
  // Store username and password (insecurely, for demo)
  localStorage.setItem(`user_cred_${newUser.id}`, JSON.stringify({ username, password }));
  return newUser;
};

export const login = (username: string, password: string): User | null => {
  const user = users.find(u => u.username === username);

  if (!user) {
    throw new Error('Invalid username or password.');
  }

  // Retrieve stored credentials (insecurely, for demo)
  const storedCreds = JSON.parse(localStorage.getItem(`user_cred_${user.id}`) || '{}');

  // Special handling for default admin and field officer
  if ((user.username === 'admin' && password === 'admin') ||
      (user.username === 'fieldofficer' && password === 'fieldofficer')) {
    return user;
  } else if (storedCreds.password !== password) {
    throw new Error('Invalid username or password.');
  }

  return user;
};

export const getCurrentUser = (): User | null => {
  const userJson = localStorage.getItem(LOCAL_STORAGE_KEYS.CURRENT_USER);
  return userJson ? JSON.parse(userJson) : null;
};