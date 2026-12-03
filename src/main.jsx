import React from "react";
import { BrowserRouter } from "react-router-dom";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";
import App from "./App.jsx";
import "./index.css";
import { AuthProvider } from './context/AuthContext';

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <App />
          <Toaster 
            position="top-center"
            toastOptions={{
              success: {
                duration: 3000,
                style: {
                  background: '#10B981',
                  color: '#fff',
                  fontWeight: 500,
                  borderRadius: '8px',
                  padding: '12px 20px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#10B981',
                }
              },
              error: {
                duration: 4000,
                style: {
                  background: '#EF4444',
                  color: '#fff',
                  fontWeight: 500,
                  borderRadius: '8px',
                  padding: '12px 20px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#EF4444',
                }
              },
              loading: {
                style: {
                  background: '#3B82F6',
                  color: '#fff',
                  fontWeight: 500,
                  borderRadius: '8px',
                  padding: '12px 20px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#3B82F6',
                }
              }
            }}
          />
        </div>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
