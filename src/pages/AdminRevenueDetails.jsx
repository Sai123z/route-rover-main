import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const AdminRevenueDetails = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [refundStats, setRefundStats] = useState({});
  const [cancellationCharges, setCancellationCharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState('revenue');
  const [stats, setStats] = useState({ 
    totalRevenue: 0, 
    totalBookings: 0, 
    averageFare: 0,
    monthlyRevenue: 0,
    weeklyRevenue: 0,
    dailyRevenue: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
      return;
    }
    fetchAllData();
  }, [navigate]);

  const fetchAllData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      
      // Fetch revenue details
      const revenueResponse = await axios.get('http://localhost:5000/api/admin/revenue-details', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (revenueResponse.data.success) {
        setRevenueData(revenueResponse.data.bookings);
        setStats(revenueResponse.data.stats);
      }

      // Fetch refund statistics
      try {
        const refundResponse = await axios.get('http://localhost:5000/api/admin/refunds/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (refundResponse.data.success) {
          setRefundStats(refundResponse.data.stats);
        }
      } catch (refundError) {
        console.log('Refund stats not available:', refundError.message);
        setRefundStats({
          totalRefunds: 0,
          pendingRefunds: 0,
          processedRefunds: 0,
          failedRefunds: 0,
          totalRefundAmount: 0,
          pendingRefundAmount: 0
        });
      }

      // Fetch cancellation charges (from cancelled bookings)
      const cancellationResponse = await axios.get('http://localhost:5000/api/admin/cancelled-bookings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (cancellationResponse.data.success) {
        setCancellationCharges(cancellationResponse.data.bookings);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load revenue details');
    } finally {
      setLoading(false);
    }
  };

  const processRefundManually = async (bookingId) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.post(`http://localhost:5000/api/admin/refunds/process/${bookingId}`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        alert(`Refund processed successfully for booking ${bookingId}`);
        fetchAllData(); // Refresh data
      }
    } catch (error) {
      console.error('Error processing refund:', error);
      alert('Failed to process refund: ' + (error.response?.data?.message || error.message));
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate cancellation charges total
  const totalCancellationCharges = cancellationCharges.reduce((sum, booking) => {
    const originalFare = parseFloat(booking.fare || 0);
    const refundAmount = parseFloat(booking.refund_amount || 0);
    const chargeAmount = originalFare - refundAmount;
    return sum + chargeAmount;
  }, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-yellow-50 to-orange-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-yellow-500 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-700">Loading Revenue Details...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-2xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin-dashboard" className="text-white hover:text-yellow-200 transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">Revenue & Financial Details</h1>
                <p className="text-yellow-100">Complete revenue, refunds, and cancellation charges analysis</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">₹{stats.totalRevenue?.toLocaleString('en-IN') || 0}</div>
              <div className="text-sm text-yellow-100">Net Revenue</div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Financial Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-green-600">₹{stats.totalRevenue?.toLocaleString('en-IN') || 0}</p>
                </div>
                <div className="text-3xl">💰</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Refunds Paid</p>
                  <p className="text-2xl font-bold text-red-600">₹{refundStats.totalRefundAmount?.toLocaleString('en-IN') || 0}</p>
                </div>
                <div className="text-3xl">💸</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Cancellation Charges</p>
                  <p className="text-2xl font-bold text-orange-600">₹{totalCancellationCharges.toLocaleString('en-IN')}</p>
                </div>
                <div className="text-3xl">⚡</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Refunds</p>
                  <p className="text-2xl font-bold text-blue-600">₹{refundStats.pendingRefundAmount?.toLocaleString('en-IN') || 0}</p>
                </div>
                <div className="text-3xl">⏳</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Net Profit</p>
                  <p className="text-2xl font-bold text-purple-600">
                    ₹{((stats.totalRevenue || 0) + totalCancellationCharges - (refundStats.totalRefundAmount || 0)).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="text-3xl">📈</div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-white rounded-xl shadow-lg mb-8">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                {[
                  { key: 'revenue', label: 'Revenue Transactions', icon: '💰' },
                  { key: 'cancellations', label: 'Cancellation Charges', icon: '⚡' },
                  { key: 'refunds', label: 'Refund Management', icon: '💸' }
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                      activeTab === tab.key
                        ? 'border-yellow-500 text-yellow-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {error && (
              <div className="p-6 bg-red-50 border-l-4 border-red-500">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            {/* Revenue Transactions Tab */}
            {activeTab === 'revenue' && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Revenue Transactions</h3>
                  <div className="text-sm text-gray-600">
                    Total: {revenueData.length} transactions
                  </div>
                </div>

                {revenueData.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">💰</div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No Revenue Data</h3>
                    <p className="text-gray-500">No booking transactions found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Train</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Journey Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fare</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {revenueData.map((booking, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {booking.bookID}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                                  <span className="text-yellow-600 font-bold text-sm">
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
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatDate(booking.journeyDate)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-lg font-bold text-green-600">
                                ₹{booking.fare?.toLocaleString('en-IN') || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                booking.cancellation_status === 'CANCELLED' 
                                  ? 'bg-red-100 text-red-800' 
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {booking.cancellation_status === 'CANCELLED' ? 'Cancelled' : 'Paid'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Cancellation Charges Tab */}
            {activeTab === 'cancellations' && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Cancellation Charges Collected</h3>
                  <div className="text-sm text-gray-600">
                    Total Charges: ₹{totalCancellationCharges.toLocaleString('en-IN')}
                  </div>
                </div>

                {cancellationCharges.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">⚡</div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No Cancellation Charges</h3>
                    <p className="text-gray-500">No cancelled bookings with charges found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Original Fare</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Refund Amount</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Charge Collected</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cancelled Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Refund Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {cancellationCharges.map((booking, index) => {
                          const originalFare = parseFloat(booking.fare || 0);
                          const refundAmount = parseFloat(booking.refund_amount || 0);
                          const chargeAmount = originalFare - refundAmount;
                          
                          return (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {booking.bookID}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                                    <span className="text-orange-600 font-bold text-sm">
                                      {booking.email?.charAt(0)?.toUpperCase() || 'U'}
                                    </span>
                                  </div>
                                  <div className="text-sm font-medium text-gray-900">{booking.email}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                ₹{originalFare.toLocaleString('en-IN')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">
                                ₹{refundAmount.toLocaleString('en-IN')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-lg font-bold text-orange-600">
                                  ₹{chargeAmount.toLocaleString('en-IN')}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatDateTime(booking.cancellation_date)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  booking.refund_status === 'PROCESSED' 
                                    ? 'bg-green-100 text-green-800'
                                    : booking.refund_status === 'PENDING'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {booking.refund_status || 'PENDING'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Refund Management Tab */}
            {activeTab === 'refunds' && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Refund Management</h3>
                  <div className="text-sm text-gray-600">
                    Pending: {refundStats.pendingRefunds || 0} | Processed: {refundStats.processedRefunds || 0}
                  </div>
                </div>

                {/* Refund Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-yellow-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-gray-600">Pending Refunds</div>
                    <div className="text-2xl font-bold text-yellow-600">{refundStats.pendingRefunds || 0}</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-gray-600">Processed Refunds</div>
                    <div className="text-2xl font-bold text-green-600">{refundStats.processedRefunds || 0}</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-gray-600">Failed Refunds</div>
                    <div className="text-2xl font-bold text-red-600">{refundStats.failedRefunds || 0}</div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-gray-600">Total Refunded</div>
                    <div className="text-2xl font-bold text-blue-600">₹{(refundStats.totalRefundAmount || 0).toLocaleString('en-IN')}</div>
                  </div>
                </div>

                {/* Pending Refunds for Manual Processing */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <h4 className="font-medium text-yellow-800 mb-2">Automatic Refund Processing</h4>
                  <p className="text-sm text-yellow-700">
                    Refunds are automatically processed 5-6 hours after cancellation. 
                    You can also process them manually using the buttons below.
                  </p>
                </div>

                {/* Cancelled bookings with refund actions */}
                {cancellationCharges.filter(booking => booking.refund_status === 'PENDING').length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Refund Amount</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cancelled</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {cancellationCharges.filter(booking => booking.refund_status === 'PENDING').map((booking, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {booking.bookID}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {booking.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-lg font-bold text-green-600">
                                ₹{(booking.refund_amount || 0).toLocaleString('en-IN')}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatDateTime(booking.cancellation_date)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <button
                                onClick={() => processRefundManually(booking.bookID)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                              >
                                Process Refund
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">✅</div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">All Refunds Processed</h3>
                    <p className="text-gray-500">No pending refunds require manual processing.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRevenueDetails;