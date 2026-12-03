import { Route, Routes, useLocation, Navigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Navbar from "./components/Navbar";
import AdminNavbar from "./components/AdminNavbar";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Contact from "./pages/Contact";
import FindTrain from "./pages/FindTrain";
import Reservation from "./pages/Reservation";
import { useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import AdminD from "./pages/AdminD";
import Station from "./pages/Station";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminUserActivity from "./pages/AdminUserActivity";
import AdminTrains from "./pages/AdminTrains";
import AdminBookings from "./pages/AdminBookings";
import AdminActiveBookings from "./pages/AdminActiveBookings";
import AdminRecentRegistrations from "./pages/AdminRecentRegistrations";
import AdminRecentBookings from "./pages/AdminRecentBookings";
import AdminRevenueDetails from "./pages/AdminRevenueDetails";
import AdminCancelledBookings from "./pages/AdminCancelledBookings";
import AddTrain from "./pages/Admin/AddTrain";
import TrainSchedule from "./pages/Admin/TrainSchedule";
import ManageTrains from "./pages/Admin/ManageTrains";
import LiveTrainSchedule from "./pages/LiveTrainSchedule";
import RealtimeTrainTracking from "./pages/RealtimeTrainTracking";
import AIAssistant from "./pages/AIAssistant";
import TicketView from "./pages/TicketView";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const location = useLocation();
  const adminToken = localStorage.getItem('adminToken');
  const admin = localStorage.getItem('admin');

  if (!adminToken || !admin) {
    return <Navigate to="/admin-login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  const location = useLocation();
  // Only use AdminNavbar for admin login page, use modern Navbar for everything else
  const isAdminLoginPage = location.pathname === "/admin-login";

  return (
    <div className="app">
      {/* Always use the modern Navbar except for admin login page */}
      {isAdminLoginPage ? (
        <AdminNavbar />
      ) : (
        <Navbar />
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/find-train" element={<FindTrain />} />
        <Route
          path="/reservation"
          element={
            <ProtectedRoute>
              <Reservation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route
          path="/admin-dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-users"
          element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-user-activity/:userId"
          element={
            <AdminRoute>
              <AdminUserActivity />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-trains"
          element={
            <AdminRoute>
              <AdminTrains />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-bookings"
          element={
            <AdminRoute>
              <AdminBookings />
            </AdminRoute>
          }
        />
        <Route path="/contact" element={<Contact />} />
        <Route path="/station" element={<Station />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-add-train"
          element={
            <AdminRoute>
              <AddTrain />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-train-schedule"
          element={
            <AdminRoute>
              <TrainSchedule />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-manage-trains"
          element={
            <AdminRoute>
              <ManageTrains />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-active-bookings"
          element={
            <AdminRoute>
              <AdminActiveBookings />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-recent-registrations"
          element={
            <AdminRoute>
              <AdminRecentRegistrations />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-recent-bookings"
          element={
            <AdminRoute>
              <AdminRecentBookings />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-revenue-details"
          element={
            <AdminRoute>
              <AdminRevenueDetails />
            </AdminRoute>
          }
        />
        <Route
          path="/admin-cancelled-bookings"
          element={
            <AdminRoute>
              <AdminCancelledBookings />
            </AdminRoute>
          }
        />
        <Route path="/live-train" element={<LiveTrainSchedule />} />
        <Route path="/realtime-tracking" element={<RealtimeTrainTracking />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/ticket/:bookingId" element={<TicketView />} />
      </Routes>
    </div>
  );
}

export default App;
