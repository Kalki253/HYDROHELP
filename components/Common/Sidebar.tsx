// components/Common/Sidebar.tsx
import React, { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';

interface SidebarProps {
  children?: ReactNode;
}

const Sidebar: React.FC<SidebarProps> = ({ children }) => {
  const { user } = useAuth();

  const adminNavItems = [
    { name: 'Dashboard', path: '/admin/dashboard' },
    { name: 'All Reports', path: '/admin/issues' },
    { name: 'Analytics', path: '/admin/analytics' },
  ];

  const userNavItems = [
    { name: 'My Dashboard', path: '/user/dashboard' },
    { name: 'Report New Issue', path: '/user/report' },
    { name: 'My Reports', path: '/user/issues' },
  ];

  const fieldOfficerNavItems = [
    { name: 'Dashboard', path: '/field-officer/dashboard' },
    { name: 'My Assigned Issues', path: '/field-officer/issues' }, // Field officer sees only their assigned issues
  ];

  let navItems: { name: string; path: string }[] = [];
  if (user?.role === UserRole.Admin) {
    navItems = adminNavItems;
  } else if (user?.role === UserRole.User) {
    navItems = userNavItems;
  } else if (user?.role === UserRole.FieldOfficer) {
    navItems = fieldOfficerNavItems;
  }


  return (
    <div className="flex flex-col md:flex-row min-h-screen-minus-header">
      {/* Sidebar - fixed width on desktop, full width on mobile (hidden by default) */}
      <aside className="w-full md:w-64 bg-gray-50 p-4 border-r border-gray-200 shadow-md md:shadow-none">
        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-2 rounded-md text-gray-700 hover:bg-blue-100 transition-colors ${
                  isActive ? 'bg-blue-500 text-white hover:bg-blue-600' : ''
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content area */}
      <main className="flex-1 p-4 md:p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default Sidebar;