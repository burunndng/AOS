// scripts/previewChunks.ts
import { readFileSync } from 'fs';

const lines = readFileSync(process.argv[2], 'utf-8').split('\n').filter(Boolean);
const chunks = lines.map(line => JSON.parse(line));

console.log(`Total chunks: ${chunks.length}`);
console.log(`Total tokens: ~${chunks.reduce((sum, c) => sum + c.tokenEstimate, 0)}`);
console.log('');

// Show token distribution
const small = chunks.filter(c => c.tokenEstimate < 50).length;
const medium = chunks.filter(c => c.tokenEstimate >= 50 && c.tokenEstimate < 300).length;
const large = chunks.filter(c => c.tokenEstimate >= 300 && c.tokenEstimate < 800).length;
const xlarge = chunks.filter(c => c.tokenEstimate >= 800).length;

console.log('Token distribution:');
console.log(`  <50 tokens:    ${small} (may be too small)`);
console.log(`  50-300:        ${medium} (ideal)`);
console.log(`  300-800:       ${large} (acceptable)`);
console.log(`  800+:          ${xlarge} (consider splitting)`);
console.log('');

// Show first 3 chunks
console.log('Sample chunks:');
chunks.slice(0, 3).forEach((c, i) => {
  console.log(`\n--- Chunk ${i} (${c.tokenEstimate} tokens) ---`);
  console.log(`Section: ${c.section}`);
  console.log(c.content.slice(0, 200) + '...');
});
