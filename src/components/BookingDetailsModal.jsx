import React, { useState } from 'react';
import CancellationModal from './CancellationModal';

const BookingDetailsModal = ({ booking, onClose }) => {
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  
  if (!booking) return null;

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const getStatusInfo = (booking) => {
    // Check if cancelled first
    if (booking.cancellation_status === 'CANCELLED') {
      return { status: 'Cancelled', color: 'text-red-600', bgColor: 'bg-red-100' };
    }
    
    const today = new Date();
    const journey = new Date(booking.journeyDate);
    
    if (journey < today) {
      return { status: 'Completed', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    } else if (journey.toDateString() === today.toDateString()) {
      return { status: 'Today', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    } else {
      return { status: 'Upcoming', color: 'text-green-600', bgColor: 'bg-green-100' };
    }
  };

  const canCancelBooking = (booking) => {
    // Cannot cancel if already cancelled
    if (booking.cancellation_status === 'CANCELLED') {
      return false;
    }
    
    // Cannot cancel past journeys
    const today = new Date();
    const journey = new Date(booking.journeyDate);
    return journey >= today;
  };

  const handleCancellationSuccess = () => {
    // Close cancellation modal and refresh parent
    setShowCancellationModal(false);
    // You might want to refresh the booking data here
    // For now, just close the modal
    onClose();
  };

  const statusInfo = getStatusInfo(booking);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">Booking Details</h2>
              <p className="text-indigo-100">Booking ID: {booking.bookID}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Status Banner */}
          <div className={`${statusInfo.bgColor} ${statusInfo.color} p-4 rounded-xl mb-6 text-center`}>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">
                {statusInfo.status === 'Completed' ? '✅' : statusInfo.status === 'Today' ? '🚂' : '⏰'}
              </span>
              <span className="text-lg font-semibold">
                Journey Status: {statusInfo.status}
              </span>
            </div>
          </div>

          {/* Train Information */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              🚂 Train Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Train Name</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {booking.train_name || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Train Number</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {booking.trainNumber || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Class</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {booking.coach || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600 font-medium">From Station</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {booking.from_station || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">To Station</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {booking.to_station || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Journey Date</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatDate(booking.journeyDate)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Passenger Information */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              👥 Passenger Information
            </h3>
            {booking.passengerDetails && booking.passengerDetails.length > 0 ? (
              <div className="space-y-4">
                {booking.passengerDetails.map((passenger, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 border border-green-200">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Name</p>
                        <p className="font-semibold text-gray-900">{passenger.pname}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Age</p>
                        <p className="font-semibold text-gray-900">{passenger.page} years</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Gender</p>
                        <p className="font-semibold text-gray-900 capitalize">{passenger.pgender}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Class</p>
                        <p className="font-semibold text-gray-900">{passenger.pclass}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">No passenger details available</p>
              </div>
            )}
          </div>

          {/* Fare Information */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              💰 Fare Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 font-medium">Seats Booked</p>
                <p className="text-2xl font-bold text-gray-900">
                  {booking.seatsBooked || booking.passengerDetails?.length || 0}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 font-medium">Total Fare</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{booking.fare || 'N/A'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 font-medium">Per Seat</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{booking.fare && booking.seatsBooked ? Math.round(booking.fare / booking.seatsBooked) : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => {
                const ticketUrl = `/ticket/${booking.bookID}`;
                window.open(ticketUrl, '_blank', 'noopener,noreferrer');
              }}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-8 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg"
            >
              🎫 Download Ticket
            </button>
            <button
              onClick={() => {
                const trackUrl = `/realtime-tracking?train=${booking.trainNumber}`;
                window.open(trackUrl, '_blank', 'noopener,noreferrer');
              }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg"
            >
              📍 Track Train
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(booking.bookID).then(() => {
                  alert('Booking ID copied to clipboard!');
                }).catch(() => {
                  // Fallback for older browsers
                  const textArea = document.createElement('textarea');
                  textArea.value = booking.bookID;
                  document.body.appendChild(textArea);
                  textArea.select();
                  document.execCommand('copy');
                  document.body.removeChild(textArea);
                  alert('Booking ID copied to clipboard!');
                });
              }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg"
            >
              📋 Copy Booking ID
            </button>
            {canCancelBooking(booking) && (
              <button
                onClick={() => setShowCancellationModal(true)}
                className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-8 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg"
              >
                ❌ Cancel Booking
              </button>
            )}
          </div>

          {/* Additional Information */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl">
            <h4 className="font-semibold text-gray-900 mb-2">📝 Important Information</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Please carry a valid ID proof during your journey</li>
              <li>• Arrive at the station at least 30 minutes before departure</li>
              <li>• Keep your ticket/booking ID handy for verification</li>
              <li>• Check platform number before boarding</li>
              {statusInfo.status === 'Upcoming' && (
                <li className="text-blue-600 font-medium">• You can track your train in real-time using the Track Train button</li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      {showCancellationModal && (
        <CancellationModal
          booking={booking}
          isOpen={showCancellationModal}
          onClose={() => setShowCancellationModal(false)}
          onCancellationSuccess={handleCancellationSuccess}
        />
      )}
    </div>
  );
};

export default BookingDetailsModal;