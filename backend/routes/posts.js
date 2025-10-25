// backend/routes/posts.js
import express from "express";
import pool from "../config/db.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

// -------------------- Multer Setup --------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "./uploads";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Helper function to create notification
const createNotification = async (userId, postId, type, triggeredBy, content = null) => {
  try {
    await pool.query(
      `INSERT INTO notifications (user_id, post_id, type, triggered_by, content, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [userId, postId, type, triggeredBy, content]
    );
    
    const user = await pool.query(`SELECT username FROM users WHERE id = $1`, [userId]);
    const username = user.rows[0]?.username || 'unknown';
    const notificationDir = './notifications';
    if (!fs.existsSync(notificationDir)) fs.mkdirSync(notificationDir);
    
    const filename = `${notificationDir}/${username}_notifications.txt`;
    const timestamp = new Date().toISOString();
    const message = `[${timestamp}] ${type.toUpperCase()}: Post #${postId} - ${content || type}\n`;
    
    fs.appendFileSync(filename, message);
  } catch (err) {
    console.error("Error creating notification:", err);
  }
};

// Helper function to create event notification
const createEventNotification = async (userId, eventId, eventTitle, eventDate) => {
  try {
    await pool.query(
      `INSERT INTO notifications (user_id, post_id, type, triggered_by, content, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [userId, eventId, 'event', 0, `Event: ${eventTitle} on ${new Date(eventDate).toLocaleString()}`]
    );
    
    const user = await pool.query(`SELECT username FROM users WHERE id = $1`, [userId]);
    const username = user.rows[0]?.username || 'unknown';
    const notificationDir = './notifications';
    if (!fs.existsSync(notificationDir)) fs.mkdirSync(notificationDir);
    
    const filename = `${notificationDir}/${username}_notifications.txt`;
    const timestamp = new Date().toISOString();
    const message = `[${timestamp}] EVENT REMINDER: ${eventTitle} - ${new Date(eventDate).toLocaleString()}\n`;
    
    fs.appendFileSync(filename, message);
  } catch (err) {
    console.error("Error creating event notification:", err);
  }
};

// Helper function to log report
const logReport = async (postId, userId, reason) => {
  try {
    const user = await pool.query(`SELECT username FROM users WHERE id = $1`, [userId]);
    const username = user.rows[0]?.username || 'unknown';
    
    const reportDir = './reports';
    if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir);
    
    const filename = `${reportDir}/${username}_reports.txt`;
    const timestamp = new Date().toISOString();
    const message = `[${timestamp}] Reported Post #${postId}\nReason: ${reason}\n\n`;
    
    fs.appendFileSync(filename, message);
  } catch (err) {
    console.error("Error logging report:", err);
  }
};

// -------------------- GET Posts --------------------
router.get("/", async (req, res) => {
  const { type = "campus", search = "", userId = null, college = "", branch = "", role = "" } = req.query;
  try {
    const searchParam = search ? `%${search}%` : "";
    const collegeParam = college ? `%${college}%` : "";
    const branchParam = branch ? `%${branch}%` : "";
    const roleParam = role ? `%${role}%` : "";

    let query = `
      SELECT
        p.id,
        p.title,
        p.content,
        p.keywords,
        p.type,
        p.college,
        p.branch,
        p.role,
        p.images::text AS images,
        p.user_id AS "userId",
        p.created_at AS "createdAt",
        p.recipient_ids AS "recipientIds",
        u.username,
        
        COALESCE(lc.count, 0)::int AS "likesCount",
        CASE WHEN ul.user_id IS NULL THEN false ELSE true END AS "likedByUser",
        COALESCE(
          (SELECT json_agg(
            json_build_object(
              'id', c.id,
              'content', c.content,
              'userId', c.user_id,
              'username', cu.username
            ) ORDER BY c.id ASC
          )
          FROM comments c
          JOIN users cu ON cu.id = c.user_id
          WHERE c.post_id = p.id),
          '[]'::json
        ) AS comments
      FROM posts p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN (
        SELECT post_id, COUNT(*) AS count
        FROM likes
        GROUP BY post_id
      ) lc ON lc.post_id = p.id
      LEFT JOIN likes ul ON ul.post_id = p.id AND ul.user_id = $1
      WHERE p.type = $2
        AND ($3 = '' OR p.college ILIKE $3 OR p.keywords ILIKE $3 OR p.branch ILIKE $3)
        AND ($4 = '' OR p.college ILIKE $4)
        AND ($5 = '' OR p.branch ILIKE $5)
        AND ($6 = '' OR p.role ILIKE $6)
    `;

    if (userId) {
      query += ` AND (p.recipient_ids IS NULL OR p.recipient_ids = '[]'::jsonb OR p.recipient_ids @> $1::text::jsonb)`;
    }

    query += ` ORDER BY p.created_at DESC`;

    const result = await pool.query(query, [userId, type, searchParam, collegeParam, branchParam, roleParam]);

    const postsWithParsedImages = result.rows.map(post => {
      let images = [];
      try {
        if (post.images) {
          if (typeof post.images === 'string') {
            images = JSON.parse(post.images);
          } else if (Array.isArray(post.images)) {
            images = post.images;
          }
        }
      } catch (e) {
        console.error('Error parsing images for post', post.id, e);
        images = [];
      }
      return { ...post, images: Array.isArray(images) ? images : [] };
    });

    res.json({ success: true, data: postsWithParsedImages });
  } catch (err) {
    console.error("fetch posts error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- CREATE POST --------------------
router.post("/", upload.array("images", 10), async (req, res) => {
  const { title, content, keywords, type, userId, college, branch, recipientIds, role } = req.body;

  try {
    if (!userId || !title || !content || !college) {
      return res.json({ success: false, message: "Missing required fields" });
    }

    const userCheck = await pool.query(`SELECT username FROM users WHERE id = $1`, [userId]);
    if (userCheck.rowCount === 0) return res.json({ success: false, message: "User not found" });

    const images = req.files.map(f => `/uploads/${f.filename}`);
    
    let recipients = [];
    try {
      if (recipientIds) {
        recipients = JSON.parse(recipientIds);
      }
    } catch (e) {
      console.error("Error parsing recipientIds:", e);
    }

    const result = await pool.query(
      `INSERT INTO posts (user_id, type, title, content, keywords, college, branch, images, recipient_ids, role, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10, NOW()) RETURNING *`,
      [userId, type || "campus", title, content, keywords || "", college, branch || "", JSON.stringify(images), JSON.stringify(recipients), role || null]
    );

    const post = result.rows[0];
    const responsePost = {
      id: post.id,
      userId: post.user_id,
      username: userCheck.rows[0].username,
      type: post.type,
      title: post.title,
      content: post.content,
      keywords: post.keywords,
      college: post.college,
      branch: post.branch,
      role: post.role,
      images,
      likesCount: 0,
      likedByUser: false,
      comments: [],
      createdAt: post.created_at,
      recipientIds: recipients
    };

    res.json({ success: true, data: responsePost });
  } catch (err) {
    console.error("❌ Create post error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- CREATE EVENT --------------------
router.post("/event", async (req, res) => {
  const { title, description, eventDate, location, type, college, branch, userId, recipientIds } = req.body;

  console.log("Received event creation request:", req.body);

  try {
    if (!userId || !title || !eventDate) {
      console.log("Missing required fields:", { userId, title, eventDate });
      return res.json({ success: false, message: "Missing required fields: userId, title, or eventDate" });
    }

    const userCheck = await pool.query(`SELECT username FROM users WHERE id = $1`, [userId]);
    if (userCheck.rowCount === 0) {
      console.log("User not found:", userId);
      return res.json({ success: false, message: "User not found" });
    }

    let recipients = [];
    try {
      if (recipientIds) {
        recipients = Array.isArray(recipientIds) ? recipientIds : JSON.parse(recipientIds);
      }
    } catch (e) {
      console.error("Error parsing recipientIds:", e);
    }

    console.log("Inserting event into database...");
    const result = await pool.query(
      `INSERT INTO events (title, description, event_date, location, type, college, branch, user_id, recipient_ids, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, NOW()) RETURNING *`,
      [title, description || "", eventDate, location || "", type || "campus", college || "", branch || "", userId, JSON.stringify(recipients)]
    );

    const event = result.rows[0];
    console.log("Event created successfully:", event);

    // Send immediate notification to all recipients
    console.log("Sending notifications to recipients...");
    if (recipients.length > 0) {
      for (const recipientId of recipients) {
        await createEventNotification(recipientId, event.id, title, eventDate);
      }
    } else {
      // If no specific recipients, notify all users (or based on college/branch)
      const allUsers = await pool.query(`SELECT id FROM users WHERE id != $1`, [userId]);
      console.log(`Notifying ${allUsers.rows.length} users...`);
      for (const user of allUsers.rows) {
        await createEventNotification(user.id, event.id, title, eventDate);
      }
    }

    const responseEvent = {
      id: event.id,
      title: event.title,
      description: event.description,
      eventDate: event.event_date,
      location: event.location,
      type: event.type,
      college: event.college,
      branch: event.branch,
      userId: event.user_id,
      username: userCheck.rows[0].username,
      recipientIds: recipients,
      createdAt: event.created_at
    };

    console.log("Sending success response:", responseEvent);
    res.json({ success: true, data: responseEvent });
  } catch (err) {
    console.error("❌ Create event error:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- GET EVENTS --------------------
router.get("/events", async (req, res) => {
  const { userId = null, type = "campus" } = req.query;
  
  try {
    let query = `
      SELECT
        e.id,
        e.title,
        e.description,
        e.event_date AS "eventDate",
        e.location,
        e.type,
        e.college,
        e.branch,
        e.user_id AS "userId",
        e.recipient_ids AS "recipientIds",
        e.created_at AS "createdAt",
        u.username
      FROM events e
      JOIN users u ON u.id = e.user_id
      WHERE e.type = $1
        AND e.event_date >= NOW()
    `;

    if (userId) {
      query += ` AND (e.recipient_ids IS NULL OR e.recipient_ids = '[]'::jsonb OR e.recipient_ids @> $2::text::jsonb)`;
      query += ` ORDER BY e.event_date ASC`;
      
      const result = await pool.query(query, [type, userId]);
      res.json({ success: true, data: result.rows });
    } else {
      query += ` ORDER BY e.event_date ASC`;
      const result = await pool.query(query, [type]);
      res.json({ success: true, data: result.rows });
    }
  } catch (err) {
    console.error("Fetch events error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- LIKE POST --------------------
router.post("/like", async (req, res) => {
  const { postId, userId } = req.body;
  try {
    if (!userId) return res.json({ success: false, message: "Missing userId" });

    const existing = await pool.query(
      `SELECT * FROM likes WHERE post_id = $1 AND user_id = $2`,
      [postId, userId]
    );

    let likedByUser = false;
    if (existing.rowCount > 0) {
      await pool.query(`DELETE FROM likes WHERE post_id = $1 AND user_id = $2`, [postId, userId]);
      likedByUser = false;
    } else {
      await pool.query(`INSERT INTO likes (post_id, user_id) VALUES ($1, $2)`, [postId, userId]);
      likedByUser = true;
      
      const postOwner = await pool.query(`SELECT user_id FROM posts WHERE id = $1`, [postId]);
      if (postOwner.rows[0] && postOwner.rows[0].user_id !== userId) {
        await createNotification(postOwner.rows[0].user_id, postId, 'like', userId);
      }
    }

    const countResult = await pool.query(`SELECT COUNT(*)::int AS count FROM likes WHERE post_id = $1`, [postId]);
    const likesCount = countResult.rows[0].count;

    res.json({ success: true, likesCount, likedByUser });
  } catch (err) {
    console.error("Like error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- COMMENT POST --------------------
router.post("/comment", async (req, res) => {
  const { postId, userId, content } = req.body;
  try {
    if (!userId || !content?.trim()) return res.json({ success: false, message: "Missing userId or content" });

    await pool.query(`INSERT INTO comments (post_id, user_id, content) VALUES ($1, $2, $3)`, [postId, userId, content.trim()]);

    const postOwner = await pool.query(`SELECT user_id FROM posts WHERE id = $1`, [postId]);
    if (postOwner.rows[0] && postOwner.rows[0].user_id !== userId) {
      await createNotification(postOwner.rows[0].user_id, postId, 'comment', userId, content.trim());
    }

    const result = await pool.query(
      `SELECT c.id, c.content, c.user_id AS "userId", u.username
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.post_id = $1
       ORDER BY c.id ASC`,
      [postId]
    );

    res.json({ success: true, comments: result.rows });
  } catch (err) {
    console.error("Comment error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- DELETE POST --------------------
router.delete("/", async (req, res) => {
  const { postId, userId } = req.body;
  try {
    if (!userId) return res.json({ success: false, message: "Missing userId" });

    const check = await pool.query(`SELECT user_id, images FROM posts WHERE id = $1`, [postId]);
    if (check.rowCount === 0) return res.json({ success: false, message: "Post not found" });
    if (check.rows[0].user_id !== userId) return res.json({ success: false, message: "Not authorized" });

    const postImages = check.rows[0].images || [];
    if (Array.isArray(postImages)) {
      postImages.forEach(imgPath => {
        const fullPath = path.join('.', imgPath);
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      });
    }

    await pool.query(`DELETE FROM comments WHERE post_id = $1`, [postId]);
    await pool.query(`DELETE FROM likes WHERE post_id = $1`, [postId]);
    await pool.query(`DELETE FROM notifications WHERE post_id = $1`, [postId]);
    await pool.query(`DELETE FROM reports WHERE post_id = $1`, [postId]);
    await pool.query(`DELETE FROM posts WHERE id = $1`, [postId]);

    res.json({ success: true });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- REPORT POST --------------------
router.post("/report", async (req, res) => {
  const { postId, userId, reason } = req.body;
  try {
    if (!userId || !reason) return res.json({ success: false, message: "Missing fields" });

    await pool.query(
      `INSERT INTO reports (post_id, user_id, reason, created_at) VALUES ($1, $2, $3, NOW())`,
      [postId, userId, reason]
    );

    await logReport(postId, userId, reason);

    res.json({ success: true, message: "Report submitted successfully" });
  } catch (err) {
    console.error("Report error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;