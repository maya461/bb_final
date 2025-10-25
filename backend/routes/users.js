// backend/routes/users.js
import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Search users
router.get("/search", async (req, res) => {
  const { query } = req.query;
  try {
    if (!query || query.trim().length < 2) {
      return res.json({ success: true, data: [] });
    }
    
    const result = await pool.query(
      `SELECT id, username, email 
       FROM users 
       WHERE username ILIKE $1 OR email ILIKE $1
       LIMIT 20`,
      [`%${query.trim()}%`]
    );
    
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("Search users error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all users (for selective posting)
router.get("/all", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username FROM users ORDER BY username ASC`
    );
    
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("Get all users error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;