import React, { Component } from "react";
import TrainTable from "../components/TrainTable";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { toast } from "react-hot-toast";
import Loader from "../components/Loader";

class FindTrain extends Component {
  constructor(props) {
    super(props);
    this.state = {
      searchOption: "SEARCH by station",
      from: "",
      to: "",
      name: "",
      number: "",
      trains: [],
      isLoading: false,
      error: null,
    };
  }

  handleOptionChange = (event) => {
    this.setState({ searchOption: event.target.value });
  };

  handleInputChange = (event) => {
    const { name, value } = event.target;
    this.setState({ 
      [name]: value,
      error: null // Clear any previous errors when input changes
    });
  };

  handleReset = () => {
    this.setState({
      searchOption: "SEARCH by station",
      from: "",
      to: "",
      name: "",
      number: "",
      trains: [],
      error: null
    });
  };

  handleSubmit = async (event) => {
    event.preventDefault();
    const { searchOption, from, to, name, number } = this.state;
    
    // Validate inputs based on search option
    if (searchOption === "SEARCH by station" && (!from || !to)) {
      this.setState({ 
        error: 'Please enter both source and destination stations',
        trains: []
      });
      return;
    }
    
    if (searchOption === "SEARCH by name" && !name) {
      this.setState({ 
        error: 'Please enter a train name',
        trains: []
      });
      return;
    }
    
    if (searchOption === "SEARCH by number" && !number) {
      this.setState({ 
        error: 'Please enter a train number',
        trains: []
      });
      return;
    }

    this.setState({ isLoading: true, error: null });

    try {
      let params = { searchOption };
      
      // Add parameters based on search option
      if (searchOption === "SEARCH by station") {
        params.from = from;
        params.to = to;
      } else if (searchOption === "SEARCH by name") {
        params.name = name;
      } else if (searchOption === "SEARCH by number") {
        params.number = number;
      }

      // Log the request URL for debugging
      console.log('Making request to:', `${API_BASE_URL}/trains`, 'with params:', params);
      
      const response = await axios.get(`${API_BASE_URL}/trains`, { 
        params,
        headers: {
          'Accept': 'application/json',
          'Cache-Control': 'no-cache'
        },
        withCredentials: true
      });
      
      console.log('Received response:', response);
      
      if (response.data && response.data.success) {
        const trainData = response.data.data || [];
        console.log('Train data received:', trainData);
        
        this.setState({ 
          trains: trainData,
          error: null
        }, () => {
          if (trainData.length === 0) {
            toast('No trains found matching your criteria', { icon: 'ℹ️' });
          } else {
            toast.success(`Found ${trainData.length} train(s)`);
          }
        });
      } else {
        const errorMsg = response.data?.message || 'Failed to fetch trains';
        console.error('API Error:', errorMsg);
        this.setState({ 
          error: errorMsg,
          trains: []
        });
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('Error fetching trains:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          params: error.config?.params
        }
      });
      
      let errorMessage = 'Failed to fetch train data. Please try again.';
      
      if (error.response) {
        // Server responded with error status
        errorMessage = error.response.data?.message || 
                      `Server responded with status ${error.response.status}`;
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'No response from server. Please check your connection.';
      }
      
      this.setState({ 
        error: errorMessage,
        trains: []
      });
      
      toast.error(errorMessage);
    } finally {
      this.setState({ isLoading: false });
    }
  };

  renderSearchForm() {
    const { searchOption, from, to, name, number, isLoading } = this.state;
    
    return (
      <form
        onSubmit={this.handleSubmit}
        className="flex flex-wrap justify-center"
      >
        <div className="w-full px-6 md:px-12 lg:px-20 py-12 mt-6 raleway border-2 border-blue-300 rounded-2xl bg-gradient-to-br from-white via-blue-50 to-indigo-100 shadow-2xl backdrop-blur-sm">
          {/* Enhanced Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">🔍</span>
              </div>
              <h2 className="text-3xl font-bold text-gray-800">Search Trains</h2>
            </div>
            <p className="text-gray-600 text-lg">Find the perfect train for your journey</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="w-full">
              <label className="block text-gray-800 text-lg font-bold mb-4 text-left flex items-center gap-2">
                <span className="text-xl">🎯</span>
                Search Method
              </label>
              <select
                name="searchOption"
                value={searchOption}
                onChange={this.handleOptionChange}
                className="w-full bg-white border-2 border-blue-300 text-gray-800 py-4 px-6 pr-10 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500 transition-all duration-300 text-lg font-medium shadow-lg hover:shadow-xl"
              >
                <option value="SEARCH by station">🚉 Search by Station Route</option>
                <option value="SEARCH by name">🚂 Search by Train Name</option>
                <option value="SEARCH by number">🔢 Search by Train Number</option>
              </select>
            </div>

            {searchOption === "SEARCH by station" && (
              <>
                <div className="w-full">
                  <label className="block text-gray-800 text-lg font-bold mb-4 text-left flex items-center gap-2">
                    <span className="text-xl">📍</span>
                    From Station
                  </label>
                  <input
                    type="text"
                    name="from"
                    value={from}
                    onChange={this.handleInputChange}
                    placeholder="Enter departure station (e.g., Delhi, Mumbai)"
                    className="w-full bg-white border-2 border-green-300 text-gray-800 py-4 px-6 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-200 focus:border-green-500 transition-all duration-300 text-lg shadow-lg hover:shadow-xl"
                  />
                </div>
                <div className="w-full">
                  <label className="block text-gray-800 text-lg font-bold mb-4 text-left flex items-center gap-2">
                    <span className="text-xl">🎯</span>
                    To Station
                  </label>
                  <input
                    type="text"
                    name="to"
                    value={to}
                    onChange={this.handleInputChange}
                    placeholder="Enter destination station (e.g., Chennai, Kolkata)"
                    className="w-full bg-white border-2 border-red-300 text-gray-800 py-4 px-6 rounded-xl focus:outline-none focus:ring-4 focus:ring-red-200 focus:border-red-500 transition-all duration-300 text-lg shadow-lg hover:shadow-xl"
                  />
                </div>
              </>
            )}

            {searchOption === "SEARCH by name" && (
              <div className="w-full">
                <label className="block text-gray-800 text-lg font-bold mb-4 text-left flex items-center gap-2">
                  <span className="text-xl">🚂</span>
                  Train Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={name}
                  onChange={this.handleInputChange}
                  placeholder="Enter train name (e.g., Rajdhani Express, Shatabdi)"
                  className="w-full bg-white border-2 border-purple-300 text-gray-800 py-4 px-6 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all duration-300 text-lg shadow-lg hover:shadow-xl"
                />
              </div>
            )}

            {searchOption === "SEARCH by number" && (
              <div className="w-full">
                <label className="block text-gray-800 text-lg font-bold mb-4 text-left flex items-center gap-2">
                  <span className="text-xl">🔢</span>
                  Train Number
                </label>
                <input
                  type="text"
                  name="number"
                  value={number}
                  onChange={this.handleInputChange}
                  placeholder="Enter train number (e.g., 12301, 12951)"
                  className="w-full bg-white border-2 border-orange-300 text-gray-800 py-4 px-6 rounded-xl focus:outline-none focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all duration-300 text-lg shadow-lg hover:shadow-xl"
                />
              </div>
            )}
          </div>

          {/* Enhanced Action Buttons */}
          <div className="flex flex-wrap justify-center gap-6 mt-12">
            <button
              type="submit"
              disabled={isLoading}
              className={`px-12 py-5 rounded-2xl font-bold text-white text-xl ${
                isLoading 
                  ? 'bg-gradient-to-r from-blue-400 to-indigo-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 transform hover:scale-105'
              } transition-all duration-300 shadow-2xl flex items-center gap-3 min-w-[200px] justify-center`}
            >
              {isLoading ? (
                <>
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Searching...
                </>
              ) : (
                <>
                  <span className="text-2xl">🔍</span>
                  Search Trains
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={this.handleReset}
              disabled={isLoading}
              className="px-12 py-5 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-500 hover:from-gray-400 hover:via-gray-500 hover:to-gray-600 text-gray-800 font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-2xl flex items-center gap-3 text-xl min-w-[200px] justify-center"
            >
              <span className="text-2xl">🔄</span>
              Reset Form
            </button>
          </div>

          {/* Search Tips */}
          <div className="mt-10 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border-2 border-yellow-200">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-lg">💡</span>
              </div>
              <div>
                <h4 className="text-lg font-bold text-yellow-800 mb-2">Search Tips</h4>
                <ul className="text-yellow-700 space-y-1 text-sm">
                  <li>• <strong>Station Search:</strong> Use city names or station codes (e.g., "Delhi" or "NDLS")</li>
                  <li>• <strong>Name Search:</strong> Try partial names like "Rajdhani" or "Express"</li>
                  <li>• <strong>Number Search:</strong> Enter the complete 5-digit train number</li>
                  <li>• <strong>Pro Tip:</strong> Search is case-insensitive and supports partial matches</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </form>
    );
  }

  renderResults() {
    const { trains, isLoading, error } = this.state;

    if (isLoading) {
      return (
        <div className="mt-12">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border-2 border-blue-200 shadow-xl">
            <Loader text="Finding trains..." />
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="mt-12">
          <div className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 rounded-2xl p-8 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">❌</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-red-800 mb-2">Search Error</h3>
                <p className="text-red-700 text-lg">{error}</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (trains.length === 0) {
      return (
        <div className="mt-12">
          <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl p-12 border-2 border-gray-200 shadow-xl text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">🚂</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">No Trains Found</h3>
            <p className="text-gray-600 text-lg mb-6">
              {this.state.searchOption === "SEARCH by station" 
                ? "No trains found between the selected stations. Try different station names or check spelling."
                : this.state.searchOption === "SEARCH by name"
                ? "No trains found with the given name. Try using partial names or different keywords."
                : "No train found with the given number. Please verify the train number and try again."}
            </p>
            <button
              onClick={this.handleReset}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all transform hover:scale-105 shadow-lg"
            >
              Try New Search
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="mt-12">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200 shadow-xl mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">✅</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-green-800">Search Results</h3>
              <p className="text-green-700">Found {trains.length} train{trains.length !== 1 ? 's' : ''} matching your criteria</p>
            </div>
          </div>
        </div>
        <TrainTable trains={trains} />
      </div>
    );
  }

  render() {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 via-purple-50 to-pink-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Enhanced Header */}
          <div className="text-center mb-12">
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 via-purple-600 to-pink-600 text-white rounded-3xl p-12 shadow-2xl mb-8 relative overflow-hidden">
              {/* Animated background elements */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-4 left-4 w-20 h-20 bg-white rounded-full animate-pulse"></div>
                <div className="absolute top-16 right-8 w-12 h-12 bg-white rounded-full animate-bounce"></div>
                <div className="absolute bottom-8 left-1/4 w-16 h-16 bg-white rounded-full animate-ping"></div>
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-center gap-4 mb-6">
                  <span className="text-8xl animate-pulse">🚂</span>
                  <div className="text-left">
                    <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold mb-4">
                      Find Your Train
                    </h1>
                    <p className="text-xl md:text-2xl opacity-95">
                      Search for trains by station, name, or number
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-center gap-8 text-lg opacity-90 mt-6">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
                    🚉 Station Routes
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></span>
                    🚂 Train Names
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></span>
                    🔢 Train Numbers
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {this.renderSearchForm()}
          {this.renderResults()}
        </div>
      </div>
    );
  }
}

export default FindTrain;
