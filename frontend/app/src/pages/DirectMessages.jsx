// src/pages/DirectMessages.jsx
import React, { useState, useEffect, useRef } from "react";
import { 
  searchUsers, 
  getConversations, 
  getMessages, 
  sendMessage 
} from "../api/api";
import "../messages.css";

export default function DirectMessages({ currentUserId, onClose }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(() => {
      fetchConversations();
      if (selectedConversation) {
        fetchMessages(selectedConversation.otherUserId);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversations = async () => {
    try {
      const res = await getConversations(currentUserId);
      if (res.success) {
        setConversations(res.data);
      }
    } catch (err) {
      console.error("Fetch conversations error:", err);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const res = await getMessages(currentUserId, otherUserId);
      if (res.success) {
        setMessages(res.data);
      }
    } catch (err) {
      console.error("Fetch messages error:", err);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const res = await searchUsers(query);
      if (res.success) {
        setSearchResults(res.data);
      }
    } catch (err) {
      console.error("Search users error:", err);
    }
  };

  const handleSelectUser = async (user) => {
    setSelectedConversation({
      otherUserId: user.id,
      otherUsername: user.username
    });
    setShowSearch(false);
    setSearchQuery("");
    setSearchResults([]);
    await fetchMessages(user.id);
  };

  const handleSelectConversation = async (conv) => {
    setSelectedConversation(conv);
    await fetchMessages(conv.otherUserId);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const res = await sendMessage(
        currentUserId, 
        selectedConversation.otherUserId, 
        newMessage.trim()
      );
      if (res.success) {
        setMessages([...messages, res.data]);
        setNewMessage("");
        fetchConversations(); // Refresh to update last message
      }
    } catch (err) {
      console.error("Send message error:", err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="messages-overlay" onClick={onClose}>
      <div className="messages-container" onClick={(e) => e.stopPropagation()}>
        <div className="messages-sidebar">
          <div className="messages-header">
            <h2>💬 Messages</h2>
            <button onClick={onClose} className="close-btn">✕</button>
          </div>

          <div className="search-section">
            <button 
              className="new-message-btn"
              onClick={() => setShowSearch(!showSearch)}
            >
              ✉️ New Message
            </button>

            {showSearch && (
              <div className="user-search">
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  autoFocus
                />
                {searchResults.length > 0 && (
                  <div className="search-results">
                    {searchResults.map(user => (
                      <div 
                        key={user.id} 
                        className="search-result-item"
                        onClick={() => handleSelectUser(user)}
                      >
                        <span className="user-avatar">👤</span>
                        <span>{user.username}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="conversations-list">
            {conversations.length === 0 ? (
              <div className="no-conversations">
                <p>No messages yet</p>
                <span>Start a conversation!</span>
              </div>
            ) : (
              conversations.map(conv => (
                <div 
                  key={conv.otherUserId}
                  className={`conversation-item ${
                    selectedConversation?.otherUserId === conv.otherUserId ? 'active' : ''
                  }`}
                  onClick={() => handleSelectConversation(conv)}
                >
                  <div className="conversation-avatar">👤</div>
                  <div className="conversation-info">
                    <div className="conversation-name">
                      {conv.otherUsername}
                      {conv.unreadCount > 0 && (
                        <span className="unread-badge">{conv.unreadCount}</span>
                      )}
                    </div>
                    <div className="conversation-last-message">
                      {conv.lastMessage?.substring(0, 30)}
                      {conv.lastMessage?.length > 30 ? '...' : ''}
                    </div>
                  </div>
                  <div className="conversation-time">
                    {formatTime(conv.lastMessageTime)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="messages-main">
          {selectedConversation ? (
            <>
              <div className="chat-header">
                <div className="chat-user-info">
                  <span className="user-avatar">👤</span>
                  <h3>{selectedConversation.otherUsername}</h3>
                </div>
              </div>

              <div className="messages-area">
                {messages.length === 0 ? (
                  <div className="no-messages">
                    <p>No messages yet</p>
                    <span>Start the conversation!</span>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div 
                      key={msg.id}
                      className={`message-bubble ${
                        msg.senderId === currentUserId ? 'sent' : 'received'
                      }`}
                    >
                      <div className="message-content">{msg.content}</div>
                      <div className="message-time">{formatTime(msg.createdAt)}</div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="message-input-area">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                <button onClick={handleSendMessage} disabled={!newMessage.trim()}>
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="no-conversation-selected">
              <h3>Select a conversation</h3>
              <p>Choose a conversation from the list or start a new one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}