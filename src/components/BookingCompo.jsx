import React from "react";
import { useEffect, useState } from "react";
import ReservationDetails from "./ReservationDetails";
const BookingCompo = ({ trainNumber, date, currentUser }) => {
  const [trains, setTrains] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState("");
  const [showReserv, setShowReserv] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleEnterDetailsClick = () => {
    if (!selectedTicket) {
      setError('Please select a ticket class first!');
      return;
    }
    
    if (!currentUser) {
      setError('Please login first to book a ticket!');
      return;
    }

    if (!date) {
      setError('Please select a journey date first!');
      return;
    }

    if (!trainNumber) {
      setError('Train number is required!');
      return;
    }
    
    console.log('✅ Proceeding to passenger details:', { 
      trainNumber: trainNumber.trim(), 
      selectedTicket,
      currentUser: currentUser?.email || currentUser?.username,
      date 
    });
    
    setError(null);
    setShowReserv(true);
  };

  const handleRadioChange = (event) => {
    setSelectedTicket(event.target.value);
    setError(null); // Clear any previous errors
  };

  useEffect(() => {
    if (!trainNumber) {
      console.log('No train number provided to BookingCompo');
      setError('No train number provided');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    const searchOption = "SEARCH by number";
    const searchParams = new URLSearchParams({
      number: trainNumber.trim(),
      searchOption: searchOption,
    });

    console.log('BookingCompo: Fetching train details for:', trainNumber.trim());

    fetch(`http://localhost:5000/api/trains?${searchParams.toString()}`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => {
        console.log('BookingCompo: Train details response status:', response.status);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log('BookingCompo: Train details response:', data);
        if (data.success && data.data && data.data.length > 0) {
          setTrains(data.data);
          console.log('BookingCompo: Train details loaded:', data.data[0]);
          setError(null);
        } else {
          setTrains([]);
          setError(`Train ${trainNumber} not found. Please check the train number.`);
          console.log('BookingCompo: Train not found:', data.message);
        }
      })
      .catch((error) => {
        console.error("BookingCompo: Error fetching train data:", error);
        setTrains([]);
        setError('Error loading train details. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [trainNumber]);

  return (
    <div className="bg-gradient-to-br from-white to-purple-50 border-2 border-purple-300 rounded-xl shadow-xl p-8 w-11/12 mx-auto mt-8">
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading train details...</p>
        </div>
      )}
      
      {error && (
        <div className="bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-xl mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}
      
      {!loading && !error && trains.length === 0 && (
        <div className="bg-yellow-100 border-2 border-yellow-400 text-yellow-700 px-4 py-3 rounded-xl mb-4">
          <strong>No train details available.</strong> Please check the train number.
        </div>
      )}
      
      {!loading && !error && trains.length > 0 && (
        <>
          <div className="info text-center cardo">
            <h1 className="text-4xl mb-6 font-bold text-purple-900">Journey Details</h1>
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-300 rounded-xl w-fit mx-auto px-8 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div>
                  <h3 className="text-lg">
                    <span className="font-semibold text-purple-900">User Email:</span>{" "}
                    <span className="font-bold text-purple-700">{currentUser?.email || currentUser?.[2] || 'N/A'}</span>
                  </h3>
                  <h3 className="text-lg">
                    <span className="font-semibold text-purple-900">Journey Date:</span>{" "}
                    <span className="font-bold text-purple-700">{date}</span>
                  </h3>
                  <h3 className="text-lg">
                    <span className="font-semibold text-purple-900">Train Number:</span>{" "}
                    <span className="font-bold text-purple-700">{trainNumber}</span>
                  </h3>
                </div>
                <div>
                  <h3 className="text-lg">
                    <span className="font-semibold text-purple-900">From Station:</span>{" "}
                    <span className="font-bold text-purple-700">{trains?.[0]?.source || trains?.[0]?.origin}</span>
                  </h3>
                  <h3 className="text-lg">
                    <span className="font-semibold text-purple-900">To Station:</span>{" "}
                    <span className="font-bold text-purple-700">{trains?.[0]?.destination}</span>
                  </h3>
                  <h3 className="text-lg">
                    <span className="font-semibold text-purple-900">Train Name:</span>{" "}
                    <span className="font-bold text-purple-700">{trains?.[0]?.name}</span>
                  </h3>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t-2 border-purple-300">
                <h2 className="text-2xl text-purple-900 font-bold mb-4">💰 Class-wise Fare Chart</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {trains[0]?.classes && Object.entries(trains[0].classes).map(([classCode, classInfo]) => (
                    <div key={classCode} className="bg-white rounded-lg p-4 border-2 border-purple-200 hover:border-purple-400 transition-all">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-bold text-purple-900">{classCode}</h3>
                          <p className="text-sm text-gray-600">{classInfo.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600 text-lg">₹{classInfo.fare}</p>
                          <p className="text-sm text-blue-600">{classInfo.available} seats</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-4 text-center">
                  Note: Select ticket class below. Fare shown is per passenger.
                </p>
              </div>
            </div>
          </div>
          
          <div className="choose-price flex flex-col items-center cardo text-xl mt-8">
            <h2 className="text-3xl font-bold text-purple-900 mb-6">🎫 Select Ticket Class</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 w-full max-w-4xl">
              {trains[0]?.classes && Object.entries(trains[0].classes).map(([classCode, classInfo]) => {
                const isAvailable = classInfo.available > 0;
                const colorMap = {
                  '1A': 'from-yellow-400 to-yellow-600',
                  '2A': 'from-blue-400 to-blue-600', 
                  '3A': 'from-green-400 to-green-600',
                  'SL': 'from-orange-400 to-orange-600',
                  'GEN': 'from-gray-400 to-gray-600'
                };
                
                return (
                  <label key={classCode} className={`cursor-pointer ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <input
                      type="radio"
                      name="coach"
                      value={classCode}
                      checked={selectedTicket === classCode}
                      onChange={handleRadioChange}
                      disabled={!isAvailable}
                      className="sr-only"
                    />
                    <div className={`bg-gradient-to-r ${colorMap[classCode] || 'from-gray-400 to-gray-600'} text-white p-4 rounded-xl text-center font-bold transition-all transform ${
                      isAvailable ? 'hover:scale-105' : ''
                    } ${
                      selectedTicket === classCode ? 'ring-4 ring-purple-500 scale-105' : isAvailable ? 'hover:shadow-lg' : ''
                    }`}>
                      <div className="text-lg font-bold">{classCode}</div>
                      <div className="text-sm opacity-90">{classInfo.name}</div>
                      <div className="text-lg font-bold mt-2">₹{classInfo.fare}</div>
                      <div className="text-xs opacity-80">
                        {isAvailable ? `${classInfo.available} seats` : 'Not Available'}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
            
            {selectedTicket && trains[0]?.classes?.[selectedTicket] && (
              <div className="bg-purple-100 border-2 border-purple-300 rounded-xl p-4 mb-6">
                <h3 className="text-xl font-bold text-purple-900">
                  Selected: <span className="text-purple-700">{selectedTicket} - {trains[0].classes[selectedTicket].name}</span>
                </h3>
                <p className="text-lg text-purple-800">
                  Fare: <span className="font-bold text-green-600">₹{trains[0].classes[selectedTicket].fare} per passenger</span>
                </p>
                <p className="text-sm text-purple-600">
                  Available seats: {trains[0].classes[selectedTicket].available}
                </p>
              </div>
            )}
            
            <button
              onClick={handleEnterDetailsClick}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold px-12 py-4 rounded-xl text-xl transition-all transform hover:scale-105 shadow-lg"
            >
              👥 Enter Passenger Details
            </button>
          </div>
        </>
      )}
      
      <div className="reservation-details-component">
        {showReserv && trains.length > 0 && (
          <ReservationDetails
            trainNumber={trainNumber}
            email={currentUser?.email || currentUser?.[2]}
            coach={selectedTicket}
            date={date}
          />
        )}
      </div>
    </div>
  );
};

export default BookingCompo;
