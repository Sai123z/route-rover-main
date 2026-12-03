import React, { useState, useEffect } from "react";
import { getStationByCode, getAllStations } from "../data/stationData";

const StationDetails = ({ stationCode }) => {
  const [station, setStation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStationDetails();
  }, [stationCode]);

  const fetchStationDetails = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Try to fetch from backend first
      const response = await fetch(`http://localhost:5000/stations/${stationCode}`);
      const data = await response.json();
      
      if (data.success && data.data) {
        console.log('Fetched station details from backend:', data.data);
        setStation(data.data);
      } else {
        throw new Error('Backend data not available');
      }
    } catch (backendError) {
      console.log('Backend not available, using local data:', backendError.message);
      
      // Fallback to local data
      let localStation = getStationByCode(stationCode.toUpperCase());
      
      // If not found by code, try to find by name
      if (!localStation) {
        const allStations = getAllStations();
        localStation = allStations.find(station => 
          station.name.toUpperCase().includes(stationCode.toUpperCase()) ||
          station.city.toUpperCase().includes(stationCode.toUpperCase())
        );
      }
      
      if (localStation) {
        setStation(localStation);
      } else {
        setError(`Station with code '${stationCode}' not found`);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading station details...</p>
          <p className="text-sm text-gray-500 mt-2">Fetching comprehensive information</p>
        </div>
      </div>
    );
  }

  if (error || !station) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Station Not Found</h3>
        <p className="text-gray-600 mb-4">{error || `No details available for station code: ${stationCode}`}</p>
        <button
          onClick={fetchStationDetails}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const TabButton = ({ tabKey, label, icon }) => (
    <button
      onClick={() => setActiveTab(tabKey)}
      className={`flex items-center px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105 ${
        activeTab === tabKey
          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
          : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200 hover:border-emerald-300'
      }`}
    >
      <span className="mr-2 text-lg">{icon}</span>
      {label}
    </button>
  );

  return (
    <div className="max-w-6xl mx-auto">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white rounded-2xl p-8 mb-8 shadow-2xl relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-4 w-32 h-32 bg-white rounded-full animate-pulse"></div>
          <div className="absolute bottom-4 left-4 w-20 h-20 bg-white rounded-full animate-bounce"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-6xl">🚉</span>
                <div>
                  <h1 className="text-4xl font-bold mb-2">{station.name}</h1>
                  <div className="flex items-center gap-6 text-emerald-100">
                    <span className="text-xl font-semibold bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                      🚉 {station.code}
                    </span>
                    <span className="flex items-center gap-1">
                      <span>📍</span>
                      {station.city}, {station.state}
                    </span>
                    <span className="flex items-center gap-1">
                      <span>🏛️</span>
                      {station.zone}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-white/20 rounded-xl p-6 backdrop-blur-sm">
                <p className="text-sm opacity-90 mb-1">Category</p>
                <p className="text-3xl font-bold">{station.category}</p>
                {station.established && (
                  <>
                    <p className="text-sm opacity-90 mt-2 mb-1">Established</p>
                    <p className="text-xl font-semibold">{station.established}</p>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {station.heritage && (
            <div className="mt-6 bg-yellow-500/20 rounded-xl p-4 border border-yellow-300/30 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🏆</span>
                <p className="text-yellow-100 font-bold text-lg">{station.heritage}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Navigation Tabs */}
      <div className="flex flex-wrap gap-4 mb-8 justify-center">
        <TabButton tabKey="overview" label="Overview" icon="📋" />
        <TabButton tabKey="specialties" label="Specialties" icon="⭐" />
        <TabButton tabKey="facilities" label="Facilities" icon="🏢" />
        <TabButton tabKey="attractions" label="Attractions" icon="🎯" />
        <TabButton tabKey="details" label="Technical" icon="📊" />
      </div>

      {/* Content Sections */}
      <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-xl p-8 border-2 border-emerald-200">
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
              <span className="text-4xl">📋</span>
              Station Overview
            </h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border-2 border-emerald-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📍</span>
                  Location Details
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600 font-medium">City:</span>
                    <span className="font-bold text-emerald-700">{station.city}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600 font-medium">State:</span>
                    <span className="font-bold text-emerald-700">{station.state}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600 font-medium">Railway Zone:</span>
                    <span className="font-bold text-emerald-700">{station.zone}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600 font-medium">Elevation:</span>
                    <span className="font-bold text-emerald-700">{station.elevation}m above sea level</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🚂</span>
                  Station Statistics
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600 font-medium">Platforms:</span>
                    <span className="font-bold text-blue-700">{station.platforms}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600 font-medium">Established:</span>
                    <span className="font-bold text-blue-700">{station.established}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600 font-medium">Architecture:</span>
                    <span className="font-bold text-blue-700">{station.architecture}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <span className="text-gray-600 font-medium">Daily Footfall:</span>
                    <span className="font-bold text-blue-700">{station.dailyFootfall?.toLocaleString()} passengers</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-8 border-2 border-gray-200">
              <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-3xl">📖</span>
                About This Station
              </h3>
              <p className="text-gray-700 leading-relaxed text-lg">{station.description}</p>
            </div>
          </div>
        )}

        {activeTab === 'specialties' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
              <span className="text-4xl">⭐</span>
              Station Specialties
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {station.specialties?.map((specialty, index) => (
                <div key={index} className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border-l-4 border-yellow-500 hover:shadow-lg transition-shadow">
                  <div className="flex items-start gap-4">
                    <span className="text-3xl flex-shrink-0">🌟</span>
                    <p className="text-gray-800 font-medium text-lg leading-relaxed">{specialty}</p>
                  </div>
                </div>
              ))}
            </div>

            {station.funFacts && (
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-8 border-2 border-purple-200 mb-8">
                <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="text-3xl">🎉</span>
                  Fun Facts
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {station.funFacts.map((fact, index) => (
                    <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-4">
                      <span className="text-purple-500 text-xl flex-shrink-0">💡</span>
                      <p className="text-gray-700 leading-relaxed">{fact}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {station.localSpecialties && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-8 border-2 border-green-200">
                <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="text-3xl">🍽️</span>
                  Local Specialties
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {station.localSpecialties.map((item, index) => (
                    <div key={index} className="flex items-center bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow">
                      <span className="text-3xl mr-4">🥘</span>
                      <p className="text-gray-800 font-medium text-lg">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'facilities' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
              <span className="text-4xl">🏢</span>
              Station Facilities
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {station.facilities?.map((facility, index) => (
                <div key={index} className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border-2 border-blue-200 hover:shadow-lg transition-all transform hover:scale-105">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">🏪</span>
                    <p className="text-gray-800 font-medium text-lg">{facility}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'attractions' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
              <span className="text-4xl">🎯</span>
              Nearby Attractions
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {station.nearbyAttractions?.map((attraction, index) => (
                <div key={index} className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 border-2 border-indigo-200 hover:shadow-lg transition-all transform hover:scale-105">
                  <div className="flex items-start gap-4">
                    <span className="text-4xl flex-shrink-0">🏛️</span>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{attraction.split(' (')[0]}</h3>
                      <p className="text-gray-600 text-lg">{attraction.includes('(') ? attraction.split('(')[1].replace(')', '') : ''}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'details' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
              <span className="text-4xl">📊</span>
              Technical Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-8 border-2 border-gray-200">
                <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="text-3xl">🔧</span>
                  Technical Specifications
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600 font-medium">Station Code:</span>
                    <span className="font-bold text-gray-900">{station.code}</span>
                  </div>
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600 font-medium">Number of Platforms:</span>
                    <span className="font-bold text-gray-900">{station.platforms}</span>
                  </div>
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600 font-medium">Elevation:</span>
                    <span className="font-bold text-gray-900">{station.elevation}m</span>
                  </div>
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600 font-medium">Category:</span>
                    <span className="font-bold text-gray-900">{station.category}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 font-medium">Railway Zone:</span>
                    <span className="font-bold text-gray-900">{station.zone}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-8 border-2 border-emerald-200">
                <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="text-3xl">📍</span>
                  Geographic Information
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600 font-medium">Latitude:</span>
                    <span className="font-bold text-gray-900">{station.coordinates?.lat}°</span>
                  </div>
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600 font-medium">Longitude:</span>
                    <span className="font-bold text-gray-900">{station.coordinates?.lng}°</span>
                  </div>
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600 font-medium">Established:</span>
                    <span className="font-bold text-gray-900">{station.established}</span>
                  </div>
                  <div className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-600 font-medium">Architecture Style:</span>
                    <span className="font-bold text-gray-900">{station.architecture}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 font-medium">Daily Footfall:</span>
                    <span className="font-bold text-gray-900">{station.dailyFootfall?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StationDetails;
