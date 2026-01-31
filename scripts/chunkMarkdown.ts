// scripts/chunkMarkdown.ts
import { readFileSync, writeFileSync } from 'fs';
import { basename } from 'path';

interface Chunk {
  id: string;
  source: string;
  section: string;
  content: string;
  tokenEstimate: number;
}

function chunkMarkdown(
  markdown: string,
  source: string,
  options: { maxTokens?: number; overlap?: number } = {}
): Chunk[] {
  const { maxTokens = 1500, overlap = 150 } = options;
  const chunks: Chunk[] = [];
  
  // Split by h2 headers, keeping the header with content
  const sections = markdown.split(/(?=^## )/m).filter(s => s.trim());
  
  for (const section of sections) {
    const lines = section.split('\n');
    const headerMatch = lines[0]?.match(/^##\s+(.+)/);
    const sectionTitle = headerMatch?.[1] || 'Introduction';
    const content = headerMatch ? lines.slice(1).join('\n').trim() : section.trim();
    
    // Estimate tokens (~4 chars per token for English)
    const tokenEstimate = Math.ceil(content.length / 4);
    
    if (tokenEstimate <= maxTokens) {
      // Section fits in one chunk
      chunks.push({
        id: `${slugify(source)}-${slugify(sectionTitle)}-${chunks.length}`,
        source,
        section: sectionTitle,
        content: `## ${sectionTitle}\n\n${content}`,
        tokenEstimate,
      });
    } else {
      // Section too large, split by h3 or paragraphs
      const subChunks = splitLargeSection(sectionTitle, content, maxTokens, overlap);
      for (const sub of subChunks) {
        chunks.push({
          id: `${slugify(source)}-${slugify(sectionTitle)}-${chunks.length}`,
          source,
          section: sub.section,
          content: sub.content,
          tokenEstimate: sub.tokenEstimate,
        });
      }
    }
  }
  
  return chunks;
}

function splitLargeSection(
  parentSection: string,
  content: string,
  maxTokens: number,
  overlap: number
): { section: string; content: string; tokenEstimate: number }[] {
  const results: { section: string; content: string; tokenEstimate: number }[] = [];
  
  // Try splitting by h3 first
  const h3Sections = content.split(/(?=^### )/m).filter(s => s.trim());
  
  if (h3Sections.length > 1) {
    for (const h3 of h3Sections) {
      const h3Match = h3.match(/^###\s+(.+)/);
      const subTitle = h3Match?.[1] || parentSection;
      const sectionPath = h3Match ? `${parentSection} > ${subTitle}` : parentSection;
      
      results.push({
        section: sectionPath,
        content: `## ${parentSection}\n\n${h3.trim()}`,
        tokenEstimate: Math.ceil(h3.length / 4),
      });
    }
    return results;
  }
  
  // Fall back to paragraph splitting with overlap
  const paragraphs = content.split(/\n\n+/).filter(p => p.trim());
  let currentChunk = '';
  let chunkIndex = 0;
  
  for (let i = 0; i < paragraphs.length; i++) {
    const para = paragraphs[i];
    const testChunk = currentChunk ? `${currentChunk}\n\n${para}` : para;
    const testTokens = Math.ceil(testChunk.length / 4);
    
    if (testTokens > maxTokens && currentChunk) {
      // Save current chunk
      results.push({
        section: `${parentSection} (${++chunkIndex})`,
        content: `## ${parentSection}\n\n${currentChunk}`,
        tokenEstimate: Math.ceil(currentChunk.length / 4),
      });
      
      // Start new chunk with overlap (last paragraph)
      currentChunk = para;
    } else {
      currentChunk = testChunk;
    }
  }
  
  // Don't forget the last chunk
  if (currentChunk.trim()) {
    results.push({
      section: `${parentSection} (${++chunkIndex})`,
      content: `## ${parentSection}\n\n${currentChunk}`,
      tokenEstimate: Math.ceil(currentChunk.length / 4),
    });
  }
  
  return results;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}

function toJsonl(chunks: Chunk[]): string {
  return chunks.map(chunk => JSON.stringify(chunk)).join('\n');
}

// CLI usage
const inputFile = process.argv[2];
if (!inputFile) {
  console.error('Usage: npx ts-node scripts/chunkMarkdown.ts <input.md>');
  process.exit(1);
}

const markdown = readFileSync(inputFile, 'utf-8');
const source = basename(inputFile, '.md');
const chunks = chunkMarkdown(markdown, source);
const jsonl = toJsonl(chunks);

const outputFile = inputFile.replace(/\.md$/, '.jsonl');
writeFileSync(outputFile, jsonl);

console.log(`✓ Created ${chunks.length} chunks → ${outputFile}`);
console.log(`  Total tokens: ~${chunks.reduce((sum, c) => sum + c.tokenEstimate, 0)}`);
