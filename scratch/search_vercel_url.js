import fs from 'fs';
import path from 'path';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (!file.startsWith('.') && file !== 'node_modules' && file !== 'dist') {
        results = results.concat(walk(fullPath));
      }
    } else {
      if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.json') || file.endsWith('.md')) {
        results.push(fullPath);
      }
    }
  });
  return results;
}

const files = walk('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam');
files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('vercel.app')) {
    console.log(`Found in: ${file}`);
  }
});
