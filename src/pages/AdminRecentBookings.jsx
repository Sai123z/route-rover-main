import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const AdminRecentBookings = () => {
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({ total: 0, last24Hours: 0, totalRevenue: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
      return;
    }
    fetchRecentBookings();
  }, [navigate]);

  const fetchRecentBookings = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('http://localhost:5000/api/admin/recent-bookings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        setRecentBookings(response.data.bookings);
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching recent bookings:', error);
      setError('Failed to load recent bookings');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return 'More than 24h ago';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-pink-50 to-rose-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-pink-500 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-700">Loading Recent Bookings...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-red-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-2xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin-dashboard" className="text-white hover:text-pink-200 transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">Recent Bookings</h1>
                <p className="text-pink-100">Bookings made in the last 24 hours</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{stats.last24Hours}</div>
              <div className="text-sm text-pink-100">Last 24 Hours</div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-pink-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Last 24 Hours</p>
                  <p className="text-3xl font-bold text-pink-600">{stats.last24Hours}</p>
                </div>
                <div className="text-4xl">🆕</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-rose-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Revenue (24h)</p>
                  <p className="text-3xl font-bold text-rose-600">₹{stats.totalRevenue?.toLocaleString('en-IN') || 0}</p>
                </div>
                <div className="text-4xl">💰</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Fare</p>
                  <p className="text-3xl font-bold text-red-600">
                    ₹{stats.last24Hours > 0 ? Math.round(stats.totalRevenue / stats.last24Hours) : 0}
                  </p>
                </div>
                <div className="text-4xl">📊</div>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Recent Bookings Table */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white p-6">
              <h2 className="text-xl font-bold">Recent Bookings Details</h2>
              <p className="text-pink-100">Bookings made in the last 24 hours</p>
            </div>

            {recentBookings.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">🎫</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Recent Bookings</h3>
                <p className="text-gray-500">No bookings have been made in the last 24 hours.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Passenger</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Train Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Journey Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fare</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentBookings.map((booking, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{booking.bookID}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center mr-3">
                              <span className="text-pink-600 font-bold text-sm">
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
                            {booking.from_station || booking.source} → {booking.to_station || booking.destination}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {new Date(booking.journeyDate).toLocaleDateString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{formatDate(booking.created_at)}</div>
                          <span className="px-2 py-1 text-xs font-medium bg-pink-100 text-pink-800 rounded-full">
                            {getTimeAgo(booking.created_at)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-green-600">
                            ₹{booking.fare?.toLocaleString('en-IN') || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            booking.cancellation_status === 'CANCELLED' 
                              ? 'bg-red-100 text-red-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {booking.cancellation_status === 'CANCELLED' ? 'Cancelled' : 'Confirmed'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Booking Activity */}
          <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Booking Activity</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-lg">
                <div className="text-2xl font-bold text-pink-600 mb-2">
                  {stats.last24Hours}
                </div>
                <div className="text-sm text-gray-600">Bookings in last 24 hours</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-rose-50 to-red-50 rounded-lg">
                <div className="text-2xl font-bold text-rose-600 mb-2">
                  ₹{stats.totalRevenue?.toLocaleString('en-IN') || 0}
                </div>
                <div className="text-sm text-gray-600">Revenue generated today</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRecentBookings;