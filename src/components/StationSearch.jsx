import React, { useState } from "react";

const StationSearch = ({ onSearch }) => {
  const [searchText, setSearchText] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (searchText.trim()) {
      setIsSearching(true);
      try {
        await onSearch(searchText.trim());
      } finally {
        setIsSearching(false);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleClear = () => {
    setSearchText("");
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="relative">
        <div className="flex gap-4 items-center">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search for a station by name, code, or city..."
              value={searchText}
              className="w-full border-2 border-emerald-300 rounded-xl px-6 py-4 text-lg focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200 transition-all duration-300 pr-12"
              onChange={(e) => setSearchText(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            
            {/* Search Icon */}
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            {/* Clear Button */}
            {searchText && (
              <button
                onClick={handleClear}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          
          <button 
            className={`bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-xl text-white px-8 py-4 text-lg font-bold transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 ${
              isSearching ? 'animate-pulse' : ''
            }`}
            onClick={handleSearch}
            disabled={!searchText.trim() || isSearching}
          >
            {isSearching ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Searching...
              </>
            ) : (
              <>
                <span className="text-xl">🔍</span>
                Search Station
              </>
            )}
          </button>
        </div>
        
        {/* Search Suggestions */}
        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          <p className="text-sm text-gray-600 w-full text-center mb-2">Quick search suggestions:</p>
          {['CSMT', 'NDLS', 'BGP', 'MAS', 'TPTY', 'Mumbai', 'Delhi', 'Belagavi', 'Chennai'].map(suggestion => (
            <button
              key={suggestion}
              onClick={() => {
                setSearchText(suggestion);
                onSearch(suggestion);
              }}
              className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-3 py-1 rounded-full text-sm font-medium transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
      
      {/* Search Tips */}
      <div className="mt-6 bg-blue-50 rounded-lg p-4 border-l-4 border-blue-400">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-blue-400 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="text-sm font-semibold text-blue-800 mb-1">Search Tips</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Use station codes (e.g., CSMT, NDLS, BGP) for exact matches</li>
              <li>• Search by city names (e.g., Mumbai, Delhi, Belagavi)</li>
              <li>• Try partial station names (e.g., "Central", "Junction")</li>
              <li>• Search is case-insensitive and supports partial matches</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StationSearch;
