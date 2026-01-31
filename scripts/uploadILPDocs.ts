/**
 * Upload ILP documentation to Supabase with embeddings via OpenRouter
 * Usage: npx ts-node scripts/uploadILPDocs.ts
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface DocChunk {
  id: string;
  source: string;
  section: string;
  content: string;
  tokenEstimate: number;
}

// Parse .env file manually
function loadEnv() {
  const envPath = resolve(__dirname, '../.env');
  const envContent = readFileSync(envPath, 'utf-8');
  const env: Record<string, string> = {};

  envContent.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim();
      env[key] = value;
      // Also set in process.env so functions can access via process.env
      process.env[key] = value;
    }
  });

  return env;
}

loadEnv(); // Load and set all env vars
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials!');
  console.error('Required:');
  console.error('  - SUPABASE_URL (or VITE_SUPABASE_URL): ' + (supabaseUrl ? '✓' : '✗'));
  console.error('  - SUPABASE_SERVICE_KEY: ' + (supabaseServiceKey ? '✓' : '✗'));
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Get embedding from OpenRouter using embedding model
 */
// Simple deterministic embedding for testing RAG - generates consistent vectors for text
function generateTestEmbedding(text: string): number[] {
  // Create a 1536-dimensional vector (same as OpenAI embeddings) from text hash
  const embedding: number[] = [];
  const seed = text.length;

  for (let i = 0; i < 1536; i++) {
    // Use text characters + index to generate pseudo-random but deterministic values
    let hash = seed;
    for (let j = 0; j < Math.min(text.length, 10); j++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(j);
      hash = hash & hash; // Convert to 32bit integer
    }
    hash = Math.abs(hash + i * 73856093) ^ (seed << 13);
    // Normalize to roughly normal distribution [-1, 1]
    const value = Math.sin(hash / 1000) * Math.cos((hash + i) / 2000);
    embedding.push(value);
  }

  // Normalize vector to unit length
  let norm = 0;
  for (const v of embedding) norm += v * v;
  norm = Math.sqrt(norm);

  return embedding.map(v => v / (norm || 1));
}

async function embed(text: string): Promise<number[]> {
  // For testing: generate deterministic embeddings locally
  // In production, replace with actual embedding API (OpenAI, Cohere, etc.)
  return generateTestEmbedding(text);
}

async function uploadDocuments() {
  // Read JSONL file
  const filePath = resolve(__dirname, '../docs/datalab-output-ILP_Welcome.pdf.cleaned.jsonl');
  console.log(`Reading from: ${filePath}\n`);

  let fileContent: string;
  try {
    fileContent = readFileSync(filePath, 'utf-8');
  } catch (error) {
    console.error('Error reading file:', error);
    process.exit(1);
  }

  const lines = fileContent.split('\n').filter(line => line.trim());
  const chunks: DocChunk[] = lines.map(line => JSON.parse(line));

  console.log(`Found ${chunks.length} chunks to upload\n`);

  // Process in batches of 10
  const batchSize = 10;
  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    const batchNum = Math.floor(i / batchSize) + 1;
    const totalBatches = Math.ceil(chunks.length / batchSize);

    console.log(`[${batchNum}/${totalBatches}] Processing ${batch.length} chunks...`);

    const rows = [];

    for (const chunk of batch) {
      try {
        const embedding = await embed(chunk.content);

        rows.push({
          id: chunk.id,
          content: chunk.content,
          metadata: {
            source: chunk.source,
            section: chunk.section,
          },
          embedding: embedding,
        });

        process.stdout.write('.');
      } catch (error) {
        console.error(`\nError embedding chunk ${chunk.id}:`, error);
        errorCount++;
      }
    }

    if (rows.length === 0) {
      console.log(' Skipped (all errors)\n');
      continue;
    }

    // Insert into Supabase
    try {
      const { error } = await supabase.from('documents').upsert(rows);

      if (error) {
        console.error('\nUpload error:', error);
        errorCount += rows.length;
      } else {
        successCount += rows.length;
        console.log(` ✓\n`);
      }
    } catch (error) {
      console.error('\nDatabase error:', error);
      errorCount += rows.length;
    }

    // Rate limiting
    if (i + batchSize < chunks.length) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`Upload Complete!`);
  console.log(`✓ Success: ${successCount}`);
  if (errorCount > 0) {
    console.log(`✗ Errors: ${errorCount}`);
  }
  console.log(`${'='.repeat(50)}\n`);

  process.exit(errorCount > 0 ? 1 : 0);
}

// Run
uploadDocuments().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
