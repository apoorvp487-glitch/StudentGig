import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/authSlice';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { getSocket, initiateSocketConnection, disconnectSocket } from '../../services/socket';
import api from '../../services/api';
import { 
  Menu, X, Bell, Sun, Moon, Briefcase, MessageSquare, LogOut, User, 
  CreditCard, DollarSign, BarChart3, Settings, ShieldAlert, Award
} from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  
  const { userInfo } = useSelector((state) => state.auth);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
      setUnreadCount(data.filter((n) => !n.read).length);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    if (userInfo) {
      fetchNotifications();
      
      // Setup Socket Connection
      const socket = getSocket() || initiateSocketConnection(userInfo._id);

      socket.on('notification received', (newNotif) => {
        setNotifications((prev) => [newNotif, ...prev]);
        setUnreadCount((c) => c + 1);
        addToast(newNotif.message, 'info');
      });

      return () => {
        if (socket) {
          socket.off('notification received');
        }
      };
    } else {
      disconnectSocket();
    }
  }, [userInfo]);

  const handleLogout = () => {
    dispatch(logout());
    disconnectSocket();
    addToast('Logged out successfully', 'success');
    navigate('/login');
  };

  const markAsRead = async (id, link) => {
    try {
      await api.put(`/notifications/${id}`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
      setNotifDropdownOpen(false);
      if (link) navigate(link);
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      addToast('All notifications marked as read', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const isActive = (path) => location.pathname === path;

  const renderNavLinks = () => {
    if (!userInfo) {
      return (
        <Link to="/marketplace" className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/marketplace') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500 dark:hover:text-primary-400'}`}>
          Find Work
        </Link>
      );
    }

    if (userInfo.role === 'freelancer') {
      return (
        <>
          <Link to="/marketplace" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/marketplace') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Browse Gigs
          </Link>
          <Link to="/dashboard" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/dashboard') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Dashboard
          </Link>
          <Link to="/chats" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/chats') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Messages
          </Link>
        </>
      );
    }

    if (userInfo.role === 'client') {
      return (
        <>
          <Link to="/marketplace" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/marketplace') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Browse Freelancers
          </Link>
          <Link to="/dashboard" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/dashboard') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Client Portal
          </Link>
          <Link to="/chats" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/chats') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Chats
          </Link>
        </>
      );
    }

    if (userInfo.role === 'admin') {
      return (
        <>
          <Link to="/admin" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/admin') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Admin panel
          </Link>
          <Link to="/marketplace" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/marketplace') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Gigs Feed
          </Link>
          <Link to="/chats" className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/chats') ? 'bg-primary-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:text-primary-500'}`}>
            Chats
          </Link>
        </>
      );
    }
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200/55 dark:border-slate-800/55 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-2xl font-black text-slate-850 dark:text-white group">
              <div className="p-2 bg-gradient-to-tr from-emerald-500 to-emerald-400 text-white rounded-xl shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
                <Briefcase className="h-6 w-6" />
              </div>
              <span className="bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent tracking-tight font-extrabold">
                Student<span className="text-emerald-500 dark:text-emerald-400">Gig</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            {renderNavLinks()}
          </div>

          {/* Actions Menu */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 hover:text-primary-500 dark:text-slate-400 dark:hover:text-primary-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {userInfo && (
              <>
                {/* Notification Dropdown */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setProfileDropdownOpen(false);
                    }}
                    className="relative p-2 text-slate-500 hover:text-primary-500 dark:text-slate-400 dark:hover:text-primary-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900 animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl shadow-2xl py-2 z-50 overflow-hidden animate-[fadeIn_0.15s_ease-out]">
                      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-darkBorder">
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllRead}
                            className="text-xs font-semibold text-primary-500 hover:text-primary-600 transition-colors"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n._id}
                              onClick={() => markAsRead(n._id, n.link)}
                              className={`px-4 py-3 border-b border-slate-55 dark:border-darkBorder/60 last:border-0 cursor-pointer flex flex-col gap-1 transition-colors ${
                                !n.read ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                              }`}
                            >
                              <p className="text-xs font-medium text-slate-850 dark:text-slate-200 leading-tight">
                                {n.message}
                              </p>
                              <span className="text-[9px] text-slate-400 dark:text-slate-500">
                                {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(!profileDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-transparent hover:border-slate-200 dark:hover:border-darkBorder"
                  >
                    <img
                      src={userInfo.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                      alt={userInfo.name}
                      className="h-8 w-8 rounded-xl object-cover ring-2 ring-primary-500/20"
                    />
                    <span className="hidden sm:inline text-xs font-bold text-slate-700 dark:text-slate-200 truncate max-w-[100px]">
                      {userInfo.name.split(' ')[0]}
                    </span>
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-2xl shadow-2xl py-2 z-50 overflow-hidden animate-[fadeIn_0.15s_ease-out]">
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-darkBorder">
                        <p className="text-xs text-slate-450 dark:text-slate-500">Signed in as</p>
                        <p className="text-sm font-bold text-slate-750 dark:text-slate-200 truncate">{userInfo.name}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase bg-primary-100 text-primary-700 dark:bg-primary-950 dark:text-primary-300 rounded-md">
                          {userInfo.role}
                        </span>
                      </div>

                      <Link
                        to={`/profile/${userInfo._id}`}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-primary-550 transition-colors"
                      >
                        <User className="h-4 w-4" />
                        My Profile
                      </Link>

                      {userInfo.role === 'client' && (
                        <Link
                          to="/create-project"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-primary-550 transition-colors"
                        >
                          <Briefcase className="h-4 w-4" />
                          Post a Gig
                        </Link>
                      )}

                      <div className="border-t border-slate-150 dark:border-darkBorder/60 my-1"></div>

                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {!userInfo && (
              <div className="hidden sm:flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-primary-500 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold bg-primary-500 hover:bg-primary-600 text-white rounded-xl shadow-lg shadow-primary-500/25 transition-all hover:scale-[1.02]"
                >
                  Join
                </Link>
              </div>
            )}

            {/* Mobile Menu Icon */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-500 hover:text-primary-500 dark:text-slate-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-darkBorder px-4 pt-2 pb-4 space-y-2 bg-white dark:bg-darkBg">
          {renderNavLinks()}
          {!userInfo && (
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-sm font-semibold border border-slate-200 dark:border-darkBorder rounded-xl text-slate-700 dark:text-slate-300"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-sm font-semibold bg-primary-500 text-white rounded-xl shadow-md"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
