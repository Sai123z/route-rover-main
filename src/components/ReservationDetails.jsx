import React, { useState, useEffect } from "react";
import axios from "axios";
import ShowBill from "./ShowBill";
import PaymentGateway from "./PaymentGateway";

const ReservationDetails = ({ trainNumber, email, coach, date }) => {
  const [bookID, setBookID] = useState(null);
  const [showBill, setShowBill] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [paymentData, setPaymentData] = useState(null);
  const [passengers, setPassengers] = useState([
    { name: "", age: "", gender: "", coach },
  ]);
  const [trainData, setTrainData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Function to handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validate required fields
    if (!trainNumber) {
      setError('Train number is required');
      setLoading(false);
      return;
    }

    if (!email) {
      setError('Email is required');
      setLoading(false);
      return;
    }

    if (!date) {
      setError('Journey date is required');
      setLoading(false);
      return;
    }

    if (!coach) {
      setError('Please select a ticket class');
      setLoading(false);
      return;
    }

    // Validate passenger details
    for (let i = 0; i < passengers.length; i++) {
      const passenger = passengers[i];
      if (!passenger.name || !passenger.name.trim()) {
        setError(`Please enter name for passenger ${i + 1}`);
        setLoading(false);
        return;
      }
      if (!passenger.age || passenger.age < 1 || passenger.age > 120) {
        setError(`Please enter a valid age (1-120) for passenger ${i + 1}`);
        setLoading(false);
        return;
      }
      if (!passenger.gender) {
        setError(`Please select gender for passenger ${i + 1}`);
        setLoading(false);
        return;
      }
    }

    console.log("✅ Validation passed. Submitting booking with details:", {
      trainNumber,
      email,
      coach,
      date,
      passengers: passengers.length
    });

    try {
      const timestamp = new Date().getTime();
      const random = Math.floor(Math.random() * 1000);
      const book_id = `BOOK-${timestamp}-${random}`;
      
      console.log('🎫 Generated booking ID:', book_id);

      const seatsBooked = passengers.length;
      
      // Calculate fare based on selected class and number of passengers
      let farePerPassenger = 0;
      if (trainData && trainData.classes && trainData.classes[coach]) {
        farePerPassenger = trainData.classes[coach].fare;
      } else {
        // Fallback fare calculation if class data not available
        const baseFares = {
          '1A': 3000,
          '2A': 2000,
          '3A': 1200,
          'SL': 600,
          'GEN': 300
        };
        farePerPassenger = baseFares[coach] || 500;
      }
      
      const totalFare = farePerPassenger * seatsBooked;
      
      console.log('💰 Fare calculation:', {
        coach,
        farePerPassenger,
        seatsBooked,
        totalFare
      });

      // Step 1: Store passenger details
      console.log('📝 Step 1: Storing passenger details...');
      const passengerResponse = await axios.post(
        "http://localhost:5000/api/bookings/store-passenger-details",
        {
          email: email,
          trainNumber: trainNumber,
          bookID: book_id,
          passengers: JSON.stringify(passengers),
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000 // 10 second timeout
        }
      );

      console.log('📝 Passenger response:', passengerResponse.status, passengerResponse.data);

      if (!passengerResponse.data.success) {
        throw new Error(passengerResponse.data.message || "Failed to store passenger details");
      }

      // Step 2: Store booking details with calculated fare
      console.log('💺 Step 2: Storing booking details...');
      const bookingResponse = await axios.post(
        "http://localhost:5000/api/bookings/store-booking-details",
        {
          email: email,
          bookID: book_id,
          trainNumber: trainNumber,
          seatsBooked: seatsBooked,
          coach: coach,
          fare: totalFare // Use calculated fare
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );

      console.log('💺 Booking response:', bookingResponse.status, bookingResponse.data);

      if (!bookingResponse.data.success) {
        throw new Error(bookingResponse.data.message || "Failed to store booking details");
      }

      // Step 3: Store user booking
      console.log('👤 Step 3: Storing user booking...');
      const userBookingResponse = await axios.post(
        "http://localhost:5000/api/bookings/store-user-booking",
        {
          email: email,
          bookID: book_id,
          journeyDate: date,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );

      console.log('👤 User booking response:', userBookingResponse.status, userBookingResponse.data);

      if (!userBookingResponse.data.success) {
        throw new Error(userBookingResponse.data.message || "Failed to complete booking");
      }

      console.log('🎉 Booking completed successfully!');
      setBookID(book_id);
      
      // Store booking data for payment
      setBookingData({
        bookID: book_id,
        email: email,
        trainNumber: trainNumber,
        coach: coach,
        date: date,
        passengers: passengers,
        totalFare: totalFare
      });
      
      // Show payment gateway instead of bill directly
      setShowPayment(true);
      setError(null);

    } catch (error) {
      console.error("❌ Booking error:", error);
      
      if (error.code === 'ECONNABORTED') {
        setError("Request timeout. Please check your connection and try again.");
      } else if (error.response) {
        const errorMsg = error.response.data?.message || error.response.statusText || 'Server error';
        setError(`Booking failed: ${errorMsg} (Status: ${error.response.status})`);
      } else if (error.request) {
        setError("Network error. Please check your internet connection and ensure the server is running.");
      } else {
        setError(error.message || "An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const addPassenger = () => {
    if (passengers.length < 50) {
      // Limit to a maximum of 4 passengers
      setPassengers([...passengers, { name: "", age: "", gender: "", coach }]);
    }
  };

  useEffect(() => {
    // Fetch train data to get class-wise fare information
    const fetchTrainData = async () => {
      if (!trainNumber) return;
      
      try {
        const response = await axios.get(`http://localhost:5000/api/trains`, {
          params: {
            searchOption: 'SEARCH by number',
            number: trainNumber
          }
        });
        
        if (response.data.success && response.data.data.length > 0) {
          setTrainData(response.data.data[0]);
          console.log('Train data loaded for fare calculation:', response.data.data[0]);
        }
      } catch (error) {
        console.error('Error fetching train data:', error);
      }
    };
    
    fetchTrainData();
  }, [trainNumber]);

  useEffect(() => {
    if (bookID) {
      console.log("Book ID:", bookID);
    }
  }, [bookID]);

  const handlePaymentSuccess = (paymentInfo) => {
    console.log('✅ Payment successful:', paymentInfo);
    setPaymentData(paymentInfo);
    setShowPayment(false);
    setShowBill(true);
  };

  const handlePaymentCancel = () => {
    console.log('❌ Payment cancelled');
    setShowPayment(false);
    setError('Payment was cancelled. You can try again or contact support.');
  };

  return (
    <div className="w-11/12 mx-auto mt-8 bg-gradient-to-br from-white to-blue-50 border-2 border-blue-300 rounded-xl shadow-xl p-6">
      <h3 className="cardo text-center text-3xl font-bold text-blue-900 mb-6">Passenger Details</h3>
      
      {error && (
        <div className="bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-xl mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}
      
      <form
        className="flex flex-col gap-6 items-center justify-center"
        onSubmit={handleSubmit}
      >
        {passengers.map((passenger, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-6 shadow-lg border-2 border-blue-200 w-full max-w-4xl"
          >
            <h4 className="text-xl font-bold text-blue-900 mb-4">Passenger {index + 1}</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col">
                <label htmlFor={`namePass${index}`} className="text-sm font-semibold text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  className="border-2 border-blue-300 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  type="text"
                  name={`namePass${index}`}
                  placeholder="Enter full name"
                  value={passenger.name}
                  required
                  onChange={(e) => {
                    const updatedPassengers = [...passengers];
                    updatedPassengers[index].name = e.target.value;
                    setPassengers(updatedPassengers);
                  }}
                />
              </div>
              
              <div className="flex flex-col">
                <label htmlFor={`agePass${index}`} className="text-sm font-semibold text-gray-700 mb-2">
                  Age *
                </label>
                <input
                  type="number"
                  className="border-2 border-blue-300 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  name={`agePass${index}`}
                  placeholder="Age"
                  min="1"
                  max="120"
                  value={passenger.age}
                  required
                  onChange={(e) => {
                    const updatedPassengers = [...passengers];
                    updatedPassengers[index].age = e.target.value;
                    setPassengers(updatedPassengers);
                  }}
                />
              </div>
              
              <div className="flex flex-col">
                <label htmlFor={`gender${index}`} className="text-sm font-semibold text-gray-700 mb-2">
                  Gender *
                </label>
                <select
                  id={`gender${index}`}
                  name={`gender${index}`}
                  className="border-2 border-blue-300 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={passenger.gender}
                  required
                  onChange={(e) => {
                    const updatedPassengers = [...passengers];
                    updatedPassengers[index].gender = e.target.value;
                    setPassengers(updatedPassengers);
                  }}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>
        ))}
        
        <div className="flex gap-6 mb-4">
          {passengers.length < 6 && (
            <button
              type="button"
              onClick={addPassenger}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold px-8 py-3 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              ➕ Add Passenger
            </button>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-12 py-3 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '⏳ Processing...' : '🎫 Confirm Booking'}
          </button>
        </div>
        
        {passengers.length > 0 && (
          <div className="bg-blue-100 border-2 border-blue-300 rounded-xl p-4 w-full max-w-md text-center">
            <p className="text-blue-900 font-semibold">
              Total Passengers: <span className="text-xl">{passengers.length}</span>
            </p>
            <p className="text-blue-700">
              Class: <span className="font-bold">{coach}</span>
            </p>
            {trainData && trainData.classes && trainData.classes[coach] && (
              <div className="mt-2">
                <p className="text-blue-700">
                  Fare per passenger: <span className="font-bold text-green-600">₹{trainData.classes[coach].fare}</span>
                </p>
                <p className="text-blue-900 font-bold text-lg">
                  Total Fare: <span className="text-green-600">₹{trainData.classes[coach].fare * passengers.length}</span>
                </p>
              </div>
            )}
          </div>
        )}
      </form>
      
      {showPayment && bookingData && (
        <PaymentGateway
          bookingData={bookingData}
          totalAmount={trainData && trainData.classes && trainData.classes[coach] ? 
            trainData.classes[coach].fare * passengers.length : 
            1000 * passengers.length}
          passengerCount={passengers.length}
          onPaymentSuccess={handlePaymentSuccess}
          onPaymentCancel={handlePaymentCancel}
        />
      )}
      
      {showBill && <ShowBill bookID={bookID} email={email} paymentData={paymentData} />}
    </div>
  );
};

export default ReservationDetails;
