import React, { useState, useEffect } from 'react';
import { FaBell, FaRobot, FaTimes } from 'react-icons/fa';
import aiNotificationService from '../services/aiNotificationService';

const AINotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [showPanel, setShowPanel] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Get user from localStorage or session
        const getUserFromStorage = () => {
            try {
                const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
                if (storedUser) {
                    return JSON.parse(storedUser);
                }
                
                // Fallback: create a demo user for testing
                return {
                    email: 'demo@routerover.com',
                    name: 'Demo User'
                };
            } catch (error) {
                console.error('Error getting user from storage:', error);
                return {
                    email: 'demo@routerover.com',
                    name: 'Demo User'
                };
            }
        };

        const currentUser = getUserFromStorage();
        setUser(currentUser);

        if (currentUser) {
            // Subscribe to AI notifications
            const unsubscribe = aiNotificationService.subscribe((newNotifications) => {
                setNotifications(newNotifications);
                
                // Count unread notifications (assuming new ones are unread)
                const unread = newNotifications.filter(notif => 
                    notif.priority === 'urgent' || notif.priority === 'high'
                ).length;
                setUnreadCount(unread);
            });

            // Request notification permission
            aiNotificationService.requestNotificationPermission();

            // Start the notification service with demo data
            aiNotificationService.start(currentUser.email, '12301'); // Default train for demo

            return () => {
                unsubscribe();
                aiNotificationService.stop();
            };
        }
    }, []);

    // Auto-generate demo notifications for testing
    useEffect(() => {
        const generateDemoNotifications = () => {
            const demoNotifications = [
                {
                    id: `demo_${Date.now()}_1`,
                    title: "🚂 Train Status Update",
                    message: "Your train 12301 Rajdhani Express is running on time. Expected arrival at 08:30 AM.",
                    priority: "medium",
                    timestamp: Date.now(),
                    actions: ["Track Live", "View Details"]
                },
                {
                    id: `demo_${Date.now()}_2`,
                    title: "⚠️ Platform Change Alert",
                    message: "Platform changed to Platform 3 for train 12301. Please check departure board.",
                    priority: "high",
                    timestamp: Date.now() - 300000, // 5 minutes ago
                    actions: ["Navigate", "Set Reminder"]
                },
                {
                    id: `demo_${Date.now()}_3`,
                    title: "💡 AI Travel Tip",
                    message: "Based on current traffic, arrive at station 30 minutes early for smooth boarding.",
                    priority: "low",
                    timestamp: Date.now() - 600000, // 10 minutes ago
                    actions: ["Set Alarm", "View Route"]
                }
            ];

            setNotifications(demoNotifications);
            setUnreadCount(demoNotifications.filter(n => n.priority === 'high' || n.priority === 'urgent').length);
        };

        // Generate demo notifications after 2 seconds
        const timer = setTimeout(generateDemoNotifications, 2000);
        return () => clearTimeout(timer);
    }, []);

    const getPriorityIcon = (priority, type) => {
        // Station-specific icons
        if (type?.startsWith('station_')) {
            switch (type) {
                case 'station_origin': return '🚉';
                case 'station_destination': return '🎯';
                case 'station_stop': return '⏱️';
                case 'station_crowd': return '👥';
                case 'station_facilities': return '🏪';
                case 'station_guide': return '🗺️';
                default: return '🚉';
            }
        }
        
        // Default priority icons
        switch (priority) {
            case 'urgent': return '🚨';
            case 'high': return '⚠️';
            case 'medium': return '📢';
            default: return '💡';
        }
    };

    const getPriorityColor = (priority, type) => {
        // Special styling for station alerts
        if (type?.startsWith('station_')) {
            switch (type) {
                case 'station_origin': return 'bg-green-100 border-green-500 text-green-800';
                case 'station_destination': return 'bg-purple-100 border-purple-500 text-purple-800';
                case 'station_stop': return 'bg-indigo-100 border-indigo-500 text-indigo-800';
                case 'station_crowd': return 'bg-orange-100 border-orange-500 text-orange-800';
                case 'station_facilities': return 'bg-teal-100 border-teal-500 text-teal-800';
                case 'station_guide': return 'bg-cyan-100 border-cyan-500 text-cyan-800';
                default: return 'bg-gray-100 border-gray-500 text-gray-800';
            }
        }
        
        // Default priority colors
        switch (priority) {
            case 'urgent': return 'bg-red-100 border-red-500 text-red-800';
            case 'high': return 'bg-orange-100 border-orange-500 text-orange-800';
            case 'medium': return 'bg-yellow-100 border-yellow-500 text-yellow-800';
            default: return 'bg-blue-100 border-blue-500 text-blue-800';
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleNotificationClick = (notification) => {
        console.log('Notification clicked:', notification);
        // You can add specific actions here based on notification type
    };

    return (
        <div className="relative ai-notification-container">
            {/* Notification Bell */}
            <button
                onClick={() => setShowPanel(!showPanel)}
                className="notification-bell-button relative p-3 text-white hover:text-gray-300 transition-all transform hover:scale-110 bg-white bg-opacity-10 rounded-xl border border-white border-opacity-20 backdrop-blur-sm"
                title="AI Notifications"
            >
                <FaBell className="text-lg" />
                {unreadCount > 0 && (
                    <span className="notification-badge absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
                {/* Always show a small indicator dot when service is active */}
                {notifications.length === 0 && (
                    <span className="service-indicator absolute -top-1 -right-1 bg-green-400 rounded-full h-3 w-3 animate-pulse"></span>
                )}
            </button>

            {/* Notification Panel */}
            {showPanel && (
                <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border-2 border-gray-200 z-50 max-h-96 overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 flex justify-between items-center">
                        <div className="flex items-center">
                            <FaRobot className="mr-2" />
                            <h3 className="font-bold">AI Notifications</h3>
                        </div>
                        <button
                            onClick={() => setShowPanel(false)}
                            className="text-white hover:text-gray-300 transition-all"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">
                                <FaRobot className="text-3xl mx-auto mb-3 opacity-50" />
                                <p>Loading AI notifications...</p>
                                <p className="text-sm">Intelligent travel alerts will appear here</p>
                            </div>
                        ) : (
                            <div className="p-2">
                                {notifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        onClick={() => handleNotificationClick(notification)}
                                        className={`m-2 p-4 rounded-lg border-l-4 cursor-pointer ${getPriorityColor(notification.priority, notification.type)} transition-all hover:shadow-md hover:scale-105`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center">
                                                <span className="text-lg mr-2">
                                                    {getPriorityIcon(notification.priority, notification.type)}
                                                </span>
                                                <h4 className="font-bold text-sm">
                                                    {notification.title}
                                                </h4>
                                                {notification.station && (
                                                    <span className="ml-2 px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full">
                                                        {notification.station}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-xs opacity-75">
                                                {formatTime(notification.timestamp)}
                                            </span>
                                        </div>
                                        <p className="text-sm mb-3">{notification.message}</p>
                                        {notification.actions && notification.actions.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {notification.actions.slice(0, 2).map((action, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            console.log('Action clicked:', action);
                                                        }}
                                                        className="bg-white bg-opacity-70 px-2 py-1 rounded text-xs font-medium hover:bg-opacity-90 transition-all"
                                                    >
                                                        {action}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="bg-gray-50 p-3 text-center border-t">
                        <button
                            onClick={() => {
                                setShowPanel(false);
                                // Navigate to AI Assistant page
                                window.location.href = '/ai-assistant';
                            }}
                            className="text-indigo-600 hover:text-indigo-800 font-medium text-sm transition-all"
                        >
                            View All in AI Assistant →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AINotificationBell;