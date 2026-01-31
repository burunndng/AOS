// scripts/cleanChunks.ts
import { readFileSync, writeFileSync } from 'fs';

interface Chunk {
  id: string;
  source: string;
  section: string;
  content: string;
  tokenEstimate: number;
}

function cleanChunks(inputPath: string, outputPath: string): void {
  const lines = readFileSync(inputPath, 'utf-8').split('\n').filter(Boolean);
  const chunks: Chunk[] = lines.map(line => JSON.parse(line));
  
  const cleaned = chunks
    .map(chunk => ({
      ...chunk,
      content: cleanContent(chunk.content),
    }))
    .map(chunk => ({
      ...chunk,
      tokenEstimate: Math.ceil(chunk.content.length / 4),
    }))
    // Remove empty or near-empty chunks
    .filter(chunk => chunk.tokenEstimate >= 30)
    // Remove duplicate sections (keep first)
    .filter((chunk, idx, arr) => 
      arr.findIndex(c => c.content === chunk.content) === idx
    );

  // Re-index IDs
  const reindexed = cleaned.map((chunk, idx) => ({
    ...chunk,
    id: `${slugify(chunk.source)}-${idx}`,
  }));

  const output = reindexed.map(c => JSON.stringify(c)).join('\n');
  writeFileSync(outputPath, output);

  console.log(`✓ Cleaned: ${chunks.length} → ${reindexed.length} chunks`);
  console.log(`  Removed: ${chunks.length - reindexed.length} empty/duplicate chunks`);
  console.log(`  Output: ${outputPath}`);
}

function cleanContent(content: string): string {
  return content
    // Remove markdown image syntax
    .replace(/!\[.*?\]\(.*?\)/g, '')
    // Remove standalone image captions (e.g., "Portrait of John McPherson")
    .replace(/^Portrait of .+$/gm, '')
    .replace(/^Photo of .+$/gm, '')
    .replace(/^Image: .+$/gm, '')
    // Remove page numbers (standalone numbers on their own line)
    .replace(/^\d{1,3}$/gm, '')
    // Remove "Welcome to Integral Life Practice" page headers
    .replace(/^Welcome to Integral Life Practice$/gm, '')
    // Remove icon references
    .replace(/^(DVD|CD|Book|Gold [Ss]tar|Stopwatch) icon$/gm, '')
    // Normalize multiple newlines to max 2
    .replace(/\n{3,}/g, '\n\n')
    // Remove leading/trailing whitespace per line
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    // Final trim
    .trim();
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}

// Run
const input = process.argv[2] || 'docs/ilp-welcome.jsonl';
const output = input.replace('.jsonl', '.cleaned.jsonl');
cleanChunks(input, output);
