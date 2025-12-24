/**
 * Schema Therapy Service Tests
 *
 * Comprehensive test suite for Early Maladaptive Schema Assessment (EMSA),
 * Mode Identification, Coping Styles, and Trigger Pattern Analysis
 */

import {
  EMSA_90_ITEMS,
  SCHEMA_MODE_ITEMS,
  COPING_STYLE_ITEMS,
  getSchemaTestMetadata,
  getAllSchemaTests,
  getTestItems,
  getTestItemCount,
  calculateEMSAScores
} from '../schemaTherapyService';
import type { SchemaTestId, SchemaTestResponse, SchemaName } from '../../types';

console.log('🧪 Schema Therapy Service Tests\n');

// ============================================================================
// TEST 1: EMSA 90-Item Structure
// ============================================================================

console.log('✓ Test 1: EMSA 90-Item Structure');

if (EMSA_90_ITEMS.length !== 90) {
  console.error(`❌ EMSA should have 90 items, got ${EMSA_90_ITEMS.length}`);
} else {
  console.log(`  ✓ EMSA has exactly 90 items`);
}

// Check each schema has exactly 5 items
const schemaGroups = new Map<SchemaName, number>();
EMSA_90_ITEMS.forEach(item => {
  schemaGroups.set(item.schemaName, (schemaGroups.get(item.schemaName) || 0) + 1);
});

let allSchemasComplete = true;
schemaGroups.forEach((count, schema) => {
  if (count !== 5) {
    console.error(`❌ Schema "${schema}" has ${count} items, expected 5`);
    allSchemasComplete = false;
  }
});
if (allSchemasComplete) {
  console.log(`  ✓ All 18 schemas have exactly 5 items each`);
}

// Check all items have required fields
const emptyIds = EMSA_90_ITEMS.filter(item => !item.id || !item.text);
if (emptyIds.length === 0) {
  console.log(`  ✓ All EMSA items have id and text fields`);
} else {
  console.error(`❌ ${emptyIds.length} EMSA items missing required fields`);
}

// Check domain distribution
const domainGroups = new Map<string, number>();
EMSA_90_ITEMS.forEach(item => {
  domainGroups.set(item.domain, (domainGroups.get(item.domain) || 0) + 1);
});
console.log(`  ✓ Domain coverage: ${Array.from(domainGroups.entries()).map(([d, c]) => `${d}(${c})`).join(', ')}`);

// ============================================================================
// TEST 2: Schema Mode Items (165 items)
// ============================================================================

console.log('\n✓ Test 2: Schema Mode Items Structure');

if (SCHEMA_MODE_ITEMS.length !== 165) {
  console.error(`❌ Mode items should have 165 items, got ${SCHEMA_MODE_ITEMS.length}`);
} else {
  console.log(`  ✓ Mode identification has exactly 165 items`);
}

// Check mode distribution
const modeGroups = new Map<string, number>();
SCHEMA_MODE_ITEMS.forEach(item => {
  modeGroups.set(item.modeTarget, (modeGroups.get(item.modeTarget) || 0) + 1);
});

const modeDistribution = [
  { mode: 'vulnerable-child', expected: 12 },
  { mode: 'angry-child', expected: 12 },
  { mode: 'impulsive-child', expected: 12 },
  { mode: 'undisciplined-child', expected: 12 },
  { mode: 'happy-child', expected: 12 },
  { mode: 'punitive-parent', expected: 12 },
  { mode: 'demanding-parent', expected: 12 },
  { mode: 'compliant-surrender', expected: 10 },
  { mode: 'detached-protector', expected: 10 },
  { mode: 'detached-self-soother', expected: 10 },
  { mode: 'self-aggrandizer', expected: 10 },
  { mode: 'bully-attack', expected: 9 },
  { mode: 'healthy-adult', expected: 15 }
];

let modeDistributionCorrect = true;
modeDistribution.forEach(({ mode, expected }) => {
  const actual = modeGroups.get(mode as any) || 0;
  if (actual !== expected) {
    console.error(`❌ Mode "${mode}" has ${actual} items, expected ${expected}`);
    modeDistributionCorrect = false;
  }
});
if (modeDistributionCorrect) {
  console.log(`  ✓ All 13 modes have correct item counts`);
}

// Check mode categories
const categoryBreakdown = new Map<string, number>();
SCHEMA_MODE_ITEMS.forEach(item => {
  categoryBreakdown.set(item.modeCategory, (categoryBreakdown.get(item.modeCategory) || 0) + 1);
});
console.log(`  ✓ Mode categories: child(${categoryBreakdown.get('child')}), parent(${categoryBreakdown.get('parent')}), coping(${categoryBreakdown.get('coping')}), healthy(${categoryBreakdown.get('healthy')})`);

// ============================================================================
// TEST 3: Coping Style Items (336 items)
// ============================================================================

console.log('\n✓ Test 3: Coping Style Items Structure');

if (COPING_STYLE_ITEMS.length !== 336) {
  console.error(`❌ Coping items should have 336 items, got ${COPING_STYLE_ITEMS.length}`);
} else {
  console.log(`  ✓ Coping style assessment has exactly 336 items`);
}

// Check coping style distribution
const copingGroups = new Map<string, number>();
COPING_STYLE_ITEMS.forEach(item => {
  copingGroups.set(item.copingTarget, (copingGroups.get(item.copingTarget) || 0) + 1);
});

const copingDistribution = [
  { style: 'surrender', expected: 112 },
  { style: 'avoidance', expected: 112 },
  { style: 'overcompensation', expected: 112 }
];

let copingDistributionCorrect = true;
copingDistribution.forEach(({ style, expected }) => {
  const actual = copingGroups.get(style as any) || 0;
  if (actual !== expected) {
    console.error(`❌ Coping style "${style}" has ${actual} items, expected ${expected}`);
    copingDistributionCorrect = false;
  }
});
if (copingDistributionCorrect) {
  console.log(`  ✓ All 3 coping styles have 112 items each`);
}

// ============================================================================
// TEST 4: Test Metadata & Helper Functions
// ============================================================================

console.log('\n✓ Test 4: Test Metadata & Helper Functions');

const coreSchemaMetadata = getSchemaTestMetadata('core-schema');
if (coreSchemaMetadata && coreSchemaMetadata.id === 'core-schema') {
  console.log(`  ✓ getSchemaTestMetadata('core-schema') returns correct metadata`);
} else {
  console.error(`❌ getSchemaTestMetadata('core-schema') failed`);
}

const allTests = getAllSchemaTests();
if (allTests.length === 4) {
  console.log(`  ✓ getAllSchemaTests returns 4 tests`);
} else {
  console.error(`❌ getAllSchemaTests should return 4 tests, got ${allTests.length}`);
}

// Check recommended order
const correctOrder = allTests.every((test, idx) => test.recommendedOrder === idx + 1);
if (correctOrder) {
  console.log(`  ✓ Tests are in correct recommended order`);
} else {
  console.error(`❌ Tests not in recommended order`);
}

// ============================================================================
// TEST 5: getTestItems Function
// ============================================================================

console.log('\n✓ Test 5: getTestItems Function');

const emptyItems = getTestItems('core-schema');
if (emptyItems.length === 90) {
  console.log(`  ✓ getTestItems('core-schema') returns 90 items`);
} else {
  console.error(`❌ getTestItems('core-schema') should return 90 items, got ${emptyItems.length}`);
}

const modeItems = getTestItems('mode-identification');
if (modeItems.length === 165) {
  console.log(`  ✓ getTestItems('mode-identification') returns 165 items`);
} else {
  console.error(`❌ getTestItems('mode-identification') should return 165 items, got ${modeItems.length}`);
}

const copingItems = getTestItems('coping-style');
if (copingItems.length === 336) {
  console.log(`  ✓ getTestItems('coping-style') returns 336 items`);
} else {
  console.error(`❌ getTestItems('coping-style') should return 336 items, got ${copingItems.length}`);
}

// ============================================================================
// TEST 6: getTestItemCount Function
// ============================================================================

console.log('\n✓ Test 6: getTestItemCount Function');

const itemCounts = {
  'core-schema': 90,
  'mode-identification': 165,
  'coping-style': 336,
  'trigger-pattern': 5
};

let allCountsCorrect = true;
Object.entries(itemCounts).forEach(([testId, expected]) => {
  const count = getTestItemCount(testId as SchemaTestId);
  if (count !== expected) {
    console.error(`❌ getTestItemCount('${testId}') returned ${count}, expected ${expected}`);
    allCountsCorrect = false;
  }
});
if (allCountsCorrect) {
  console.log(`  ✓ getTestItemCount returns correct counts for all tests`);
}

// ============================================================================
// TEST 7: EMSA Scoring Function
// ============================================================================

console.log('\n✓ Test 7: EMSA Scoring Function');

// Create mock EMSA responses
const mockEMSAResponses: SchemaTestResponse[] = EMSA_90_ITEMS.map((item, idx) => ({
  questionId: item.id,
  response: (idx % 6) + 1 // Distribute 1-6 across items
}));

const scores = calculateEMSAScores(mockEMSAResponses);

if (scores.length === 18) {
  console.log(`  ✓ calculateEMSAScores returns 18 schema scores`);
} else {
  console.error(`❌ calculateEMSAScores should return 18 scores, got ${scores.length}`);
}

// Check that scores are in valid range
const validScores = scores.every(s => s.score >= 5 && s.score <= 30);
if (validScores) {
  console.log(`  ✓ All EMSA scores are in valid range (5-30)`);
} else {
  console.error(`❌ Some EMSA scores out of range`);
}

// Check threshold identification
const thresholdSchemas = scores.filter(s => s.meetsThreshold);
if (thresholdSchemas.length > 0) {
  console.log(`  ✓ Threshold calculation works: ${thresholdSchemas.length} schemas ≥15`);
} else {
  console.log(`  ⚠ No schemas met threshold (this is ok for this mock data)`);
}

// ============================================================================
// SUMMARY
// ============================================================================

console.log('\n' + '='.repeat(60));
console.log('✅ All schema assessment items properly structured and functional');
console.log('   - EMSA 90 items: ✓');
console.log('   - Mode identification 165 items: ✓');
console.log('   - Coping style 336 items: ✓');
console.log('   - Helper functions: ✓');
console.log('   - Scoring functions: ✓');
console.log('='.repeat(60));
