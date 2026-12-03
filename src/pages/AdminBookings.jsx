import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteLoading, setDeleteLoading] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
      return;
    }
    fetchBookings();
  }, [navigate]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('http://localhost:5000/api/admin/bookings', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setBookings(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        navigate('/admin-login');
      } else {
        setError('Failed to load bookings');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    try {
      console.log('Starting delete process for booking:', bookingId);
      setDeleteLoading(prev => ({ ...prev, [bookingId]: true }));
      const token = localStorage.getItem('adminToken');
      
      console.log('Making DELETE request to:', `http://localhost:5000/api/admin/bookings/${bookingId}`);
      
      const response = await axios.delete(`http://localhost:5000/api/admin/bookings/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Delete response:', response.data);

      if (response.data.success) {
        console.log('Delete successful, updating UI...');
        // Remove the deleted booking from the list
        setBookings(prev => prev.filter(booking => booking.bookID !== bookingId));
        setShowDeleteModal(false);
        setBookingToDelete(null);
        
        // Show success message
        setSuccessMessage(`Booking ${bookingId} deleted successfully`);
        setError('');
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      } else {
        console.error('Delete failed:', response.data);
        setError(response.data.message || 'Failed to delete booking');
      }
    } catch (error) {
      console.error('Error deleting booking:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      setError(error.response?.data?.message || 'Failed to delete booking');
    } finally {
      setDeleteLoading(prev => ({ ...prev, [bookingId]: false }));
    }
  };

  const openDeleteModal = (booking) => {
    setBookingToDelete(booking);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setBookingToDelete(null);
  };

  const isBookingExpired = (journeyDate) => {
    const today = new Date();
    const journey = new Date(journeyDate);
    today.setHours(0, 0, 0, 0);
    journey.setHours(0, 0, 0, 0);
    return journey < today;
  };

  const getBookingStatus = (booking) => {
    if (booking.cancellation_status === 'CANCELLED') {
      return { status: 'CANCELLED', color: 'bg-red-100 text-red-800' };
    }
    if (booking.cancellation_status === 'REFUNDED') {
      return { status: 'REFUNDED', color: 'bg-blue-100 text-blue-800' };
    }
    if (isBookingExpired(booking.journeyDate)) {
      return { status: 'EXPIRED', color: 'bg-orange-100 text-orange-800' };
    }
    return { status: 'ACTIVE', color: 'bg-green-100 text-green-800' };
  };

  const filteredBookings = bookings.filter(booking =>
    booking.bookID.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (booking.trainNumber && booking.trainNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (booking.train_name && booking.train_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate statistics
  const stats = {
    total: bookings.length,
    active: bookings.filter(b => getBookingStatus(b).status === 'ACTIVE').length,
    expired: bookings.filter(b => getBookingStatus(b).status === 'EXPIRED').length,
    cancelled: bookings.filter(b => b.cancellation_status === 'CANCELLED').length,
    refunded: bookings.filter(b => b.cancellation_status === 'REFUNDED').length,
    totalRevenue: bookings.reduce((sum, b) => sum + parseFloat(b.fare || 0), 0)
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-700">Loading All Bookings...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-2xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin-dashboard" className="text-white hover:text-blue-200 transition-colors">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">All Bookings Management</h1>
                <p className="text-blue-100">Comprehensive booking management with delete functionality</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={fetchBookings}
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
                <div className="text-sm text-blue-100">Total Bookings</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Alert Messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-red-500 text-xl mr-3">⚠️</span>
                  <div>
                    <p className="text-red-800 font-medium">{error}</p>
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

          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-green-500 text-xl mr-3">✅</span>
                  <div>
                    <p className="text-green-800 font-medium">{successMessage}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSuccessMessage("")}
                  className="text-green-500 hover:text-green-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-blue-500">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-green-500">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-orange-500">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">Expired</p>
                <p className="text-2xl font-bold text-orange-600">{stats.expired}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-red-500">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">Cancelled</p>
                <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-purple-500">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">Refunded</p>
                <p className="text-2xl font-bold text-purple-600">{stats.refunded}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-indigo-500">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">Revenue</p>
                <p className="text-lg font-bold text-indigo-600">₹{stats.totalRevenue.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by booking ID, email, train number, or train name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-md"
              />
              <svg className="w-5 h-5 text-gray-400 absolute left-4 top-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white p-6">
              <h2 className="text-xl font-bold">All Bookings ({filteredBookings.length})</h2>
              <p className="text-blue-100">Complete booking management with status tracking</p>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Bookings Found</h3>
                <p className="text-gray-500">
                  {searchTerm ? 'No bookings match your search criteria.' : 'There are no bookings in the system.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Train Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Journey Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Seats/Class</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fare</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBookings.map((booking) => {
                      const bookingStatus = getBookingStatus(booking);
                      return (
                        <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{booking.bookID}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                <span className="text-blue-600 font-bold text-sm">
                                  {booking.email?.charAt(0)?.toUpperCase() || 'U'}
                                </span>
                              </div>
                              <div className="text-sm text-gray-900">{booking.email}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{booking.trainNumber}</div>
                            {booking.train_name && (
                              <div className="text-xs text-gray-500">{booking.train_name}</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.origin && booking.destination ? (
                              <div>
                                <div>{booking.origin}</div>
                                <div className="text-xs">→ {booking.destination}</div>
                              </div>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{formatDate(booking.journeyDate)}</div>
                            {isBookingExpired(booking.journeyDate) && (
                              <div className="text-xs text-orange-600 font-medium">Journey Passed</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div>{booking.seatsBooked} seat(s)</div>
                            <div className="text-xs text-gray-400">{booking.coach}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            ₹{parseFloat(booking.fare || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${bookingStatus.color}`}>
                              {bookingStatus.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDateTime(booking.bookingDate)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => {
                                console.log('Delete button clicked for booking:', booking.bookID);
                                openDeleteModal(booking);
                              }}
                              disabled={deleteLoading[booking.bookID]}
                              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                                deleteLoading[booking.bookID]
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : 'bg-red-100 text-red-700 hover:bg-red-200'
                              }`}
                            >
                              {deleteLoading[booking.bookID] ? (
                                <span className="flex items-center gap-1">
                                  <span className="animate-spin">⏳</span>
                                  Deleting...
                                </span>
                              ) : (
                                <span className="flex items-center gap-1">
                                  🗑️ Delete
                                </span>
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && bookingToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="text-6xl mb-4">⚠️</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Deletion</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to permanently delete booking <strong>{bookingToDelete.bookID}</strong>?
                <br />
                <span className="text-sm text-red-600 mt-2 block">
                  This action cannot be undone and will remove all associated data.
                </span>
              </p>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                <div className="text-sm">
                  <div><strong>Email:</strong> {bookingToDelete.email}</div>
                  <div><strong>Train:</strong> {bookingToDelete.trainNumber}</div>
                  <div><strong>Journey:</strong> {formatDate(bookingToDelete.journeyDate)}</div>
                  <div><strong>Fare:</strong> ₹{parseFloat(bookingToDelete.fare || 0).toLocaleString('en-IN')}</div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={closeDeleteModal}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Modal delete button clicked for booking:', bookingToDelete.bookID);
                    handleDeleteBooking(bookingToDelete.bookID);
                  }}
                  disabled={deleteLoading[bookingToDelete.bookID]}
                  className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                    deleteLoading[bookingToDelete.bookID]
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-red-600 text-white hover:bg-red-700'
                  }`}
                >
                  {deleteLoading[bookingToDelete.bookID] ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⏳</span>
                      Deleting...
                    </span>
                  ) : (
                    'Delete Permanently'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;