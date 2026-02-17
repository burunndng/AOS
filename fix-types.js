const fs = require('fs');
const { execSync } = require('child_process');

// Get original types.ts from git
const original = execSync('git show HEAD:types.ts', { encoding: 'utf-8' });

// Add 'Practice Designer' to the mindToolType union
// Find the line with 'DBT Coach' and add 'Practice Designer' after it
const fixed = original.replace(
  "  | 'DBT Coach'\n  | string;",
  "  | 'DBT Coach'\n  | 'Practice Designer'\n  | string;"
);

// Write back to types.ts
fs.writeFileSync('/home/trip/Videos/AOS-claude-audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak/types.ts', fixed);

console.log('types.ts fixed: added Practice Designer to IntegratedInsight.mindToolType');
