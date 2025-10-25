// backend/routes/notifications.js
import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Get all notifications for a user
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await pool.query(
      `SELECT 
        n.id,
        n.post_id AS "postId",
        n.type,
        n.content,
        n.is_read AS "isRead",
        n.created_at AS "createdAt",
        u.username AS "triggeredByUsername"
       FROM notifications n
       JOIN users u ON u.id = n.triggered_by
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC
       LIMIT 50`,
      [userId]
    );
    
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("Get notifications error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Mark notification as read
router.put("/:notificationId/read", async (req, res) => {
  const { notificationId } = req.params;
  try {
    await pool.query(
      `UPDATE notifications SET is_read = true WHERE id = $1`,
      [notificationId]
    );
    
    res.json({ success: true });
  } catch (err) {
    console.error("Mark notification read error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Clear all notifications
router.delete("/:userId/clear", async (req, res) => {
  const { userId } = req.params;
  try {
    await pool.query(`DELETE FROM notifications WHERE user_id = $1`, [userId]);
    
    res.json({ success: true });
  } catch (err) {
    console.error("Clear notifications error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;