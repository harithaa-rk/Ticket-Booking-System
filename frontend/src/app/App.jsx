import { Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.jsx';
import DiscoverPage from '../pages/DiscoverPage.jsx';
import EventDetailPreviewPage from '../pages/EventDetailPreviewPage.jsx';
import AuthPreparedPage from '../pages/AuthPreparedPage.jsx';

/**
 * Root application component configuring shared layout and route structure.
 */
export default function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<DiscoverPage />} />
        <Route path="/events/:eventCode" element={<EventDetailPreviewPage />} />
        <Route
          path="/bookings"
          element={
            <AuthPreparedPage
              badge="Protected Feature"
              title="My Bookings"
              description="My Bookings requires an authenticated user session. Sign-in protection and booking history will be enabled when the Authentication and Booking modules are implemented."
            />
          }
        />
        <Route
          path="/login"
          element={
            <AuthPreparedPage
              badge="Authentication Route"
              title="Sign In to INCUBYTE Tickets"
              description="Account login is prepared here and will be connected to JWT authentication in the upcoming Authentication module."
            />
          }
        />
        <Route
          path="/register"
          element={
            <AuthPreparedPage
              badge="Authentication Route"
              title="Create Your Account"
              description="Public registration is prepared here and will be connected in the upcoming Authentication module."
            />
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
  );
}
