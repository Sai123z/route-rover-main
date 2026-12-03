import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";

const AdminUserActivity = () => {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUserActivity();
  }, [userId]);

  const fetchUserActivity = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(
        `http://localhost:5000/api/admin/users/${userId}/activity`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setUser(response.data.user);
        setActivities(response.data.activities);
      }
    } catch (error) {
      console.error('Error fetching user activity:', error);
      setError('Failed to load user activity');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActivityIcon = (type) => {
    const icons = {
      'LOGIN': '🔐',
      'LOGOUT': '🚪',
      'BOOKING': '🎫',
      'PROFILE_UPDATE': '✏️',
      'TICKET_VIEW': '👁️',
      'SEARCH': '🔍'
    };
    return icons[type] || '📝';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-2xl">Loading user activity...</div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">User Activity</h1>
            {user && (
              <p className="text-gray-600">
                Activity log for {user.username} ({user.email})
              </p>
            )}
          </div>
          <Link
            to="/admin-users"
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            ← Back to Users
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {user && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">User Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500">User ID</p>
                <p className="text-lg font-semibold">{user.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Username</p>
                <p className="text-lg font-semibold">{user.username}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="text-lg font-semibold">{user.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Activity Log */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800">
              Activity Log ({activities.length} entries)
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {activities.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                No activity recorded for this user yet.
              </div>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start">
                    <div className="text-3xl mr-4">{getActivityIcon(activity.activity_type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-800">
                          {activity.activity_type}
                        </h3>
                        <span className="text-sm text-gray-500">
                          {formatDate(activity.created_at)}
                        </span>
                      </div>
                      {activity.activity_description && (
                        <p className="text-gray-600 mb-2">{activity.activity_description}</p>
                      )}
                      {activity.metadata && (
                        <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-600">
                          <pre className="whitespace-pre-wrap">
                            {typeof activity.metadata === 'string' 
                              ? activity.metadata 
                              : JSON.stringify(activity.metadata, null, 2)}
                          </pre>
                        </div>
                      )}
                      {activity.ip_address && (
                        <p className="text-xs text-gray-400 mt-2">
                          IP: {activity.ip_address}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUserActivity;

