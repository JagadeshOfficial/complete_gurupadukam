import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/gurupadukam.db';

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    return;
  }
  
  db.all("SELECT id, name, email, role FROM users", [], (err, rows) => {
    if (err) {
      console.error('Error querying users:', err);
    } else {
      console.log('=== USERS TABLE CONTENT ===');
      rows.forEach(row => {
        console.log(JSON.stringify(row));
      });
    }
    db.close();
  });
});
