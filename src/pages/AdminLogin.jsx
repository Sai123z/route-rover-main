import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  // Auto-fill with default admin credentials
  const fillDefaultCredentials = () => {
    setFormData({
      email: "admin@routerover.com",
      password: "admin123"
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const response = await axios.post(
        "http://localhost:5000/api/admin/login",
        formData
      );
      
      if (response.data.success && response.data.token) {
        // Store admin token in localStorage
        localStorage.setItem('adminToken', response.data.token);
        localStorage.setItem('admin', JSON.stringify(response.data.admin));
        
        // Also store in regular token for context (we'll update context to handle admin)
        login(response.data.token);
        
        // Show success message
        alert("Admin login successful! Redirecting to admin dashboard...");
        
        // Redirect to admin dashboard
        navigate('/admin-dashboard');
      } else {
        setError("Invalid admin credentials. Please check your email and password.");
      }
    } catch (error) {
      console.error("Admin login error:", error);
      const errorMessage = error.response?.data?.message || "Admin login failed. Please check your credentials.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (error) setError(""); // Clear error when user starts typing
  };

  return (
    <div className="w-full h-full py-16 work bg-white">
      <div className="bg-grey-lighter h-fit flex flex-col">
        <div className="container max-w-sm mx-auto flex-1 flex flex-col items-center justify-center px-2">
          <div className="bg-white px-6 py-8 rounded border border-black shadow-md text-black w-full">
            <h1 className="mb-8 text-4xl text-center cardo">Admin Login</h1>
            
            {/* Default Credentials Helper */}
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
              {/* <p className="text-sm text-blue-800 mb-2">
                <strong>Default Admin Credentials:</strong>
              </p>
              <p className="text-xs text-blue-600 mb-2">
                Email: admin@routerover.com<br/>
                Password: admin123
              </p> */}
              <button
                type="button"
                onClick={fillDefaultCredentials}
                className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
              >
                Auto-fill Credentials
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <input
                type="email"
                className="block border border-grey-light w-full p-3 rounded mb-4"
                name="email"
                placeholder="Email (required)"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
              <input
                type="password"
                className="block border border-grey-light w-full p-3 rounded mb-4"
                name="password"
                placeholder="Password (required)"
                value={formData.password}
                onChange={handleInputChange}
                required
              />

              <button
                type="submit"
                disabled={loading}
                className={`w-full text-center py-3 rounded text-white focus:outline-none my-1 ${
                  loading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-black hover:bg-green-dark'
                }`}
              >
                {loading ? 'Logging in...' : 'Log In'}
              </button>
            </form>

            <div className="mt-4 text-center">
              <Link to="/" className="text-blue-600 hover:text-blue-800 text-sm">
                ← Back to Home
              </Link>
            </div>

            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-xs text-yellow-800">
                <strong>Note:</strong> This is the admin login page. Regular users should use the main login page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

