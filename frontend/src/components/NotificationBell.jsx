"use client";
import { useState, useEffect, useRef } from "react";
import { notificationsApi } from "@/lib/api";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    // Generate daily guidance first (if not already done today) then fetch all
    const initNotifications = async () => {
      try {
        await notificationsApi.generateDaily();
        fetchNotifications();
      } catch (err) {
        console.error("Error generating daily guidance", err);
      }
    };
    initNotifications();

    // Polling could be added here for real-time updates
    const interval = setInterval(() => {
      fetchNotifications();
    }, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Close dropdown if clicked outside
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await notificationsApi.getAll();
      setNotifications(res);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  const handleMarkRead = async (id, isRead) => {
    if (isRead) return;
    try {
      await notificationsApi.markRead(id);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 transition-all text-slate-300 hover:text-white"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-rose-500 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-slate-800/95 backdrop-blur-xl border border-indigo-500/30 rounded-xl shadow-2xl z-50 overflow-hidden transform origin-top-right transition-all animate-fade-in">
          <div className="p-4 border-b border-slate-700/50 bg-slate-900/50 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-200">Notifications</h3>
            {unreadCount > 0 && (
              <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-full">
                {unreadCount} New
              </span>
            )}
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-sm">
                You have no notifications right now.
              </div>
            ) : (
              <div className="divide-y divide-slate-700/30">
                {notifications.map((notif) => (
                  <div 
                    key={notif.id}
                    onClick={() => handleMarkRead(notif.id, notif.is_read)}
                    className={`p-4 hover:bg-slate-700/40 cursor-pointer transition-colors ${!notif.is_read ? 'bg-indigo-900/10' : 'opacity-70'}`}
                  >
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {notif.type === 'guidance' && <span className="text-purple-400 text-xl">✨</span>}
                        {notif.type === 'reminder' && <span className="text-emerald-400 text-xl">📅</span>}
                        {notif.type === 'alert' && <span className="text-amber-400 text-xl">⚠️</span>}
                        {notif.type === 'announcement' && <span className="text-indigo-400 text-xl">📢</span>}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className={`text-sm font-semibold ${!notif.is_read ? 'text-slate-200' : 'text-slate-400'}`}>
                            {notif.title}
                          </h4>
                          {!notif.is_read && (
                            <span className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0 mt-1.5"></span>
                          )}
                        </div>
                        <p className={`text-xs ${!notif.is_read ? 'text-slate-300' : 'text-slate-500'}`}>
                          {notif.message}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-2">
                          {new Date(notif.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
