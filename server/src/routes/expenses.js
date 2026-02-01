const express = require("express");
const { pool } = require("../db");

const router = express.Router();

router.get("/expenses/summary", async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    const month = Number(req.query.month);
    if (!year || !month) {
      return res.status(400).json({ error: "year and month are required" });
    }

    const [rows] = await pool.query(
      `
      SELECT DATE_FORMAT(date, '%Y-%m-%d') as date, SUM(amount) as totalAmount
      FROM expenses
      WHERE YEAR(date) = ? AND MONTH(date) = ?
      GROUP BY DATE_FORMAT(date, '%Y-%m-%d')
      ORDER BY DATE_FORMAT(date, '%Y-%m-%d')
    `,
      [year, month]
    );

    res.json({ days: rows });
  } catch (err) {
    next(err);
  }
});

router.get("/expenses/day", async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ error: "date is required (YYYY-MM-DD)" });
    }

    const [rows] = await pool.query(
      `
      SELECT id, date, reason, category, description, amount
      FROM expenses
      WHERE DATE(date) = ?
      ORDER BY id DESC
    `,
      [date]
    );

    res.json({ expenses: rows });
  } catch (err) {
    next(err);
  }
});

router.post("/expenses", async (req, res, next) => {
  try {
    const { date, reason, category, description, amount } = req.body;

    if (!date || !amount) {
      return res
        .status(400)
        .json({ error: "date and amount are required fields" });
    }

    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount)) {
      return res.status(400).json({ error: "amount must be a number" });
    }

    const [result] = await pool.query(
      `
      INSERT INTO expenses (date, reason, category, description, amount)
      VALUES (?, ?, ?, ?, ?)
    `,
      [date, reason || null, category || null, description || null, numericAmount]
    );

    const [createdRows] = await pool.query(
      `
      SELECT id, date, reason, category, description, amount
      FROM expenses
      WHERE id = ?
    `,
      [result.insertId]
    );

    res.status(201).json({ expense: createdRows[0] });
  } catch (err) {
    next(err);
  }
});

router.put('/expenses/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'invalid id' });

    const { date, reason, category, description, amount } = req.body;
    const numericAmount = amount != null ? Number(amount) : null;
    if (amount != null && Number.isNaN(numericAmount)) {
      return res.status(400).json({ error: 'amount must be a number' });
    }

    // Build update clause
    const fields = [];
    const params = [];
    if (date != null) { fields.push('date = ?'); params.push(date); }
    if (reason !== undefined) { fields.push('reason = ?'); params.push(reason || null); }
    if (category !== undefined) { fields.push('category = ?'); params.push(category || null); }
    if (description !== undefined) { fields.push('description = ?'); params.push(description || null); }
    if (amount !== undefined) { fields.push('amount = ?'); params.push(numericAmount); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'no fields to update' });
    }

    const sql = `UPDATE expenses SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);
    await pool.query(sql, params);

    const [rows] = await pool.query(
      `SELECT id, date, reason, category, description, amount FROM expenses WHERE id = ?`,
      [id]
    );
    res.json({ expense: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/expenses/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'invalid id' });
    const [result] = await pool.query(`DELETE FROM expenses WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'not found' });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.get("/expenses/by-category", async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    const month = Number(req.query.month);
    if (!year || !month) {
      return res.status(400).json({ error: "year and month are required" });
    }

    const [rows] = await pool.query(
      `
      SELECT 
        COALESCE(category, 'Uncategorised') AS category,
        SUM(amount) AS totalAmount
      FROM expenses
      WHERE YEAR(date) = ? AND MONTH(date) = ?
      GROUP BY COALESCE(category, 'Uncategorised')
      ORDER BY totalAmount DESC
    `,
      [year, month]
    );

    res.json({ categories: rows });
  } catch (err) {
    next(err);
  }
});

router.get("/meta/reasons", async (req, res, next) => {
  try {
    const q = (req.query.q || "").toString();
    const like = `%${q}%`;
    const [rows] = await pool.query(
      `
      SELECT DISTINCT reason
      FROM expenses
      WHERE reason IS NOT NULL AND reason <> '' AND reason LIKE ?
      ORDER BY reason
      LIMIT 20
    `,
      [like]
    );
    res.json({ values: rows.map((r) => r.reason) });
  } catch (err) {
    next(err);
  }
});

router.get("/meta/categories", async (req, res, next) => {
  try {
    const q = (req.query.q || "").toString();
    const like = `%${q}%`;
    const [rows] = await pool.query(
      `
      SELECT DISTINCT category
      FROM expenses
      WHERE category IS NOT NULL AND category <> '' AND category LIKE ?
      ORDER BY category
      LIMIT 20
    `,
      [like]
    );
    res.json({ values: rows.map((r) => r.category) });
  } catch (err) {
    next(err);
  }
});

router.get("/expenses/month-total", async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    const month = Number(req.query.month);
    if (!year || !month) {
      return res.status(400).json({ error: "year and month are required" });
    }

    const [rows] = await pool.query(
      `
      SELECT SUM(amount) as totalAmount
      FROM expenses
      WHERE YEAR(date) = ? AND MONTH(date) = ?
    `,
      [year, month]
    );

    res.json({ total: Number(rows[0]?.totalAmount || 0) });
  } catch (err) {
    next(err);
  }
});

router.get("/expenses/year-total", async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    if (!year) {
      return res.status(400).json({ error: "year is required" });
    }

    const [rows] = await pool.query(
      `
      SELECT SUM(amount) as totalAmount
      FROM expenses
      WHERE YEAR(date) = ?
    `,
      [year]
    );

    res.json({ total: Number(rows[0]?.totalAmount || 0) });
  } catch (err) {
    next(err);
  }
});

router.get("/expenses/by-reason", async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    const month = req.query.month ? Number(req.query.month) : null;
    const category = req.query.category;

    if (!year) {
      return res.status(400).json({ error: "year is required" });
    }

    let query = `
      SELECT 
        COALESCE(reason, 'Unspecified') AS reason,
        SUM(amount) AS totalAmount
      FROM expenses
      WHERE YEAR(date) = ?
    `;
    const params = [year];

    if (month) {
      query += ` AND MONTH(date) = ?`;
      params.push(month);
    }

    if (category) {
      if (category === 'Uncategorised') {
        query += ` AND (category IS NULL OR category = '')`;
      } else {
        query += ` AND category = ?`;
        params.push(category);
      }
    }

    query += `
      GROUP BY COALESCE(reason, 'Unspecified')
      ORDER BY totalAmount DESC
    `;

    const [rows] = await pool.query(query, params);

    res.json({ reasons: rows });
  } catch (err) {
    next(err);
  }
});

router.get("/expenses/by-category-yearly", async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    if (!year) {
      return res.status(400).json({ error: "year is required" });
    }

    const [rows] = await pool.query(
      `
      SELECT 
        COALESCE(category, 'Uncategorised') AS category,
        SUM(amount) AS totalAmount
      FROM expenses
      WHERE YEAR(date) = ?
      GROUP BY COALESCE(category, 'Uncategorised')
      ORDER BY totalAmount DESC
    `,
      [year]
    );

    res.json({ categories: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;


