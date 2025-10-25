// src/api/api.js
const API_URL = "http://localhost:5000/api";

// AUTH/OTP
export const sendOtp = async (data) =>
  (await fetch(`${API_URL}/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

export const verifyOtp = async (data) =>
  (await fetch(`${API_URL}/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

export const registerUser = async (data) =>
  (await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

export const loginUser = async (data) =>
  (await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

// POSTS
export const getPosts = async (type, search = "", userId = null, college = "", branch = "", role = "") => {
  const q = `type=${encodeURIComponent(type)}&search=${encodeURIComponent(
    search
  )}&userId=${encodeURIComponent(userId || "")}&college=${encodeURIComponent(
    college
  )}&branch=${encodeURIComponent(branch)}&role=${encodeURIComponent(role)}`;
  const res = await fetch(`${API_URL}/posts?${q}`);
  return res.json();
};

export const createPost = async (data) => {
  const formData = new FormData();
  
  formData.append("title", data.title);
  formData.append("content", data.content);
  formData.append("keywords", data.keywords || "");
  formData.append("college", data.college);
  formData.append("branch", data.branch || "");
  formData.append("type", data.type);
  formData.append("userId", data.userId);
  formData.append("recipientIds", JSON.stringify(data.recipientIds || []));
  formData.append("role", data.role || "");
  
  if (data.imageFiles && data.imageFiles.length > 0) {
    data.imageFiles.forEach((file) => {
      formData.append("images", file);
    });
  }
  
  const res = await fetch(`${API_URL}/posts`, {
    method: "POST",
    body: formData,
  });
  return res.json();
};

export const likePost = async (postId, userId) => {
  const res = await fetch(`${API_URL}/posts/like`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, userId }),
  });
  return res.json();
};

export const commentPost = async (postId, userId, content) => {
  const res = await fetch(`${API_URL}/posts/comment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, userId, content }),
  });
  return res.json();
};

export const deletePost = async (postId, userId) => {
  const res = await fetch(`${API_URL}/posts`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, userId }),
  });
  return res.json();
};

// EVENTS
export const createEvent = async (data) => {
  console.log("Calling createEvent API with:", data);
  try {
    const res = await fetch(`${API_URL}/posts/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    
    console.log("Response status:", res.status);
    const contentType = res.headers.get("content-type");
    console.log("Response content-type:", contentType);
    
    if (!contentType || !contentType.includes("application/json")) {
      const text = await res.text();
      console.error("Received non-JSON response:", text);
      throw new Error("Server returned HTML instead of JSON. Route might not exist.");
    }
    
    return res.json();
  } catch (err) {
    console.error("createEvent API error:", err);
    throw err;
  }
};

export const getEvents = async (type, userId = null) => {
  const q = `type=${encodeURIComponent(type)}&userId=${encodeURIComponent(userId || "")}`;
  try {
    const res = await fetch(`${API_URL}/posts/events?${q}`);
    
    const contentType = res.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await res.text();
      console.error("Received non-JSON response:", text);
      throw new Error("Server returned HTML instead of JSON. Route might not exist.");
    }
    
    return res.json();
  } catch (err) {
    console.error("getEvents API error:", err);
    throw err;
  }
};

// REPORTING
export const reportPost = async (postId, userId, reason) => {
  const res = await fetch(`${API_URL}/posts/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, userId, reason }),
  });
  return res.json();
};

// NOTIFICATIONS
export const getNotifications = async (userId) => {
  const res = await fetch(`${API_URL}/notifications/${userId}`);
  return res.json();
};

export const markNotificationAsRead = async (notificationId) => {
  const res = await fetch(`${API_URL}/notifications/${notificationId}/read`, {
    method: "PUT",
  });
  return res.json();
};

export const clearAllNotifications = async (userId) => {
  const res = await fetch(`${API_URL}/notifications/${userId}/clear`, {
    method: "DELETE",
  });
  return res.json();
};

// DIRECT MESSAGES
export const searchUsers = async (query) => {
  const res = await fetch(`${API_URL}/users/search?query=${encodeURIComponent(query)}`);
  return res.json();
};

export const getConversations = async (userId) => {
  const res = await fetch(`${API_URL}/messages/conversations/${userId}`);
  return res.json();
};

export const getMessages = async (userId, otherUserId) => {
  const res = await fetch(`${API_URL}/messages/${userId}/${otherUserId}`);
  return res.json();
};

export const sendMessage = async (senderId, receiverId, content) => {
  const res = await fetch(`${API_URL}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ senderId, receiverId, content }),
  });
  return res.json();
};

// GET ALL USERS (for selective posting)
export const getAllUsers = async () => {
  const res = await fetch(`${API_URL}/users/all`);
  return res.json();
};