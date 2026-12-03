import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { FaUser, FaTrain, FaHotel, FaBell, FaSignOutAlt, FaExclamationCircle } from "react-icons/fa";
import { BsGraphUp, BsCalendarCheck } from "react-icons/bs";
import { useAuth } from "../context/AuthContext";
import BookingHistory from "../components/BookingHistory";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [bookingData, setBookingData] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchBookings = useCallback(async () => {
    if (!user?.email) {
      setIsLoading(false);
      return;
    }

    try {
      console.log('Fetching bookings for dashboard:', user.email);
      const response = await axios.get(
        `http://localhost:5000/api/bookings/user-bookings?email=${encodeURIComponent(user.email)}`,
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
      
      console.log('Dashboard bookings response:', response.data);
      
      if (Array.isArray(response.data)) {
        setBookingData(response.data);
      } else if (response.data && Array.isArray(response.data.data)) {
        setBookingData(response.data.data);
      } else {
        setBookingData([]);
      }
      setError(null);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setError("Failed to load bookings. Please try again later.");
      setBookingData([]);
      if (error.response?.status === 401) {
        // Token expired or invalid
        logout();
      }
    } finally {
      setIsLoading(false);
    }
  }, [user, logout]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings, refreshTrigger]);

  // Function to trigger refresh from child components
  const handleRefresh = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  // Reusable Components
  const NavItem = ({ icon, text, isOpen, active = false, onClick, tabKey }) => (
    <div 
      className={`flex items-center p-3 my-1 ${active ? 'bg-indigo-700' : 'hover:bg-indigo-700'} rounded-lg mx-2 transition-colors cursor-pointer ${isOpen ? 'w-auto' : 'w-16'}`}
      onClick={() => {
        if (tabKey) {
          setActiveTab(tabKey);
        }
        if (onClick) {
          onClick();
        }
      }}
    >
      <span className="text-xl flex-shrink-0">{icon}</span>
      {isOpen && <span className="ml-3 truncate">{text}</span>}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md w-full">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaExclamationCircle className="text-red-500 text-2xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Session Expired</h2>
          <p className="text-gray-600 mb-6">Your session has expired. Please log in again.</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon, trend }) => (
    <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-xl border-2 border-indigo-200 transform hover:scale-105 transition-all">
      <div className="flex justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wide">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          <p className="text-sm text-green-600 mt-2 font-medium">{trend}</p>
        </div>
        <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg">
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-indigo-600 to-purple-600 text-white transition-all duration-300 flex-shrink-0 shadow-2xl flex flex-col`}>
        <div className="p-4 flex items-center justify-between border-b border-indigo-500 h-16 flex-shrink-0">
          {isSidebarOpen && <h1 className="text-xl font-bold truncate">RouteRover</h1>}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-indigo-500 rounded-lg transition-colors flex-shrink-0"
            aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            ☰
          </button>
        </div>
        
        <nav className="mt-6 flex flex-col h-[calc(100vh-4rem)]">
          <div className="flex-1">
            <NavItem 
              icon={<FaUser />} 
              text="Overview" 
              isOpen={isSidebarOpen} 
              active={activeTab === 'overview'} 
              tabKey="overview"
            />
            <NavItem 
              icon={<FaTrain />} 
              text="My Bookings" 
              isOpen={isSidebarOpen} 
              active={activeTab === 'bookings'} 
              tabKey="bookings"
            />
            <NavItem 
              icon={<BsGraphUp />} 
              text="Analytics" 
              isOpen={isSidebarOpen} 
              active={activeTab === 'analytics'} 
              tabKey="analytics"
            />
            <NavItem 
              icon={<FaHotel />} 
              text="Hotels" 
              isOpen={isSidebarOpen} 
              onClick={() => alert('Hotels feature coming soon!')}
            />
            <NavItem 
              icon={<BsCalendarCheck />} 
              text="Upcoming" 
              isOpen={isSidebarOpen} 
              onClick={() => setActiveTab('bookings')}
            />
          </div>
          <div className="mt-auto pb-4">
            <NavItem
              icon={<FaSignOutAlt className="text-xl" />}
              text="Logout"
              isOpen={isSidebarOpen}
              onClick={() => {
                logout();
                window.location.href = '/login';
              }}
            />
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white shadow-sm h-16 flex-shrink-0">
          <div className="flex items-center justify-between h-full px-6">
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <div className="flex items-center space-x-4">
              <button 
                className="p-2 text-gray-600 hover:text-indigo-600 relative transition-colors"
                aria-label="Notifications"
              >
                <FaBell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                  {user.name?.charAt(0) || user.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                {isSidebarOpen && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">{user.name || user.email || 'User'}</p>
                    <p className="text-xs text-gray-500">{user.email || ''}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {activeTab === 'overview' && (
            <>
              {/* Welcome Card */}
              <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-2xl p-8 mb-8 shadow-2xl">
                <h2 className="text-3xl font-bold mb-3">Welcome back, {user.name || user.email?.split('@')[0] || 'Traveler'}! ✨</h2>
                <p className="text-lg opacity-95">Here's what's happening with your trips today</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <StatCard 
                  title="Total Bookings" 
                  value={bookingData.length} 
                  icon={<FaTrain className="text-indigo-500 text-xl" />}
                  trend={bookingData.length > 0 ? `${bookingData.length} trip${bookingData.length !== 1 ? 's' : ''} booked` : "No bookings yet"}
                />
                <StatCard 
                  title="Upcoming Trips" 
                  value={bookingData.filter(b => new Date(b.journeyDate) >= new Date()).length} 
                  icon={<BsCalendarCheck className="text-green-500 text-xl" />}
                  trend="Ready for adventure"
                />
                <StatCard 
                  title="Total Spent" 
                  value={`₹${bookingData.reduce((sum, b) => sum + (b.fare || 0), 0)}`} 
                  icon={<FaBell className="text-amber-500 text-xl" />}
                  trend="On train bookings"
                />
              </div>

              {/* Recent Bookings Preview */}
              <div className="bg-white rounded-xl shadow-xl overflow-hidden border-2 border-indigo-200">
                <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">Recent Bookings</h3>
                    <div className="flex gap-2">
                      <button 
                        onClick={handleRefresh}
                        className="text-sm font-medium bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
                      >
                        🔄 Refresh
                      </button>
                      <button 
                        onClick={() => setActiveTab('bookings')}
                        className="text-sm font-medium bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
                      >
                        View All
                      </button>
                    </div>
                  </div>
                </div>

                {/* Booking History Management Info */}
                {(bookingData.filter(b => {
                  const journeyDate = new Date(b.journeyDate);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  journeyDate.setHours(0, 0, 0, 0);
                  return journeyDate < today;
                }).length > 0 || bookingData.filter(b => b.cancellation_status === 'CANCELLED').length > 0) && (
                  <div className="bg-gradient-to-r from-orange-50 to-red-50 border-b border-orange-200 p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                        <span className="text-orange-600 text-sm">🗑️</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-orange-800">
                          Manage Your Booking History
                        </p>
                        <p className="text-xs text-orange-600 mt-1">
                          You can now delete completed and cancelled booking records to keep your history clean and organized.
                        </p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('bookings')}
                        className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                      >
                        Clean History
                      </button>
                    </div>
                  </div>
                )}
                
                {isLoading ? (
                  <div className="p-8 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                    <p className="mt-2 text-gray-600">Loading your bookings...</p>
                  </div>
                ) : bookingData.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {bookingData.slice(0, 3).map((booking, index) => (
                      <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">
                              {booking.train_name || `Train ${booking.trainNumber}`}
                            </h4>
                            <p className="text-sm text-gray-500 mt-1">
                              {booking.from_station} → {booking.to_station}
                            </p>
                            <div className="mt-2 flex items-center gap-4">
                              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                Confirmed
                              </span>
                              <span className="text-sm text-gray-500">
                                {booking.journeyDate ? new Date(booking.journeyDate).toLocaleDateString() : ''}
                              </span>
                              <span className="text-sm font-medium text-green-600">
                                ₹{booking.fare || 'N/A'}
                              </span>
                            </div>
                          </div>
                          <button 
                            className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                            onClick={() => setActiveTab('bookings')}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <div className="mx-auto w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                      <FaTrain className="text-indigo-400 text-2xl" />
                    </div>
                    <h4 className="text-lg font-medium text-gray-900">No bookings yet</h4>
                    <p className="mt-1 text-gray-500">Start planning your next adventure with us</p>
                    <button 
                      onClick={() => window.location.href = '/reservation'}
                      className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors"
                    >
                      Book a Trip
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'bookings' && (
            <BookingHistory onRefresh={handleRefresh} />
          )}

          {activeTab === 'analytics' && (
            <div className="bg-white rounded-xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Travel Analytics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Distance Traveled</h3>
                  <p className="text-3xl font-bold text-indigo-600">
                    {bookingData.length * 500} km
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Approximate distance</p>
                </div>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Favorite Route</h3>
                  <p className="text-lg font-bold text-green-600">
                    {bookingData.length > 0 ? `${bookingData[0]?.from_station} → ${bookingData[0]?.to_station}` : 'No data'}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Most traveled route</p>
                </div>
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Average Fare</h3>
                  <p className="text-3xl font-bold text-purple-600">
                    ₹{bookingData.length > 0 ? Math.round(bookingData.reduce((sum, b) => sum + (b.fare || 0), 0) / bookingData.length) : 0}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Per booking</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
