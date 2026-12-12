import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import AdminRoute from './routes/AdminRoute';
import TileBackdrop from './components/common/TileBackdrop';

import Home from './pages/Home';
import About from './pages/About';
import Teachers from './pages/Teachers';
import Academics from './pages/Academics';
import Admissions from './pages/Admissions';
import Gallery from './pages/Gallery';
import AlbumDetail from './pages/AlbumDetail';
import Contact from './pages/Contact';
import EventsPage from './pages/EventsPage';
import Announcements from './pages/Announcements';
import NotFound from './pages/NotFound';

import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import TeachersManagement from './pages/admin/TeachersManagement';
import LeadershipManagement from './pages/admin/LeadershipManagement';
import GalleryManagement from './pages/admin/GalleryManagement';
import EventsManagement from './pages/admin/EventsManagement';
import AnnouncementsManagement from './pages/admin/AnnouncementsManagement';
import AboutManagement from './pages/admin/AboutManagement';
import AcademicsManagement from './pages/admin/AcademicsManagement';
import AdmissionsManagement from './pages/admin/AdmissionsManagement';
import ContactManagement from './pages/admin/ContactManagement';
import SettingsManagement from './pages/admin/SettingsManagement';

function App() {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <Router>
          <TileBackdrop />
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
        </Router>
      </SiteSettingsProvider>
    </AuthProvider>
  );
}

export default App;
