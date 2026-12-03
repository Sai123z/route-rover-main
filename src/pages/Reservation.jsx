import React, { useState } from "react";
import ReservationTrainTable from "../components/ReservationTrainTable";
import BookingCompo from "../components/BookingCompo";
import { useAuth } from "../context/AuthContext";

const Reservation = () => {
  const { user: currentUser } = useAuth();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [trains, setTrains] = useState([]);
  const [trainNumber, setTrainNumber] = useState("");
  const [showBook, setShowBook] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!from || !to) {
      alert('Please enter both source and destination stations');
      return;
    }

    if (!date) {
      alert('Please select a journey date');
      return;
    }

    const searchOption = "SEARCH by station";
    const searchParams = new URLSearchParams({
      from: from.trim(),
      to: to.trim(),
      searchOption: searchOption,
    });

    console.log('Searching trains with params:', { from: from.trim(), to: to.trim(), searchOption, date });

    // Clear previous results
    setTrains([]);

    fetch(`http://localhost:5000/api/trains?${searchParams.toString()}`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => {
        console.log('Search response status:', response.status);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log('Search response data:', data);
        if (data.success && data.data && data.data.length > 0) {
          setTrains(data.data);
          console.log('Found trains:', data.data.length);
        } else {
          setTrains([]);
          console.log('No trains found:', data.message);
          alert(data.message || 'No trains found for the selected route. Please check your source and destination stations.');
        }
      })
      .catch((error) => {
        console.error("Error fetching train data:", error);
        setTrains([]);
        alert('Error searching for trains. Please check your internet connection and try again.');
      });
  };

  const handleButtonClick = (e) => {
    e.preventDefault();
    
    if (!trainNumber || trainNumber.trim() === '') {
      alert('Please enter a train number first!');
      return;
    }
    
    if (!currentUser) {
      alert('Please login first to book a ticket!');
      return;
    }
    
    setShowBook(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl p-10 mb-8 shadow-2xl text-center">
          <h1 className="text-6xl cardo font-bold mb-4">🎫 Reservation</h1>
          <p className="text-xl opacity-95">Book your train tickets with ease</p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8 border-2 border-purple-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col">
                <label htmlFor="from" className="text-lg font-semibold text-purple-900 mb-2">From</label>
                <input
                  className="w-full border-2 border-purple-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                  type="text"
                  name="from"
                  value={from}
                  placeholder="Enter source station"
                  required
                  onChange={(e) => setFrom(e.target.value)}
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="to" className="text-lg font-semibold text-purple-900 mb-2">To</label>
                <input
                  className="w-full border-2 border-purple-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                  type="text"
                  name="to"
                  placeholder="Enter destination station"
                  required
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="date" className="text-lg font-semibold text-purple-900 mb-2">Date</label>
                <input
                  className="w-full border-2 border-purple-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                  type="date"
                  name="date"
                  value={date}
                  required
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>
            <button 
              type="submit"
              className="w-full md:w-auto bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl px-12 py-4 text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              🔍 Search Trains
            </button>
          </form>
        </div>

        {/* Train Results */}
        {trains.length > 0 && (
          <div className="bg-white rounded-xl shadow-xl mb-8 border-2 border-purple-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
              <h2 className="text-2xl font-bold text-center">Available Trains</h2>
            </div>
            <div className="p-4">
              <ReservationTrainTable trains={trains} />
            </div>
          </div>
        )}

        {/* Book Ticket Section */}
        <div className="bg-gradient-to-br from-white to-purple-50 border-2 border-purple-300 rounded-xl p-8 shadow-xl">
          <h4 className="cardo text-3xl text-center mb-6 text-purple-900 font-bold">Enter Train Number</h4>
          <div className="max-w-md mx-auto space-y-4">
            <input
              type="text"
              name="trainNumber"
              className="w-full rounded-xl border-2 border-purple-300 text-center placeholder:text-purple-300 px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="e.g., 12301"
              value={trainNumber}
              onChange={(e) => setTrainNumber(e.target.value)}
            />
            <button
              type="button"
              onClick={handleButtonClick}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 raleway text-lg rounded-xl text-white px-12 py-4 font-bold transition-all transform hover:scale-105 shadow-lg"
            >
              🎫 Book Ticket
            </button>
            {trainNumber && (
              <p className="text-center text-purple-700 font-semibold">
                Train Number: <span className="text-purple-900">{trainNumber}</span>
              </p>
            )}
          </div>
        </div>

        {/* Booking Component */}
        <div className="booking mt-8">
          {showBook && currentUser ? (
            <BookingCompo
              trainNumber={trainNumber}
              currentUser={currentUser}
              date={date}
            />
          ) : showBook && !currentUser ? (
            <div className="text-center mt-8 bg-red-50 border-2 border-red-300 rounded-xl p-6">
              <p className="text-2xl text-red-700 uppercase font-bold">⚠️ Login First!!!</p>
              <p className="text-lg text-gray-600 mt-2">Please login to continue with booking</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default Reservation;
