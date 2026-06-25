import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      if (f !== 'node_modules' && f !== '.git' && f !== 'dist') {
        walkDir(dirPath, callback);
      }
    } else {
      callback(dirPath);
    }
  });
}

walkDir('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam', filePath => {
  if (filePath.endsWith('.js') || filePath.endsWith('.tsx') || filePath.endsWith('.ts') || filePath.endsWith('.cjs')) {
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.toLowerCase().includes('horoscope')) {
      console.log(`Found in: ${filePath}`);
    }
  }
});
