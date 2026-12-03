import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const AddTrain = () => {
  const [formData, setFormData] = useState({
    number: "",
    name: "",
    origin: "",
    destination: "",
    arrival: "",
    departure: "",
    mon: false,
    tue: false,
    wed: false,
    thu: false,
    fri: false,
    sat: false,
    sun: false,
    "1A": 4000.0,
    "2A": 3200.0,
    "3A": 2200.0,
    SL: 1400.0,
    General: 850.0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [existingTrains, setExistingTrains] = useState([]);
  const [showExistingTrains, setShowExistingTrains] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if admin is logged in
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
    }
    
    // Fetch existing trains
    fetchExistingTrains();
  }, [navigate]);

  const fetchExistingTrains = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/trains/all');
      if (response.data && response.data.trains) {
        setExistingTrains(response.data.trains);
      }
    } catch (error) {
      console.error('Error fetching existing trains:', error);
    }
  };

  const generateRandomTrainNumber = () => {
    let randomNumber;
    do {
      randomNumber = Math.floor(10000 + Math.random() * 90000).toString();
    } while (existingTrains.some(train => train.number === randomNumber || train.train_number === randomNumber));
    
    setFormData({ ...formData, number: randomNumber });
    setError("");
  };

  const checkTrainExists = (trainNumber) => {
    return existingTrains.some(train => 
      (train.number === trainNumber || train.train_number === trainNumber)
    );
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setFormData({ 
      ...formData, 
      [name]: newValue 
    });
    
    // Check if train number already exists when user types
    if (name === 'number' && value) {
      if (checkTrainExists(value)) {
        setError(`Train number ${value} already exists. Please use a different number.`);
      } else {
        setError("");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    // Final check before submission
    if (checkTrainExists(formData.number)) {
      setError(`Train number ${formData.number} already exists. Please use a different number.`);
      setLoading(false);
      return;
    }
    
    try {
      const response = await axios.post(
        "http://localhost:5000/api/trains/add",
        formData
      );

      if (response.status === 201) {
        alert("Train added successfully!!!");
        console.log("Train added successfully!");
        // Reset form
        setFormData({
          number: "",
          name: "",
          origin: "",
          destination: "",
          arrival: "",
          departure: "",
          mon: false,
          tue: false,
          wed: false,
          thu: false,
          fri: false,
          sat: false,
          sun: false,
          "1A": 4000.0,
          "2A": 3200.0,
          "3A": 2200.0,
          SL: 1400.0,
          General: 850.0,
        });
        // Refresh existing trains list
        fetchExistingTrains();
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Error adding train";
      setError(errorMessage);
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Add New Train</h1>
            <p className="text-gray-600">Add a new train to the system</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setShowExistingTrains(!showExistingTrains)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {showExistingTrains ? 'Hide' : 'Show'} Existing Trains ({existingTrains.length})
            </button>
            <Link
              to="/admin-dashboard"
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Existing Trains List */}
        {showExistingTrains && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Existing Trains</h2>
            <div className="max-h-60 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {existingTrains.map((train, index) => (
                  <div key={index} className="p-3 border border-gray-200 rounded-lg">
                    <div className="font-semibold text-blue-600">
                      {train.number || train.train_number}
                    </div>
                    <div className="text-sm text-gray-600">
                      {train.name || train.train_name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {train.source} → {train.destination}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Train Number *
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className={`flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formData.number && checkTrainExists(formData.number) 
                        ? 'border-red-300 bg-red-50' 
                        : 'border-gray-300'
                    }`}
                    name="number"
                    placeholder="Train Number"
                    value={formData.number}
                    onChange={handleInputChange}
                    required
                  />
                  <button
                    type="button"
                    onClick={generateRandomTrainNumber}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                  >
                    Generate
                  </button>
                </div>
                {formData.number && checkTrainExists(formData.number) && (
                  <p className="text-red-600 text-sm mt-1">This train number already exists!</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Train Name *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  name="name"
                  placeholder="Train Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Origin *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  name="origin"
                  placeholder="Origin Station"
                  value={formData.origin}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Destination *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  name="destination"
                  placeholder="Destination Station"
                  value={formData.destination}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Departure Time *
                </label>
                <input
                  type="time"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  name="departure"
                  value={formData.departure}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Arrival Time *
                </label>
                <input
                  type="time"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  name="arrival"
                  value={formData.arrival}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            {/* Days of Week */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Running Days
              </label>
              <div className="grid grid-cols-7 gap-4">
                {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => (
                  <label key={day} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name={day}
                      checked={formData[day]}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 capitalize">{day}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Fare Prices */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Class-wise Fares (₹)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { key: '1A', label: '1st AC' },
                  { key: '2A', label: '2nd AC' },
                  { key: '3A', label: '3rd AC' },
                  { key: 'SL', label: 'Sleeper' },
                  { key: 'General', label: 'General' }
                ].map((fare) => (
                  <div key={fare.key}>
                    <label className="block text-sm text-gray-600 mb-1">
                      {fare.label}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      name={fare.key}
                      placeholder={`${fare.label} fare`}
                      value={formData[fare.key]}
                      onChange={handleInputChange}
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || (formData.number && checkTrainExists(formData.number))}
              className={`w-full py-3 rounded-lg text-white font-medium ${
                loading || (formData.number && checkTrainExists(formData.number))
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700'
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
            >
              {loading ? 'Adding Train...' : 'Add Train'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddTrain;
