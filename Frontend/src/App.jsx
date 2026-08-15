import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import PlaceholderDashboard from './pages/PlaceholderDashboard';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import ParkingZones from './pages/ParkingZones';
import Reservations from './pages/Reservations';
import ParkingHistory from './pages/ParkingHistory';
import FinesAndPayments from './pages/FinesAndPayments';
import Notifications from './pages/Notifications';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminUsers from './pages/Admin/Users';
import AdminZonesSlots from './pages/Admin/ZonesSlots';
import AdminReservations from './pages/Admin/Reservations';
import AdminFines from './pages/Admin/Fines';
import AdminReports from './pages/Admin/Reports';

import Landing from './pages/Landing';

// A simple component to redirect root "/" to the user's dashboard if logged in, or show Landing if not
const RootRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }
  return <Landing />;
};

// Protects auth pages (Login, Register) from being accessed by already logged-in users
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }
  return children;
};

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRoute />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            } />
            <Route path="/register" element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            } />

            {/* Protected Dashboard Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                {/* Admin Routes */}
                <Route path="/admin">
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="zones" element={<AdminZonesSlots />} />
                  <Route path="records" element={<AdminReservations />} />
                  <Route path="fines" element={<AdminFines />} />
                  <Route path="reports" element={<AdminReports />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="*" element={<PlaceholderDashboard title="Admin Dashboard" />} />
                </Route>
                
                {/* Staff Routes */}
                <Route path="/staff">
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="vehicles" element={<Vehicles />} />
                  <Route path="parking-zones" element={<ParkingZones />} />
                  <Route path="reservations" element={<Reservations />} />
                  <Route path="parking-history" element={<ParkingHistory />} />
                  <Route path="fines-payments" element={<FinesAndPayments />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="*" element={<PlaceholderDashboard title="Staff Dashboard" />} />
                </Route>

                {/* Faculty Routes */}
                <Route path="/faculty">
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="vehicles" element={<Vehicles />} />
                  <Route path="parking-zones" element={<ParkingZones />} />
                  <Route path="reservations" element={<Reservations />} />
                  <Route path="parking-history" element={<ParkingHistory />} />
                  <Route path="fines-payments" element={<FinesAndPayments />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="*" element={<PlaceholderDashboard title="Faculty Dashboard" />} />
                </Route>

                {/* Student Routes */}
                <Route path="/student">
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="vehicles" element={<Vehicles />} />
                  <Route path="parking-zones" element={<ParkingZones />} />
                  <Route path="reservations" element={<Reservations />} />
                  <Route path="parking-history" element={<ParkingHistory />} />
                  <Route path="fines-payments" element={<FinesAndPayments />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="*" element={<PlaceholderDashboard title="Student Dashboard" />} />
                </Route>

                {/* Visitor Routes */}
                <Route path="/visitor">
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="vehicles" element={<Vehicles />} />
                  <Route path="parking-zones" element={<ParkingZones />} />
                  <Route path="reservations" element={<Reservations />} />
                  <Route path="parking-history" element={<ParkingHistory />} />
                  <Route path="fines-payments" element={<FinesAndPayments />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="*" element={<PlaceholderDashboard title="Visitor Dashboard" />} />
                </Route>
              </Route>
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
