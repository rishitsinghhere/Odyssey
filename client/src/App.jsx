import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/Explore';
import ListingDetail from './pages/ListingDetail';
import TripDashboard from './pages/TripDashboard';
import Wishlist from './pages/Wishlist';
import Compare from './pages/Compare';
import HostDashboard from './pages/HostDashboard';
import Booking from './pages/Booking';
import Profile from './pages/Profile';
import ChecklistGenerator from './pages/ChecklistGenerator';
import CostCalculator from './pages/CostCalculator';
import WeatherGuide from './pages/WeatherGuide';
import GiftCards from './pages/GiftCards';
import AboutUs from './pages/AboutUs';
import HowItWorks from './pages/HowItWorks';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/AdminDashboard';




function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.25 } },
};

// Create this component at the top of App.jsx or in a separate file:
function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

function HostRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'host' && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}


function AnimatedRoutes() {
  const location = useLocation();
  const noFooter = ['/login', '/register'];

return (
  <div style={{
    minHeight: '100vh',
    position: 'relative',
  }}>
    {/* Fixed background for ALL non-home pages */}
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: -1,
      backgroundImage: 'url(https://images.pexels.com/photos/35885098/pexels-photo-35885098.jpeg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',

    }} />
    {/* Dark overlay */}
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: -1,
      background: 'rgba(8, 6, 4, 0.70)',
    }} />



      <Navbar />
      <AnimatePresence mode="wait">
        <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
          <Routes location={location}>
      
            <Route path="/trips" element={<ProtectedRoute><TripDashboard /></ProtectedRoute>} />
            <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
         
            <Route path="/host"  element={<ProtectedRoute><HostDashboard /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />


            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/listing/:id" element={<ListingDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/checklist" element={<ChecklistGenerator />} />
            <Route path="/calculator" element={<CostCalculator />} />
            <Route path="/weather" element={<WeatherGuide />} />
            <Route path="/gift-cards" element={<GiftCards />} />
            <Route path="/compare" element={<Compare />} />
          </Routes>
          {!noFooter.includes(location.pathname) && <Footer />}
        </motion.div>
      </AnimatePresence>
  </div>
);
}

export default function App() {
  return (
    <AuthProvider>
      <div style={{ backgroundColor: 'transparent', minHeight: '100vh' }}>
        <Router>
           <ScrollToTop />
          <AnimatedRoutes />
        </Router>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#2C2C2C', color: '#F5F0E8',
              fontFamily: 'DM Sans, sans-serif',
              borderRadius: '12px', fontSize: '14px',
            },
          }}
        />
      </div>
    </AuthProvider>
  );
}