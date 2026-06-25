import sqlite3 from 'sqlite3';

const devDbPath = './gurupadukam.db';
const prodDbPath = 'C:\\Users\\DELL\\Desktop\\gosara\\Gurupadukam\\backend\\gurupadukam.db';

function queryDb(dbPath, label) {
  console.log(`\n--- ${label} ---`);
  const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
    if (err) {
      console.error(`Failed to connect to ${dbPath}:`, err.message);
      return;
    }
  });

  db.all("SELECT * FROM settings", [], (err, rows) => {
    if (err) {
      console.error("Error reading settings table:", err.message);
    } else {
      console.log("Settings rows:", rows);
    }
    db.close();
  });
}

queryDb(devDbPath, 'Development DB');
queryDb(prodDbPath, 'Production DB');
