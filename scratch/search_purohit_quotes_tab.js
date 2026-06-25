import fs from 'fs';

const fileContent = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/PurohitDashboard.tsx', 'utf8');
const lines = fileContent.split('\n');

lines.forEach((line, index) => {
  if (line.includes("activeTab === 'quotes'")) {
    console.log(`Quotes Tab starts at line: ${index + 1}`);
  }
});
