import { Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.jsx';
import { AuthProvider } from '../features/auth/context/AuthContext.jsx';
import ProtectedRoute from '../features/auth/components/ProtectedRoute.jsx';
import AdminRoute from '../features/auth/components/AdminRoute.jsx';
import LoginPage from '../features/auth/pages/LoginPage.jsx';
import RegisterPage from '../features/auth/pages/RegisterPage.jsx';
import DiscoverPage from '../pages/DiscoverPage.jsx';
import EventDetailPreviewPage from '../pages/EventDetailPreviewPage.jsx';
import AuthPreparedPage from '../pages/AuthPreparedPage.jsx';

/**
 * Root application component configuring authentication context, layout, and routes.
 */
export default function App() {
  return (
    <AuthProvider>
      <MainLayout>
        <Routes>
          <Route path="/" element={<DiscoverPage />} />
          <Route path="/events/:eventCode" element={<EventDetailPreviewPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <AuthPreparedPage
                  badge="Protected Route"
                  title="My Bookings"
                  description="Your session is authenticated. Ticket reservation history and cancellation workflows will be connected here in the Booking module."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AuthPreparedPage
                  badge="Admin Route"
                  title="Admin Dashboard"
                  description="Administrator access verified. Event creation, editing, and seat capacity management will be enabled here in the Admin Event Management module."
                />
              </AdminRoute>
            }
          />
          <Route
            path="*"
            element={
              <AuthPreparedPage
                badge="404"
                title="Page Not Found"
                description="The page you requested does not exist. Return to the event discovery dashboard to view upcoming events."
              />
            }
          />
        </Routes>
      </MainLayout>
    </AuthProvider>
  );
}
