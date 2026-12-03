import React, { useState, useEffect } from "react";
import axios from "axios";

const LiveTrainSchedule = () => {
  const [formData, setFormData] = useState({
    number: "",
  });
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  const [trainRoute, setTrainRoute] = useState(null);
  const [city, setCity] = useState("");
  const [hotels, setHotels] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.get(
        `http://localhost:5000/api/trains/track/${formData.number}`
      );

      if (response.status === 200 && response.data.success) {
        const transformedData = {
          route: {
            trainNumber: response.data.route.trainNumber || response.data.train.number,
            stop1: response.data.route.stop1,
            stop2: response.data.route.stop2,
            stop3: response.data.route.stop3,
            stop4: response.data.route.stop4,
            stop5: response.data.route.stop5,
            stop6: response.data.route.stop6,
            position: response.data.route.position
          },
          trainList: {
            name: response.data.train.name,
            origin: response.data.train.origin,
            destination: response.data.train.destination
          }
        };
        console.log(transformedData);
        setTrainRoute(transformedData);
        console.log("Train tracked successfully!");
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        alert("Train with the train number does not exist!");
      } else {
        alert("Error tracking train. Please try again.");
      }
      console.error("Error:", error);
      setTrainRoute(null);
    }
  };

  const findHotels = async () => {
    try {
      const response = await axios.post("http://localhost:5000/find_hotels", {
        city: city,
      });

      if (response.status === 200) {
        await setHotels(response.data);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };
  useEffect(() => {
    findHotels();
  }, [city]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-teal-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-2xl p-10 mb-8 shadow-2xl text-center">
          <h1 className="text-5xl cardo font-bold mb-4">📍 Live Train Schedule</h1>
          <p className="text-xl opacity-95">Track your train in real-time</p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8 border-2 border-cyan-200">
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              className="w-full px-6 py-4 border-2 border-cyan-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-lg"
              name="number"
              placeholder="Enter Train Number"
              value={formData.number}
              onChange={handleInputChange}
            />
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white font-bold py-4 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              🔍 Track Train
            </button>
          </form>
        </div>

        {/* Route Details */}
        {trainRoute && trainRoute.number !== "Train not found" && (
          <div className="bg-gradient-to-br from-white to-cyan-50 border-2 border-cyan-300 rounded-xl shadow-xl p-8 mb-8">
            <h2 className="text-3xl font-bold text-center mb-6 text-cyan-900">Route Details</h2>
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-cyan-100 to-teal-100 rounded-lg p-4 border-l-4 border-cyan-600">
                <p className="text-xl">
                  <span className="font-semibold text-cyan-900">Train Number:</span>{" "}
                  <span className="text-cyan-700 font-bold">{trainRoute?.route?.trainNumber}</span>
                </p>
              </div>
              <div className="bg-gradient-to-r from-cyan-100 to-teal-100 rounded-lg p-4 border-l-4 border-cyan-600">
                <p className="text-xl">
                  <span className="font-semibold text-cyan-900">Train Name:</span>{" "}
                  <span className="text-cyan-700 font-bold">{trainRoute?.trainList?.name}</span>
                </p>
              </div>
              <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg p-4 border-l-4 border-green-600">
                <p className="text-xl">
                  <span className="font-semibold text-green-900">Start:</span>{" "}
                  <button
                    onClick={async () => {
                      setCity(trainRoute?.trainList?.origin);
                      await findHotels();
                      setIsModalOpen(true);
                    }}
                    className="text-green-700 font-bold hover:text-green-900 underline"
                  >
                    {trainRoute?.trainList?.origin}
                  </button>
                </p>
              </div>
              <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-4 border-l-4 border-blue-600">
                <p className="text-xl">
                  <span className="font-semibold text-blue-900">Stop 1:</span>{" "}
                  <button
                    onClick={async () => {
                      setCity(trainRoute?.route?.stop1);
                      await findHotels();
                      setIsModalOpen(true);
                    }}
                    className="text-blue-700 font-bold hover:text-blue-900 underline"
                  >
                    {trainRoute?.route?.stop1}
                  </button>
                </p>
              </div>
              <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-4 border-l-4 border-blue-600">
                <p className="text-xl">
                  <span className="font-semibold text-blue-900">Stop 2:</span>{" "}
                  <button
                    onClick={async () => {
                      setCity(trainRoute?.route?.stop2);
                      await findHotels();
                      setIsModalOpen(true);
                    }}
                    className="text-blue-700 font-bold hover:text-blue-900 underline"
                  >
                    {trainRoute?.route?.stop2}
                  </button>
                </p>
              </div>
              <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-4 border-l-4 border-blue-600">
                <p className="text-xl">
                  <span className="font-semibold text-blue-900">Stop 3:</span>{" "}
                  <button
                    onClick={async () => {
                      setCity(trainRoute?.route?.stop3);
                      await findHotels();
                      setIsModalOpen(true);
                    }}
                    className="text-blue-700 font-bold hover:text-blue-900 underline"
                  >
                    {trainRoute?.route?.stop3}
                  </button>
                </p>
              </div>
              {trainRoute?.route?.stop4 !== null && (
                <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-4 border-l-4 border-blue-600">
                  <p className="text-xl">
                    <span className="font-semibold text-blue-900">Stop 4:</span>{" "}
                    <button
                      onClick={async () => {
                        setCity(trainRoute?.route?.stop4);
                        await findHotels();
                        setIsModalOpen(true);
                      }}
                      className="text-blue-700 font-bold hover:text-blue-900 underline"
                    >
                      {trainRoute?.route?.stop4}
                    </button>
                  </p>
                </div>
              )}
              {trainRoute?.route?.stop5 !== null && (
                <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-4 border-l-4 border-blue-600">
                  <p className="text-xl">
                    <span className="font-semibold text-blue-900">Stop 5:</span>{" "}
                    <button
                      onClick={async () => {
                        setCity(trainRoute?.route?.stop5);
                        await findHotels();
                        setIsModalOpen(true);
                      }}
                      className="text-blue-700 font-bold hover:text-blue-900 underline"
                    >
                      {trainRoute?.route?.stop5}
                    </button>
                  </p>
                </div>
              )}
              {trainRoute?.route?.stop6 !== null && (
                <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-4 border-l-4 border-blue-600">
                  <p className="text-xl">
                    <span className="font-semibold text-blue-900">Stop 6:</span>{" "}
                    <button
                      onClick={async () => {
                        setCity(trainRoute?.route?.stop6);
                        await findHotels();
                        setIsModalOpen(true);
                      }}
                      className="text-blue-700 font-bold hover:text-blue-900 underline"
                    >
                      {trainRoute?.route?.stop6}
                    </button>
                  </p>
                </div>
              )}
              <div className="bg-gradient-to-r from-red-100 to-pink-100 rounded-lg p-4 border-l-4 border-red-600">
                <p className="text-xl">
                  <span className="font-semibold text-red-900">End:</span>{" "}
                  <button
                    onClick={async () => {
                      setCity(trainRoute?.trainList?.destination);
                      await findHotels();
                      setIsModalOpen(true);
                    }}
                    className="text-red-700 font-bold hover:text-red-900 underline"
                  >
                    {trainRoute?.trainList?.destination}
                  </button>
                </p>
              </div>
              <div className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-lg p-4 border-l-4 border-yellow-600">
                <p className="text-xl">
                  <span className="font-semibold text-yellow-900">Current Position:</span>{" "}
                  <span className="text-yellow-700 font-bold">{trainRoute?.route?.position}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-11/12 max-h-[90vh] overflow-y-auto relative shadow-2xl">
              <span
                className="absolute top-4 right-6 text-4xl cursor-pointer text-gray-600 hover:text-gray-900"
                onClick={closeModal}
              >
                &times;
              </span>
              <div className="text-center">
                <h3 className="text-3xl font-bold text-cyan-900 mb-4 uppercase">{city}</h3>
                <p className="text-xl text-gray-700 mb-6">Hotels in <span className="font-bold">{city}</span></p>
                <ul className="space-y-4">
                  {hotels.map((hotel, index) => (
                    <li
                      key={index}
                      className="bg-gradient-to-r from-cyan-50 to-teal-50 border-2 border-cyan-300 rounded-xl p-4 hover:shadow-lg transition-all"
                    >
                      <p className="text-lg">
                        <span className="font-semibold text-cyan-900">Hotel Name:</span>{" "}
                        <span className="text-green-700 font-bold">{hotel.hotelName}</span>
                      </p>
                      <p className="text-lg">
                        <span className="font-semibold text-cyan-900">Hotel Number:</span>{" "}
                        <span className="text-blue-700 font-bold">{hotel.hotelNumber}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveTrainSchedule;
