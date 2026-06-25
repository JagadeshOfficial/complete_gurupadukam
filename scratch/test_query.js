import { dbQuery, dbInitPromise } from '../backend/database.js';

async function test() {
  await dbInitPromise;
  try {
    const name = 'Shri Ramakrishna Sharma';
    const classes = await dbQuery("SELECT * FROM classes WHERE LOWER(instructor_name) = LOWER(?) AND status = 'approved'", [name]);
    console.log("Result classes:", JSON.stringify(classes, null, 2));
  } catch (err) {
    console.error("Query Error:", err);
  }
  process.exit(0);
}

test();
