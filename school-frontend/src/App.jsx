import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import MainLayout from './layouts/MainLayout';
import AdminRoute from './routes/AdminRoute';
import TileBackdrop from './components/common/TileBackdrop';
import LoadingSpinner from './components/common/LoadingSpinner';
import Home from './pages/Home';

const About = lazy(() => import('./pages/About'));
const Teachers = lazy(() => import('./pages/Teachers'));
const Academics = lazy(() => import('./pages/Academics'));
const Admissions = lazy(() => import('./pages/Admissions'));
const Gallery = lazy(() => import('./pages/Gallery'));
const AlbumDetail = lazy(() => import('./pages/AlbumDetail'));
const Contact = lazy(() => import('./pages/Contact'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const Announcements = lazy(() => import('./pages/Announcements'));
const NotFound = lazy(() => import('./pages/NotFound'));

const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const TeachersManagement = lazy(() => import('./pages/admin/TeachersManagement'));
const LeadershipManagement = lazy(() => import('./pages/admin/LeadershipManagement'));
const GalleryManagement = lazy(() => import('./pages/admin/GalleryManagement'));
const EventsManagement = lazy(() => import('./pages/admin/EventsManagement'));
const AnnouncementsManagement = lazy(() => import('./pages/admin/AnnouncementsManagement'));
const AboutManagement = lazy(() => import('./pages/admin/AboutManagement'));
const AcademicsManagement = lazy(() => import('./pages/admin/AcademicsManagement'));
const AdmissionsManagement = lazy(() => import('./pages/admin/AdmissionsManagement'));
const ContactManagement = lazy(() => import('./pages/admin/ContactManagement'));
const SettingsManagement = lazy(() => import('./pages/admin/SettingsManagement'));

function App() {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <Router>
          <TileBackdrop />
          <Suspense fallback={<LoadingSpinner fullScreen label="Loading page..." />}>
            <Routes>
              {/* Public Website */}
              <Route path="/" element={<MainLayout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="academics" element={<Academics />} />
                <Route path="admissions" element={<Admissions />} />
                <Route path="teachers" element={<Teachers />} />
                <Route path="events" element={<EventsPage />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="gallery/:slug" element={<AlbumDetail />} />
                <Route path="announcements" element={<Announcements />} />
                <Route path="contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* Admin Auth */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Admin Dashboard */}
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="teachers" element={<TeachersManagement />} />
                  <Route path="leadership" element={<LeadershipManagement />} />
                  <Route path="gallery" element={<GalleryManagement />} />
                  <Route path="events" element={<EventsManagement />} />
                  <Route path="announcements" element={<AnnouncementsManagement />} />
                  <Route path="about" element={<AboutManagement />} />
                  <Route path="academics" element={<AcademicsManagement />} />
                  <Route path="admissions" element={<AdmissionsManagement />} />
                  <Route path="contacts" element={<ContactManagement />} />
                  <Route path="settings" element={<SettingsManagement />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </SiteSettingsProvider>
    </AuthProvider>
  );
}

export default App;
