/**
 * Embeddings Service Tests
 * Example of testing utility functions
 */

import { describe, it, expect } from 'vitest';
import {
  generateEmbedding,
  cosineSimilarity,
  findTopKSimilar,
} from '../embeddings';

describe('Embeddings Service', () => {
  describe('generateEmbedding', () => {
    it('should generate 1024-dimensional embedding', async () => {
      const text = 'test practice for meditation';
      const embedding = await generateEmbedding(text);

      expect(embedding).toHaveLength(1024);
      expect(embedding.every(val => typeof val === 'number')).toBe(true);
    });

    it('should generate deterministic embeddings for same text', async () => {
      const text = 'consistent test';
      const embedding1 = await generateEmbedding(text);
      const embedding2 = await generateEmbedding(text);

      expect(embedding1).toEqual(embedding2);
    });

    it('should generate different embeddings for different text', async () => {
      const embedding1 = await generateEmbedding('text one');
      const embedding2 = await generateEmbedding('text two');

      expect(embedding1).not.toEqual(embedding2);
    });

    it('should normalize embeddings to unit vectors', async () => {
      const embedding = await generateEmbedding('test');

      // Calculate magnitude
      const magnitude = Math.sqrt(
        embedding.reduce((sum, val) => sum + val * val, 0)
      );

      // Should be close to 1 (unit vector)
      expect(magnitude).toBeCloseTo(1, 5);
    });
  });

  describe('cosineSimilarity', () => {
    it('should return 1 for identical vectors', () => {
      const vec = [1, 2, 3, 4];
      const similarity = cosineSimilarity(vec, vec);

      expect(similarity).toBeCloseTo(1, 5);
    });

    it('should return 0 for orthogonal vectors', () => {
      const vec1 = [1, 0, 0, 0];
      const vec2 = [0, 1, 0, 0];
      const similarity = cosineSimilarity(vec1, vec2);

      expect(similarity).toBeCloseTo(0, 5);
    });

    it('should return -1 for opposite vectors', () => {
      const vec1 = [1, 2, 3];
      const vec2 = [-1, -2, -3];
      const similarity = cosineSimilarity(vec1, vec2);

      expect(similarity).toBeCloseTo(-1, 5);
    });

    it('should throw error for vectors of different lengths', () => {
      const vec1 = [1, 2, 3];
      const vec2 = [1, 2];

      expect(() => cosineSimilarity(vec1, vec2)).toThrow();
    });

    it('should handle zero vectors gracefully', () => {
      const vec1 = [0, 0, 0];
      const vec2 = [1, 2, 3];
      const similarity = cosineSimilarity(vec1, vec2);

      expect(similarity).toBe(0);
    });
  });

  describe('findTopKSimilar', () => {
    it('should return top K most similar candidates', () => {
      const query = [1, 0, 0];
      const candidates = [
        { id: '1', embedding: [1, 0, 0], metadata: {} },
        { id: '2', embedding: [0, 1, 0], metadata: {} },
        { id: '3', embedding: [0.9, 0.1, 0], metadata: {} },
        { id: '4', embedding: [0.8, 0.2, 0], metadata: {} },
      ];

      const results = findTopKSimilar(query, candidates, 2);

      expect(results).toHaveLength(2);
      expect(results[0].id).toBe('1'); // Most similar
      expect(results[1].id).toBe('3'); // Second most similar
    });

    it('should sort by similarity descending', () => {
      const query = [1, 1, 0];
      const candidates = [
        { id: 'low', embedding: [0, 0, 1], metadata: {} },
        { id: 'high', embedding: [1, 1, 0], metadata: {} },
        { id: 'medium', embedding: [1, 0, 0], metadata: {} },
      ];

      const results = findTopKSimilar(query, candidates, 3);

      expect(results[0].id).toBe('high');
      expect(results[0].similarity).toBeGreaterThan(results[1].similarity);
      expect(results[1].similarity).toBeGreaterThan(results[2].similarity);
    });

    it('should include metadata in results', () => {
      const query = [1, 0, 0];
      const metadata = { practiceTitle: 'Test Practice', difficulty: 'beginner' };
      const candidates = [
        { id: '1', embedding: [1, 0, 0], metadata },
      ];

      const results = findTopKSimilar(query, candidates, 1);

      expect(results[0].metadata).toEqual(metadata);
    });
  });
});
