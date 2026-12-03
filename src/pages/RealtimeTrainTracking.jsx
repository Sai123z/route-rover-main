import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaTrain, FaMapMarkerAlt, FaClock, FaTachometerAlt, FaExclamationTriangle } from "react-icons/fa";

const RealtimeTrainTracking = () => {
  const [trainNumber, setTrainNumber] = useState("");
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchTrainData = async (number) => {
    if (!number) return;
    
    setLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:5000/api/trains/realtime/${number}`
      );

      if (response.data.success) {
        setTrackingData(response.data);
        setLastUpdated(new Date());
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        alert("Train not found! Please check the train number.");
      } else {
        alert("Error fetching train data. Please try again.");
      }
      console.error("Error:", error);
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchTrainData(trainNumber);
  };

  // Auto-refresh every 30 seconds when enabled
  useEffect(() => {
    let interval;
    if (autoRefresh && trainNumber) {
      interval = setInterval(() => {
        fetchTrainData(trainNumber);
      }, 30000); // 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, trainNumber]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Running':
        return 'text-green-600 bg-green-100';
      case 'At Station':
        return 'text-blue-600 bg-blue-100';
      case 'Departed':
        return 'text-purple-600 bg-purple-100';
      case 'Approaching':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getDelayColor = (delay) => {
    if (delay === 'On Time') return 'text-green-600 bg-green-100';
    if (delay.includes('5 min')) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Enhanced Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-2xl p-10 mb-8 shadow-2xl text-center relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 left-4 w-20 h-20 bg-white rounded-full animate-pulse"></div>
            <div className="absolute top-16 right-8 w-12 h-12 bg-white rounded-full animate-bounce"></div>
            <div className="absolute bottom-8 left-1/4 w-16 h-16 bg-white rounded-full animate-ping"></div>
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <FaTrain className="text-7xl mr-4 animate-pulse" />
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full animate-ping"></div>
              </div>
              <div className="text-left">
                <h1 className="text-5xl font-bold mb-2">Real-Time Train Tracking</h1>
                <div className="flex items-center gap-4 text-xl opacity-95">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
                    Live Updates
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></span>
                    Every 30 seconds
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Track your train's journey in real-time with live position updates, station progress, and delay information
            </p>
          </div>
        </div>

        {/* Enhanced Search Form */}
        <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-xl p-8 mb-8 border-2 border-blue-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">🔍</span>
            </div>
            <h2 className="text-2xl font-bold text-blue-900">Track Your Train</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  className="w-full px-6 py-4 border-2 border-blue-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500 text-lg transition-all duration-300 pl-12"
                  placeholder="Enter Train Number (e.g., 12301, 12307)"
                  value={trainNumber}
                  onChange={(e) => setTrainNumber(e.target.value)}
                  required
                />
                <FaTrain className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-400 text-xl" />
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-8 py-4 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 ${
                  loading ? 'animate-pulse' : ''
                }`}
              >
                {loading ? (
                  <>
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    <span className="text-xl">🔍</span>
                    Track Train
                  </>
                )}
              </button>
            </div>
            
            {trackingData && (
              <div className="flex items-center justify-between pt-6 border-t-2 border-blue-200">
                <label className="flex items-center space-x-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={autoRefresh}
                      onChange={(e) => setAutoRefresh(e.target.checked)}
                      className="w-6 h-6 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                    {autoRefresh && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                    )}
                  </div>
                  <span className="text-lg font-medium text-gray-700 group-hover:text-blue-700 transition-colors">
                    🔄 Auto-refresh every 30 seconds
                  </span>
                </label>
                {lastUpdated && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-full">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        {/* Real-time Tracking Data */}
        {trackingData && (
          <div className="space-y-6">
            {/* Train Info Card */}
            <div className="bg-white rounded-xl shadow-xl p-8 border-2 border-blue-200">
              <h2 className="text-3xl font-bold text-blue-900 mb-6 flex items-center">
                <FaTrain className="mr-3" />
                {trackingData.train.name}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Train Number</p>
                  <p className="text-2xl font-bold text-blue-700">{trackingData.train.number}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Route</p>
                  <p className="text-lg font-bold text-green-700">
                    {trackingData.train.origin} → {trackingData.train.destination}
                  </p>
                </div>
              </div>
            </div>

            {/* Real-time Status Card */}
            <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-xl p-8 border-2 border-blue-300">
              <h2 className="text-3xl font-bold text-blue-900 mb-6">🔴 Live Status</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Current Position */}
                <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-blue-600">
                  <div className="flex items-center mb-2">
                    <FaMapMarkerAlt className="text-blue-600 text-2xl mr-3" />
                    <p className="text-sm text-gray-600 font-semibold">Current Position</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-700">
                    {trackingData.realtime.currentPosition}
                  </p>
                </div>

                {/* Status */}
                <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-green-600">
                  <div className="flex items-center mb-2">
                    <FaTrain className="text-green-600 text-2xl mr-3" />
                    <p className="text-sm text-gray-600 font-semibold">Status</p>
                  </div>
                  <p className={`text-xl font-bold px-4 py-2 rounded-lg inline-block ${getStatusColor(trackingData.realtime.status)}`}>
                    {trackingData.realtime.status}
                  </p>
                </div>

                {/* Delay */}
                <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-yellow-600">
                  <div className="flex items-center mb-2">
                    <FaClock className="text-yellow-600 text-2xl mr-3" />
                    <p className="text-sm text-gray-600 font-semibold">Delay Status</p>
                  </div>
                  <p className={`text-xl font-bold px-4 py-2 rounded-lg inline-block ${getDelayColor(trackingData.realtime.delay)}`}>
                    {trackingData.realtime.delay}
                  </p>
                </div>

                {/* Next Station */}
                <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-purple-600">
                  <div className="flex items-center mb-2">
                    <FaMapMarkerAlt className="text-purple-600 text-2xl mr-3" />
                    <p className="text-sm text-gray-600 font-semibold">Next Station</p>
                  </div>
                  <p className="text-2xl font-bold text-purple-700">
                    {trackingData.realtime.nextStation}
                  </p>
                </div>

                {/* ETA */}
                <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-orange-600">
                  <div className="flex items-center mb-2">
                    <FaClock className="text-orange-600 text-2xl mr-3" />
                    <p className="text-sm text-gray-600 font-semibold">Estimated Arrival</p>
                  </div>
                  <p className="text-2xl font-bold text-orange-700">
                    {trackingData.realtime.estimatedArrival}
                  </p>
                </div>

                {/* Speed */}
                <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-red-600">
                  <div className="flex items-center mb-2">
                    <FaTachometerAlt className="text-red-600 text-2xl mr-3" />
                    <p className="text-sm text-gray-600 font-semibold">Current Speed</p>
                  </div>
                  <p className="text-2xl font-bold text-red-700">
                    {trackingData.realtime.speed}
                  </p>
                </div>
              </div>
            </div>

            {/* Enhanced Route Progress */}
            <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-xl p-8 border-2 border-blue-300">
              <h2 className="text-3xl font-bold text-blue-900 mb-8 flex items-center">
                <span className="text-4xl mr-3">🛤️</span>
                Route Progress & Journey Map
              </h2>
              
              {/* Enhanced Progress Bar Section */}
              <div className="mb-10">
                <div className="flex justify-between items-center text-lg font-semibold text-gray-700 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">📊</span>
                    <span>Journey Progress</span>
                  </div>
                  <div className="bg-blue-100 px-4 py-2 rounded-full">
                    <span className="text-blue-800 font-bold">
                      {trackingData.route.completedStations} / {trackingData.route.totalStations} stations
                    </span>
                    <span className="text-blue-600 ml-2">
                      ({Math.round((trackingData.route.completedStations / trackingData.route.totalStations) * 100)}%)
                    </span>
                  </div>
                </div>
                
                {/* Multi-layered Progress Bar */}
                <div className="relative">
                  {/* Background track */}
                  <div className="w-full bg-gray-300 rounded-full h-8 shadow-inner">
                    {/* Progress fill with gradient and animation */}
                    <div
                      className="bg-gradient-to-r from-green-500 via-blue-500 to-purple-600 h-8 rounded-full transition-all duration-1000 ease-out shadow-lg relative overflow-hidden"
                      style={{
                        width: `${(trackingData.route.completedStations / trackingData.route.totalStations) * 100}%`
                      }}
                    >
                      {/* Animated shine effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse"></div>
                      
                      {/* Progress text overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-white font-bold text-sm drop-shadow-lg">
                          {Math.round((trackingData.route.completedStations / trackingData.route.totalStations) * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Station markers on progress bar */}
                  <div className="absolute top-0 w-full h-8 flex justify-between items-center px-1">
                    {Array.from({ length: trackingData.route.totalStations }, (_, index) => (
                      <div
                        key={index}
                        className={`w-3 h-3 rounded-full border-2 ${
                          index < trackingData.route.completedStations
                            ? 'bg-green-500 border-green-600 shadow-lg'
                            : index === trackingData.route.completedStations - 1
                            ? 'bg-yellow-500 border-yellow-600 shadow-lg animate-pulse'
                            : 'bg-gray-400 border-gray-500'
                        }`}
                        title={`Station ${index + 1}`}
                      ></div>
                    ))}
                  </div>
                </div>
                
                {/* Progress indicators */}
                <div className="flex justify-between mt-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-green-700 font-medium">Completed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                    <span className="text-yellow-700 font-medium">Current Position</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                    <span className="text-gray-600 font-medium">Upcoming</span>
                  </div>
                </div>
              </div>

              {/* Enhanced Station Timeline */}
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-blue-900 mb-6 flex items-center">
                  <span className="text-3xl mr-3">🚉</span>
                  Station Timeline
                </h3>
                
                {/* Origin Station */}
                <div className="relative">
                  <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl p-6 border-2 border-green-300 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                          <span className="text-white text-xl font-bold">🏁</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-green-800 uppercase tracking-wide">Origin Station</p>
                          <p className="text-2xl font-bold text-green-900">{trackingData.train.origin}</p>
                        </div>
                      </div>
                      <div className="bg-green-500 text-white px-4 py-2 rounded-full font-bold">
                        ✅ Departed
                      </div>
                    </div>
                  </div>
                  {/* Connecting line */}
                  <div className="absolute left-6 top-20 w-0.5 h-8 bg-gradient-to-b from-green-400 to-blue-400"></div>
                </div>

                {/* Intermediate Stations */}
                {[1, 2, 3, 4, 5, 6].map((num) => {
                  const stop = trackingData.route[`stop${num}`];
                  if (!stop) return null;
                  
                  const isCurrent = stop === trackingData.realtime.currentPosition;
                  const isPassed = num < trackingData.route.completedStations - 1;
                  const isUpcoming = num >= trackingData.route.completedStations;
                  
                  return (
                    <div key={num} className="relative">
                      <div className={`rounded-xl p-6 border-2 shadow-lg transition-all duration-500 ${
                        isCurrent
                          ? 'bg-gradient-to-r from-yellow-100 to-orange-100 border-yellow-400 animate-pulse transform scale-105'
                          : isPassed
                          ? 'bg-gradient-to-r from-blue-100 to-indigo-100 border-blue-300'
                          : 'bg-gradient-to-r from-gray-100 to-slate-100 border-gray-300'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg ${
                              isCurrent
                                ? 'bg-yellow-500 animate-pulse'
                                : isPassed
                                ? 'bg-blue-500'
                                : 'bg-gray-400'
                            }`}>
                              <span className="text-white text-xl font-bold">
                                {isCurrent ? '📍' : isPassed ? '✅' : '⏳'}
                              </span>
                            </div>
                            <div>
                              <p className={`text-sm font-semibold uppercase tracking-wide ${
                                isCurrent ? 'text-yellow-800' : isPassed ? 'text-blue-800' : 'text-gray-600'
                              }`}>
                                Station {num}
                              </p>
                              <p className={`text-2xl font-bold ${
                                isCurrent ? 'text-yellow-900' : isPassed ? 'text-blue-900' : 'text-gray-700'
                              }`}>
                                {stop}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {isCurrent && (
                              <div className="bg-yellow-500 text-white px-4 py-2 rounded-full font-bold animate-bounce">
                                🚂 CURRENT LOCATION
                              </div>
                            )}
                            {isPassed && (
                              <div className="bg-blue-500 text-white px-4 py-2 rounded-full font-bold">
                                ✅ Passed
                              </div>
                            )}
                            {isUpcoming && (
                              <div className="bg-gray-400 text-white px-4 py-2 rounded-full font-bold">
                                ⏳ Upcoming
                              </div>
                            )}
                            {isCurrent && (
                              <div className="text-sm text-yellow-700 font-medium">
                                Next: {trackingData.realtime.nextStation}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Additional info for current station */}
                        {isCurrent && (
                          <div className="mt-4 pt-4 border-t-2 border-yellow-300">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="bg-white rounded-lg p-3 shadow">
                                <p className="text-xs text-gray-600">Status</p>
                                <p className="font-bold text-yellow-800">{trackingData.realtime.status}</p>
                              </div>
                              <div className="bg-white rounded-lg p-3 shadow">
                                <p className="text-xs text-gray-600">Speed</p>
                                <p className="font-bold text-yellow-800">{trackingData.realtime.speed}</p>
                              </div>
                              <div className="bg-white rounded-lg p-3 shadow">
                                <p className="text-xs text-gray-600">ETA Next</p>
                                <p className="font-bold text-yellow-800">{trackingData.realtime.estimatedArrival}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Connecting line to next station */}
                      {num < 6 && trackingData.route[`stop${num + 1}`] && (
                        <div className={`absolute left-6 top-24 w-0.5 h-8 ${
                          num < trackingData.route.completedStations - 1
                            ? 'bg-gradient-to-b from-blue-400 to-blue-500'
                            : 'bg-gradient-to-b from-gray-300 to-gray-400'
                        }`}></div>
                      )}
                    </div>
                  );
                })}

                {/* Destination Station */}
                <div className="relative">
                  <div className="bg-gradient-to-r from-red-100 to-pink-100 rounded-xl p-6 border-2 border-red-300 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
                          <span className="text-white text-xl font-bold">🏆</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-red-800 uppercase tracking-wide">Final Destination</p>
                          <p className="text-2xl font-bold text-red-900">{trackingData.train.destination}</p>
                        </div>
                      </div>
                      <div className={`px-4 py-2 rounded-full font-bold ${
                        trackingData.route.completedStations === trackingData.route.totalStations
                          ? 'bg-red-500 text-white'
                          : 'bg-gray-400 text-white'
                      }`}>
                        {trackingData.route.completedStations === trackingData.route.totalStations ? '🎯 Arrived' : '⏳ Pending'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Journey Summary */}
              <div className="mt-8 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-xl p-6 border-2 border-indigo-300">
                <h4 className="text-xl font-bold text-indigo-900 mb-4 flex items-center">
                  <span className="text-2xl mr-2">📋</span>
                  Journey Summary
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg p-4 shadow">
                    <p className="text-sm text-gray-600">Distance Covered</p>
                    <p className="text-xl font-bold text-indigo-700">
                      {Math.round((trackingData.route.completedStations / trackingData.route.totalStations) * 100)}%
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow">
                    <p className="text-sm text-gray-600">Stations Passed</p>
                    <p className="text-xl font-bold text-green-700">
                      {trackingData.route.completedStations - 1}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow">
                    <p className="text-sm text-gray-600">Stations Remaining</p>
                    <p className="text-xl font-bold text-orange-700">
                      {trackingData.route.totalStations - trackingData.route.completedStations}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow">
                    <p className="text-sm text-gray-600">Current Delay</p>
                    <p className={`text-xl font-bold ${getDelayColor(trackingData.realtime.delay).includes('green') ? 'text-green-700' : 'text-red-700'}`}>
                      {trackingData.realtime.delay}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Info Banner */}
            <div className="bg-blue-100 border-l-4 border-blue-600 rounded-lg p-6">
              <div className="flex items-start">
                <FaExclamationTriangle className="text-blue-600 text-2xl mr-4 mt-1" />
                <div>
                  <h3 className="text-lg font-bold text-blue-900 mb-2">Real-Time Tracking Information</h3>
                  <p className="text-blue-800">
                    This is a simulated real-time tracking system. In production, this would connect to live Indian Railways APIs 
                    for actual train positions, delays, and status updates. Enable auto-refresh to see live updates every 30 seconds.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RealtimeTrainTracking;
