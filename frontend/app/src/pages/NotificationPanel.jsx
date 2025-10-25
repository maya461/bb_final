// src/pages/NotificationPanel.jsx
import React from "react";
import { markNotificationAsRead, clearAllNotifications } from "../api/api";
import "../notifications.css";

export default function NotificationPanel({ notifications, onClose, onRefresh }) {
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);
      onRefresh();
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Clear all notifications?")) return;
    try {
      const userId = localStorage.getItem("userId");
      await clearAllNotifications(userId);
      onRefresh();
    } catch (err) {
      console.error("Error clearing notifications:", err);
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const notifDate = new Date(timestamp);
    const diffMs = now - notifDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return notifDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  const getNotificationIcon = (type) => {
    switch(type) {
      case 'like': return '❤️';
      case 'comment': return '💬';
      default: return '🔔';
    }
  };

  const getNotificationText = (notification) => {
    switch(notification.type) {
      case 'like':
        return `${notification.triggeredByUsername} liked your post`;
      case 'comment':
        return `${notification.triggeredByUsername} commented: "${notification.content}"`;
      default:
        return `${notification.triggeredByUsername} interacted with your post`;
    }
  };

  return (
    <div className="notification-panel-overlay" onClick={onClose}>
      <div className="notification-panel" onClick={(e) => e.stopPropagation()}>
        <div className="notification-header">
          <h2>🔔 Notifications</h2>
          <div className="notification-header-actions">
            {notifications.length > 0 && (
              <button onClick={handleClearAll} className="clear-all-btn">
                Clear All
              </button>
            )}
            <button onClick={onClose} className="close-btn">✕</button>
          </div>
        </div>

        <div className="notification-list">
          {notifications.length === 0 ? (
            <div className="no-notifications">
              <p>No notifications yet</p>
              <span>You'll see notifications here when someone likes or comments on your posts</span>
            </div>
          ) : (
            notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`notification-item ${notif.isRead ? 'read' : 'unread'}`}
                onClick={() => !notif.isRead && handleMarkAsRead(notif.id)}
              >
                <div className="notification-icon">
                  {getNotificationIcon(notif.type)}
                </div>
                <div className="notification-content">
                  <p>{getNotificationText(notif)}</p>
                  <span className="notification-time">{formatTime(notif.createdAt)}</span>
                </div>
                {!notif.isRead && <div className="unread-dot"></div>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}