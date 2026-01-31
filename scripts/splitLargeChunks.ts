// scripts/splitLargeChunks.ts
import { readFileSync, writeFileSync } from 'fs';

interface Chunk {
  id: string;
  source: string;
  section: string;
  content: string;
  tokenEstimate: number;
}

const MAX_TOKENS = 600;

function splitLargeChunks(inputPath: string, outputPath: string): void {
  const lines = readFileSync(inputPath, 'utf-8').split('\n').filter(Boolean);
  const chunks: Chunk[] = lines.map(line => JSON.parse(line));

  const result: Chunk[] = [];

  for (const chunk of chunks) {
    if (chunk.tokenEstimate <= MAX_TOKENS) {
      result.push(chunk);
    } else {
      // Split by H1/H2/H3 headers first
      const subChunks = splitByHeaders(chunk);
      result.push(...subChunks);
    }
  }

  // Re-index
  const reindexed = result.map((chunk, idx) => ({
    ...chunk,
    id: `ilp-welcome-${idx}`,
    tokenEstimate: Math.ceil(chunk.content.length / 4),
  }));

  const output = reindexed.map(c => JSON.stringify(c)).join('\n');
  writeFileSync(outputPath, output);

  console.log(`✓ Split: ${chunks.length} → ${reindexed.length} chunks`);
}

function splitByHeaders(chunk: Chunk): Chunk[] {
  const content = chunk.content;

  // Try splitting by ## headers
  const h2Sections = content.split(/(?=^## )/m).filter(s => s.trim());

  if (h2Sections.length > 1) {
    return h2Sections.map((section, idx) => {
      const headerMatch = section.match(/^##\s+(.+)/);
      const sectionTitle = headerMatch?.[1] || chunk.section;

      return {
        ...chunk,
        id: `${chunk.id}-${idx}`,
        section: sectionTitle,
        content: section.trim(),
        tokenEstimate: Math.ceil(section.length / 4),
      };
    });
  }

  // Try splitting by # headers
  const h1Sections = content.split(/(?=^# )/m).filter(s => s.trim());

  if (h1Sections.length > 1) {
    return h1Sections.map((section, idx) => {
      const headerMatch = section.match(/^#\s+(.+)/);
      const sectionTitle = headerMatch?.[1] || chunk.section;

      return {
        ...chunk,
        id: `${chunk.id}-${idx}`,
        section: sectionTitle,
        content: section.trim(),
        tokenEstimate: Math.ceil(section.length / 4),
      };
    });
  }

  // Last resort: split by double newlines (paragraphs)
  return splitByParagraphs(chunk);
}

function splitByParagraphs(chunk: Chunk): Chunk[] {
  const paragraphs = chunk.content.split(/\n\n+/).filter(p => p.trim());
  const results: Chunk[] = [];
  let current = '';
  let partNum = 1;

  for (const para of paragraphs) {
    const test = current ? `${current}\n\n${para}` : para;
    const testTokens = Math.ceil(test.length / 4);

    if (testTokens > MAX_TOKENS && current) {
      results.push({
        ...chunk,
        id: `${chunk.id}-${partNum}`,
        section: `${chunk.section} (${partNum})`,
        content: current.trim(),
        tokenEstimate: Math.ceil(current.length / 4),
      });
      partNum++;
      current = para;
    } else {
      current = test;
    }
  }

  if (current.trim()) {
    results.push({
      ...chunk,
      id: `${chunk.id}-${partNum}`,
      section: results.length > 0 ? `${chunk.section} (${partNum})` : chunk.section,
      content: current.trim(),
      tokenEstimate: Math.ceil(current.length / 4),
    });
  }

  return results;
}

// Run
const input = process.argv[2];
if (!input) {
  console.error('Usage: npx ts-node scripts/splitLargeChunks.ts <input.jsonl>');
  process.exit(1);
}
const output = input.replace('.jsonl', '.split.jsonl');
splitLargeChunks(input, output);
