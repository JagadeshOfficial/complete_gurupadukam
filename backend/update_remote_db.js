import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Parse .env manually to avoid environment conflicts
function parseEnv(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const env = {};
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const parts = trimmed.split('=');
    const key = parts[0].trim();
    let val = parts.slice(1).join('=').trim();
    // Remove quotes if present
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    // Handle nested double-single quotes like '"gurupadukam-com"'
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  });
  return env;
}

async function run() {
  const envPath = 'C:/Users/DELL/Downloads/gurupadukam.com-backend.env';
  console.log(`Reading environment from ${envPath}...`);
  if (!fs.existsSync(envPath)) {
    console.error('Environment file not found!');
    process.exit(1);
  }

  const env = parseEnv(envPath);
  
  console.log('Connecting to remote Hostinger MySQL database...');
  console.log(`Host: ${env.MYSQL_HOST}`);
  console.log(`Database: ${env.MYSQL_DATABASE}`);
  console.log(`User: ${env.MYSQL_USER}`);

  const connection = await mysql.createConnection({
    host: env.MYSQL_HOST,
    port: parseInt(env.MYSQL_PORT || '3306'),
    user: env.MYSQL_USER,
    password: env.MYSQL_PASSWORD,
    database: env.MYSQL_DATABASE,
  });

  console.log('Connected successfully!');

  // 1. Delete extra products
  console.log('Removing extra products...');
  await connection.execute("DELETE FROM products WHERE id NOT IN ('p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7')");

  // 2. Exact 7 products to upsert
  const productsToUpsert = [
    {
      id: 'p1',
      name: 'Organic Pasupu',
      name_te: 'పసుపు (పచ్చ పసుపు)',
      price: 149.00,
      original_price: 199.00,
      category: 'powder',
      image: '/images/products/pasupu.png?v=2',
      description: 'Awaiting for FSSAI license, post which we will be back. Pure turmeric powder, hand-ground using traditional stone grinding.',
      stock: 0,
      badge: 'ORGANIC',
      is_organic: 1
    },
    {
      id: 'p2',
      name: 'Organic Kumkum (200g)',
      name_te: 'కుంకుమ',
      price: 189.00,
      original_price: 220.00,
      category: 'powder',
      image: '/images/products/kumkum.png?v=2',
      description: 'This is purely made from turmeric sticks and Kumkum Stone grounded together, forming a natural kumkuma which is also good for the skin. 100% pure and best quality.',
      stock: 30,
      badge: 'NEW BATCH',
      is_organic: 1
    },
    {
      id: 'p3',
      name: 'Gandham (Chandanam)',
      name_te: 'గంధం / చందనం',
      price: 249.00,
      original_price: 320.00,
      category: 'powder',
      image: '/images/products/gandham.png?v=2',
      description: 'Pure sandalwood paste & powder for deity abhishekam and tilak. Rich authentic fragrance.',
      stock: 15,
      badge: 'LIMITED',
      is_organic: 0
    },
    {
      id: 'p4',
      name: 'Sacred Vibhuti',
      name_te: 'విభూతి (భస్మం)',
      price: 99.00,
      original_price: 129.00,
      category: 'powder',
      image: '/images/products/vibhuti.png?v=2',
      description: 'Sacred vibhuti (holy ash) prepared by burning dried cow dung with specific herbs in a traditional homa fire.',
      stock: 100,
      badge: null,
      is_organic: 1
    },
    {
      id: 'p5',
      name: 'Yagnopavitam',
      name_te: 'యజ్ఞోపవీతం (జంధ్యాలు)',
      price: 199.00,
      original_price: 259.00,
      category: 'thread',
      image: '/images/products/yagnopavitam.png?v=2',
      description: 'Handspun cotton sacred thread (janeu) made the traditional way with 9 strands.',
      stock: 40,
      badge: null,
      is_organic: 0
    },
    {
      id: 'p6',
      name: 'Complete Puja Combo Kit',
      name_te: 'పూజా కిట్ (5-in-1)',
      price: 699.00,
      original_price: 825.00,
      category: 'combo',
      image: '/images/products/combo_kit.png?v=2',
      description: 'All 5 sacred products beautifully packed in a traditional gift box. Perfect for festivals.',
      stock: 20,
      badge: 'BEST VALUE',
      is_organic: 0
    },
    {
      id: 'p7',
      name: 'Hand-Rolled Organic Agarbatti',
      name_te: 'చేతితో చేసిన అగర్బత్తి',
      price: 99.00,
      original_price: 149.00,
      category: 'incense',
      image: '/images/products/agarbatti.png?v=2',
      description: 'Premium pure incense sticks hand-rolled by remote village artisans using natural gums and flower dust.',
      stock: 60,
      badge: 'COTTAGE CRAFT',
      is_organic: 1
    }
  ];

  console.log('Upserting the 7 products with correct image paths...');
  for (const p of productsToUpsert) {
    const [rows] = await connection.execute("SELECT id FROM products WHERE id = ?", [p.id]);
    if (rows.length > 0) {
      console.log(`Updating product ${p.id} (${p.name})...`);
      await connection.execute(
        `UPDATE products SET name = ?, name_te = ?, price = ?, original_price = ?, category = ?, image = ?, description = ?, stock = ?, badge = ?, is_organic = ?
         WHERE id = ?`,
        [p.name, p.name_te, p.price, p.original_price, p.category, p.image, p.description, p.stock, p.badge, p.is_organic, p.id]
      );
    } else {
      console.log(`Inserting product ${p.id} (${p.name})...`);
      await connection.execute(
        `INSERT INTO products (id, name, name_te, price, original_price, category, image, description, stock, badge, is_organic) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.id, p.name, p.name_te, p.price, p.original_price, p.category, p.image, p.description, p.stock, p.badge, p.is_organic]
      );
    }
  }

  console.log('Database updated successfully! Verifying the contents...');
  const [updatedProducts] = await connection.execute("SELECT id, name, image FROM products");
  console.log(updatedProducts);

  await connection.end();
  console.log('Done!');
}

run().catch(err => {
  console.error('Error running script:', err);
});
