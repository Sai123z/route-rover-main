import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const TrainSchedule = () => {
  const [trainRoute, setTrainRoute] = useState(null);
  const [formData, setFormData] = useState({
    number: "",
  });
  const [formData2, setFormData2] = useState({
    number: "",
    currPos: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [availableTrains, setAvailableTrains] = useState([]);
  const [showAvailableTrains, setShowAvailableTrains] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if admin is logged in
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
    }
    
    // Fetch available trains
    fetchAvailableTrains();
  }, [navigate]);

  const fetchAvailableTrains = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/trains/all');
      if (response.data && response.data.trains) {
        setAvailableTrains(response.data.trains);
      }
    } catch (error) {
      console.error('Error fetching available trains:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setFormData2({ ...formData2, number: value });
    
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleInputChange2 = (e) => {
    const { name, value } = e.target;
    setFormData2({ ...formData2, [name]: value });
  };

  const handleTrainSelect = (trainNumber) => {
    setFormData({ number: trainNumber });
    setFormData2({ ...formData2, number: trainNumber });
    setShowAvailableTrains(false);
    setError("");
  };

  const handleSubmit1 = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const response = await axios.post(
        "http://localhost:5000/search_train",
        formData
      );

      if (response.status === 200 && response.data.success) {
        console.log(response.data);
        setTrainRoute(response.data);
        console.log("Train search successful!");
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Train with the train number does not exist!";
      setError(errorMessage);
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit2 = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post(
        "http://localhost:5000/setpos",
        formData2
      );

      if (response.status === 200) {
        alert("Live Location Set Successfully");
        // Refresh train data
        handleSubmit1(e);
      }
    } catch (error) {
      alert("Error setting train position!");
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
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Train Schedule Manager</h1>
            <p className="text-gray-600">Search for trains and set their live positions</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setShowAvailableTrains(!showAvailableTrains)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {showAvailableTrains ? 'Hide' : 'Show'} Available Trains ({availableTrains.length})
            </button>
            <Link
              to="/admin-dashboard"
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Available Trains List */}
        {showAvailableTrains && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Available Trains</h2>
            <div className="max-h-60 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableTrains.map((train, index) => (
                  <div 
                    key={index} 
                    className="p-3 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-colors"
                    onClick={() => handleTrainSelect(train.number || train.train_number)}
                  >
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
            <p className="text-red-600 text-sm mt-2">
              💡 Tip: Click "Show Available Trains" to see valid train numbers
            </p>
          </div>
        )}

        {/* Search Train Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Search Train</h2>
          <form onSubmit={handleSubmit1} className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Train Number
              </label>
              <input
                type="number"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                name="number"
                placeholder="Enter Train Number (e.g., 12301)"
                value={formData.number}
                onChange={handleInputChange}
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Enter a valid train number from the available trains list
              </p>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={loading}
                className={`px-6 py-3 rounded-lg text-white font-medium ${
                  loading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700'
                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                {loading ? 'Searching...' : 'Search Train'}
              </button>
            </div>
          </form>
        </div>

        {/* Train Route Details */}
        {trainRoute && (
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Route Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Train Number</h3>
                    <p className="text-lg font-semibold text-blue-600">
                      {trainRoute.route?.trainNumber}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Train Name</h3>
                    <p className="text-lg font-semibold text-gray-800">
                      {trainRoute.trainList?.name}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Current Position</h3>
                    <p className="text-lg font-semibold text-green-600">
                      {trainRoute.route?.position}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Schedule</h3>
                    <p className="text-sm text-gray-600">
                      Departure: {trainRoute.trainList?.departure} | Arrival: {trainRoute.trainList?.arrival}
                    </p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-3">Route Stations</h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                      <span className="font-medium">Start: {trainRoute.trainList?.origin}</span>
                    </div>
                    
                    {trainRoute.route?.stop1 && (
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                        <span>Stop 1: {trainRoute.route.stop1}</span>
                      </div>
                    )}
                    
                    {trainRoute.route?.stop2 && (
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                        <span>Stop 2: {trainRoute.route.stop2}</span>
                      </div>
                    )}
                    
                    {trainRoute.route?.stop3 && (
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                        <span>Stop 3: {trainRoute.route.stop3}</span>
                      </div>
                    )}
                    
                    {trainRoute.route?.stop4 && (
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                        <span>Stop 4: {trainRoute.route.stop4}</span>
                      </div>
                    )}
                    
                    {trainRoute.route?.stop5 && (
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                        <span>Stop 5: {trainRoute.route.stop5}</span>
                      </div>
                    )}
                    
                    {trainRoute.route?.stop6 && (
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                        <span>Stop 6: {trainRoute.route.stop6}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                      <span className="font-medium">End: {trainRoute.trainList?.destination}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Set Train Position Form */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Update Train Position</h2>
              <form onSubmit={handleSubmit2} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Train Position
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    name="currPos"
                    placeholder="Enter current station name"
                    value={formData2.currPos}
                    onChange={handleInputChange2}
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Enter the name of the station where the train is currently located
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-lg text-white font-medium ${
                    loading 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-green-600 hover:bg-green-700'
                  } focus:outline-none focus:ring-2 focus:ring-green-500`}
                >
                  {loading ? 'Updating Position...' : 'Set Train Position'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainSchedule;
