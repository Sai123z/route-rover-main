import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const Contact = () => {
  const { user: currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [helpline, setHelpline] = useState("");
  const [queryMessage, setQueryMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
    fetchHelpline(option);
    setIsOpen(false);
  };

  const fetchHelpline = (selectedOption) => {
    const encodedOption = encodeURIComponent(selectedOption);
    fetch(`http://localhost:5000/get_helpline/${encodedOption}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch helpline');
        }
        return response.json();
      })
      .then((data) => {
        setHelpline(data.helpline || '+91-1800-123-4574');
      })
      .catch((error) => {
        console.error("Error fetching helpline:", error);
        setHelpline('+91-1800-123-4574');
      });
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  const handleSubmitQuery = async () => {
    if (!queryMessage.trim() || !selectedOption || !currentUser) return;
    
    setSubmitting(true);
    try {
      // Get username from user object - it could be in different formats
      const username = currentUser.username || 
                      currentUser.name || 
                      currentUser.email?.split('@')[0] || 
                      'User';
      const email = currentUser.email || currentUser.userId || '';

      const response = await fetch('http://localhost:5000/api/queries/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query_type: selectedOption,
          message: queryMessage,
          username: username,
          email: email,
          user_id: currentUser.userId || currentUser.id || null
        })
      });

      if (response.ok) {
        setSubmitted(true);
        setQueryMessage("");
        setTimeout(() => setSubmitted(false), 5000);
      }
    } catch (error) {
      console.error('Error submitting query:', error);
      alert('Failed to submit query. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchDropdownOptions = () => {
    fetch("http://localhost:5000/dropdown_options")
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch options');
        }
        return response.json();
      })
      .then((data) => {
        if (data && Array.isArray(data.options)) {
          setOptions(data.options);
        } else if (Array.isArray(data)) {
          setOptions(data);
        } else {
          setOptions([
            'Ticket Booking',
            'Cancellation',
            'Refund',
            'Train Schedule',
            'Station Information',
            'Lost and Found',
            'Complaint',
            'General Inquiry'
          ]);
        }
      })
      .catch((error) => {
        console.error("Error fetching dropdown options:", error);
        setOptions([
          'Ticket Booking',
          'Cancellation',
          'Refund',
          'Train Schedule',
          'Station Information',
          'Lost and Found',
          'Complaint',
          'General Inquiry'
        ]);
      });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8">
      <div className="w-11/12 max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-10 mb-8 shadow-2xl">
          <h1 className="text-5xl cardo mb-4 font-bold">Queries Forum</h1>
          <div className="text-xl work mt-4 opacity-95">
            Hello <span className="font-bold text-yellow-300">{currentUser?.name || currentUser?.email?.split('@')[0] || currentUser?.[1] || 'User'}</span>, please
            contact the helpline number by selecting the query type from the dropdown below.
          </div>
        </div>
        
        {/* Dropdown Section */}
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8 border border-gray-200">
          <div className="relative inline-block text-left w-full max-w-md mx-auto">
            <button
              id="dropdownDefaultButton"
              onClick={toggleDropdown}
              className="text-white work bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-xl px-12 py-4 text-center inline-flex items-center justify-between w-full shadow-lg transition-all transform hover:scale-105"
              type="button"
            >
              {selectedOption ? selectedOption : "Choose Query"}
              <svg
                className="w-5 h-5 ms-3"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 10 6"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m1 1 4 4 4-4"
                />
              </svg>
            </button>

            {/* Dropdown menu */}
            {isOpen && (
              <div className="z-10 absolute left-0 mt-2 bg-white w-full divide-y divide-gray-100 rounded-lg shadow-2xl border-2 border-blue-200">
                <ul className="py-2 text-md px-auto w-full text-black">
                  {(Array.isArray(options) ? options : []).map((option, index) => (
                    <li key={index}>
                      <a
                        href="#"
                        onClick={() => handleOptionSelect(option)}
                        className="block cardo px-0 py-3 w-full text-center border-b border-gray-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 font-medium transition-all"
                      >
                        {option}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Display helpline */}
          {selectedOption && (
            <div className="mt-8 space-y-4">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg p-6 shadow-xl">
                <p className="text-2xl cardo font-bold">
                  Helpline: <span className="text-yellow-300">{helpline || 'Loading...'}</span>
                </p>
              </div>
              
              {/* Query Submission Form */}
              {currentUser && (
                <div className="bg-white rounded-lg p-6 border-2 border-blue-300 shadow-xl">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Submit Your Query</h3>
                  <textarea
                    value={queryMessage}
                    onChange={(e) => setQueryMessage(e.target.value)}
                    placeholder="Describe your query or complaint here..."
                    className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
                    rows="4"
                  />
                  <button
                    onClick={handleSubmitQuery}
                    disabled={!queryMessage.trim() || submitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {submitting ? 'Submitting...' : 'Submit Query'}
                  </button>
                  {submitted && (
                    <p className="mt-4 text-green-600 font-medium">Query submitted successfully!</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Contact Details Section */}
        <div className="mt-12 border-t-4 border-indigo-300 pt-10">
          <h2 className="text-4xl cardo mb-8 text-indigo-800 font-bold">Contact Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8 border-2 border-blue-300 shadow-xl transform hover:scale-105 transition-transform">
              <h3 className="text-2xl font-bold text-blue-900 mb-4 flex items-center gap-3">
                <span className="text-3xl">📞</span> Phone Support
              </h3>
              <p className="text-lg text-gray-700 mb-3">
                <span className="font-semibold text-blue-900">Helpline:</span><br />
                <span className="text-blue-700 text-xl font-bold">+91-1800-123-4567</span>
              </p>
              <p className="text-lg text-gray-700 mb-3">
                <span className="font-semibold text-blue-900">Customer Care:</span><br />
                <span className="text-blue-700 text-xl font-bold">+91-1800-123-4568</span>
              </p>
              <p className="text-sm text-gray-600 mt-4 font-medium bg-blue-200 rounded px-3 py-1 inline-block">Available 24/7</p>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-8 border-2 border-green-300 shadow-xl transform hover:scale-105 transition-transform">
              <h3 className="text-2xl font-bold text-green-900 mb-4 flex items-center gap-3">
                <span className="text-3xl">✉️</span> Email Support
              </h3>
              <p className="text-lg text-gray-700 mb-3">
                <span className="font-semibold text-green-900">General:</span><br />
                <span className="text-green-700 text-lg font-bold">support@routerover.com</span>
              </p>
              <p className="text-lg text-gray-700 mb-3">
                <span className="font-semibold text-green-900">Bookings:</span><br />
                <span className="text-green-700 text-lg font-bold">bookings@routerover.com</span>
              </p>
              <p className="text-sm text-gray-600 mt-4 font-medium bg-green-200 rounded px-3 py-1 inline-block">Response within 24 hours</p>
            </div>
          </div>
          
          <div className="mt-8 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-8 max-w-4xl mx-auto border-2 border-purple-300 shadow-xl">
            <h3 className="text-2xl font-bold text-purple-900 mb-4 flex items-center gap-3">
              <span className="text-3xl">📍</span> Office Address
            </h3>
            <p className="text-lg text-gray-700 leading-relaxed">
              <span className="font-bold text-purple-900 text-xl">RouteRover Railway Services</span><br />
              <span className="text-gray-600">123 Railway Station Road,<br />
              New Delhi - 110001, India</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
