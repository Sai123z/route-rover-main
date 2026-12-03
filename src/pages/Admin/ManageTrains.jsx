import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const ManageTrains = () => {
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingTrain, setEditingTrain] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const navigate = useNavigate();

  const [editFormData, setEditFormData] = useState({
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

  useEffect(() => {
    // Check if admin is logged in
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
    }
    
    fetchTrains();
  }, [navigate]);

  const fetchTrains = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/trains/all');
      if (response.data && response.data.trains) {
        setTrains(response.data.trains);
      }
    } catch (error) {
      console.error('Error fetching trains:', error);
      setError('Failed to load trains');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (train) => {
    setEditingTrain(train.number || train.train_number);
    setEditFormData({
      name: train.name || train.train_name || "",
      origin: train.source || "",
      destination: train.destination || "",
      arrival: train.arrival || train.arrival_time || "",
      departure: train.departure || train.departure_time || "",
      mon: train.monday || false,
      tue: train.tuesday || false,
      wed: train.wednesday || false,
      thu: train.thursday || false,
      fri: train.friday || false,
      sat: train.saturday || false,
      sun: train.sunday || false,
      "1A": train.fare_1ac || 4000,
      "2A": train.fare_2ac || 3200,
      "3A": train.fare_3ac || 2200,
      SL: train.fare_sl || 1400,
      General: train.fare_general || 850,
    });
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingTrain(null);
    setEditFormData({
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
    setError("");
  };

  const handleEditInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData({
      ...editFormData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleUpdateTrain = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await axios.put(
        `http://localhost:5000/api/trains/update/${editingTrain}`,
        editFormData
      );

      if (response.data.success) {
        alert("Train updated successfully!");
        setEditingTrain(null);
        fetchTrains(); // Refresh the list
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Error updating train";
      setError(errorMessage);
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrain = async (trainNumber) => {
    try {
      setLoading(true);
      const response = await axios.delete(`http://localhost:5000/api/trains/delete/${trainNumber}`);
      
      if (response.data.success) {
        alert("Train deleted successfully!");
        fetchTrains(); // Refresh the list
        setShowDeleteConfirm(null);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Error deleting train";
      setError(errorMessage);
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTrains = trains.filter(train => {
    const trainNumber = train.number || train.train_number || "";
    const trainName = train.name || train.train_name || "";
    const source = train.source || "";
    const destination = train.destination || "";
    
    return (
      trainNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trainName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      destination.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const formatTime = (time) => {
    if (!time) return 'N/A';
    return time.length > 5 ? time.substring(0, 5) : time;
  };

  if (loading && trains.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-2xl">Loading trains...</div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Manage Trains</h1>
            <p className="text-gray-600">Edit train schedules, times, and delete trains</p>
          </div>
          <div className="flex gap-4">
            <Link
              to="/admin-add-train"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              + Add New Train
            </Link>
            <Link
              to="/admin-dashboard"
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search trains by number, name, or route..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Trains Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Train Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Route
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Schedule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fares (₹)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTrains.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                      No trains found
                    </td>
                  </tr>
                ) : (
                  filteredTrains.map((train, index) => {
                    const trainNumber = train.number || train.train_number;
                    const isEditing = editingTrain === trainNumber;
                    
                    return (
                      <tr key={index} className={isEditing ? "bg-blue-50" : "hover:bg-gray-50"}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {trainNumber}
                            </div>
                            <div className="text-sm text-gray-500">
                              {train.name || train.train_name}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {train.source} → {train.destination}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            Dep: {formatTime(train.departure || train.departure_time)}
                          </div>
                          <div className="text-sm text-gray-500">
                            Arr: {formatTime(train.arrival || train.arrival_time)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-xs text-gray-600">
                            1A: ₹{train.fare_1ac} | 2A: ₹{train.fare_2ac}<br/>
                            3A: ₹{train.fare_3ac} | SL: ₹{train.fare_sl}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(train)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(trainNumber)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Edit Train Modal */}
        {editingTrain && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Edit Train {editingTrain}
                </h3>
                
                <form onSubmit={handleUpdateTrain} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Train Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={editFormData.name}
                        onChange={handleEditInputChange}
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Origin *
                      </label>
                      <input
                        type="text"
                        name="origin"
                        value={editFormData.origin}
                        onChange={handleEditInputChange}
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Destination *
                      </label>
                      <input
                        type="text"
                        name="destination"
                        value={editFormData.destination}
                        onChange={handleEditInputChange}
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Departure Time *
                      </label>
                      <input
                        type="time"
                        name="departure"
                        value={editFormData.departure}
                        onChange={handleEditInputChange}
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Arrival Time *
                      </label>
                      <input
                        type="time"
                        name="arrival"
                        value={editFormData.arrival}
                        onChange={handleEditInputChange}
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  {/* Running Days */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Running Days
                    </label>
                    <div className="grid grid-cols-7 gap-2">
                      {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => (
                        <label key={day} className="flex items-center space-x-1">
                          <input
                            type="checkbox"
                            name={day}
                            checked={editFormData[day]}
                            onChange={handleEditInputChange}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-xs text-gray-700 capitalize">{day}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Fares */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Class-wise Fares (₹)
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                      {[
                        { key: '1A', label: '1st AC' },
                        { key: '2A', label: '2nd AC' },
                        { key: '3A', label: '3rd AC' },
                        { key: 'SL', label: 'Sleeper' },
                        { key: 'General', label: 'General' }
                      ].map((fare) => (
                        <div key={fare.key}>
                          <label className="block text-xs text-gray-600 mb-1">
                            {fare.label}
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            name={fare.key}
                            value={editFormData[fare.key]}
                            onChange={handleEditInputChange}
                            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-4 pt-4">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className={`px-4 py-2 rounded text-white ${
                        loading 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {loading ? 'Updating...' : 'Update Train'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3 text-center">
                <h3 className="text-lg font-medium text-gray-900">
                  Delete Train {showDeleteConfirm}
                </h3>
                <div className="mt-2 px-7 py-3">
                  <p className="text-sm text-gray-500">
                    Are you sure you want to delete this train? This action cannot be undone.
                  </p>
                </div>
                <div className="flex justify-center gap-4 mt-4">
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDeleteTrain(showDeleteConfirm)}
                    disabled={loading}
                    className={`px-4 py-2 rounded text-white ${
                      loading 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {loading ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Train Management Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{trains.length}</p>
              <p className="text-sm text-gray-600">Total Trains</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{filteredTrains.length}</p>
              <p className="text-sm text-gray-600">Filtered Results</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {trains.reduce((sum, train) => sum + (train.available_seats || 0), 0)}
              </p>
              <p className="text-sm text-gray-600">Total Seats</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageTrains;