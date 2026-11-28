import React, { useState, useEffect, useRef } from "react";
import { FaUserCircle, FaSignOutAlt, FaCog, FaBell, FaSun, FaMoon, FaPlus, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import axios from "axios";

const Header = ({ onLogout, isSidebarOpen, lightMode, toggleMode }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [user, setUser] = useState({ username: "User", position: "Employee" });
  const [notifications, setNotifications] = useState([]);
  const menuRef = useRef(null);
  const notifRef = useRef(null);

  // Fetch logged-in user info from JWT token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const username = payload.username || payload.fullName || "Unknown";
      const position = payload.role || payload.position || "Employee";
      setUser({ username, position });
    } catch (err) {
      console.error("Failed to parse token:", err);
    }
  }, []);

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(res.data);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${import.meta.env.VITE_API_URL}/notifications/read/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error("Failed to mark as read", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${import.meta.env.VITE_API_URL}/notifications/read-all`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error("Failed to mark all as read", error);
    }
  };

  const clearAllNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${import.meta.env.VITE_API_URL}/notifications/clear-all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications([]);
    } catch (error) {
      console.error("Failed to clear notifications", error);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    onLogout();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full flex items-center justify-between 
        px-4 sm:px-6 h-[72px] z-40
        transition-all duration-300 backdrop-blur-xl
        ${
          lightMode
            ? "bg-white/80 border-b border-slate-200 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)]"
            : "bg-[#0f172a]/95 border-b border-slate-800/60 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.5)]"
        }
        ${isSidebarOpen ? "md:pl-[272px]" : "md:pl-[96px]"}
      `}
    >
      {/* Left Section (Greeting) */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        {/* Generous Spacer to prevent overlap with Sidebar Hamburger (both mobile and desktop) */}
        <div className="w-12 sm:w-14 md:w-20 shrink-0"></div>
        
        {/* Mobile Greeting */}
        <div className="flex md:hidden flex-col min-w-0">
          <span className={`text-xs font-black truncate max-w-[130px] ${lightMode ? 'text-slate-800' : 'text-slate-100'}`}>
            Hi, {user.username.split(' ')[0]} 👋
          </span>
          <span className={`text-[9px] font-bold uppercase tracking-wider truncate ${lightMode ? 'text-blue-600' : 'text-blue-400'}`}>
            {user.position}
          </span>
        </div>

        {/* Desktop Greeting */}
        <div className="hidden md:flex flex-col animate-fade-in">
          <h2 className={`text-lg font-extrabold tracking-tight ${lightMode ? 'text-slate-800' : 'text-slate-100'}`}>
            {getGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-500">{user.username.split(' ')[0]}</span> 👋
          </h2>
          <p className={`text-[11px] font-semibold tracking-wide uppercase mt-0.5 ${lightMode ? 'text-slate-500' : 'text-slate-400'}`}>
            Ready to manage your workspace?
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="relative flex items-center justify-end gap-2 sm:gap-3 shrink-0">
        
        {/* Quick Action Button */}
        {/* <button className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-full text-sm font-bold shadow-md shadow-blue-500/30 transition-all duration-300 transform hover:scale-105 active:scale-95">
          <FaPlus className="text-[10px]" />
          <span>New</span>
        </button> */}

        <div className={`hidden sm:block h-6 w-px mx-1 ${lightMode ? 'bg-slate-200' : 'bg-slate-700'}`}></div>

        {/* Notifications Button */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifMenuOpen(!notifMenuOpen)}
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 border
              ${
                lightMode 
                  ? "bg-white hover:bg-slate-50 border-slate-200 text-slate-500 hover:text-blue-600 shadow-sm" 
                  : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-400 hover:text-blue-400 shadow-md"
              }
            `}
          >
            <FaBell className="text-[16px]" />
            {/* Notification Dot */}
            {unreadCount > 0 && (
              <>
                <span className="absolute top-1.5 right-1.5 w-3 h-3 rounded-full bg-rose-500 border-2 border-white dark:border-slate-800/60 animate-ping absolute inline-flex h-full w-full opacity-75"></span>
                <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-rose-500 border-2 border-white dark:border-slate-800/60"></span>
              </>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notifMenuOpen && (
            <div
              className={`absolute top-[52px] right-0 w-[calc(100vw-32px)] sm:w-80 max-w-[340px]
                rounded-2xl shadow-2xl flex flex-col z-50 transform origin-top-right transition-all border
                ${
                  lightMode
                    ? "bg-white border-slate-200 shadow-slate-200/70"
                    : "bg-slate-800 border-slate-700 shadow-black/70"
                }`}
            >
              <div className={`flex items-center justify-between px-4 py-3 border-b ${lightMode ? "border-slate-100" : "border-slate-700"}`}>
                <h3 className={`font-bold text-sm ${lightMode ? "text-slate-800" : "text-white"}`}>Notifications</h3>
                <div className="flex gap-3">
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-[11px] font-bold text-blue-500 hover:text-blue-600 hover:underline">
                      Mark all read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button onClick={clearAllNotifications} className="text-[11px] font-bold text-red-500 hover:text-red-600 hover:underline">
                      Clear all
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-col max-h-[300px] overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <span className={`text-sm ${lightMode ? "text-slate-400" : "text-slate-500"}`}>No notifications yet</span>
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div 
                      key={notif._id} 
                      onClick={() => !notif.isRead && markAsRead(notif._id)}
                      className={`flex items-start gap-3 px-4 py-3 border-b cursor-pointer transition-colors
                        ${lightMode 
                          ? (notif.isRead ? "bg-white border-slate-100 hover:bg-slate-50" : "bg-blue-50/50 border-blue-100 hover:bg-blue-50")
                          : (notif.isRead ? "bg-slate-800 border-slate-700 hover:bg-slate-750" : "bg-slate-700/50 border-slate-600 hover:bg-slate-700")
                        }
                      `}
                    >
                      <div className="mt-0.5">
                        {notif.type === "EMPLOYEE_ADD" ? <FaUserCircle className="text-blue-500 text-lg" /> :
                         notif.type === "ATTENDANCE" ? <FaCheckCircle className="text-emerald-500 text-lg" /> :
                         notif.type === "LEAVE" ? <FaExclamationCircle className="text-amber-500 text-lg" /> :
                         <FaBell className="text-slate-400 text-lg" />}
                      </div>
                      <div className="flex flex-col flex-1">
                        <p className={`text-[13px] leading-snug font-medium ${notif.isRead ? (lightMode ? 'text-slate-600' : 'text-slate-300') : (lightMode ? 'text-slate-800 font-bold' : 'text-white font-bold')}`}>
                          {notif.message}
                        </p>
                        <span className={`text-[10px] mt-1 ${lightMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {new Date(notif.createdAt).toLocaleString()}
                        </span>
                      </div>
                      {!notif.isRead && (
                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5"></div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Light / Dark Toggle */}
        <button
          onClick={toggleMode}
          className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 border
            ${
              lightMode 
                ? "bg-slate-800 hover:bg-slate-900 border-slate-800/60 text-white shadow-md hover:shadow-lg" 
                : "bg-white hover:bg-slate-100 border-slate-200 text-amber-500 shadow-lg shadow-white/5"
            }
          `}
        >
          {lightMode ? <FaMoon className="text-[14px]" /> : <FaSun className="text-[16px]" />}
        </button>

        {/* Profile Button */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-full transition-all duration-300 border
              ${
                lightMode 
                  ? "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-sm" 
                  : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 shadow-md"
              }
            `}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-inner">
              <FaUserCircle className="text-[20px] opacity-90" />
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="font-bold text-sm leading-none">{user.username.split(' ')[0]}</span>
            </div>
            <svg className={`w-3 h-3 ml-1 transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''} ${lightMode ? 'text-slate-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>

          {/* Dropdown Menu */}
          {menuOpen && (
            <div
              className={`absolute top-[52px] right-0 w-64 max-w-[calc(100vw-32px)]
                rounded-2xl shadow-2xl p-2 flex flex-col gap-1 z-50 transform origin-top-right transition-all border
                ${
                  lightMode
                    ? "bg-white border-slate-100 shadow-slate-200/50"
                    : "bg-slate-800 border-slate-700 shadow-black/50"
                }`}
            >
              {/* User Info Header */}
              <div className={`flex items-center gap-3 px-3 py-3 mb-1 border-b ${lightMode ? "border-slate-100" : "border-slate-700"}`}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
                  <FaUserCircle className="text-[24px] opacity-90" />
                </div>
                <div className="flex flex-col">
                  <span className={`font-bold text-sm ${lightMode ? "text-slate-800" : "text-white"}`}>
                    {user.username}
                  </span>
                  <span className={`text-[11px] font-bold uppercase tracking-wide mt-0.5 ${lightMode ? "text-blue-500" : "text-blue-400"}`}>
                    {user.position}
                  </span>
                </div>
              </div>

              {/* Menu Items */}
              <button className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors
                ${lightMode ? "text-slate-600 hover:bg-slate-50 hover:text-blue-600" : "text-slate-300 hover:bg-slate-700/50 hover:text-blue-400"}
              `}>
                <FaCog className="text-[16px]" /> Account Settings
              </button>
              
              <button
                onClick={handleLogout}
                className={`flex items-center gap-3 px-3 py-2.5 mt-1 rounded-xl text-sm font-bold transition-colors
                  ${lightMode ? "text-rose-600 hover:bg-rose-50" : "text-rose-400 hover:bg-rose-500/10"}
                `}
              >
                <FaSignOutAlt className="text-[16px]" /> Logout Session
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
