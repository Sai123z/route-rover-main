import React, { useState } from "react";
import "./Navbar.css";
import { Link, NavLink, useNavigate } from "react-router-dom";

function AdminNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem('admin') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    localStorage.removeItem('authToken');
    navigate('/admin-login');
  };

  return (
    <nav className="work bg-gray-700">
      <div className=" flex items-center justify-center gap-0 px-2">
        <img className="w-fit h-14" src="./locomotive.webp" alt="logo" />
        <Link to="/" className="title poppins">
          RouteRover
        </Link>
      </div>
      <div className="menu" onClick={() => setMenuOpen(!menuOpen)}>
        <span></span>
        <span></span>
        <span></span>
      </div>
      <ul className={menuOpen ? "open" : ""}>
        <li>
          <NavLink to="/admin-dashboard">Dashboard</NavLink>
        </li>
        <li>
          <NavLink to="/admin-users">Users</NavLink>
        </li>
        <li>
          <NavLink to="/admin-trains">Trains</NavLink>
        </li>
        <li>
          <NavLink to="/admin-manage-trains">Manage Trains</NavLink>
        </li>
        <li>
          <NavLink to="/admin-bookings">Bookings</NavLink>
        </li>
        <li>
          <NavLink to="/admin-add-train">Add Train</NavLink>
        </li>
        <li>
          <NavLink to="/admin-train-schedule">Train Scheduler</NavLink>
        </li>
        {admin && (
          <div className="flex justify-center items-center flex-col mx-2">
            <h3 className="text-center justify-center text-white">Hi </h3>
            <p className="text-white font-medium">{admin.username || admin.email}</p>
          </div>
        )}
        {admin && (
          <button
            onClick={handleLogout}
            className="bg-gray-900 rounded-lg py-2 mx-2 px-4 text-white hover:bg-gray-800"
          >
            Log Out
          </button>
        )}
      </ul>
    </nav>
  );
}

export default AdminNavbar;
