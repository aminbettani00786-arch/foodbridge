import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute, ToastProvider } from './components/index.js';
import { AuthProvider } from './context/AuthContext.jsx';
import Browse from './pages/Browse.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import MyClaims from './pages/MyClaims.jsx';
import MyListings from './pages/MyListings.jsx';
import Profile from './pages/Profile.jsx';
import Signup from './pages/Signup.jsx';

const ROUTE_TITLES = {
  '/': 'FoodBridge — Fresh Surplus Food, Rescued for Communities',
  '/login': 'Sign In | FoodBridge',
  '/signup': 'Create Account | FoodBridge',
  '/dashboard': 'Impact Dashboard | FoodBridge',
  '/my-listings': 'My Listings | FoodBridge',
  '/browse': 'Browse Surplus Food | FoodBridge',
  '/my-claims': 'My Claims | FoodBridge',
  '/profile': 'Account Profile | FoodBridge',
};

function DocumentTitleSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title =
      ROUTE_TITLES[pathname] ??
      'FoodBridge — Fresh Surplus Food, Rescued for Communities';
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <DocumentTitleSync />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-listings"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <MyListings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/browse"
            element={
              <ProtectedRoute allowedRoles={['receiver']}>
                <Browse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-claims"
            element={
              <ProtectedRoute allowedRoles={['receiver']}>
                <MyClaims />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
