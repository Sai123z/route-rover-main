import React, { useState, useEffect } from "react";
import axios from "axios";

const ShowBill = ({ bookID, email, paymentData }) => {
  const [billData, setBillData] = useState(null);
  const [trainData, setTrainData] = useState(null);
  useEffect(() => {
    // Function to fetch booking details
    const fetchBookingDetails = async () => {
      try {
        // Fetch passenger details from passengerDetails table
        const passengerDetailsResponse = await axios.get(
          `http://localhost:5000/api/bookings/fetch-passenger-details?bookID=${bookID}`
        );

        // Fetch booking fare from bookingFare table
        const bookingFareResponse = await axios.get(
          `http://localhost:5000/api/bookings/fetch-booking-fare?bookID=${bookID}`
        );

        // Fetch user booking details from userBooking table
        const userBookingResponse = await axios.get(
          `http://localhost:5000/api/bookings/fetch-user-booking?bookID=${bookID}`
        );
        console.log(passengerDetailsResponse.data);
        console.log(bookingFareResponse.data);
        console.log(userBookingResponse.data);
        // Set the bill data
        setBillData({
          passengerDetails: passengerDetailsResponse.data,
          bookingFare: bookingFareResponse.data,
          userBooking: userBookingResponse.data,
        });
        
        // Fetch train data for additional information
        if (bookingFareResponse.data && bookingFareResponse.data.trainNumber) {
          try {
            const trainResponse = await axios.get(`http://localhost:5000/api/trains`, {
              params: {
                searchOption: 'SEARCH by number',
                number: bookingFareResponse.data.trainNumber
              }
            });
            
            if (trainResponse.data.success && trainResponse.data.data.length > 0) {
              setTrainData(trainResponse.data.data[0]);
            }
          } catch (trainError) {
            console.error('Error fetching train data:', trainError);
          }
        }
      } catch (error) {
        console.error("Error fetching booking details:", error);
      }
    };

    fetchBookingDetails();
  }, [bookID]);

  return (
    <div className="w-full mt-8 mx-auto bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl shadow-xl p-8">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold text-green-900 mb-2">🎫 Booking Confirmation</h2>
        <div className="bg-green-600 text-white px-6 py-2 rounded-full inline-block">
          <span className="text-lg font-bold">✅ BOOKING SUCCESSFUL</span>
        </div>
      </div>
      
      {billData ? (
        <div className="space-y-6">
          {/* Booking ID */}
          <div className="bg-white rounded-xl p-6 border-2 border-green-200 text-center">
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Booking Reference</h3>
            <p className="text-3xl font-bold text-green-700 font-mono">{billData.userBooking.bookID}</p>
            <p className="text-sm text-gray-600 mt-2">Please save this booking ID for future reference</p>
          </div>

          {/* Payment Information */}
          {paymentData && (
            <div className="bg-white rounded-xl p-6 border-2 border-green-200">
              <h3 className="text-2xl font-bold text-green-900 mb-4">💳 Payment Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Payment ID</p>
                  <p className="text-lg font-bold text-green-700 font-mono">{paymentData.paymentId}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Payment Method</p>
                  <p className="text-lg font-bold text-green-700 capitalize">{paymentData.method}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Payment Status</p>
                  <p className="text-lg font-bold text-green-700">✅ {paymentData.status}</p>
                </div>
              </div>
              <div className="mt-4 bg-blue-50 rounded-lg p-4 border-l-4 border-blue-600">
                <p className="text-sm text-blue-800">
                  🔒 Your payment of ₹{paymentData.amount} has been processed securely.
                </p>
              </div>
            </div>
          )}

          {/* Journey Details */}
          <div className="bg-white rounded-xl p-6 border-2 border-green-200">
            <h3 className="text-2xl font-bold text-green-900 mb-4">🚂 Journey Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Journey Date</p>
                <p className="text-xl font-bold text-green-700">{billData.userBooking.journeyDate}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Total Fare</p>
                <p className="text-xl font-bold text-green-700">₹{billData.bookingFare.fare}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Travel Class</p>
                <p className="text-xl font-bold text-green-700">{billData.bookingFare.coach}</p>
              </div>
            </div>
            
            {trainData && (
              <div className="mt-4 bg-blue-50 rounded-lg p-4 border-l-4 border-blue-600">
                <h4 className="font-bold text-blue-900 mb-2">Train Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <p><span className="font-semibold">Train:</span> {trainData.name} ({trainData.number})</p>
                  <p><span className="font-semibold">Route:</span> {trainData.source} → {trainData.destination}</p>
                  <p><span className="font-semibold">Departure:</span> {trainData.departure}</p>
                  <p><span className="font-semibold">Arrival:</span> {trainData.arrival}</p>
                </div>
              </div>
            )}
          </div>

          {/* Passenger Details */}
          <div className="bg-white rounded-xl p-6 border-2 border-green-200">
            <h3 className="text-2xl font-bold text-green-900 mb-4">👥 Passenger Details</h3>
            <div className="space-y-3">
              {billData.passengerDetails.map((passenger, index) => (
                <div key={index} className="bg-green-50 rounded-lg p-4 border-l-4 border-green-600">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                    <div>
                      <span className="text-sm text-gray-600">Name:</span>
                      <p className="font-bold text-green-900">{passenger.pname || passenger.name}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Age:</span>
                      <p className="font-bold text-green-900">{passenger.page || passenger.age}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Gender:</span>
                      <p className="font-bold text-green-900 capitalize">{passenger.pgender || passenger.gender}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Class:</span>
                      <p className="font-bold text-green-900">{passenger.pclass || passenger.coach}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Booking Summary */}
          <div className="bg-white rounded-xl p-6 border-2 border-green-200">
            <h3 className="text-2xl font-bold text-green-900 mb-4">📋 Booking Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-600">Seats Booked</p>
                <p className="text-2xl font-bold text-green-700">{billData.bookingFare.seatsBooked}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-600">Travel Class</p>
                <p className="text-xl font-bold text-green-700">{billData.bookingFare.coach}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-600">Total Fare</p>
                <p className="text-2xl font-bold text-green-700">₹{billData.bookingFare.fare}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-600">Booking Status</p>
                <p className="text-lg font-bold text-green-700">CONFIRMED</p>
              </div>
            </div>
            
            {trainData && trainData.classes && trainData.classes[billData.bookingFare.coach] && (
              <div className="mt-4 bg-yellow-50 rounded-lg p-4 border-l-4 border-yellow-600">
                <h4 className="font-bold text-yellow-900 mb-2">Fare Breakdown</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                  <p><span className="font-semibold">Class:</span> {trainData.classes[billData.bookingFare.coach].name}</p>
                  <p><span className="font-semibold">Fare per passenger:</span> ₹{trainData.classes[billData.bookingFare.coach].fare}</p>
                  <p><span className="font-semibold">Total passengers:</span> {billData.bookingFare.seatsBooked}</p>
                </div>
              </div>
            )}
          </div>

          {/* Important Notes */}
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-6">
            <h3 className="text-xl font-bold text-yellow-900 mb-3">⚠️ Important Notes</h3>
            <ul className="text-yellow-800 space-y-2">
              <li>• Please carry a valid ID proof during your journey</li>
              <li>• Arrive at the station at least 30 minutes before departure</li>
              <li>• Keep this booking confirmation for ticket verification</li>
              <li>• Contact customer support for any changes or cancellations</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading booking details...</p>
        </div>
      )}
    </div>
  );
};

export default ShowBill;
