/**
 * Local Vector Storage Tests
 * Example of testing in-memory data structures
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  initializeUpstash,
  upsertVectors,
  queryVectors,
  fetchVectors,
  deleteVectors,
  semanticSearch,
  getIndexStats,
} from '../upstash-vector';

describe('Local Vector Storage', () => {
  beforeEach(async () => {
    // Initialize fresh index for each test
    await initializeUpstash();
  });

  describe('upsertVectors', () => {
    it('should add vectors to storage', async () => {
      const vectors = [
        {
          id: 'vec1',
          values: [1, 2, 3, 4],
          metadata: { type: 'practice' as const, practiceTitle: 'Test' },
        },
      ];

      const count = await upsertVectors(vectors);

      expect(count).toBe(1);

      // Verify it was stored
      const stats = await getIndexStats();
      expect(stats.totalVectorCount).toBe(1);
    });

    it('should update existing vectors', async () => {
      const vector = {
        id: 'vec1',
        values: [1, 2, 3, 4],
        metadata: { type: 'practice' as const },
      };

      await upsertVectors([vector]);

      // Update with new values
      const updated = {
        ...vector,
        values: [5, 6, 7, 8],
      };

      await upsertVectors([updated]);

      const fetched = await fetchVectors(['vec1']);
      expect(fetched[0].values).toEqual([5, 6, 7, 8]);
    });
  });

  describe('queryVectors', () => {
    it('should find similar vectors', async () => {
      const vectors = [
        { id: 'v1', values: [1, 0, 0, 0], metadata: { type: 'practice' as const } },
        { id: 'v2', values: [0, 1, 0, 0], metadata: { type: 'practice' as const } },
        { id: 'v3', values: [0.9, 0.1, 0, 0], metadata: { type: 'practice' as const } },
      ];

      await upsertVectors(vectors);

      const query = [1, 0, 0, 0];
      const results = await queryVectors(query, 2);

      expect(results).toHaveLength(2);
      expect(results[0].id).toBe('v1'); // Most similar
      expect(results[1].id).toBe('v3'); // Second most similar
    });

    it('should return scores in descending order', async () => {
      const vectors = [
        { id: 'v1', values: [1, 0, 0], metadata: { type: 'practice' as const } },
        { id: 'v2', values: [0, 1, 0], metadata: { type: 'practice' as const } },
        { id: 'v3', values: [0.9, 0.1, 0], metadata: { type: 'practice' as const } },
      ];

      await upsertVectors(vectors);

      const results = await queryVectors([1, 0, 0], 3);

      expect(results[0].score).toBeGreaterThanOrEqual(results[1].score);
      expect(results[1].score).toBeGreaterThanOrEqual(results[2].score);
    });
  });

  describe('semanticSearch', () => {
    it('should filter by type', async () => {
      const vectors = [
        {
          id: 'p1',
          values: [1, 0, 0],
          metadata: { type: 'practice' as const, practiceTitle: 'Practice 1' },
        },
        {
          id: 'f1',
          values: [1, 0, 0],
          metadata: { type: 'framework' as const, frameworkType: 'Kegan' as const },
        },
      ];

      await upsertVectors(vectors);

      const results = await semanticSearch([1, 0, 0], { type: 'practice', topK: 5 });

      expect(results).toHaveLength(1);
      expect(results[0].metadata.type).toBe('practice');
    });

    it('should filter by minimum similarity', async () => {
      const vectors = [
        { id: 'v1', values: [1, 0, 0], metadata: { type: 'practice' as const } },
        { id: 'v2', values: [0, 1, 0], metadata: { type: 'practice' as const } },
      ];

      await upsertVectors(vectors);

      const results = await semanticSearch([1, 0, 0], {
        type: 'practice',
        minSimilarity: 0.9,
        topK: 5,
      });

      // Only v1 should match with high similarity
      expect(results.length).toBeLessThanOrEqual(1);
      if (results.length > 0) {
        expect(results[0].score).toBeGreaterThanOrEqual(0.9);
      }
    });
  });

  describe('deleteVectors', () => {
    it('should remove vectors from storage', async () => {
      const vectors = [
        { id: 'v1', values: [1, 0, 0], metadata: { type: 'practice' as const } },
        { id: 'v2', values: [0, 1, 0], metadata: { type: 'practice' as const } },
      ];

      await upsertVectors(vectors);
      await deleteVectors(['v1']);

      const stats = await getIndexStats();
      expect(stats.totalVectorCount).toBe(1);

      const remaining = await fetchVectors(['v1', 'v2']);
      expect(remaining).toHaveLength(1);
      expect(remaining[0].id).toBe('v2');
    });
  });

  describe('getIndexStats', () => {
    it('should return correct vector count', async () => {
      const vectors = [
        { id: 'v1', values: [1, 0, 0], metadata: { type: 'practice' as const } },
        { id: 'v2', values: [0, 1, 0], metadata: { type: 'practice' as const } },
        { id: 'v3', values: [0, 0, 1], metadata: { type: 'practice' as const } },
      ];

      await upsertVectors(vectors);

      const stats = await getIndexStats();
      expect(stats.vectorCount).toBe(3);
      expect(stats.totalVectorCount).toBe(3);
    });
  });
});
