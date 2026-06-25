const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, '../backend/gurupadukam.db');

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.all("SELECT * FROM classes", (err, rows) => {
    if (err) {
      console.error("Error reading classes:", err);
    } else {
      console.log("Classes rows:", JSON.stringify(rows, null, 2));
    }
    db.close();
  });
});
