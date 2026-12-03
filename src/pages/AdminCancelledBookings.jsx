import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const AdminCancelledBookings = () => {
  const [cancelledBookings, setCancelledBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({ 
    total: 0, 
    totalRefunded: 0, 
    cancellationRate: 0,
    recentCancellations: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
      return;
    }
    fetchCancelledBookings();
  }, [navigate]);

  const fetchCancelledBookings = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('http://localhost:5000/api/admin/cancelled-bookings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        setCancelledBookings(response.data.bookings);
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching cancelled bookings:', error);
      setError('Failed to load cancelled bookings');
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
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-red-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-red-500 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-700">Loading Cancelled Bookings...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-2xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin-dashboard" className="text-white hover:text-red-200 transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">Cancelled Bookings</h1>
                <p className="text-red-100">All cancelled train bookings and refunds</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-red-100">Total Cancelled</div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Cancelled</p>
                  <p className="text-3xl font-bold text-red-600">{stats.total}</p>
                </div>
                <div className="text-4xl">❌</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-pink-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Refunded</p>
                  <p className="text-3xl font-bold text-pink-600">₹{stats.totalRefunded?.toLocaleString('en-IN') || 0}</p>
                </div>
                <div className="text-4xl">💸</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-rose-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Cancellation Rate</p>
                  <p className="text-3xl font-bold text-rose-600">{stats.cancellationRate?.toFixed(1) || 0}%</p>
                </div>
                <div className="text-4xl">📊</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Recent (7 days)</p>
                  <p className="text-3xl font-bold text-orange-600">{stats.recentCancellations}</p>
                </div>
                <div className="text-4xl">🕒</div>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Cancelled Bookings Table */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white p-6">
              <h2 className="text-xl font-bold">Cancelled Bookings Details</h2>
              <p className="text-red-100">All cancelled bookings with refund information</p>
            </div>

            {cancelledBookings.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">❌</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Cancelled Bookings</h3>
                <p className="text-gray-500">No bookings have been cancelled yet.</p>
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cancellation</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Refund</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {cancelledBookings.map((booking, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{booking.bookID}</div>
                          <div className="text-xs text-gray-500">
                            Booked: {new Date(booking.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
                              <span className="text-red-600 font-bold text-sm">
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
                          <div className="text-sm text-gray-900">
                            {booking.cancellation_date ? formatDate(booking.cancellation_date) : 'N/A'}
                          </div>
                          <div className="text-xs text-gray-500">
                            {booking.cancellation_date ? getTimeAgo(booking.cancellation_date) : ''}
                          </div>
                          {booking.cancellation_reason && (
                            <div className="text-xs text-gray-500 mt-1 max-w-xs truncate" title={booking.cancellation_reason}>
                              Reason: {booking.cancellation_reason}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-red-600">
                            ₹{booking.refund_amount?.toLocaleString('en-IN') || booking.fare?.toLocaleString('en-IN') || 'N/A'}
                          </div>
                          {booking.refund_transaction_id && (
                            <div className="text-xs text-gray-500">
                              TXN: {booking.refund_transaction_id}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                              Cancelled
                            </span>
                            {booking.refund_status && (
                              <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                booking.refund_status === 'COMPLETED' 
                                  ? 'bg-green-100 text-green-800' 
                                  : booking.refund_status === 'PENDING'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {booking.refund_status}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Cancellation Analysis */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Cancellation Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <span className="text-gray-700">Total Cancelled Bookings</span>
                  <span className="font-bold text-red-600">{stats.total}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-pink-50 rounded-lg">
                  <span className="text-gray-700">Total Refund Amount</span>
                  <span className="font-bold text-pink-600">₹{stats.totalRefunded?.toLocaleString('en-IN') || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-rose-50 rounded-lg">
                  <span className="text-gray-700">Cancellation Rate</span>
                  <span className="font-bold text-rose-600">{stats.cancellationRate?.toFixed(1) || 0}%</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                  <span className="text-gray-700">Last 7 Days</span>
                  <span className="font-bold text-orange-600">{stats.recentCancellations}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                  <span className="text-gray-700">Average Refund</span>
                  <span className="font-bold text-yellow-600">
                    ₹{stats.total > 0 ? Math.round(stats.totalRefunded / stats.total) : 0}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-gray-700">Refund Processing</span>
                  <span className="font-bold text-blue-600">Automated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCancelledBookings;