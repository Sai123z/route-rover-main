import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const AdminTrains = () => {
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchTrains();
  }, []);

  const fetchTrains = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('http://localhost:5000/api/admin/trains', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setTrains(response.data.trains);
      }
    } catch (error) {
      console.error('Error fetching trains:', error);
      setError('Failed to load trains');
    } finally {
      setLoading(false);
    }
  };

  const filteredTrains = trains.filter(train =>
    train.train_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    train.train_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    train.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    train.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return timeString;
  };

  if (loading) {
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
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Train Management</h1>
            <p className="text-gray-600">View and manage all train data ({trains.length} trains)</p>
          </div>
          <Link
            to="/admin-dashboard"
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            ← Back to Dashboard
          </Link>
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
            placeholder="Search by train number, name, origin, or destination..."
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
                    Train Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Train Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Origin
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Destination
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Departure
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Arrival
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Classes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Seats Available
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTrains.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                      No trains found
                    </td>
                  </tr>
                ) : (
                  filteredTrains.map((train) => (
                    <tr key={train.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {train.train_number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {train.train_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {train.origin}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {train.destination}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatTime(train.departure_time)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatTime(train.arrival_time)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="flex flex-wrap gap-1">
                          {train.first_ac > 0 && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">1A</span>
                          )}
                          {train.second_ac > 0 && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">2A</span>
                          )}
                          {train.third_ac > 0 && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">3A</span>
                          )}
                          {train.sleeper > 0 && (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">SL</span>
                          )}
                          {train.general > 0 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">GEN</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="text-xs space-y-1">
                          {train.first_ac > 0 && <div>1A: {train.first_ac}</div>}
                          {train.second_ac > 0 && <div>2A: {train.second_ac}</div>}
                          {train.third_ac > 0 && <div>3A: {train.third_ac}</div>}
                          {train.sleeper > 0 && <div>SL: {train.sleeper}</div>}
                          {train.general > 0 && <div>GEN: {train.general}</div>}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Train Statistics Summary */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-500">Total Trains</p>
            <p className="text-2xl font-bold text-gray-800">{trains.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-500">Total Seats (1A)</p>
            <p className="text-2xl font-bold text-gray-800">
              {trains.reduce((sum, t) => sum + (t.first_ac || 0), 0)}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-500">Total Seats (2A)</p>
            <p className="text-2xl font-bold text-gray-800">
              {trains.reduce((sum, t) => sum + (t.second_ac || 0), 0)}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-500">Total Seats (3A)</p>
            <p className="text-2xl font-bold text-gray-800">
              {trains.reduce((sum, t) => sum + (t.third_ac || 0), 0)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminTrains;

