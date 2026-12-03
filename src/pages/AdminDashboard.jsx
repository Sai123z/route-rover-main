import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    activeBookings: 0,
    totalTrains: 0,
    totalRevenue: 0,
    recentRegistrations: 0,
    recentBookings24h: 0,
    totalCancelledBookings: 0,
    totalCompletedBookings: 0,
    averageBookingValue: 0
  });
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/login');
  };

  useEffect(() => {
    // Check if admin is logged in
    const adminToken = localStorage.getItem('adminToken');
    const admin = localStorage.getItem('admin');
    
    console.log('AdminDashboard - Token check:', { 
      hasToken: !!adminToken, 
      hasAdmin: !!admin,
      tokenLength: adminToken?.length 
    });
    
    if (!adminToken || !admin) {
      console.log('AdminDashboard - No admin credentials, redirecting to login');
      navigate('/admin-login');
      return;
    }
    
    fetchDashboardStats();
    fetchQueries();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardStats();
      fetchQueries();
    }, 30000);

    return () => clearInterval(interval);
  }, [navigate]);

  const fetchQueries = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      console.log('Fetching queries with token:', token ? 'Token present' : 'No token');
      
      const response = await axios.get('http://localhost:5000/api/queries/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Queries response:', response.data);

      if (response.data.success) {
        setQueries(response.data.queries);
      }
    } catch (error) {
      console.error('Error fetching queries:', error);
      console.error('Error response:', error.response?.data);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      console.log('Fetching dashboard stats with token:', token ? 'Token present' : 'No token');
      
      const response = await axios.get('http://localhost:5000/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Dashboard stats response:', response.data);

      if (response.data.success) {
        setStats(response.data.stats);
        setLastUpdated(new Date());
      } else {
        setError('Failed to load dashboard statistics');
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.status === 401) {
        console.log('Unauthorized - redirecting to admin login');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        navigate('/admin-login');
      } else {
        setError('Failed to load dashboard statistics');
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    setLoading(true);
    fetchDashboardStats();
    fetchQueries();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500 mx-auto mb-6"></div>
          <div className="text-2xl font-bold text-gray-700 mb-2">Loading Admin Dashboard...</div>
          <div className="text-sm text-gray-500">Fetching real-time statistics and data...</div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "👥",
      gradient: "from-blue-500 to-blue-600",
      shadowColor: "shadow-blue-200",
      link: "/admin-users",
      trend: stats.recentRegistrations > 0 ? `+${stats.recentRegistrations} this week` : "No new registrations",
      trendColor: stats.recentRegistrations > 0 ? "text-green-600" : "text-gray-500"
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      icon: "🎫",
      gradient: "from-green-500 to-green-600",
      shadowColor: "shadow-green-200",
      link: "/admin-bookings",
      trend: `${stats.activeBookings} active`,
      trendColor: "text-blue-600"
    },
    {
      title: "Active Bookings",
      value: stats.activeBookings,
      icon: "✅",
      gradient: "from-emerald-500 to-emerald-600",
      shadowColor: "shadow-emerald-200",
      link: "/admin-active-bookings",
      trend: `${stats.totalCompletedBookings} completed`,
      trendColor: "text-gray-600"
    },
    {
      title: "Total Trains",
      value: stats.totalTrains,
      icon: "🚂",
      gradient: "from-purple-500 to-purple-600",
      shadowColor: "shadow-purple-200",
      link: "/admin-trains",
      trend: "All operational",
      trendColor: "text-green-600"
    },
    {
      title: "Total Revenue",
      value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`,
      icon: "💰",
      gradient: "from-yellow-500 to-yellow-600",
      shadowColor: "shadow-yellow-200",
      link: "/admin-revenue-details",
      trend: `Avg: ₹${Math.round(stats.averageBookingValue)}`,
      trendColor: "text-orange-600"
    },
    {
      title: "Recent Registrations",
      subtitle: "Last 7 days",
      value: stats.recentRegistrations,
      icon: "📈",
      gradient: "from-indigo-500 to-indigo-600",
      shadowColor: "shadow-indigo-200",
      link: "/admin-recent-registrations",
      trend: stats.recentRegistrations > 0 ? "Growing" : "Stable",
      trendColor: stats.recentRegistrations > 0 ? "text-green-600" : "text-blue-600"
    },
    {
      title: "Recent Bookings",
      subtitle: "Last 24 hours",
      value: stats.recentBookings24h,
      icon: "🆕",
      gradient: "from-pink-500 to-pink-600",
      shadowColor: "shadow-pink-200",
      link: "/admin-recent-bookings",
      trend: stats.recentBookings24h > 0 ? "Active today" : "Quiet day",
      trendColor: stats.recentBookings24h > 0 ? "text-green-600" : "text-gray-500"
    },
    {
      title: "Cancelled Bookings",
      subtitle: "Total cancelled",
      value: stats.totalCancelledBookings,
      icon: "❌",
      gradient: "from-red-500 to-red-600",
      shadowColor: "shadow-red-200",
      link: "/admin-cancelled-bookings",
      trend: `${((stats.totalCancelledBookings / Math.max(stats.totalBookings, 1)) * 100).toFixed(1)}% rate`,
      trendColor: "text-red-600"
    }
  ];

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Enhanced header with gradient */}
      <div className="bg-gradient-to-r from-gray-800 via-gray-900 to-black text-white shadow-2xl">
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-xl">⚡</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-gray-300">RouteRover Management System</p>
              </div>
            </div>
            <button
              onClick={refreshData}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all duration-200 transform hover:scale-105"
            >
              <span className={loading ? 'animate-spin' : ''}>🔄</span>
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-300">Last Updated</p>
              <p className="text-xs text-gray-400">{lastUpdated.toLocaleTimeString()}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-all duration-200 transform hover:scale-105"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="py-8 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome back, Admin! 👋</h2>
                  <p className="text-gray-600">Here's a comprehensive overview of your RouteRover system performance.</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 text-green-600 mb-1">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">System Online</span>
                  </div>
                  <p className="text-xs text-gray-500">All services operational</p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg shadow-md">
              <div className="flex items-center">
                <span className="text-red-500 text-xl mr-3">⚠️</span>
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            </div>
          )}

          {/* Enhanced Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
            {statCards.map((card, index) => {
              const CardContent = (
                <div className={`bg-gradient-to-br ${card.gradient} rounded-2xl shadow-xl ${card.shadowColor} p-6 text-white transform transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer relative overflow-hidden`}>
                  {/* Background decoration */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10"></div>
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full -ml-8 -mb-8"></div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-4xl filter drop-shadow-lg">{card.icon}</div>
                      <svg className="w-6 h-6 text-white/80 hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold mb-1 text-white/90">{card.title}</h3>
                    {card.subtitle && (
                      <p className="text-sm text-white/70 mb-2">{card.subtitle}</p>
                    )}
                    <p className="text-3xl font-bold mb-2 filter drop-shadow-sm">{card.value}</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${card.trendColor} bg-white/20 px-2 py-1 rounded-full`}>
                        {card.trend}
                      </span>
                      <span className="text-xs text-white/60">Click to view details</span>
                    </div>
                  </div>
                </div>
              );

              return (
                <Link key={index} to={card.link} className="block">
                  {CardContent}
                </Link>
              );
            })}
          </div>

          {/* Enhanced Quick Actions */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Quick Actions</h2>
                <p className="text-gray-600">Manage your system efficiently with these shortcuts</p>
              </div>
              <div className="text-4xl">⚡</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div
                onClick={() => navigate('/admin-users')}
                className="group p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-gradient-to-br hover:from-blue-50 hover:to-blue-100 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-lg"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">👥</div>
                <h3 className="font-bold text-gray-800 mb-2 group-hover:text-blue-700">Manage Users</h3>
                <p className="text-sm text-gray-600 group-hover:text-blue-600">View and manage all registered users</p>
                <div className="mt-3 text-xs text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {stats.totalUsers} total users →
                </div>
              </div>
              <div
                onClick={() => navigate('/admin-trains')}
                className="group p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-gradient-to-br hover:from-purple-50 hover:to-purple-100 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-lg"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">🚂</div>
                <h3 className="font-bold text-gray-800 mb-2 group-hover:text-purple-700">View Trains</h3>
                <p className="text-sm text-gray-600 group-hover:text-purple-600">View all trains in the system</p>
                <div className="mt-3 text-xs text-purple-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {stats.totalTrains} trains available →
                </div>
              </div>
              <div
                onClick={() => navigate('/admin-manage-trains')}
                className="group p-6 border-2 border-gray-200 rounded-xl hover:border-orange-500 hover:bg-gradient-to-br hover:from-orange-50 hover:to-orange-100 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-lg"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">⚙️</div>
                <h3 className="font-bold text-gray-800 mb-2 group-hover:text-orange-700">Manage Trains</h3>
                <p className="text-sm text-gray-600 group-hover:text-orange-600">Edit schedules, times, and delete trains</p>
                <div className="mt-3 text-xs text-orange-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Full CRUD operations →
                </div>
              </div>
              <div
                onClick={() => navigate('/admin-bookings')}
                className="group p-6 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-gradient-to-br hover:from-green-50 hover:to-green-100 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-lg"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">🎫</div>
                <h3 className="font-bold text-gray-800 mb-2 group-hover:text-green-700">View Bookings</h3>
                <p className="text-sm text-gray-600 group-hover:text-green-600">View all bookings across users</p>
                <div className="mt-3 text-xs text-green-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {stats.totalBookings} total bookings →
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced User Queries Section */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">User Queries & Complaints</h2>
                  <p className="text-gray-600">Monitor and respond to user feedback</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-3xl">📋</div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-700">{queries.length} Total</p>
                    <p className="text-xs text-gray-500">
                      {queries.filter(q => q.status === 'PENDING').length} pending
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Query Type</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Message</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {queries.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="text-6xl mb-4">📭</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No queries yet</h3>
                        <p className="text-gray-500">User queries and complaints will appear here</p>
                      </td>
                    </tr>
                  ) : (
                    queries.map((query) => (
                      <tr key={query.id} className="hover:bg-gray-50 transition-colors duration-200">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                              {query.username?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <span className="text-sm font-medium text-gray-900">{query.username}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {query.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                            {query.query_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                          <div className="truncate" title={query.message}>
                            {query.message}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            query.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                            query.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {query.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(query.created_at).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

