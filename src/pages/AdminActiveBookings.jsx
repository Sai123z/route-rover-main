import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const AdminActiveBookings = () => {
  const [activeBookings, setActiveBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({ total: 0, totalRevenue: 0 });
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
      return;
    }
    fetchActiveBookings();
  }, [navigate]);

  const fetchActiveBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem('adminToken');
      
      console.log('Fetching active bookings from:', 'http://localhost:5000/api/admin/active-bookings');
      
      const response = await axios.get('http://localhost:5000/api/admin/active-bookings', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      console.log('Active bookings response:', response.data);

      if (response.data.success) {
        setActiveBookings(response.data.bookings || []);
        setStats(response.data.stats || { total: 0, totalRevenue: 0 });
        setLastUpdated(new Date());
      } else {
        setError(response.data.message || 'Failed to load active bookings');
      }
    } catch (error) {
      console.error('Error fetching active bookings:', error);
      
      if (error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        navigate('/admin-login');
      } else {
        setError(error.response?.data?.message || 'Failed to load active bookings. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return timeString.length > 5 ? timeString.substring(0, 5) : timeString;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-emerald-500 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-700">Loading Active Bookings...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-2xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin-dashboard" className="text-white hover:text-green-200 transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">Active Bookings</h1>
                <p className="text-green-100">Upcoming and ongoing journeys</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={fetchActiveBookings}
                disabled={loading}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                  loading 
                    ? 'bg-white/20 cursor-not-allowed' 
                    : 'bg-white/20 hover:bg-white/30'
                }`}
              >
                <span className={loading ? 'animate-spin' : ''}>🔄</span>
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
              <div className="text-right">
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-green-100">Total Active</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-emerald-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Active Bookings</p>
                  <p className="text-3xl font-bold text-emerald-600">{stats.total}</p>
                  {lastUpdated && (
                    <p className="text-xs text-gray-500 mt-1">
                      Updated: {lastUpdated.toLocaleTimeString()}
                    </p>
                  )}
                </div>
                <div className="text-4xl">✅</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Revenue</p>
                  <p className="text-3xl font-bold text-green-600">₹{stats.totalRevenue?.toLocaleString('en-IN') || 0}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    From {stats.total} booking{stats.total !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-4xl">💰</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-teal-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Fare</p>
                  <p className="text-3xl font-bold text-teal-600">
                    ₹{stats.total > 0 ? Math.round(stats.totalRevenue / stats.total) : 0}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Per active booking
                  </p>
                </div>
                <div className="text-4xl">📊</div>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-red-500 text-xl mr-3">⚠️</span>
                  <div>
                    <p className="text-red-800 font-medium">{error}</p>
                    <p className="text-red-600 text-sm mt-1">Please check your connection and try again.</p>
                  </div>
                </div>
                <button
                  onClick={() => setError("")}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Active Bookings Table */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-green-500 text-white p-6">
              <h2 className="text-xl font-bold">Active Bookings Details</h2>
              <p className="text-emerald-100">All upcoming and ongoing train journeys</p>
            </div>

            {activeBookings.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">🎫</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Active Bookings</h3>
                <p className="text-gray-500">There are currently no active bookings in the system.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Passenger</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Train Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Journey Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fare</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {activeBookings.map((booking, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{booking.bookID}</div>
                          <div className="text-xs text-gray-500">
                            {new Date(booking.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center mr-3">
                              <span className="text-emerald-600 font-bold text-sm">
                                {booking.email?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{booking.email}</div>
                              <div className="text-xs text-gray-500">{booking.seatsBooked} seat(s)</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {booking.train_name || `Train ${booking.trainNumber}`}
                          </div>
                          <div className="text-xs text-gray-500">#{booking.trainNumber}</div>
                          <div className="text-xs text-gray-500">
                            Dep: {formatTime(booking.departure_time)} | Arr: {formatTime(booking.arrival_time)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {booking.from_station || booking.source} → {booking.to_station || booking.destination}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {formatDate(booking.journeyDate)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(booking.journeyDate) > new Date() ? 'Upcoming' : 'Today'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-green-600">
                            ₹{booking.fare?.toLocaleString('en-IN') || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminActiveBookings;