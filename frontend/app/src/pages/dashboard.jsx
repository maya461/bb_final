// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import {
  getPosts,
  createPost,
  deletePost,
  likePost,
  commentPost,
  reportPost,
  getNotifications,
  clearAllNotifications,
  getAllUsers,
  createEvent,
  getEvents
} from "../api/api";
import KeywordQuestionnaire from "./KeywordQuestionnaire";
import NotificationPanel from "./NotificationPanel";
import DirectMessages from "./DirectMessages";
import "../dashboard.css";

// College images mapping
const COLLEGE_IMAGES = {
  "NIT WARANGAL": "/images/colleges/nit-warangal.jpg",
  "NIT TRICHY": "/images/colleges/nit-trichy.jpg",
  "NIT SURATHKAL": "/images/colleges/nit-surathkal.jpg",
  "NIT CALICUT": "/images/colleges/nit-calicut.jpg",
  "NIT ROURKELA": "/images/colleges/nit-rourkela.jpg",
  "IIT BOMBAY": "/images/colleges/iit-bombay.jpg",
  "IIT DELHI": "/images/colleges/iit-delhi.jpg",
  "IIT MADRAS": "/images/colleges/iit-madras.jpg",
  "IIT KANPUR": "/images/colleges/iit-kanpur.jpg",
  "IIT KHARAGPUR": "/images/colleges/iit-kharagpur.jpg"
};

// Branch images mapping
const BRANCH_IMAGES = {
  "CSE": "/images/branches/cse.jpg",
  "ECE": "/images/branches/ece.jpg",
  "EEE": "/images/branches/eee.jpg",
  "MECHANICAL": "/images/branches/mechanical.jpg",
  "CIVIL": "/images/branches/civil.jpg",
  "CHEMICAL": "/images/branches/chemical.jpg"
};

// Roles for career posts
const ROLES = [
  "Student",
  "Alumni",
  "Faculty",
  "Mentor",
  "Recruiter",
  "Industry Professional"
];

export default function Dashboard() {
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUserId = localStorage.getItem("userId");
    const storedUsername = localStorage.getItem("username");
    return {
      userId: storedUserId && !isNaN(Number(storedUserId)) ? Number(storedUserId) : null,
      username: storedUsername || "You"
    };
  });

  const [tab, setTab] = useState("campus");
  const [posts, setPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [showEventForm, setShowEventForm] = useState(false);
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    keywords: "",
    college: "",
    branch: "",
    role: ""
  });
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    eventDate: "",
    location: "",
    college: "",
    branch: ""
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollege, setSelectedCollege] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [commentText, setCommentText] = useState({});
  const [viewComments, setViewComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedImage, setExpandedImage] = useState(null);
  const [selectedKeyword, setSelectedKeyword] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showReportModal, setShowReportModal] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [showUserSelector, setShowUserSelector] = useState(false);
  const [showEventUserSelector, setShowEventUserSelector] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedEventUsers, setSelectedEventUsers] = useState([]);
  const [viewMode, setViewMode] = useState("posts");

  const VALID_KEYWORDS = [
    "sde",
    "internship",
    "data science",
    "machine learning",
    "web development",
    "react",
    "python",
    "placement",
    "interview",
    "project"
  ];

  useEffect(() => {
    fetchPosts();
    fetchEvents();
    fetchNotifications();
    fetchAllUsers();
    
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [tab, searchQuery, selectedCollege, selectedBranch, selectedRole]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await getPosts(tab, searchQuery, currentUser.userId, selectedCollege, selectedBranch, selectedRole);
      if (res.success) {
        const normalizedPosts = res.data.map((post) => ({
          ...post,
          comments: Array.isArray(post.comments) ? post.comments : [],
          images: Array.isArray(post.images) ? post.images : 
                  (typeof post.images === 'string' ? JSON.parse(post.images) : []),
          createdAt: post.createdAt || post.created_at || new Date().toISOString()
        }));
        setPosts(normalizedPosts);
      }
    } catch (err) {
      console.error("Fetch posts error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await getEvents(tab, currentUser.userId);
      if (res.success) {
        setEvents(res.data);
      }
    } catch (err) {
      console.error("Fetch events error:", err);
    }
  };

  const fetchNotifications = async () => {
    if (!currentUser.userId) return;
    try {
      const res = await getNotifications(currentUser.userId);
      if (res.success) {
        setNotifications(res.data);
        setUnreadCount(res.data.filter(n => !n.isRead).length);
      }
    } catch (err) {
      console.error("Fetch notifications error:", err);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const res = await getAllUsers();
      if (res.success) {
        setAllUsers(res.data.filter(u => u.id !== currentUser.userId));
      }
    } catch (err) {
      console.error("Fetch users error:", err);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 4) {
      alert("You can upload maximum 4 images");
      return;
    }
    
    setImages((prev) => [...prev, ...files]);
    
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews((prev) => [...prev, e.target.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreatePost = async () => {
    if (!currentUser.userId) {
      alert("🚫 You must be logged in to post.");
      return;
    }

    if (!newPost.title || !newPost.content || !newPost.college) {
      alert("🚫 Please fill title, content, and college.");
      return;
    }

    if (tab === "career") {
      if (!newPost.role) {
        alert("🚫 Please select your role for career posts.");
        return;
      }

      if (newPost.keywords) {
        const keywordsArray = newPost.keywords
          .toLowerCase()
          .split(",")
          .map(k => k.trim());

        const hasInvalidKeyword = keywordsArray.some(k => !VALID_KEYWORDS.includes(k));
        if (hasInvalidKeyword) {
          alert("🚫 Keywords must be one of: " + VALID_KEYWORDS.join(", "));
          return;
        }
      }
    }

    const postData = {
      title: newPost.title,
      content: newPost.content,
      keywords: newPost.keywords,
      college: newPost.college,
      branch: newPost.branch,
      type: tab,
      userId: currentUser.userId,
      imageFiles: images,
      recipientIds: selectedUsers,
      role: tab === "career" ? newPost.role : null
    };

    try {
      const res = await createPost(postData);

      if (res.success) {
        const post = res.data;
        const newPostObj = {
          id: post.id,
          title: post.title,
          content: post.content,
          college: post.college || "",
          branch: post.branch || "",
          type: post.type || tab,
          keywords: post.keywords || "",
          role: post.role || "",
          userId: post.userId || post.user_id,
          username: post.username,
          likesCount: post.likesCount || 0,
          likedByUser: post.likedByUser || false,
          comments: post.comments || [],
          images: Array.isArray(post.images) ? post.images : [],
          createdAt: post.createdAt || new Date().toISOString()
        };

        setPosts([newPostObj, ...posts]);
        setNewPost({ title: "", content: "", keywords: "", college: "", branch: "", role: "" });
        setImages([]);
        setImagePreviews([]);
        setSelectedUsers([]);
        alert("✅ Post created successfully!");
      } else {
        alert("❌ Failed to create post: " + (res.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Create post error:", err);
      alert("❌ Failed to create post.");
    }
  };

  const handleCreateEvent = async () => {
    if (!currentUser.userId) {
      alert("🚫 You must be logged in to create an event.");
      return;
    }

    if (!newEvent.title || !newEvent.eventDate) {
      alert("🚫 Please fill title and event date.");
      return;
    }

    const eventData = {
      title: newEvent.title,
      description: newEvent.description,
      eventDate: newEvent.eventDate,
      location: newEvent.location,
      type: tab,
      college: newEvent.college,
      branch: newEvent.branch,
      userId: currentUser.userId,
      recipientIds: selectedEventUsers
    };

    console.log("Creating event with data:", eventData);

    try {
      const res = await createEvent(eventData);
      console.log("Event creation response:", res);

      if (res.success) {
        alert("✅ Event created successfully! Notifications sent to recipients.");
        setNewEvent({ title: "", description: "", eventDate: "", location: "", college: "", branch: "" });
        setSelectedEventUsers([]);
        setShowEventForm(false);
        fetchEvents();
      } else {
        console.error("Event creation failed:", res);
        alert("❌ Failed to create event: " + (res.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Create event error:", err);
      alert("❌ Failed to create event: " + err.message);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      const res = await deletePost(postId, currentUser.userId);
      if (res.success) {
        setPosts(posts.filter((p) => p.id !== postId));
      } else {
        alert(res.message || "Delete failed");
      }
    } catch (err) {
      console.error("Delete post error:", err);
      alert("Failed to delete post");
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await likePost(postId, currentUser.userId);
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  likesCount: res.likesCount,
                  likedByUser: res.likedByUser,
                }
              : p
          )
        );
      }
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const handleComment = async (postId) => {
    if (!currentUser.userId) {
      alert("You must be logged in to comment.");
      return;
    }
    const text = (commentText[postId] || "").trim();
    if (!text) return;

    try {
      const res = await commentPost(postId, currentUser.userId, text);
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: Array.isArray(res.comments) ? res.comments : [] }
              : p
          )
        );
        setCommentText((prev) => ({ ...prev, [postId]: "" }));
      }
    } catch (err) {
      console.error("Comment error:", err);
    }
  };

  const handleReport = async (postId) => {
    if (!reportReason.trim()) {
      alert("Please provide a reason for reporting");
      return;
    }

    try {
      const res = await reportPost(postId, currentUser.userId, reportReason);
      if (res.success) {
        alert("✅ Post reported successfully");
        setShowReportModal(null);
        setReportReason("");
      } else {
        alert("❌ Failed to report post");
      }
    } catch (err) {
      console.error("Report error:", err);
      alert("❌ Failed to report post");
    }
  };

  const toggleComments = (postId) => {
    setViewComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleKeyPress = (e, postId) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleComment(postId);
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const postDate = new Date(timestamp);
    const diffMs = now - postDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return postDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: postDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  const formatEventDate = (dateString) => {
    const eventDate = new Date(dateString);
    return eventDate.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleKeywordClick = (keyword) => {
    const normalizedKeyword = keyword.toLowerCase().trim();
    if (VALID_KEYWORDS.includes(normalizedKeyword)) {
      setSelectedKeyword(normalizedKeyword);
    }
  };

  const handleCollegeImageClick = (college) => {
    setSelectedCollege(college);
    setSelectedBranch("");
  };

  const handleBranchImageClick = (branch) => {
    setSelectedBranch(branch);
    setSelectedCollege("");
  };

  const clearFilters = () => {
    setSelectedCollege("");
    setSelectedBranch("");
    setSearchQuery("");
    setSelectedRole("");
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleEventUserSelection = (userId) => {
    setSelectedEventUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const renderKeywords = (keywordsStr) => {
    if (!keywordsStr) return null;
    
    const keywords = keywordsStr.split(",").map(k => k.trim());
    
    return (
      <div className="keywords">
        🏷️ {keywords.map((keyword, idx) => {
          const isClickable = VALID_KEYWORDS.includes(keyword.toLowerCase());
          return (
            <span 
              key={idx}
              className={isClickable ? "keyword-clickable" : "keyword"}
              onClick={() => isClickable && handleKeywordClick(keyword)}
              style={isClickable ? { cursor: 'pointer', textDecoration: 'underline' } : {}}
            >
              {keyword}
              {idx < keywords.length - 1 ? ", " : ""}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="dashboard-page">
      {selectedKeyword && (
        <KeywordQuestionnaire 
          keyword={selectedKeyword} 
          onClose={() => setSelectedKeyword(null)} 
        />
      )}

      {showNotifications && (
        <NotificationPanel
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onRefresh={fetchNotifications}
        />
      )}

      {showMessages && (
        <DirectMessages
          currentUserId={currentUser.userId}
          onClose={() => setShowMessages(false)}
        />
      )}

      {expandedImage && (
        <div className="image-modal" onClick={() => setExpandedImage(null)}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setExpandedImage(null)}>
              ✕
            </button>
            <img src={expandedImage} alt="Expanded view" />
          </div>
        </div>
      )}

      {showReportModal && (
        <div className="modal-overlay" onClick={() => setShowReportModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Report Post</h3>
            <textarea
              placeholder="Why are you reporting this post?"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              rows="4"
            />
            <div className="modal-actions">
              <button onClick={() => handleReport(showReportModal)} className="confirm-btn">
                Submit Report
              </button>
              <button onClick={() => {
                setShowReportModal(null);
                setReportReason("");
              }} className="cancel-btn">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showUserSelector && (
        <div className="modal-overlay" onClick={() => setShowUserSelector(false)}>
          <div className="modal-content user-selector" onClick={(e) => e.stopPropagation()}>
            <h3>Select Recipients (Optional)</h3>
            <p style={{fontSize: '0.9rem', color: '#aaa', marginBottom: '15px'}}>
              Leave empty to post to everyone
            </p>
            <div className="user-list">
              {allUsers.map(user => (
                <div key={user.id} className="user-item">
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => toggleUserSelection(user.id)}
                  />
                  <span>{user.username}</span>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowUserSelector(false)} className="confirm-btn">
                Done ({selectedUsers.length} selected)
              </button>
              <button onClick={() => setSelectedUsers([])} className="cancel-btn">
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {showEventUserSelector && (
        <div className="modal-overlay" onClick={() => setShowEventUserSelector(false)}>
          <div className="modal-content user-selector" onClick={(e) => e.stopPropagation()}>
            <h3>Select Event Recipients (Optional)</h3>
            <p style={{fontSize: '0.9rem', color: '#aaa', marginBottom: '15px'}}>
              Leave empty to notify everyone
            </p>
            <div className="user-list">
              {allUsers.map(user => (
                <div key={user.id} className="user-item">
                  <input
                    type="checkbox"
                    checked={selectedEventUsers.includes(user.id)}
                    onChange={() => toggleEventUserSelection(user.id)}
                  />
                  <span>{user.username}</span>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowEventUserSelector(false)} className="confirm-btn">
                Done ({selectedEventUsers.length} selected)
              </button>
              <button onClick={() => setSelectedEventUsers([])} className="cancel-btn">
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {showEventForm && (
        <div className="modal-overlay" onClick={() => setShowEventForm(false)}>
          <div className="modal-content event-form" onClick={(e) => e.stopPropagation()}>
            <h3>📅 Schedule New Event</h3>
            <input
              type="text"
              placeholder="Event Title *"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
            />
            <textarea
              placeholder="Event Description"
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              rows="3"
            />
            <input
              type="datetime-local"
              value={newEvent.eventDate}
              onChange={(e) => setNewEvent({ ...newEvent, eventDate: e.target.value })}
            />
            <input
              type="text"
              placeholder="Location"
              value={newEvent.location}
              onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
            />
            <input
              type="text"
              placeholder="College"
              value={newEvent.college}
              onChange={(e) => setNewEvent({ ...newEvent, college: e.target.value })}
            />
            <input
              type="text"
              placeholder="Branch (optional)"
              value={newEvent.branch}
              onChange={(e) => setNewEvent({ ...newEvent, branch: e.target.value })}
            />
            <button 
              className="select-users-btn" 
              onClick={() => setShowEventUserSelector(true)}
            >
              👥 Select Recipients {selectedEventUsers.length > 0 && `(${selectedEventUsers.length})`}
            </button>
            <div className="modal-actions">
              <button onClick={handleCreateEvent} className="confirm-btn">
                Create Event
              </button>
              <button onClick={() => {
                setShowEventForm(false);
                setNewEvent({ title: "", description: "", eventDate: "", location: "", college: "", branch: "" });
                setSelectedEventUsers([]);
              }} className="cancel-btn">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="top-bar">
        <div className="tabs">
          <button
            className={tab === "campus" ? "active" : ""}
            onClick={() => setTab("campus")}
          >
            🎓 What's Happening in the Campus
          </button>
          <button
            className={tab === "career" ? "active" : ""}
            onClick={() => setTab("career")}
          >
            💼 Career Help
          </button>
        </div>

        <div className="top-bar-actions">
          <button 
            className="notification-btn"
            onClick={() => setShowNotifications(true)}
          >
            🔔 {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
          </button>
          <button 
            className="messages-btn"
            onClick={() => setShowMessages(true)}
          >
            💬 Messages
          </button>
        </div>
      </div>

      <div className="view-mode-toggle">
        <button
          className={viewMode === "posts" ? "active" : ""}
          onClick={() => setViewMode("posts")}
        >
          📝 Posts
        </button>
        <button
          className={viewMode === "events" ? "active" : ""}
          onClick={() => setViewMode("events")}
        >
          📅 Events ({events.length})
        </button>
      </div>

      {viewMode === "posts" && (
        <>
          <div className="filter-section">
            <h3>🔍 Quick Filters</h3>
            <div className="image-filters">
              <div className="filter-group">
                <h4>Colleges</h4>
                <div className="filter-images">
                  {Object.entries(COLLEGE_IMAGES).map(([college, imgSrc]) => (
                    <div 
                      key={college}
                      className={`filter-image ${selectedCollege === college ? 'active' : ''}`}
                      onClick={() => handleCollegeImageClick(college)}
                    >
                      <img src={imgSrc} alt={college} />
                      <span>{college}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <h4>Branches</h4>
                <div className="filter-images">
                  {Object.entries(BRANCH_IMAGES).map(([branch, imgSrc]) => (
                    <div 
                      key={branch}
                      className={`filter-image ${selectedBranch === branch ? 'active' : ''}`}
                      onClick={() => handleBranchImageClick(branch)}
                    >
                      <img src={imgSrc} alt={branch} />
                      <span>{branch}</span>
                    </div>
                  ))}
                </div>
              </div>

              {tab === "career" && (
                <div className="filter-group">
                  <h4>Roles</h4>
                  <div className="role-filters">
                    {ROLES.map((role) => (
                      <button
                        key={role}
                        className={`role-filter-btn ${selectedRole === role ? 'active' : ''}`}
                        onClick={() => setSelectedRole(selectedRole === role ? "" : role)}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="active-filters">
              {(selectedCollege || selectedBranch || searchQuery || selectedRole) && (
                <>
                  <span>Active Filters:</span>
                  {selectedCollege && <span className="filter-tag">🏛️ {selectedCollege}</span>}
                  {selectedBranch && <span className="filter-tag">🎓 {selectedBranch}</span>}
                  {selectedRole && <span className="filter-tag">👤 {selectedRole}</span>}
                  {searchQuery && <span className="filter-tag">🔍 "{searchQuery}"</span>}
                  <button onClick={clearFilters} className="clear-filters">Clear All</button>
                </>
              )}
            </div>

            <input
              className="search"
              type="text"
              placeholder="🔍 Search by college, branch, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="post-creation">
            <input
              type="text"
              placeholder="✨ Give your post a title..."
              value={newPost.title}
              onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
            />
            <input
              type="text"
              placeholder="🏛️ Your College (e.g. NITW, IIT Bombay)"
              value={newPost.college}
              onChange={(e) => setNewPost({ ...newPost, college: e.target.value })}
            />
            <input
              type="text"
              placeholder="🎓 Your Branch (e.g. CSE, ECE, EE)"
              value={newPost.branch}
              onChange={(e) => setNewPost({ ...newPost, branch: e.target.value })}
            />
            
            {tab === "career" && (
              <select
                value={newPost.role}
                onChange={(e) => setNewPost({ ...newPost, role: e.target.value })}
                className="role-select"
              >
                <option value="">Select Your Role *</option>
                {ROLES.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            )}

            <textarea
              placeholder="💭 Share your thoughts..."
              value={newPost.content}
              onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
            />
            {tab === "career" && (
              <input
                type="text"
                placeholder={`🏷️ Keywords (${VALID_KEYWORDS.join(", ")})`}
                value={newPost.keywords}
                onChange={(e) => setNewPost({ ...newPost, keywords: e.target.value })}
              />
            )}

            <div className="image-upload-section">
              {imagePreviews.length > 0 && (
                <div className="image-preview-container">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="image-preview-wrapper">
                      <img src={preview} alt={`Preview ${index + 1}`} className="image-preview" />
                      <button
                        className="remove-image-btn"
                        onClick={() => removeImage(index)}
                        type="button"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {images.length < 4 && (
                <div className="upload-btn-wrapper">
                  <button className="upload-btn" type="button">
                    📷 Add Images ({images.length}/4)
                  </button>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                  />
                </div>
              )}
            </div>

            <button 
              className="select-users-btn" 
              onClick={() => setShowUserSelector(true)}
            >
              👥 Select Recipients {selectedUsers.length > 0 && `(${selectedUsers.length})`}
            </button>

            <div className="action-buttons">
              <button className="post-btn" onClick={handleCreatePost}>
                ✨ Post to {tab === "campus" ? "Campus Buzz" : "Career Hub"}
              </button>
              <button className="event-btn" onClick={() => setShowEventForm(true)}>
                📅 Schedule Event
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading">
              <p>Loading posts...</p>
            </div>
          ) : (
            <div className="posts-grid-vertical">
              {posts.length === 0 ? (
                <div className="no-posts">
                  <h3>No posts yet</h3>
                  <p>Be the first to share something!</p>
                </div>
              ) : (
                posts.map((p) => (
                  <div key={p.id} className="post-card">
                    <div className="post-header">
                      <div>
                        <div>
                          <strong>{p.username}</strong>
                          {tab === "career" && p.role && (
                            <span className="role-badge">{p.role}</span>
                          )}
                          <div className="post-meta">
                            {p.college} {p.branch && `• ${p.branch}`} • {p.type === "campus" ? "🎓 Campus" : "💼 Career"} • {formatTimestamp(p.createdAt)}
                          </div>
                        </div>
                      </div>
                      <div className="post-actions-header">
                        {p.userId !== currentUser.userId && (
                          <button
                            className="report-btn"
                            onClick={() => setShowReportModal(p.id)}
                            title="Report post"
                          >
                            🚩
                          </button>
                        )}
                        {p.userId === currentUser.userId && (
                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(p.id)}
                            title="Delete post"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="post-title">{p.title}</h3>
                    <p className="post-content">{p.content}</p>

                    {p.images && Array.isArray(p.images) && p.images.length > 0 && (
                      <div className={`post-images-grid images-${p.images.length}`}>
                        {p.images.map((img, idx) => (
                          <div
                            key={idx}
                            className="post-image-wrapper"
                            onClick={() => setExpandedImage(`http://localhost:5000${img}`)}
                          >
                            <img
                              src={`http://localhost:5000${img}`}
                              alt={`Post image ${idx + 1}`}
                              className="post-image"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {tab === "career" && p.keywords && renderKeywords(p.keywords)}

                    <div className="post-actions">
                      <button
                        className={`like-btn ${p.likedByUser ? "liked" : ""}`}
                        onClick={() => handleLike(p.id)}
                        title={p.likedByUser ? "Unlike" : "Like"}
                      >
                        {p.likedByUser ? "❤️" : "🤍"} {p.likesCount || 0}
                      </button>

                      <button
                        className="view-comments-btn"
                        onClick={() => toggleComments(p.id)}
                      >
                        💬{" "}
                        {viewComments[p.id]
                          ? "Hide"
                          : `${(p.comments || []).length} ${
                              (p.comments || []).length === 1 ? "comment" : "comments"
                            }`}
                      </button>
                    </div>

                    {viewComments[p.id] && (
                      <div className="comments-section">
                        {(p.comments || []).length === 0 ? (
                          <p className="no-comments">
                            No comments yet. Be the first!
                          </p>
                        ) : (
                          (p.comments || []).map((c) => (
                            <div key={c.id} className="comment-item">
                              <strong>{c.username}</strong>
                              <span>{c.content}</span>
                            </div>
                          ))
                        )}
                        <div className="comment-input-row">
                          <input
                            type="text"
                            placeholder="Add a comment..."
                            value={commentText[p.id] || ""}
                            onChange={(e) =>
                              setCommentText((prev) => ({
                                ...prev,
                                [p.id]: e.target.value,
                              }))
                            }
                            onKeyPress={(e) => handleKeyPress(e, p.id)}
                          />
                          <button onClick={() => handleComment(p.id)}>Post</button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      {viewMode === "events" && (
        <div className="events-section">
          <div className="events-header">
            <h2>📅 Upcoming Events</h2>
            <button className="create-event-btn" onClick={() => setShowEventForm(true)}>
              ➕ Schedule Event
            </button>
          </div>

          {events.length === 0 ? (
            <div className="no-events">
              <h3>No upcoming events</h3>
              <p>Be the first to schedule an event!</p>
            </div>
          ) : (
            <div className="events-grid">
              {events.map((event) => (
                <div key={event.id} className="event-card">
                  <div className="event-header">
                    <h3>{event.title}</h3>
                    <span className="event-type-badge">
                      {event.type === "campus" ? "🎓 Campus" : "💼 Career"}
                    </span>
                  </div>
                  
                  {event.description && (
                    <p className="event-description">{event.description}</p>
                  )}

                  <div className="event-details">
                    <div className="event-detail-item">
                      <span className="icon">📅</span>
                      <span>{formatEventDate(event.eventDate)}</span>
                    </div>
                    
                    {event.location && (
                      <div className="event-detail-item">
                        <span className="icon">📍</span>
                        <span>{event.location}</span>
                      </div>
                    )}
                    
                    {event.college && (
                      <div className="event-detail-item">
                        <span className="icon">🏛️</span>
                        <span>{event.college}</span>
                      </div>
                    )}
                    
                    {event.branch && (
                      <div className="event-detail-item">
                        <span className="icon">🎓</span>
                        <span>{event.branch}</span>
                      </div>
                    )}
                  </div>

                  <div className="event-footer">
                    <span className="event-organizer">
                      👤 Organized by <strong>{event.username}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}