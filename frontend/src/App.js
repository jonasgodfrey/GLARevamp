import React from 'react';
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/layout/Layout';

// Public Pages
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import SermonsPage, { SermonDetailPage } from './pages/SermonsPage';
import EventsPage, { EventDetailPage } from './pages/EventsPage';
import GalleryPage from './pages/GalleryPage';
import ContactPage from './pages/ContactPage';
import PostsPage, { PostDetailPage } from './pages/PostsPage';
import GivingPage, { GivingCallbackPage } from './pages/GivingPage';

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminPostsPage, { AdminPostFormPage } from './pages/admin/AdminPostsPage';
import AdminSermonsPage, { AdminSermonFormPage } from './pages/admin/AdminSermonsPage';
import AdminEventsPage, { AdminEventFormPage } from './pages/admin/AdminEventsPage';
import AdminGalleryPage from './pages/admin/AdminGalleryPage';
import AdminLivestreamPage from './pages/admin/AdminLivestreamPage';
import AdminPrayerRequestsPage from './pages/admin/AdminPrayerRequestsPage';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminGivingPage from './pages/admin/AdminGivingPage';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { admin, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }
  
  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Layout><HomePage /></Layout>} />
          <Route path="/about" element={<Layout><AboutPage /></Layout>} />
          <Route path="/sermons" element={<Layout><SermonsPage /></Layout>} />
          <Route path="/sermons/:slug" element={<Layout><SermonDetailPage /></Layout>} />
          <Route path="/events" element={<Layout><EventsPage /></Layout>} />
          <Route path="/events/:slug" element={<Layout><EventDetailPage /></Layout>} />
          <Route path="/gallery" element={<Layout><GalleryPage /></Layout>} />
          <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
          <Route path="/posts" element={<Layout><PostsPage /></Layout>} />
          <Route path="/posts/:slug" element={<Layout><PostDetailPage /></Layout>} />
          <Route path="/giving" element={<Layout><GivingPage /></Layout>} />
          <Route path="/giving/callback" element={<Layout><GivingCallbackPage /></Layout>} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="posts" element={<AdminPostsPage />} />
            <Route path="posts/new" element={<AdminPostFormPage />} />
            <Route path="posts/:id/edit" element={<AdminPostFormPage />} />
            <Route path="sermons" element={<AdminSermonsPage />} />
            <Route path="sermons/new" element={<AdminSermonFormPage />} />
            <Route path="sermons/:id/edit" element={<AdminSermonFormPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="events/new" element={<AdminEventFormPage />} />
            <Route path="events/:id/edit" element={<AdminEventFormPage />} />
            <Route path="gallery" element={<AdminGalleryPage />} />
            <Route path="livestream" element={<AdminLivestreamPage />} />
            <Route path="prayer-requests" element={<AdminPrayerRequestsPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="giving" element={<AdminGivingPage />} />
          </Route>

          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
