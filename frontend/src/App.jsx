import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/layout/Navbar';

// Core Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Unauthorized from './pages/Unauthorized';
import GarageDetails from './pages/GarageDetails';

// User Pages
import UserDashboard from './pages/user/UserDashboard';
import BookingForm from './pages/user/BookingForm';
import BookingStatus from './pages/user/BookingStatus';

// Owner Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';

// Staff Pages
import StaffDashboard from './pages/staff/StaffDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

// Protective Layout
import ProtectedRoute from './routes/ProtectedRoute';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/unauthorized" element={<Unauthorized />} />
              <Route path="/garages/:id" element={<GarageDetails />} />

              {/* User Routes */}
              <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/book-service" element={<BookingForm />} />
                <Route path="/bookings/:id" element={<BookingStatus />} />
              </Route>

              {/* Owner Routes */}
              <Route element={<ProtectedRoute allowedRoles={['GARAGE_OWNER']} />}>
                <Route path="/owner/dashboard" element={<OwnerDashboard />} />
              </Route>

              {/* Staff Routes */}
              <Route element={<ProtectedRoute allowedRoles={['DELIVERY_STAFF']} />}>
                <Route path="/staff/dashboard" element={<StaffDashboard />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
              </Route>
              
              {/* Fallback */}
              <Route path="*" element={<div className="flex items-center justify-center h-full pt-20 text-gray-400 font-bold italic">Page Not Found</div>} />
            </Routes>
          </main>
          <Toaster position="bottom-right" reverseOrder={false} />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
