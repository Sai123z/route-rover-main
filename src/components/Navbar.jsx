import { useState, useEffect } from "react";
import "./Navbar.css";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { FaUser, FaSignOutAlt, FaTrain } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";
import AINotificationBell from "./AINotificationBell";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [forceUpdate, setForceUpdate] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  
  // Simple admin check - recalculated on every render
  const adminToken = localStorage.getItem('adminToken');
  const adminData = localStorage.getItem('admin');
  const isAdmin = !!(adminToken && adminData);
  const admin = adminData ? JSON.parse(adminData) : null;

  // Reset menu states when route changes
  useEffect(() => {
    setMenuOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  // Force update when localStorage changes
  useEffect(() => {
    const handleStorageChange = () => {
      console.log('🔄 Storage changed, forcing navbar update');
      setForceUpdate(prev => prev + 1);
    };

    // Check for admin state changes every 500ms
    const interval = setInterval(() => {
      const currentAdminToken = localStorage.getItem('adminToken');
      const currentAdminData = localStorage.getItem('admin');
      const currentIsAdmin = !!(currentAdminToken && currentAdminData);
      
      if (currentIsAdmin !== isAdmin) {
        console.log('🔄 Admin state changed, forcing update');
        setForceUpdate(prev => prev + 1);
      }
    }, 500);

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('adminLogout', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('adminLogout', handleStorageChange);
      clearInterval(interval);
    };
  }, [isAdmin]);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      setScrolled(isScrolled);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    if (isAdmin) {
      // Admin logout
      console.log('🚪 Admin logging out...');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('admin');
      localStorage.removeItem('authToken');
      
      // Close any open menus
      setIsProfileOpen(false);
      setMenuOpen(false);
      
      // Dispatch custom event to trigger navbar update
      window.dispatchEvent(new Event('adminLogout'));
      
      // Force component update
      setForceUpdate(prev => prev + 1);
      
      toast.success("Admin logged out successfully");
      
      // Navigate to home page
      navigate("/");
      
      // Force page reload as backup if navbar doesn't update
      setTimeout(() => {
        const currentAdminToken = localStorage.getItem('adminToken');
        if (currentAdminToken) {
          console.log('⚠️ Admin token still exists, forcing page reload');
          window.location.reload();
        }
      }, 1000);
    } else {
      // Regular user logout
      logout();
      
      // Close any open menus
      setIsProfileOpen(false);
      setMenuOpen(false);
      
      toast.success("Successfully logged out");
      navigate("/");
    }
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  // Debug logging
  console.log('🔍 Navbar render:', {
    isAdmin,
    adminToken: !!adminToken,
    adminData: !!adminData,
    user: !!user,
    forceUpdate,
    pathname: location.pathname
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.profile-menu') && !e.target.closest('.profile-button')) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { to: "/find-train", label: "Find Train"/*, icon: "🔍"*/ },
    { to: "/realtime-tracking", label: "Live Tracking"/*, icon: "🔴"*/ },
    { to: "/ai-assistant", label: "AI Assistant"/*, icon: "🤖"*/ },
    { to: "/reservation", label: "Reservation"/*, icon: "🎫"*/ },
    { to: "/station", label: "Station"/*, icon: "🚉"*/ },
    { to: "/contact", label: "Contact"/*, icon: "📞"*/ }
  ];

  // Admin-specific navigation items
  const adminNavItems = [
    { to: "/admin-dashboard", label: "Dashboard"/*, icon: "📊"*/ },
    { to: "/admin-users", label: "Users"/*, icon: "👥"*/ },
    { to: "/admin-trains", label: "Trains"/*, icon: "🚂"*/ },
    { to: "/admin-manage-trains", label: "Manage Trains"/*, icon: "⚙️"*/ },
    { to: "/admin-bookings", label: "Bookings"/*, icon: "🎫"*/ },
    { to: "/admin-add-train", label: "Add Train"/*, icon: "➕"*/ }
  ];

  // Use admin nav items if admin is logged in, otherwise use regular nav items
  const currentNavItems = isAdmin ? adminNavItems : navItems;

  return (
    <nav key={`navbar-${isAdmin ? 'admin' : 'user'}-${forceUpdate}`} className={`modern-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        {/* Logo Section */}
        <div className="navbar-brand">
          <Link to="/" className="brand-link">
            <div className="logo-container">
              <div className="logo-icon">
                <FaTrain className="train-icon" />
              </div>
              <div className="brand-text">
                <span className="brand-name">RouteRover</span>
                <span className="brand-tagline">Smart Railway</span>
              </div>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="desktop-nav">
          <div className="nav-links">
            {currentNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => 
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-text">{item.label}</span>
              </NavLink>
            ))}
            {(user || isAdmin) && !isAdmin && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => 
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                {/* <span className="nav-icon">📊</span> */}
                <span className="nav-text">Dashboard</span>
              </NavLink>
            )}
          </div>

          {/* User Section */}
          <div className="user-section">
            {/* AI Notification Bell - Always visible */}
            <AINotificationBell />
            
            {(user || isAdmin) ? (
              <div className="user-menu">
                <div className="profile-dropdown">
                  <button
                    onClick={toggleProfile}
                    className="profile-button"
                  >
                    <div className="profile-avatar">
                      <FaUser />
                    </div>
                    <div className="profile-info">
                      <span className="profile-name">
                        {isAdmin 
                          ? (admin?.username || admin?.email || 'Admin')
                          : (user?.name || user?.email?.split('@')[0])
                        }
                      </span>
                      <span className="profile-role">
                        {isAdmin ? 'Admin' : 'User'}
                      </span>
                    </div>
                    <div className={`dropdown-arrow ${isProfileOpen ? 'open' : ''}`}>
                      ▼
                    </div>
                  </button>

                  {isProfileOpen && (
                    <div className="profile-menu">
                      <div className="profile-header">
                        <div className="profile-avatar-large">
                          <FaUser />
                        </div>
                        <div className="profile-details">
                          <p className="profile-name-large">
                            {isAdmin 
                              ? (admin?.username || admin?.email || 'Admin')
                              : (user?.name || 'User')
                            }
                          </p>
                          <p className="profile-email">
                            {isAdmin 
                              ? (admin?.email || 'admin@routerover.com')
                              : user?.email
                            }
                          </p>
                        </div>
                      </div>
                      <div className="profile-actions">
                        <button
                          onClick={handleLogout}
                          className="logout-button"
                        >
                          <FaSignOutAlt />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Link to="/login" className="login-button">
                <span className="login-icon">👤</span>
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          className={`mobile-menu-button ${menuOpen ? 'open' : ''}`}
          onClick={toggleMenu}
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className={`mobile-nav ${menuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-content">
          {/* Mobile AI Notification Bell - Always visible */}
          <div className="mobile-notification-section">
            <AINotificationBell />
          </div>

          <div className="mobile-nav-links">
            {currentNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => 
                  `mobile-nav-link ${isActive ? 'active' : ''}`
                }
                onClick={() => setMenuOpen(false)}
              >
                <span className="mobile-nav-icon">{item.icon}</span>
                <span className="mobile-nav-text">{item.label}</span>
              </NavLink>
            ))}
            {(user || isAdmin) && !isAdmin && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => 
                  `mobile-nav-link ${isActive ? 'active' : ''}`
                }
                onClick={() => setMenuOpen(false)}
              >
                {/*<span className="mobile-nav-icon">📊</span>*/}
                <span className="mobile-nav-text">Dashboard</span>
              </NavLink>
            )}
          </div>

          {/* Mobile User Section */}
          <div className="mobile-user-section">
            {(user || isAdmin) ? (
              <>
                <div className="mobile-user-info">
                  <div className="mobile-user-avatar">
                    <FaUser />
                  </div>
                  <div className="mobile-user-details">
                    <p className="mobile-user-name">
                      {isAdmin 
                        ? (admin?.username || admin?.email || 'Admin')
                        : (user?.name || 'User')
                      }
                    </p>
                    <p className="mobile-user-email">
                      {isAdmin 
                        ? (admin?.email || 'admin@routerover.com')
                        : user?.email
                      }
                    </p>
                    <p className="mobile-user-role">
                      {isAdmin ? 'Administrator' : 'User'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="mobile-logout-button"
                >
                  <FaSignOutAlt />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="mobile-login-button"
                onClick={() => setMenuOpen(false)}
              >
                <span>👤</span>
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <div 
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        ></div>
      )}
    </nav>
  );
};

export default Navbar;
