import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import BookingDetailsModal from './BookingDetailsModal';
import CancellationModal from './CancellationModal';

const BookingHistory = ({ onRefresh }) => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedBookings, setSelectedBookings] = useState(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchBookings();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchBookings();
    }, 30000);

    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, [user]);

  const fetchBookings = async (isRefresh = false) => {
    if (!user?.email) {
      setLoading(false);
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      
      console.log('Fetching bookings for user:', user.email);
      
      const response = await axios.get(
        `http://localhost:5000/api/bookings/user-bookings?email=${encodeURIComponent(user.email)}`,
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      console.log('Bookings response:', response.data);

      if (Array.isArray(response.data)) {
        setBookings(response.data);
      } else if (response.data.success && Array.isArray(response.data.data)) {
        setBookings(response.data.data);
      } else {
        setBookings([]);
      }
      
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError('Failed to load booking history. Please try again.');
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchBookings(true);
    // Also trigger parent refresh if provided
    if (onRefresh) {
      onRefresh();
    }
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const handleCancelBooking = (booking) => {
    setBookingToCancel(booking);
    setShowCancellationModal(true);
  };

  const handleCancellationSuccess = (cancellationData) => {
    // Refresh bookings after successful cancellation
    handleRefresh();
    setShowCancellationModal(false);
    setBookingToCancel(null);
  };

  const getJourneyStatus = (booking) => {
    // Check if cancelled first
    if (booking.cancellation_status === 'CANCELLED') {
      return 'cancelled';
    }
    
    const today = new Date();
    const journey = new Date(booking.journeyDate);
    
    // Set time to start of day for accurate comparison
    today.setHours(0, 0, 0, 0);
    journey.setHours(0, 0, 0, 0);
    
    if (journey < today) {
      return 'completed';
    } else if (journey.getTime() === today.getTime()) {
      return 'ongoing';
    } else {
      return 'upcoming';
    }
  };

  const categorizeBookings = () => {
    const categories = {
      upcoming: [],
      ongoing: [],
      completed: [],
      cancelled: []
    };

    bookings.forEach(booking => {
      const status = getJourneyStatus(booking);
      categories[status].push(booking);
    });

    return categories;
  };

  const getFilteredBookings = () => {
    if (activeCategory === 'all') {
      return bookings;
    }
    
    const categories = categorizeBookings();
    return categories[activeCategory] || [];
  };

  const handleDeleteBookings = async () => {
    if (selectedBookings.size === 0) return;

    try {
      setRefreshing(true);
      console.log('Deleting bookings:', Array.from(selectedBookings));
      
      const deletePromises = Array.from(selectedBookings).map(async (bookingId) => {
        try {
          const response = await axios.delete(`http://localhost:5000/api/bookings/delete/${bookingId}`, {
            data: { email: user.email },
            headers: {
              'Content-Type': 'application/json',
            }
          });
          console.log(`Successfully deleted booking ${bookingId}:`, response.data);
          return { bookingId, success: true, response: response.data };
        } catch (error) {
          console.error(`Failed to delete booking ${bookingId}:`, error.response?.data || error.message);
          return { 
            bookingId, 
            success: false, 
            error: error.response?.data?.message || error.message 
          };
        }
      });

      const results = await Promise.all(deletePromises);
      const successful = results.filter(r => r.success);
      const failed = results.filter(r => !r.success);
      
      console.log('Delete results:', { successful: successful.length, failed: failed.length });
      
      // Refresh bookings after deletion attempts
      await fetchBookings(true);
      
      if (onRefresh) {
        onRefresh();
      }
      
      if (failed.length === 0) {
        // All deletions successful
        setSelectedBookings(new Set());
        setShowDeleteConfirm(false);
        alert(`Successfully deleted ${successful.length} booking${successful.length > 1 ? 's' : ''}`);
      } else if (successful.length === 0) {
        // All deletions failed
        const errorMessages = failed.map(f => `${f.bookingId}: ${f.error}`).join('\n');
        alert(`Failed to delete bookings:\n${errorMessages}`);
      } else {
        // Mixed results
        setSelectedBookings(new Set(failed.map(f => f.bookingId)));
        alert(`Partially successful:\n✅ Deleted: ${successful.length}\n❌ Failed: ${failed.length}\n\nFailed bookings remain selected. Check console for details.`);
      }
      
    } catch (error) {
      console.error('Error in delete process:', error);
      alert('An unexpected error occurred during deletion. Please try again.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleSelectBooking = (bookingId, isSelected) => {
    const newSelected = new Set(selectedBookings);
    if (isSelected) {
      newSelected.add(bookingId);
    } else {
      newSelected.delete(bookingId);
    }
    setSelectedBookings(newSelected);
  };

  const handleSelectAll = (bookings, isSelected) => {
    const newSelected = new Set(selectedBookings);
    bookings.forEach(booking => {
      if (isSelected) {
        newSelected.add(booking.bookID);
      } else {
        newSelected.delete(booking.bookID);
      }
    });
    setSelectedBookings(newSelected);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-green-100 text-green-800';
      case 'ongoing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'upcoming': return 'Upcoming';
      case 'ongoing': return 'Ongoing';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return 'Unknown';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'upcoming': return '🚀';
      case 'ongoing': return '🚂';
      case 'completed': return '✅';
      case 'cancelled': return '❌';
      default: return '📋';
    }
  };

  const canCancelBooking = (booking) => {
    const status = getJourneyStatus(booking);
    
    // Can't cancel if already cancelled or completed
    if (status === 'cancelled' || status === 'completed') {
      return false;
    }
    
    // Check if booking is within 24 hours of journey date
    const now = new Date();
    const journeyDate = new Date(booking.journeyDate);
    
    // Calculate the difference in hours
    const timeDifferenceInHours = (journeyDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    // Can cancel only if journey is more than 24 hours away
    return timeDifferenceInHours > 24;
  };

  const canDeleteBooking = (booking) => {
    const status = getJourneyStatus(booking);
    return status === 'completed' || status === 'cancelled';
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const categories = categorizeBookings();
  const filteredBookings = getFilteredBookings();
  const completedBookings = categories.completed.filter(booking => 
    selectedBookings.has(booking.bookID)
  );

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-xl p-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-xl p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Bookings</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Booking History</h2>
            <p className="text-indigo-100 mt-1">
              {bookings.length} booking{bookings.length !== 1 ? 's' : ''} found
              {lastRefresh && (
                <span className="text-xs ml-2">
                  • Last updated: {lastRefresh.toLocaleTimeString()}
                </span>
              )}
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className={`${
              refreshing 
                ? 'bg-white/10 cursor-not-allowed' 
                : 'bg-white/20 hover:bg-white/30'
            } text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2`}
          >
            <span className={refreshing ? 'animate-spin' : ''}>🔄</span>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Cancellation Policy Info */}
      {bookings.some(booking => getJourneyStatus(booking) === 'upcoming') && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 m-6 rounded-r-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Cancellation Policy</h3>
              <div className="mt-1 text-sm text-blue-700">
                <p>• Bookings can be cancelled up to <strong>24 hours before</strong> the journey date</p>
                <p>• Cancellations within 24 hours of departure are not allowed</p>
                <p>• Refund amount depends on the time of cancellation</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Bookings Yet</h3>
          <p className="text-gray-600 mb-6">You haven't made any train bookings yet. Start your journey today!</p>
          <button
            onClick={() => window.location.href = '/reservation'}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            🎫 Book Your First Ticket
          </button>
        </div>
      ) : (
        <>
          {/* Category Tabs */}
          <div className="border-b border-gray-200 bg-gray-50">
            <div className="flex flex-wrap gap-1 p-4">
              {[
                { key: 'all', label: 'All', count: bookings.length },
                { key: 'upcoming', label: 'Upcoming', count: categories.upcoming.length },
                { key: 'ongoing', label: 'Ongoing', count: categories.ongoing.length },
                { key: 'completed', label: 'Completed', count: categories.completed.length },
                { key: 'cancelled', label: 'Cancelled', count: categories.cancelled.length }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveCategory(tab.key);
                    setSelectedBookings(new Set()); // Clear selections when switching tabs
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                    activeCategory === tab.key
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {tab.key !== 'all' && <span>{getStatusIcon(tab.key)}</span>}
                  <span>{tab.label}</span>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    activeCategory === tab.key
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Enhanced Delete Actions for Completed Bookings */}
            {activeCategory === 'completed' && categories.completed.length > 0 && (
              <div className="px-4 pb-4">
                <div className="flex items-center justify-between bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200 shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={categories.completed.every(booking => selectedBookings.has(booking.bookID))}
                        onChange={(e) => handleSelectAll(categories.completed, e.target.checked)}
                        className="w-6 h-6 rounded border-2 border-green-300 text-green-600 focus:ring-green-500 focus:ring-2"
                      />
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600 text-xl">✅</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-lg font-bold text-green-800">
                        {selectedBookings.size > 0 
                          ? `${selectedBookings.size} completed journey${selectedBookings.size > 1 ? 's' : ''} selected for deletion` 
                          : 'Select completed journeys to clean up your history'
                        }
                      </span>
                      <p className="text-sm text-green-600 mt-1 flex items-center gap-2">
                        <span>🧹</span>
                        Keep your booking history organized by removing old completed journeys
                      </p>
                    </div>
                  </div>
                  {selectedBookings.size > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="text-right mr-4">
                        <div className="text-2xl font-bold text-green-700">{selectedBookings.size}</div>
                        <div className="text-sm text-green-600">Selected</div>
                      </div>
                      <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl text-lg font-bold transition-all transform hover:scale-105 flex items-center gap-3 shadow-lg"
                      >
                        <span className="text-xl">🗑️</span>
                        Delete Selected
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Enhanced Delete Actions for Cancelled Bookings */}
            {activeCategory === 'cancelled' && categories.cancelled.length > 0 && (
              <div className="px-4 pb-4">
                <div className="flex items-center justify-between bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-6 border-2 border-red-200 shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={categories.cancelled.every(booking => selectedBookings.has(booking.bookID))}
                        onChange={(e) => handleSelectAll(categories.cancelled, e.target.checked)}
                        className="w-6 h-6 rounded border-2 border-red-300 text-red-600 focus:ring-red-500 focus:ring-2"
                      />
                      <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                        <span className="text-red-600 text-xl">❌</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-lg font-bold text-red-800">
                        {selectedBookings.size > 0 
                          ? `${selectedBookings.size} cancelled booking${selectedBookings.size > 1 ? 's' : ''} selected for removal` 
                          : 'Select cancelled bookings to remove from history'
                        }
                      </span>
                      <p className="text-sm text-red-600 mt-1 flex items-center gap-2">
                        <span>🧹</span>
                        Remove cancelled booking records to keep your history clean
                      </p>
                    </div>
                  </div>
                  {selectedBookings.size > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="text-right mr-4">
                        <div className="text-2xl font-bold text-red-700">{selectedBookings.size}</div>
                        <div className="text-sm text-red-600">Selected</div>
                      </div>
                      <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl text-lg font-bold transition-all transform hover:scale-105 flex items-center gap-3 shadow-lg"
                      >
                        <span className="text-xl">🗑️</span>
                        Remove Selected
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Enhanced Delete Actions for All Categories */}
            {activeCategory === 'all' && (categories.completed.length > 0 || categories.cancelled.length > 0) && (
              <div className="px-4 pb-4">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200 shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 text-xl">🧹</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-bold text-blue-800">
                        Manage Your Booking History
                      </p>
                      <p className="text-sm text-blue-600 mt-1">
                        You have {categories.completed.length} completed and {categories.cancelled.length} cancelled booking{(categories.completed.length + categories.cancelled.length) > 1 ? 's' : ''} that can be removed from your history.
                      </p>
                    </div>
                    <div className="flex gap-3">
                      {categories.completed.length > 0 && (
                        <button
                          onClick={() => setActiveCategory('completed')}
                          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-105 flex items-center gap-2"
                        >
                          <span>✅</span>
                          Completed ({categories.completed.length})
                        </button>
                      )}
                      {categories.cancelled.length > 0 && (
                        <button
                          onClick={() => setActiveCategory('cancelled')}
                          className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-105 flex items-center gap-2"
                        >
                          <span>❌</span>
                          Cancelled ({categories.cancelled.length})
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bookings List */}
          <div className="divide-y divide-gray-100">
            {filteredBookings.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">{getStatusIcon(activeCategory)}</span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No {activeCategory === 'all' ? '' : getStatusText(activeCategory)} Bookings
                </h3>
                <p className="text-gray-600">
                  {activeCategory === 'upcoming' && 'No upcoming journeys found.'}
                  {activeCategory === 'ongoing' && 'No ongoing journeys today.'}
                  {activeCategory === 'completed' && 'No completed journeys to show.'}
                  {activeCategory === 'cancelled' && 'No cancelled bookings.'}
                </p>
              </div>
            ) : (
              filteredBookings.map((booking, index) => {
                const status = getJourneyStatus(booking);
                const isSelected = selectedBookings.has(booking.bookID);
                const showCheckbox = (activeCategory === 'completed' && status === 'completed') || 
                                   (activeCategory === 'cancelled' && status === 'cancelled') || 
                                   (activeCategory === 'all' && (status === 'completed' || status === 'cancelled'));
                
                return (
                  <div key={booking.bookID || index} className={`p-6 transition-colors border-l-4 ${
                    isSelected 
                      ? 'bg-blue-50 border-blue-500' 
                      : showCheckbox 
                        ? 'hover:bg-gray-50 border-transparent hover:border-gray-200' 
                        : 'hover:bg-gray-50 border-transparent'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {/* Enhanced Checkbox for completed/cancelled bookings */}
                        {showCheckbox && (
                          <div className="flex flex-col items-center mt-1">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => handleSelectBooking(booking.bookID, e.target.checked)}
                              className="w-5 h-5 rounded border-2 border-gray-300 text-indigo-600 focus:ring-indigo-500 focus:ring-2 cursor-pointer"
                            />
                            <span className="text-xs text-gray-500 mt-1 text-center">
                              {status === 'completed' ? 'Delete' : 'Remove'}
                            </span>
                          </div>
                        )}
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {booking.train_name || `Train ${booking.trainNumber}`}
                            </h3>
                            <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(status)}`}>
                              {getStatusIcon(status)} {getStatusText(status)}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                            <div>
                              <p className="text-sm text-gray-500">Route</p>
                              <p className="font-medium text-gray-900">
                                {booking.from_station || 'N/A'} → {booking.to_station || 'N/A'}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Journey Date</p>
                              <p className="font-medium text-gray-900">
                                {formatDate(booking.journeyDate)}
                              </p>
                              {/* Show time remaining for upcoming bookings */}
                              {getJourneyStatus(booking) === 'upcoming' && (() => {
                                const now = new Date();
                                const journeyDate = new Date(booking.journeyDate);
                                const timeDifferenceInHours = (journeyDate.getTime() - now.getTime()) / (1000 * 60 * 60);
                                
                                if (timeDifferenceInHours > 24) {
                                  const daysLeft = Math.floor(timeDifferenceInHours / 24);
                                  const hoursLeft = Math.floor(timeDifferenceInHours % 24);
                                  return (
                                    <p className="text-xs text-green-600 font-medium">
                                      ✅ Can cancel ({daysLeft}d {hoursLeft}h left)
                                    </p>
                                  );
                                } else if (timeDifferenceInHours > 0) {
                                  const hoursLeft = Math.floor(timeDifferenceInHours);
                                  const minutesLeft = Math.floor((timeDifferenceInHours % 1) * 60);
                                  return (
                                    <p className="text-xs text-orange-600 font-medium">
                                      ⏰ Cannot cancel ({hoursLeft}h {minutesLeft}m left)
                                    </p>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Passengers</p>
                              <p className="font-medium text-gray-900">
                                {booking.seatsBooked || booking.passengerDetails?.length || 0} passenger{(booking.seatsBooked || booking.passengerDetails?.length || 0) !== 1 ? 's' : ''}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Total Fare</p>
                              <p className="font-medium text-green-600">
                                ₹{booking.fare || 'N/A'}
                              </p>
                              {/* Show refund information for cancelled bookings */}
                              {booking.cancellation_status === 'CANCELLED' && booking.refund_amount && (
                                <div className="mt-1">
                                  <p className="text-xs text-blue-600 font-medium">
                                    Refund: ₹{parseFloat(booking.refund_amount).toLocaleString('en-IN')}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    Status: {booking.refund_status || 'PENDING'}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>📋 Booking ID: {booking.bookID}</span>
                            {booking.coach && <span>🎫 Class: {booking.coach}</span>}
                            {booking.trainNumber && <span>🚂 Train: {booking.trainNumber}</span>}
                            {booking.cancellation_status === 'CANCELLED' && booking.cancellation_date && (
                              <span className="text-red-600">❌ Cancelled: {new Date(booking.cancellation_date).toLocaleDateString()}</span>
                            )}
                            {booking.refund_transaction_id && (
                              <span className="text-blue-600">💳 Refund ID: {booking.refund_transaction_id}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <button
                          onClick={() => handleViewDetails(booking)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          📄 View Details
                        </button>
                        <button
                          onClick={() => {
                            const ticketUrl = `/ticket/${booking.bookID}`;
                            window.open(ticketUrl, '_blank', 'noopener,noreferrer');
                          }}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          🎫 Download Ticket
                        </button>
                        {canCancelBooking(booking) ? (
                          <button
                            onClick={() => handleCancelBooking(booking)}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            ❌ Cancel Booking
                          </button>
                        ) : (
                          // Show why cancellation is not allowed
                          (() => {
                            const status = getJourneyStatus(booking);
                            if (status === 'cancelled') {
                              return (
                                <div className="bg-gray-100 text-gray-500 px-4 py-2 rounded-lg text-sm font-medium text-center">
                                  ❌ Already Cancelled
                                </div>
                              );
                            }
                            if (status === 'completed') {
                              return (
                                <div className="bg-gray-100 text-gray-500 px-4 py-2 rounded-lg text-sm font-medium text-center">
                                  ✅ Journey Completed
                                </div>
                              );
                            }
                            
                            // Check if within 24 hours
                            const now = new Date();
                            const journeyDate = new Date(booking.journeyDate);
                            const timeDifferenceInHours = (journeyDate.getTime() - now.getTime()) / (1000 * 60 * 60);
                            
                            if (timeDifferenceInHours <= 24 && timeDifferenceInHours > 0) {
                              return (
                                <div className="bg-orange-100 text-orange-700 px-4 py-2 rounded-lg text-sm font-medium text-center">
                                  ⏰ Cannot cancel within 24hrs
                                </div>
                              );
                            }
                            
                            if (timeDifferenceInHours <= 0) {
                              return (
                                <div className="bg-gray-100 text-gray-500 px-4 py-2 rounded-lg text-sm font-medium text-center">
                                  🚂 Journey started/passed
                                </div>
                              );
                            }
                            
                            return null;
                          })()
                        )}
                        {canDeleteBooking(booking) && !showCheckbox && (
                          <button
                            onClick={() => {
                              setSelectedBookings(new Set([booking.bookID]));
                              setShowDeleteConfirm(true);
                            }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 text-white ${
                              status === 'cancelled' 
                                ? 'bg-red-600 hover:bg-red-700' 
                                : 'bg-orange-600 hover:bg-orange-700'
                            }`}
                            title={`Delete this ${status} booking from your history`}
                          >
                            🗑️ Delete Record
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Booking Details Modal */}
      {showModal && selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => {
            setShowModal(false);
            setSelectedBooking(null);
          }}
        />
      )}

      {/* Cancellation Modal */}
      {showCancellationModal && bookingToCancel && (
        <CancellationModal
          booking={bookingToCancel}
          isOpen={showCancellationModal}
          onClose={() => {
            setShowCancellationModal(false);
            setBookingToCancel(null);
          }}
          onCancellationSuccess={handleCancellationSuccess}
        />
      )}

      {/* Enhanced Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg mx-4">
            <div className="flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mx-auto mb-6">
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            
            <h3 className="text-2xl font-bold text-gray-900 text-center mb-3">
              Confirm Deletion
            </h3>
            
            <p className="text-gray-600 text-center mb-6 text-lg">
              Are you sure you want to permanently delete {selectedBookings.size} booking record{selectedBookings.size > 1 ? 's' : ''}? 
            </p>

            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 15.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                  <p className="font-bold text-yellow-800 text-lg">⚠️ Important Warning</p>
                  <p className="text-yellow-700 mt-1">
                    This will permanently remove these booking records from your history. 
                    This action cannot be undone, but it won't affect any refunds or completed journeys.
                  </p>
                </div>
              </div>
            </div>

            {/* Show what will be deleted */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 max-h-40 overflow-y-auto">
              <p className="font-medium text-gray-800 mb-2">Records to be deleted:</p>
              <div className="space-y-1">
                {Array.from(selectedBookings).slice(0, 5).map(bookingId => {
                  const booking = bookings.find(b => b.bookID === bookingId);
                  return (
                    <div key={bookingId} className="text-sm text-gray-600 flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      <span className="font-medium">{bookingId}</span>
                      {booking && (
                        <span>- {booking.train_name || `Train ${booking.trainNumber}`}</span>
                      )}
                    </div>
                  );
                })}
                {selectedBookings.size > 5 && (
                  <div className="text-sm text-gray-500 italic">
                    ... and {selectedBookings.size - 5} more booking{selectedBookings.size - 5 > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedBookings(new Set());
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-xl font-bold text-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteBookings}
                disabled={refreshing}
                className={`flex-1 ${
                  refreshing 
                    ? 'bg-red-400 cursor-not-allowed' 
                    : 'bg-red-600 hover:bg-red-700'
                } text-white px-6 py-3 rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-3`}
              >
                {refreshing ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  <>
                    <span className="text-xl">🗑️</span>
                    Delete Records
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingHistory;