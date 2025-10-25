// backend/routes/messages.js
import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Get all conversations for a user
router.get("/conversations/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await pool.query(
      `SELECT DISTINCT
        CASE 
          WHEN m.sender_id = $1 THEN m.receiver_id
          ELSE m.sender_id
        END AS "otherUserId",
        u.username AS "otherUsername",
        (SELECT content FROM messages 
         WHERE (sender_id = $1 AND receiver_id = u.id) OR (sender_id = u.id AND receiver_id = $1)
         ORDER BY created_at DESC LIMIT 1) AS "lastMessage",
        (SELECT created_at FROM messages 
         WHERE (sender_id = $1 AND receiver_id = u.id) OR (sender_id = u.id AND receiver_id = $1)
         ORDER BY created_at DESC LIMIT 1) AS "lastMessageTime",
        (SELECT COUNT(*) FROM messages 
         WHERE sender_id = u.id AND receiver_id = $1 AND is_read = false)::int AS "unreadCount"
       FROM messages m
       JOIN users u ON (u.id = CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END)
       WHERE m.sender_id = $1 OR m.receiver_id = $1
       ORDER BY "lastMessageTime" DESC`,
      [userId]
    );
    
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("Get conversations error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get messages between two users
router.get("/:userId/:otherUserId", async (req, res) => {
  const { userId, otherUserId } = req.params;
  try {
    const result = await pool.query(
      `SELECT 
        m.id,
        m.sender_id AS "senderId",
        m.receiver_id AS "receiverId",
        m.content,
        m.is_read AS "isRead",
        m.created_at AS "createdAt",
        u.username AS "senderUsername"
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE (m.sender_id = $1 AND m.receiver_id = $2) OR (m.sender_id = $2 AND m.receiver_id = $1)
       ORDER BY m.created_at ASC`,
      [userId, otherUserId]
    );
    
    // Mark messages as read
    await pool.query(
      `UPDATE messages SET is_read = true 
       WHERE sender_id = $1 AND receiver_id = $2 AND is_read = false`,
      [otherUserId, userId]
    );
    
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("Get messages error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Send a message
router.post("/", async (req, res) => {
  const { senderId, receiverId, content } = req.body;
  try {
    if (!senderId || !receiverId || !content?.trim()) {
      return res.json({ success: false, message: "Missing fields" });
    }
    
    const result = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, content, created_at)
       VALUES ($1, $2, $3, NOW()) RETURNING *`,
      [senderId, receiverId, content.trim()]
    );
    
    const message = result.rows[0];
    res.json({ 
      success: true, 
      data: {
        id: message.id,
        senderId: message.sender_id,
        receiverId: message.receiver_id,
        content: message.content,
        isRead: message.is_read,
        createdAt: message.created_at
      }
    });
  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;