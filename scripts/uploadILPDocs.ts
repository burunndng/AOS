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
async function embed(text: string): Promise<number[]> {
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('Missing OPENROUTER_API_KEY or VITE_OPENROUTER_API_KEY');
  }

  try {
    // Use Qwen embedding model via OpenRouter - excellent quality and cost
    const response = await fetch('https://openrouter.ai/api/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'qwen/qwen3-embedding-8b',
        input: text.slice(0, 8000),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    const embedding = data.data[0].embedding;

    // Qwen generates 4096-dim vectors, truncate to 1536 for Supabase compatibility
    return embedding.slice(0, 1536);
  } catch (error) {
    console.error('Embedding error:', error);
    throw error;
  }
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
