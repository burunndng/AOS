/**
 * Seed Practices Script
 * Seeds all practices from frontend constants into PostgreSQL database
 * Optionally indexes them in Upstash Vector for semantic search
 * Run with: npx ts-node scripts/seed-practices.ts
 */

import { initializeDatabase, getDatabase } from '../api/lib/db.js';
import { initializeUpstash, batchUpsertVectors } from '../api/lib/upstash-vector.js';
import { generateEmbeddingWithMetadata } from '../api/lib/embeddings.js';
import type { PineconeVector, PineconeVectorMetadata } from '../api/lib/types.js';
import { practices as allPractices } from '../constants.js';

/**
 * Convert practices from constants into database format
 */
function getPracticesData(): any[] {
  const practicesArray: any[] = [];

  // Iterate through all practice modules (body, mind, spirit, shadow)
  for (const [category, practiceList] of Object.entries(allPractices)) {
    if (Array.isArray(practiceList)) {
      for (const practice of practiceList) {
        practicesArray.push({
          id: practice.id,
          name: practice.name,
          description: practice.description,
          category: category,
          why: practice.why || '',
          evidence: typeof practice.evidence === 'string'
            ? practice.evidence
            : Array.isArray(practice.evidence)
              ? practice.evidence.join('; ')
              : '',
          roi: practice.roi || 'MEDIUM',
          difficulty: practice.difficulty || 'Medium',
          duration: practice.timePerWeek ? Math.round(practice.timePerWeek * 60) : undefined,
          timePerWeek: practice.timePerWeek,
          how: practice.how || [],
          customizationQuestion: practice.customizationQuestion || '',
          affectsSystem: practice.affectsSystem || [],
          imageUrl: practice.imageUrl || undefined,
        });
      }
    }
  }

  return practicesArray;
}

/**
 * Seed all practices
 */
async function seedPractices(): Promise<void> {
  console.log('\n🌱 SEEDING PRACTICES\n');

  try {
    // Initialize services
    console.log('📦 Initializing services...');
    const db = await initializeDatabase();
    await initializeUpstash();

    // Get all practices
    const practicesData = getPracticesData();
    console.log(`✓ Found ${practicesData.length} practices to seed\n`);

    // Create practice records and vectors
    const vectors: PineconeVector[] = [];

    for (let i = 0; i < practicesData.length; i++) {
      const practice = practicesData[i];

      try {
        // Map to Prisma schema fields
        const practiceRecord = {
          id: practice.id,
          name: practice.name,
          description: practice.description,
          why: practice.why,
          evidence: practice.evidence,
          how: practice.how,
          difficulty: practice.difficulty,
          affectsSystem: practice.affectsSystem,
          roi: practice.roi,
          duration: practice.duration,
          timePerWeek: practice.timePerWeek,
          customizationQuestion: practice.customizationQuestion,
          imageUrl: practice.imageUrl,
        };

        // Save to database
        await db.addPractice(practiceRecord);

        // Generate embedding from practice content
        const summary = `${practice.name}. ${practice.description}. ${practice.why}. Evidence: ${practice.evidence}`;
        const embeddingResult = await generateEmbeddingWithMetadata(summary, {
          type: 'practice',
          practiceId: practice.id,
          practiceTitle: practice.name,
          category: practice.category,
          difficulty: practice.difficulty,
          duration: practice.duration,
          evidence: practice.evidence,
          roi: practice.roi,
          affectsSystem: practice.affectsSystem,
          description: practice.description,
        } as PineconeVectorMetadata);

        // Create vector for semantic search
        const vector: PineconeVector = {
          id: `practice-${practice.id}`,
          values: embeddingResult.embedding,
          metadata: embeddingResult.metadata as PineconeVectorMetadata,
        };

        vectors.push(vector);

        // Progress indicator
        const progress = ((i + 1) / practicesData.length) * 100;
        process.stdout.write(
          `\rProcessing: ${progress.toFixed(1)}% (${i + 1}/${practicesData.length}) - ${practice.name.substring(0, 40)}`,
        );
      } catch (err) {
        console.error(`\n✗ Error processing practice ${practice.id}:`, err);
        // Continue with next practice
      }
    }

    console.log('\n');

    // Insert vectors into Upstash Vector for semantic search
    console.log(`📍 Indexing ${vectors.length} practices in vector store...`);
    let indexed = 0;
    await batchUpsertVectors(vectors, 50, (current, total) => {
      const progress = (current / total) * 100;
      indexed = current;
      process.stdout.write(
        `\rIndexing: ${progress.toFixed(1)}% (${current}/${total})`,
      );
    });
    console.log(`\n✓ All ${indexed} practices indexed in vector store`);

    // Get stats
    const stats = await db.getStats();
    console.log(`\n📊 SEED SUMMARY:`);
    console.log(`  • Practices in database: ${stats.practicesCount}`);
    console.log(`  • User sessions: ${stats.userSessionsCount}`);
    console.log(`  • Embeddings stored: ${stats.embeddingsCount}`);
    console.log(`\n✅ SEEDING COMPLETE!\n`);

  } catch (error) {
    console.error('❌ Error seeding practices:', error);
    process.exit(1);
  }
}

// Run seed if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  seedPractices().then(() => {
    process.exit(0);
  });
}
