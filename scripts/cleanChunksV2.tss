// scripts/cleanChunksV2.ts
import { readFileSync, writeFileSync } from 'fs';

interface Chunk {
  id: string;
  source: string;
  section: string;
  content: string;
  tokenEstimate: number;
}

function cleanChunksV2(inputPath: string, outputPath: string): void {
  const lines = readFileSync(inputPath, 'utf-8').split('\n').filter(Boolean);
  const chunks: Chunk[] = lines.map(line => JSON.parse(line));

  const cleaned = chunks
    .map(chunk => ({
      ...chunk,
      content: cleanContentV2(chunk.content),
      section: cleanSection(chunk.section, chunk.content),
    }))
    .map(chunk => ({
      ...chunk,
      tokenEstimate: Math.ceil(chunk.content.length / 4),
    }))
    // Remove chunks that are mostly noise
    .filter(chunk => !isNoiseChunk(chunk))
    // Minimum viable content
    .filter(chunk => chunk.tokenEstimate >= 40)
    // Deduplicate by content
    .filter((chunk, idx, arr) =>
      arr.findIndex(c => c.content === chunk.content) === idx
    );

  // Re-index
  const reindexed = cleaned.map((chunk, idx) => ({
    ...chunk,
    id: `ilp-welcome-${idx}`,
  }));

  const output = reindexed.map(c => JSON.stringify(c)).join('\n');
  writeFileSync(outputPath, output);

  console.log(`✓ Cleaned: ${chunks.length} → ${reindexed.length} chunks`);
}

function cleanContentV2(content: string): string {
  return content
    // Remove markdown tables (ToC, diagrams)
    .replace(/\|[^\n]+\|/g, '')
    .replace(/\|-+\|/g, '')
    // Remove diagram/chart labels (orphaned single words/numbers on lines)
    .replace(/^[a-z-]+ \d+$/gm, '')
    .replace(/^(vision-logic|formal|rules|concepts|symbols|emotion|impulse|perception|sensation|irritability|prehension|physical-pleomatic|protoplasmic|vegetative|locomotive|uriboric|typhonic|archaic|mythic|magic|rational|centauric|galaxies|planets|agrarian|industrial|information|planetary).*$/gm, '')
    // Remove quadrant labels without context
    .replace(/^(IT|ITS|I|WE)$/gm, '')
    .replace(/^(Upper|Lower) (Left|Right) (Interior|Exterior)-(Individual|Collective).*$/gm, '')
    // Remove "GOLD STAR PRACTICE" standalone headers
    .replace(/^GOLD STAR PRACTICE$/gm, '')
    .replace(/^Gold Star Practice icon$/gm, '')
    // Remove marketing/promotional sections
    .replace(/# The Integral Multiplex[\s\S]*$/m, '')
    .replace(/Come join us at \*\*www\.integralinstitute\.org!\*\*/g, '')
    // Remove DVD/CD/book references (not actionable)
    .replace(/For more, see \*?DVD.*$/gm, '')
    .replace(/For more, listen to the \*?.*CD\*?$/gm, '')
    .replace(/Also see \*The My ILP Handbook\*.*$/gm, '')
    // Remove icon references
    .replace(/^(DVD|CD|Book|Stopwatch) icon$/gm, '')
    // Remove testimonial attributions but keep the quote content
    .replace(/—[A-Z][a-z]+ [A-Z][a-z]+.*?;\s*[A-Z][a-z]+,?\s*[A-Z]{2,};.*?\d{4}/g, '')
    // Remove page numbers and headers
    .replace(/^\d{1,2}$/gm, '')
    .replace(/^Welcome to Integral Life Practice$/gm, '')
    // Remove HTML artifacts
    .replace(/<[^>]+>/g, '')
    // Normalize whitespace
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n')
    .trim();
}

function cleanSection(section: string, content: string): string {
  // Make "1-MINUTE MODULE" sections more specific
  if (section === '1-MINUTE MODULE') {
    const titleMatch = content.match(/^# (.+)$/m);
    if (titleMatch) {
      return `1-Minute Module: ${titleMatch[1]}`;
    }
  }

  // Remove numbering from duplicate sections
  return section.replace(/ \(\d+\)$/, '');
}

function isNoiseChunk(chunk: Chunk): boolean {
  const content = chunk.content.toLowerCase();

  // Chunks that are mostly ToC or navigation
  if (content.includes('table of contents') && chunk.tokenEstimate < 200) {
    return true;
  }

  // Chunks that are mostly testimonials (keep some, but flag excessive)
  const testimonialRatio = (content.match(/[""].*?[""]/g) || []).length;
  if (testimonialRatio > 3 && chunk.tokenEstimate < 150) {
    return true;
  }

  // Chunks about products/DVDs/starter kit contents
  if (
    content.includes('starter kit') &&
    content.includes('dvd') &&
    !content.includes('practice')
  ) {
    return true;
  }

  // Marketing chunks
  if (content.includes('integral multiplex') || content.includes('integral institute')) {
    if (!content.includes('practice') && !content.includes('module')) {
      return true;
    }
  }

  return false;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}

// Run
const input = process.argv[2];
if (!input) {
  console.error('Usage: npx ts-node scripts/cleanChunksV2.ts <input.jsonl>');
  process.exit(1);
}
const output = input.replace('.jsonl', '.v2.jsonl');
cleanChunksV2(input, output);
