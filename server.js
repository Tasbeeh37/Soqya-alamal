const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const Database = require('better-sqlite3');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// إنشاء مجلد data إذا ما كان موجود
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// قاعدة البيانات SQLite
const db = new Database(path.join(__dirname, 'data', 'sakya.db'));

// إنشاء الجداول
db.exec(`
  CREATE TABLE IF NOT EXISTS donations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    donor_name TEXT,
    donor_email TEXT,
    category TEXT,
    quantity INTEGER,
    unit_price REAL,
    total_amount REAL,
    recipient_name TEXT,
    message TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS project_stats (
    id INTEGER PRIMARY KEY,
    total_raised REAL DEFAULT 0,
    houses_built INTEGER DEFAULT 0,
    schools_built INTEGER DEFAULT 0,
    mosques_built INTEGER DEFAULT 0,
    wells_drilled INTEGER DEFAULT 0,
    donors_count INTEGER DEFAULT 0
  );

  INSERT OR IGNORE INTO project_stats 
  (id, total_raised, houses_built, schools_built, mosques_built, wells_drilled, donors_count)
  VALUES (1, 0, 0, 0, 0, 0, 0);
`);

// API Routes

// إحصائيات المشروع
app.get('/api/stats', (req, res) => {
  try {
    const stats = db.prepare('SELECT * FROM project_stats WHERE id = 1').get();
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// إضافة تبرع
app.post('/api/donate', (req, res) => {
  try {
    const { donorName, donorEmail, category, quantity, unitPrice, recipientName, message } = req.body;
    const totalAmount = quantity * unitPrice;

    const stmt = db.prepare(`
      INSERT INTO donations (donor_name, donor_email, category, quantity, unit_price, total_amount, recipient_name, message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      donorName || 'متبرع익명',
      donorEmail || '',
      category,
      quantity,
      unitPrice,
      totalAmount,
      recipientName || '',
      message || ''
    );

    db.prepare(`
      UPDATE project_stats 
      SET total_raised = total_raised + ?, donors_count = donors_count + 1
      WHERE id = 1
    `).run(totalAmount);

    res.json({
      success: true,
      message: 'تم تسجيل تبرعك بنجاح 💚',
      donationId: result.lastInsertRowid,
      amount: totalAmount
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// آخر التبرعات
app.get('/api/recent-donations', (req, res) => {
  try {
    const donations = db.prepare(`
      SELECT donor_name, category, total_amount, created_at 
      FROM donations ORDER BY created_at DESC LIMIT 10
    `).all();
    res.json({ success: true, data: donations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve Frontend
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 الخادم يعمل على: http://localhost:${PORT}`);
});