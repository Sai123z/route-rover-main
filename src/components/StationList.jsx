import React, { useState, useEffect } from "react";
import { getAllStations, stationCategories } from "../data/stationData";

const StationList = ({ onStationSelect }) => {
  const [stations, setStations] = useState([]);
  const [filteredStations, setFilteredStations] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchStations();
  }, []);

  const fetchStations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to fetch from backend first
      const response = await fetch('http://localhost:5000/stations');
      const data = await response.json();
      
      if (data.success && data.data) {
        console.log('Fetched stations from backend:', data.data);
        setStations(data.data);
        setFilteredStations(data.data);
        setLastUpdated(new Date());
      } else {
        throw new Error('Backend data not available');
      }
    } catch (error) {
      console.log('Backend not available, using local data:', error.message);
      
      // Fallback to local data
      const localStations = getAllStations();
      if (localStations.length > 0) {
        setStations(localStations);
        setFilteredStations(localStations);
        setLastUpdated(new Date());
      } else {
        setError('No station data available');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredStations(stations);
    } else {
      const categoryStations = stationCategories[selectedCategory] || [];
      const filtered = stations.filter(station => 
        categoryStations.includes(station.code)
      );
      setFilteredStations(filtered);
    }
  }, [selectedCategory, stations]);

  const handleStationClick = (stationCode) => {
    if (onStationSelect) {
      onStationSelect(stationCode);
    }
  };

  const handleRefresh = () => {
    fetchStations();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading station data...</p>
          <p className="text-sm text-gray-500 mt-2">Fetching real-time information</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Stations</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={handleRefresh}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Enhanced Header with Refresh */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Station Directory</h3>
          {lastUpdated && (
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <button
          onClick={handleRefresh}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <span className="text-sm">🔄</span>
          Refresh Data
        </button>
      </div>

      {/* Enhanced Category Filter */}
      <div className="mb-8">
        <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="text-2xl">🏷️</span>
          Filter by Category
        </h4>
        <div className="flex flex-wrap gap-3">
          {['All', ...Object.keys(stationCategories)].map((category) => {
            const categoryCount = category === 'All' 
              ? stations.length 
              : stations.filter(s => stationCategories[category]?.includes(s.code)).length;
            
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105 flex items-center gap-2 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200 hover:border-emerald-300'
                }`}
              >
                <span>{category}</span>
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  selectedCategory === category
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {categoryCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stations Grid */}
      {filteredStations.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0h4M9 7h6m-6 4h6m-6 4h6" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900">No stations found</h3>
          <p className="text-gray-500 mt-1">Try selecting a different category or refresh the data.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStations.map((station) => (
            <div
              key={station.code || station.stationCode || Math.random()}
              className="bg-gradient-to-br from-white to-emerald-50 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer border-2 border-gray-100 hover:border-emerald-300 overflow-hidden"
              onClick={() => handleStationClick(station.code || station.stationCode)}
            >
              {/* Station Header with Gradient */}
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-bold backdrop-blur-sm">
                    {station.code || station.stationCode || 'N/A'}
                  </div>
                  {station.heritage && (
                    <div className="bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold">
                      🏆 Heritage
                    </div>
                  )}
                </div>
                <h3 className="text-xl font-bold line-clamp-2">
                  {station.name || station.stationName || 'Unknown Station'}
                </h3>
              </div>

              <div className="p-6">
                {/* Location */}
                <div className="flex items-center text-gray-600 mb-3">
                  <svg className="w-4 h-4 mr-2 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-sm font-medium">
                    {station.city || station.location || 'N/A'}
                    {station.state && `, ${station.state}`}
                  </span>
                </div>

                {/* Railway Zone */}
                {station.zone && (
                  <div className="flex items-center text-gray-600 mb-3">
                    <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0h4" />
                    </svg>
                    <span className="text-sm font-medium">{station.zone}</span>
                  </div>
                )}

                {/* Platforms and Category */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {station.platforms && (
                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-blue-700">{station.platforms}</div>
                      <div className="text-xs text-blue-600">Platforms</div>
                    </div>
                  )}
                  {station.category && (
                    <div className="bg-purple-50 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-purple-700">{station.category}</div>
                      <div className="text-xs text-purple-600">Category</div>
                    </div>
                  )}
                </div>

                {/* Key Specialties */}
                {station.specialties && station.specialties.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 line-clamp-2 bg-yellow-50 p-2 rounded-lg border-l-4 border-yellow-400">
                      ⭐ {station.specialties[0]}
                    </p>
                  </div>
                )}

                {/* Daily Footfall */}
                {station.dailyFootfall && (
                  <div className="flex items-center text-gray-500 text-sm mb-4">
                    <svg className="w-4 h-4 mr-2 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span className="font-medium">{station.dailyFootfall.toLocaleString()} daily passengers</span>
                  </div>
                )}

                {/* Click to view more */}
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-center text-emerald-600 font-medium text-sm hover:text-emerald-700 transition-colors">
                    <span>Click to explore details</span>
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enhanced Summary Stats */}
      {filteredStations.length > 0 && (
        <div className="mt-8 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-8 border-2 border-emerald-200 shadow-lg">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center flex items-center justify-center gap-3">
            <span className="text-3xl">📊</span>
            Station Statistics
            {selectedCategory !== 'All' && (
              <span className="text-lg font-normal text-emerald-600">({selectedCategory})</span>
            )}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center bg-white rounded-xl p-6 shadow-md">
              <p className="text-3xl font-bold text-emerald-600 mb-2">{filteredStations.length}</p>
              <p className="text-sm text-gray-600 font-medium">Total Stations</p>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-md">
              <p className="text-3xl font-bold text-yellow-600 mb-2">
                {filteredStations.filter(s => s.heritage).length}
              </p>
              <p className="text-sm text-gray-600 font-medium">Heritage Stations</p>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-md">
              <p className="text-3xl font-bold text-purple-600 mb-2">
                {filteredStations.reduce((sum, s) => sum + (s.platforms || 0), 0)}
              </p>
              <p className="text-sm text-gray-600 font-medium">Total Platforms</p>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-md">
              <p className="text-3xl font-bold text-orange-600 mb-2">
                {Math.round(filteredStations.reduce((sum, s) => sum + (s.dailyFootfall || 0), 0) / 1000000)}M
              </p>
              <p className="text-sm text-gray-600 font-medium">Daily Passengers</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StationList;
