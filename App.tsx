// App.tsx
import React from 'react';
import { HashRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Header from './components/Common/Header';
import Footer from './components/Common/Footer';
import Sidebar from './components/Common/Sidebar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import UserDashboard from './components/User/UserDashboard';
import ReportForm from './components/User/ReportForm';
import UserReports from './components/User/UserReports';
import AdminDashboard from './components/Admin/AdminDashboard';
import AllReports from './components/Admin/AllReports';
import Analytics from './components/Admin/Analytics';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import CommunityTipsPage from './pages/CommunityTipsPage'; // New Page
import AIChatbot from './components/Chatbot/AIChatbot'; // New Component
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { UserRole } from './types';
import Spinner from './components/Common/Spinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-16rem)]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // If user is authenticated but not authorized for this role
    // Redirect based on role if logged in but unauthorized
    if (user.role === UserRole.Admin) {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (user.role === UserRole.FieldOfficer) {
      return <Navigate to="/field-officer/dashboard" replace />;
    }
    return <Navigate to="/user/dashboard" replace />; // Default for regular users
  }

  return <>{children}</>;
};

const LayoutWithSidebar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1 flex flex-col">
        <Sidebar>
          <Outlet /> {/* Renders nested routes */}
        </Sidebar>
      </div>
      <Footer />
      {isAuthenticated && <AIChatbot />} {/* AI Chatbot available on authenticated pages */}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomeLayout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="community-tips" element={<CommunityTipsPage />} /> {/* New public page */}
          </Route>

          {/* User Routes (Authenticated and User Role) */}
          <Route path="/user" element={<ProtectedRoute allowedRoles={[UserRole.User]}><LayoutWithSidebar /></ProtectedRoute>}>
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="report" element={<ReportForm />} />
            <Route path="report/:issueId" element={<ReportForm />} /> {/* For editing */}
            <Route path="issues" element={<UserReports />} />
          </Route>

          {/* Admin Routes (Authenticated and Admin Role) */}
          <Route path="/admin" element={<ProtectedRoute allowedRoles={[UserRole.Admin]}><LayoutWithSidebar /></ProtectedRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="issues" element={<AllReports />} />
            <Route path="analytics" element={<Analytics />} />
          </Route>

          {/* Field Officer Routes (Authenticated and FieldOfficer Role) */}
          <Route path="/field-officer" element={<ProtectedRoute allowedRoles={[UserRole.FieldOfficer]}><LayoutWithSidebar /></ProtectedRoute>}>
            <Route path="dashboard" element={<UserDashboard />} /> {/* Shares user dashboard for simplicity */}
            <Route path="issues" element={<UserReports />} /> {/* Field officers see their assigned issues here */}
          </Route>

          {/* Catch-all for 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

const HomeLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      {isAuthenticated && <AIChatbot />} {/* AI Chatbot available on authenticated pages */}
    </div>
  );
};

export default App;