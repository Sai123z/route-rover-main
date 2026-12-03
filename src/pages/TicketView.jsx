import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const TicketView = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [ticketData, setTicketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTicketData();
  }, [bookingId]);

  const fetchTicketData = async () => {
    if (!bookingId) {
      setError('Invalid booking ID');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch passenger details
      const passengerResponse = await axios.get(
        `http://localhost:5000/api/bookings/fetch-passenger-details?bookID=${bookingId}`
      );

      // Fetch booking fare
      const fareResponse = await axios.get(
        `http://localhost:5000/api/bookings/fetch-booking-fare?bookID=${bookingId}`
      );

      // Fetch user booking
      const userBookingResponse = await axios.get(
        `http://localhost:5000/api/bookings/fetch-user-booking?bookID=${bookingId}`
      );

      if (Array.isArray(passengerResponse.data) && passengerResponse.data.length > 0) {
        const passengers = passengerResponse.data;
        const fareData = fareResponse.data;
        const userBooking = userBookingResponse.data;

        // Get train details if we have train number
        let trainData = null;
        if (fareData?.trainNumber) {
          try {
            const trainResponse = await axios.get(
              `http://localhost:5000/api/trains?number=${fareData.trainNumber}&searchOption=SEARCH%20by%20number`
            );
            if (trainResponse.data.success && trainResponse.data.data.length > 0) {
              trainData = trainResponse.data.data[0];
            }
          } catch (trainError) {
            console.log('Could not fetch train details:', trainError);
          }
        }

        setTicketData({
          bookingId,
          passengers,
          fare: fareData,
          userBooking,
          train: trainData
        });
      } else {
        setError('Ticket not found');
      }
    } catch (error) {
      console.error('Error fetching ticket data:', error);
      setError('Failed to load ticket. Please check your booking ID.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleGoBack = () => {
    // Try multiple methods to go back
    if (window.history.length > 1) {
      navigate(-1); // React Router navigate back
    } else {
      navigate('/dashboard'); // Fallback to dashboard
    }
  };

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your ticket...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Ticket Not Found</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleGoBack}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Print Button */}
        <div className="mb-6 text-center print:hidden">
          <button
            onClick={handlePrint}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors mr-4"
          >
            🖨️ Print Ticket
          </button>
          <button
            onClick={handleGoBack}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            ← Back
          </button>
        </div>

        {/* Ticket */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden border-2 border-indigo-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-2">🚂 ROUTE ROVER</h1>
              <p className="text-xl">Electronic Reservation Slip (ERS)</p>
              <div className="mt-4 bg-white/20 rounded-lg p-4">
                <p className="text-lg font-semibold">Booking ID: {ticketData.bookingId}</p>
              </div>
            </div>
          </div>

          {/* Train Information */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">🚂 Train Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Train Name</p>
                  <p className="text-xl font-bold text-gray-900">
                    {ticketData.train?.name || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Train Number</p>
                  <p className="text-xl font-bold text-gray-900">
                    {ticketData.fare?.trainNumber || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Class</p>
                  <p className="text-xl font-bold text-gray-900">
                    {ticketData.fare?.coach || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 font-medium">From Station</p>
                  <p className="text-xl font-bold text-gray-900">
                    {ticketData.train?.source || ticketData.train?.origin || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">To Station</p>
                  <p className="text-xl font-bold text-gray-900">
                    {ticketData.train?.destination || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Journey Date</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatDate(ticketData.userBooking?.journeyDate)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Passenger Information */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">👥 Passenger Information</h2>
            <div className="space-y-4">
              {ticketData.passengers.map((passenger, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Passenger {index + 1}</p>
                      <p className="text-lg font-bold text-gray-900">{passenger.pname}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Age</p>
                      <p className="text-lg font-bold text-gray-900">{passenger.page} years</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Gender</p>
                      <p className="text-lg font-bold text-gray-900 capitalize">{passenger.pgender}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Class</p>
                      <p className="text-lg font-bold text-gray-900">{passenger.pclass}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fare Information */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">💰 Fare Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div>
                <p className="text-sm text-gray-600 font-medium">Seats Booked</p>
                <p className="text-3xl font-bold text-gray-900">{ticketData.fare?.seatsBooked || ticketData.passengers.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">Total Fare</p>
                <p className="text-3xl font-bold text-green-600">₹{ticketData.fare?.fare || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">Per Seat</p>
                <p className="text-3xl font-bold text-gray-900">
                  ₹{ticketData.fare?.fare && ticketData.fare?.seatsBooked ? 
                    Math.round(ticketData.fare.fare / ticketData.fare.seatsBooked) : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Important Information */}
          <div className="p-8 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">📝 Important Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
              <ul className="space-y-2">
                <li>• Please carry a valid ID proof during your journey</li>
                <li>• Arrive at the station at least 30 minutes before departure</li>
                <li>• This ticket is valid only for the date and train mentioned above</li>
                <li>• Keep this ticket handy for verification during the journey</li>
              </ul>
              <ul className="space-y-2">
                <li>• Check platform number before boarding</li>
                <li>• Smoking and consumption of alcohol is prohibited</li>
                <li>• For any queries, contact Route Rover customer support</li>
                <li>• This is a computer-generated ticket and does not require signature</li>
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 text-center">
            <p className="text-lg font-semibold">Thank you for choosing Route Rover!</p>
            <p className="text-sm opacity-90 mt-2">Have a safe and pleasant journey</p>
            <p className="text-xs opacity-75 mt-4">
              Generated on: {new Date().toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketView;