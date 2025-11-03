// components/Common/NotificationBell.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import * as dataService from '../../services/dataService';
import { Notification } from '../../types';
import Button from './Button';
import { NavLink } from 'react-router-dom';

const NotificationBell: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    if (user?.id) {
      const fetched = await dataService.fetchNotificationsForUser(user.id);
      fetched.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // Newest first
      setNotifications(fetched);
      setUnreadCount(fetched.filter(n => !n.read).length);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchNotifications();
    // Potentially poll for new notifications or listen to global storage events
    // For this simulation, we'll refetch when the bell is clicked or component mounts/remounts.
  }, [fetchNotifications]);

  const toggleDropdown = useCallback(async () => {
    setIsOpen((prev) => !prev);
    if (!isOpen && user?.id) { // If opening dropdown, mark all current notifications as read
      const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
      if (unreadIds.length > 0) {
        await dataService.markNotificationsAsRead(unreadIds, user.id);
        fetchNotifications(); // Re-fetch to update read status and count
      }
    }
  }, [isOpen, user?.id, notifications, fetchNotifications]);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [handleClickOutside]);

  if (!user) return null; // Only show for logged-in users

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleDropdown}
        className="relative"
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full transform translate-x-1/2 -translate-y-1/2">
            {unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 z-50">
          <div className="px-4 py-2 text-sm font-semibold text-gray-700 border-b border-gray-200">
            Notifications
          </div>
          {notifications.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">No new notifications.</p>
          ) : (
            <div className="max-h-60 overflow-y-auto">
              {notifications.map((notification) => (
                <NavLink
                  key={notification.id}
                  to={`/user/issues`} // Link to user reports for context, or to issue details if available
                  className={`block px-4 py-3 text-sm border-b border-gray-100 hover:bg-gray-50 ${
                    notification.read ? 'text-gray-500' : 'font-medium text-gray-900 bg-blue-50'
                  }`}
                  onClick={() => setIsOpen(false)} // Close dropdown on click
                >
                  <p>{notification.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(notification.timestamp).toLocaleString()}
                  </p>
                </NavLink>
              ))}
            </div>
          )}
          {notifications.length > 0 && (
             <div className="border-t border-gray-200">
                <Button
                    onClick={() => {
                        dataService.markAllNotificationsAsRead(user.id).then(fetchNotifications);
                        setIsOpen(false);
                    }}
                    variant="ghost"
                    className="w-full text-center py-2 text-sm text-blue-600"
                >
                    Mark all as read
                </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;