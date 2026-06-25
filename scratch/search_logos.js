import fs from 'fs';
import path from 'path';

const walk = (dir) => {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
};

const files = walk('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend');

files.forEach((file) => {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('LOGO_URL') || content.includes('logo.png') || content.includes('gurupadukam_logo')) {
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      if (line.includes('img') || line.includes('LOGO_URL')) {
        console.log(`${path.basename(file)}:${idx + 1} -> ${line.trim()}`);
      }
    });
  }
});
