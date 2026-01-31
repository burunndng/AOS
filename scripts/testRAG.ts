/**
 * Test RAG setup - search documents and verify functionality
 * Usage: npx ts-node scripts/testRAG.ts "your query here"
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables FIRST, before any imports that use env
const envPath = resolve(__dirname, '../.env');
const envContent = readFileSync(envPath, 'utf-8');

envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    const key = match[1].trim();
    const value = match[2].trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
});

// NOW import modules that depend on env vars
import { searchDocuments, formatDocsForPrompt, hasDocuments } from '../src/services/ilpRAGService.ts';

async function test() {
  const query = process.argv[2] || 'What is the 3-2-1 shadow process?';

  console.log(`\n${'='.repeat(60)}`);
  console.log('RAG Service Test');
  console.log(`${'='.repeat(60)}\n`);

  // Check if documents exist
  console.log('Checking if documents are loaded...');
  const hasData = await hasDocuments();

  if (!hasData) {
    console.log('❌ No documents found in database.');
    console.log('   Run: npx ts-node scripts/uploadILPDocs.ts');
    console.log('   Then try again.\n');
    process.exit(1);
  }

  console.log('✓ Documents found in database\n');

  // Search
  console.log(`Searching for: "${query}"\n`);

  const docs = await searchDocuments(query, 3);

  if (docs.length === 0) {
    console.log('❌ No matching documents found.\n');
    process.exit(1);
  }

  console.log(`✓ Found ${docs.length} matching documents:\n`);

  docs.forEach((doc, i) => {
    const similarity = doc.similarity > 0 ? ` (${(doc.similarity * 100).toFixed(1)}% match)` : '';
    console.log(`--- Result ${i + 1}${similarity} ---`);
    console.log(`ID: ${doc.id}`);
    console.log(`Section: ${doc.metadata?.section}`);
    console.log(`Source: ${doc.metadata?.source}`);
    console.log(`Content preview: ${doc.content.slice(0, 150)}...\n`);
  });

  // Format for prompt
  console.log('Formatted for LLM prompt:');
  console.log('-'.repeat(60));
  console.log(formatDocsForPrompt(docs));
  console.log('-'.repeat(60));
  console.log('');

  process.exit(0);
}

test().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
