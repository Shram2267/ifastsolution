const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'ifast_solution.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    db.run(`CREATE TABLE IF NOT EXISTS portfolio_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL, 
      title TEXT NOT NULL,
      description TEXT,
      image_url TEXT,
      demo_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      problem TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
  }
});

module.exports = {
  // Portfolio queries
  getPortfolioItems: () => {
    return new Promise((resolve, reject) => {
      db.all(`SELECT * FROM portfolio_items ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },
  
  addPortfolioItem: (category, title, description, image_url, demo_url) => {
    return new Promise((resolve, reject) => {
      db.run(`INSERT INTO portfolio_items (category, title, description, image_url, demo_url) VALUES (?, ?, ?, ?, ?)`, 
      [category, title, description, image_url, demo_url], function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  },

  deletePortfolioItem: (id) => {
    return new Promise((resolve, reject) => {
      db.run(`DELETE FROM portfolio_items WHERE id = ?`, [id], function(err) {
        if (err) reject(err);
        else resolve(this.changes);
      });
    });
  },

  // Contact queries
  addContact: (name, phone, problem) => {
    return new Promise((resolve, reject) => {
      db.run(`INSERT INTO contacts (name, phone, problem) VALUES (?, ?, ?)`, [name, phone, problem], function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  },

  getContacts: () => {
    return new Promise((resolve, reject) => {
      db.all(`SELECT * FROM contacts ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
};
