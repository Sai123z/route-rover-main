import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { FaUser, FaLock, FaArrowRight, FaUserShield } from 'react-icons/fa';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const Login = () => {
  const [loginType, setLoginType] = useState(null); // 'admin' or 'user'
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      setIsLoading(false);
      return;
    }

    try {
      if (loginType === 'admin') {
        // Admin login
        const response = await axios.post(
          'http://localhost:5000/api/admin/login',
          formData
        );
        
        if (response.data.success && response.data.token) {
          localStorage.setItem('adminToken', response.data.token);
          localStorage.setItem('admin', JSON.stringify(response.data.admin));
          toast.success('Admin login successful! Redirecting...');
          navigate('/admin-dashboard');
        }
      } else {
        // User login
        const response = await axios.post(
          `${API_BASE_URL}/login`,
          formData
        );
        
        if (response.data.token) {
          const success = await login(response.data.token);
          if (success) {
            toast.success('Login successful! Redirecting...');
            navigate('/dashboard');
          } else {
            toast.error('Failed to process login. Please try again.');
          }
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || 'Invalid credentials. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h2>
              <p className="text-gray-600">Choose your login type</p>
            </div>

            {/* Login Type Selection */}
            {!loginType && (
              <div className="space-y-4 mb-6">
                <button
                  type="button"
                  onClick={() => setLoginType('user')}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 border-2 border-blue-600 rounded-lg bg-white text-blue-600 hover:bg-blue-50 font-medium transition-all duration-200"
                >
                  <FaUser className="h-5 w-5" />
                  User Login
                </button>
                <button
                  type="button"
                  onClick={() => setLoginType('admin')}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 border-2 border-purple-600 rounded-lg bg-white text-purple-600 hover:bg-purple-50 font-medium transition-all duration-200"
                >
                  <FaUserShield className="h-5 w-5" />
                  Admin Login
                </button>
              </div>
            )}

            {/* Login Form */}
            {loginType && (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setLoginType(null)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    ← Back to selection
                  </button>
                  <span className="text-sm text-gray-500">
                    {loginType === 'admin' ? 'Admin Login' : 'User Login'}
                  </span>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaUser className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaLock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>

                {loginType === 'user' && (
                  <div className="flex items-center justify-end">
                    <div className="text-sm">
                      <Link
                        to="/signup"
                        className="font-medium text-blue-600 hover:text-blue-500"
                      >
                        Don't have an account? Sign up
                      </Link>
                    </div>
                  </div>
                )}
                

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <FaArrowRight className="ml-2" />
                    </>
                  )}
                </button>
              </div>
            </form>
            </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;