
const Database = require("better-sqlite3");
const path = require("path");

// Create or connect to the SQLite database
const dbPath = process.env.DB_PATH || path.join(__dirname, "portfolio.db");
const db = new Database(dbPath);

// Create Task 3 Contacts table
db.prepare(`
    CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

console.log("Database connected successfully!");
console.log("Contacts table is ready!");

module.exports = db;
