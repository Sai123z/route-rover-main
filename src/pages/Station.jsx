import React, { useState, useEffect } from "react";
import StationList from "../components/StationList";
import StationDetails from "../components/StationDetails";
import StationSearch from "../components/StationSearch";

const Station = ({ currentUser }) => {
  const [selectedStationCode, setSelectedStationCode] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'details'
  const [stationStats, setStationStats] = useState({
    totalStations: 0,
    heritageStations: 0,
    totalPlatforms: 0,
    dailyPassengers: 0
  });
  const [loading, setLoading] = useState(true);

  // Fetch station statistics
  useEffect(() => {
    const fetchStationStats = async () => {
      try {
        const response = await fetch('http://localhost:5000/stations');
        const data = await response.json();
        
        if (data.success && data.data) {
          const stations = data.data;
          const stats = {
            totalStations: stations.length,
            heritageStations: stations.filter(s => s.heritage).length,
            totalPlatforms: stations.reduce((sum, s) => sum + (s.platforms || 0), 0),
            dailyPassengers: Math.round(stations.reduce((sum, s) => sum + (s.dailyFootfall || 0), 0) / 1000000)
          };
          setStationStats(stats);
        }
      } catch (error) {
        console.error('Error fetching station stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStationStats();
  }, []);

  const handleSearch = (searchText) => {
    if (!searchText.trim()) return;
    
    // Search by code or name (case-insensitive)
    const searchTerm = searchText.trim().toUpperCase();
    setSelectedStationCode(searchTerm);
    setViewMode('details');
  };

  const handleStationSelect = (stationCode) => {
    setSelectedStationCode(stationCode);
    setViewMode('details');
  };

  const handleBackToList = () => {
    setSelectedStationCode(null);
    setViewMode('list');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 py-8 px-4">
      <div className="w-11/12 max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white rounded-2xl p-10 mb-8 shadow-2xl text-center relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 left-4 w-20 h-20 bg-white rounded-full animate-pulse"></div>
            <div className="absolute top-16 right-8 w-12 h-12 bg-white rounded-full animate-bounce"></div>
            <div className="absolute bottom-8 left-1/4 w-16 h-16 bg-white rounded-full animate-ping"></div>
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-center mb-6">
              <span className="text-7xl mr-4 animate-pulse">🚉</span>
              <div className="text-left">
                <h1 className="text-5xl font-bold mb-2">Indian Railway Stations</h1>
                <p className="text-xl opacity-95">Explore India's magnificent railway heritage and station specialties</p>
              </div>
            </div>
            
            {/* Live Statistics */}
            {!loading && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm">
                  <div className="text-3xl font-bold">{stationStats.totalStations}</div>
                  <div className="text-sm opacity-90">Total Stations</div>
                </div>
                <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm">
                  <div className="text-3xl font-bold">{stationStats.heritageStations}</div>
                  <div className="text-sm opacity-90">Heritage Sites</div>
                </div>
                <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm">
                  <div className="text-3xl font-bold">{stationStats.totalPlatforms}</div>
                  <div className="text-sm opacity-90">Total Platforms</div>
                </div>
                <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm">
                  <div className="text-3xl font-bold">{stationStats.dailyPassengers}M</div>
                  <div className="text-sm opacity-90">Daily Passengers</div>
                </div>
              </div>
            )}
            
            <div className="mt-6 flex justify-center gap-6 text-sm opacity-90">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></span>
                🏛️ Heritage Sites
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
                ⭐ Unique Specialties
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></span>
                🎯 Tourist Attractions
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></span>
                🏢 Modern Facilities
              </span>
            </div>
          </div>
        </div>

        {/* Enhanced Search Section */}
        <div className="bg-gradient-to-br from-white to-emerald-50 rounded-xl shadow-xl p-8 mb-8 border-2 border-emerald-200">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">🔍</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Find Station Information</h2>
            </div>
            {viewMode === 'details' && (
              <button
                onClick={handleBackToList}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg"
              >
                <span className="text-lg">←</span>
                Back to All Stations
              </button>
            )}
          </div>
          <StationSearch onSearch={handleSearch} />
          
          {/* Quick Access Buttons */}
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            {['CSMT', 'NDLS', 'BGP', 'MAS', 'TPTY'].map(code => (
              <button
                key={code}
                onClick={() => handleStationSelect(code)}
                className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-4 py-2 rounded-lg font-medium transition-colors text-sm"
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        {/* Content Section */}
        <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-xl border-2 border-emerald-200 overflow-hidden">
          {viewMode === 'details' && selectedStationCode ? (
            <div className="p-6">
              <StationDetails stationCode={selectedStationCode} />
            </div>
          ) : (
            <div className="p-6">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-8 mb-8 rounded-xl shadow-lg">
                <h2 className="text-3xl font-bold text-center mb-4 flex items-center justify-center gap-3">
                  <span className="text-4xl">🚂</span>
                  Discover Indian Railway Stations
                </h2>
                <p className="text-center text-emerald-100 text-lg">
                  Click on any station to explore its rich history, unique specialties, and fascinating details
                </p>
                <div className="mt-6 flex justify-center">
                  <div className="bg-white/20 rounded-lg px-6 py-3 backdrop-blur-sm">
                    <p className="text-sm opacity-90">
                      🌟 Real-time data • 📊 Live statistics • 🎯 Interactive exploration
                    </p>
                  </div>
                </div>
              </div>
              <StationList onStationSelect={handleStationSelect} />
            </div>
          )}
        </div>

        {/* Enhanced Information Footer */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8 border-2 border-blue-200 shadow-lg">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center flex items-center justify-center gap-3">
            <span className="text-3xl">🌟</span>
            What Makes Each Station Special
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🏛️</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-3 text-lg">Heritage & Architecture</h4>
              <p className="text-sm text-gray-600 leading-relaxed">UNESCO sites, colonial architecture, and historical significance spanning centuries</p>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🍽️</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-3 text-lg">Local Specialties</h4>
              <p className="text-sm text-gray-600 leading-relaxed">Regional cuisine, traditional sweets, and authentic local delicacies</p>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🎯</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-3 text-lg">Tourist Attractions</h4>
              <p className="text-sm text-gray-600 leading-relaxed">Nearby monuments, temples, and must-visit destinations</p>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🏢</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-3 text-lg">Modern Facilities</h4>
              <p className="text-sm text-gray-600 leading-relaxed">Amenities, services, and passenger convenience features</p>
            </div>
          </div>
          
          {/* Real-time Update Indicator */}
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Real-time data • Updated live from railway database
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Station;
