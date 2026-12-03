import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const AdminD = () => {
  const [admin, setAdmin] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Get admin data from localStorage
    const adminData = localStorage.getItem('admin');
    const adminToken = localStorage.getItem('adminToken');
    
    if (!adminToken || !adminData) {
      navigate('/admin-login');
      return;
    }
    
    try {
      const parsedAdmin = JSON.parse(adminData);
      setAdmin(parsedAdmin);
    } catch (error) {
      console.error('Error parsing admin data:', error);
      navigate('/admin-login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/admin-login');
  };

  if (!admin) {
    return (
      <div className="w-full h-full text-red-600 text-6xl cardo mt-48 flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Profile</h1>
            <p className="text-gray-600">Welcome back, {admin.username}!</p>
          </div>
          <div className="flex gap-4">
            <Link
              to="/admin-dashboard"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Admin Profile Card */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {admin.username?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="ml-6">
              <h2 className="text-3xl font-bold text-gray-800">{admin.username}</h2>
              <p className="text-gray-600 text-lg">{admin.role || 'Administrator'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="text-lg font-semibold text-gray-700 mb-1">Username</h3>
                <p className="text-blue-800 font-medium">{admin.username}</p>
              </div>
              <div className="border-b pb-3">
                <h3 className="text-lg font-semibold text-gray-700 mb-1">Email</h3>
                <p className="text-blue-800 font-medium">{admin.email}</p>
              </div>
              <div className="border-b pb-3">
                <h3 className="text-lg font-semibold text-gray-700 mb-1">Role</h3>
                <p className="text-blue-800 font-medium">{admin.role || 'Administrator'}</p>
              </div>
              <div className="border-b pb-3">
                <h3 className="text-lg font-semibold text-gray-700 mb-1">Admin ID</h3>
                <p className="text-blue-800 font-medium">#{admin.id}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Admin Privileges</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Manage Users
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Manage Trains
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    View All Bookings
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    System Analytics
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Add/Remove Trains
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/admin-users"
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <h3 className="font-semibold text-gray-800 mb-2">👥 Manage Users</h3>
              <p className="text-sm text-gray-600">View and manage all registered users</p>
            </Link>
            <Link
              to="/admin-trains"
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <h3 className="font-semibold text-gray-800 mb-2">🚂 View Trains</h3>
              <p className="text-sm text-gray-600">View all trains in the system</p>
            </Link>
            <Link
              to="/admin-manage-trains"
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
            >
              <h3 className="font-semibold text-gray-800 mb-2">⚙️ Manage Trains</h3>
              <p className="text-sm text-gray-600">Edit schedules, times, and delete trains</p>
            </Link>
            <Link
              to="/admin-bookings"
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
            >
              <h3 className="font-semibold text-gray-800 mb-2">🎫 View Bookings</h3>
              <p className="text-sm text-gray-600">View all bookings across users</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminD;
