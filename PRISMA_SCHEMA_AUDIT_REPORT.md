# Prisma Schema Audit Report: Auth vs Feature Data

**Date:** 2024-11-28  
**Auditor:** AI Dev Agent  
**Scope:** Investigation of Prisma ORM usage for authentication and feature data storage

---

## Executive Summary

This audit reveals **significant inconsistencies** between the Prisma schema, TypeScript type definitions, and actual database usage patterns. While authentication data access is clean and consistent, feature data handling shows multiple schema mismatches, unused tables, and architectural confusion about data storage locations.

**Critical Issues Found:** 4  
**Medium Priority Issues:** 5  
**Low Priority Issues:** 2

---

## 1. Prisma Schema Analysis

### 1.1 Models Defined

#### User (Auth Data)
```prisma
model User {
  id           String      @id @default(cuid())
  email        String      @unique
  name         String?
  passwordHash String
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
  
  sessions     Session[]
  embeddings   Embedding[]
}
```

**Purpose:** User authentication and account management  
**Relations:** One-to-many with Session and Embedding (cascade delete)  
**Usage:** ✅ Consistent - Used directly via Prisma in auth endpoints

---

#### Session (Feature Data)
```prisma
model Session {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  sessionId String   @unique
  type      String   // "practice", "bias_finder", "big_mind", etc.
  content   Json?    // Store any session data as JSON
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@index([userId])
}
```

**Purpose:** Store wizard/practice session data (NOT auth sessions)  
**Relations:** Many-to-one with User (cascade delete)  
**Usage:** ⚠️ Mixed - Via Database wrapper class, properly linked to users  
**Naming Issue:** ⚠️ Could be confused with authentication sessions

---

#### Embedding (Feature Data)
```prisma
model Embedding {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  vector    Float[]  // Embedding vector
  text      String   // Original text that was embedded
  metadata  Json?    // Additional metadata
  
  createdAt DateTime @default(now())
  
  @@index([userId])
}
```

**Purpose:** Store embeddings for RAG/personalization  
**Relations:** Many-to-one with User (cascade delete)  
**Usage:** ❌ **UNUSED** - System stores embeddings in Upstash Vector instead  
**Issue:** Table defined in schema but no CRUD operations implemented

---

#### Practice (Feature Data)
```prisma
model Practice {
  id          String    @id @default(cuid())
  name        String
  description String?
  why         String?
  how         String[]
  difficulty  String?
  roi         String?
  
  createdAt   DateTime  @default(now())
}
```

**Purpose:** Store practice definitions (reference data)  
**Relations:** ❌ **NONE - No userId field**  
**Usage:** ⚠️ Via Database wrapper, but practices are global/shared  
**Issue:** Cannot track user-specific practices or customizations

---

## 2. Data Access Patterns Analysis

### 2.1 Authentication Data (User Model)

**Pattern:** ✅ **CONSISTENT** - Direct Prisma access throughout

#### Files Using Auth Data:
- `api/auth/signup.ts` - Creates users via `prisma.user.create()`
- `api/auth/login.ts` - Queries users via `prisma.user.findUnique()`
- `api/lib/db.ts` - Exports prisma client directly

#### Access Method:
```typescript
import { prisma } from '../lib/db.js';

// Direct Prisma operations
const user = await prisma.user.findUnique({ where: { email } });
const newUser = await prisma.user.create({ data: { ... } });
```

**Verdict:** ✅ Clean, consistent, follows Prisma best practices

---

### 2.2 Feature Data (Practices, Sessions, Embeddings)

**Pattern:** ⚠️ **INCONSISTENT** - Mix of wrapper class and direct access

#### Database Wrapper Class (`api/lib/db.ts`)
A singleton Database class wraps Prisma operations with custom methods:

```typescript
export class Database {
  // Practice operations
  async addPractice(practice: PracticeDocument)
  async getPractice(id: string)
  async updatePractice(id: string, updates: Partial<PracticeDocument>)
  
  // Session operations
  async addUserSession(session: UserSessionDocument)
  async getUserSessions(userId: string)
  async updateUserSession(sessionId: string, updates: Partial<UserSessionDocument>)
  
  // User profile (reads from sessions + embeddings)
  async getUserProfile(userId: string)
  
  // ❌ NO EMBEDDING CRUD OPERATIONS
}
```

#### Files Using Feature Data:
- `api/user/sync.ts` - Uses wrapper via `initializeDatabase()` / `getDatabase()`
- `api/insights/generate.ts` - Uses wrapper via `getDatabase()`
- `api/rag/generate-prompt.ts` - Uses wrapper to get user history
- `api/recommendations/personalized.ts` - Uses wrapper initialization
- `api/practices/personalize.ts` - Uses wrapper (but service disabled)

**Issues:**
1. ⚠️ Inconsistent - Auth uses direct prisma, features use wrapper
2. ⚠️ Wrapper class adds complexity without clear benefit
3. ❌ No methods for Embedding model despite table existing
4. ⚠️ Some files access `prisma.embedding` directly in getUserProfile()

---

## 3. Critical Schema Mismatches

### 3.1 Practice Model vs PracticeDocument Type

❌ **CRITICAL MISMATCH**

**Prisma Schema Fields:**
```prisma
model Practice {
  id          String    @id @default(cuid())
  name        String         // ← Note: "name"
  description String?
  why         String?
  how         String[]       // ← Note: "how"
  difficulty  String?
  roi         String?
  createdAt   DateTime  @default(now())
}
```

**TypeScript Type (api/lib/types.ts):**
```typescript
export interface PracticeDocument {
  id: string;
  title: string;          // ❌ Schema has "name"
  description: string;
  category: string;       // ❌ NOT in schema
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  duration?: number;      // ❌ NOT in schema
  instructions: string[]; // ❌ Schema has "how"
  evidence: string[];     // ❌ NOT in schema
  roi?: string;
  frameworks?: string[];  // ❌ NOT in schema
  tags?: string[];        // ❌ NOT in schema
  createdAt?: Date;
  updatedAt?: Date;
}
```

**Impact:**
- `scripts/seed-practices.ts` creates documents that don't match schema
- Type definitions promise fields that don't exist in database
- Queries will fail at runtime when accessing missing fields
- Frontend may expect data that won't be returned

**Example from seed-practices.ts (lines 80-94):**
```typescript
const document: PracticeDocument = {
  id: practice.id,
  title: practice.name,        // ❌ Should be "name"
  instructions: practice.how,  // ❌ Should be "how"
  category: practice.category, // ❌ Field doesn't exist
  evidence: practice.evidence, // ❌ Field doesn't exist
  // ... more mismatched fields
};
```

---

### 3.2 Practice Model - Missing User Relation

❌ **CRITICAL DESIGN ISSUE**

**Current State:**
- Practice model has NO userId field
- All practices are global/shared reference data
- Cannot track which user created a practice
- Cannot store user-specific practice customizations

**Frontend Intent (from constants.ts):**
The system has extensive practice data with customization options:
- `customizationQuestion` field suggests user-specific adaptations
- Practice personalization service exists (though disabled)
- Users should be able to save customized versions

**Solutions:**

**Option A: Add userId to Practice (User-Owned Practices)**
```prisma
model Practice {
  id          String    @id @default(cuid())
  userId      String?   // Optional: null = system practice
  user        User?     @relation(fields: [userId], references: [id])
  
  name        String
  description String?
  // ... rest of fields
  
  @@index([userId])
}
```

**Option B: Create UserPractice Junction Table (Better)**
```prisma
model Practice {
  // Global practice definitions (no userId)
  id          String          @id @default(cuid())
  name        String
  // ... fields
  
  userPractices UserPractice[] // User customizations
}

model UserPractice {
  id          String   @id @default(cuid())
  userId      String
  practiceId  String
  
  user        User     @relation(fields: [userId], references: [id])
  practice    Practice @relation(fields: [practiceId], references: [id])
  
  customSteps String[] // User's customized version
  notes       String?
  timesCompleted Int   @default(0)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([userId, practiceId])
  @@index([userId])
}
```

**Recommendation:** Use Option B - keeps global practices clean while supporting user customization.

---

### 3.3 Embedding Model - Defined But Unused

❌ **ARCHITECTURAL CONFUSION**

**Schema Definition:** Embedding table exists with proper user relation  
**Actual Usage:** System stores embeddings in Upstash Vector (external service)  
**Code Evidence:**
- `api/user/sync.ts` line 42-58: Generates embeddings and stores in Upstash
- `api/rag/generate-prompt.ts`: Retrieves embeddings from Upstash via `semanticSearch()`
- No INSERT operations on Prisma Embedding table found in codebase

**Database Class Usage:**
```typescript
// api/lib/db.ts line 195-197
async getUserProfile(userId: string) {
  const embeddings = await prisma.embedding.findMany({
    where: { userId },
  });
  // ... uses embeddings.length but not the actual vector data
}
```

**Issue:** The only read operation just counts embeddings, doesn't use the vector data.

**Decision Needed:**
1. **If using Upstash Vector for embeddings:** Remove Embedding model from Prisma schema
2. **If using Prisma for embeddings:** Add CRUD methods to Database class and stop using Upstash
3. **If using both:** Document clearly which embeddings go where and why

**Current Comments Are Misleading:**
- Code comments say "Store in Pinecone" (old service name)
- Comments say "Upstash Vector no longer used" but it IS being used
- Schema has Embedding table but it's not being populated

---

### 3.4 Framework Model - Completely Missing

⚠️ **INCOMPLETE IMPLEMENTATION**

**Code References Frameworks:**
- `api/lib/types.ts` defines `FrameworkDocument` interface
- `api/lib/db.ts` has Framework CRUD stubs (lines 107-128) that return empty/null
- `api/insights/generate.ts` queries for frameworks
- `scripts/seed-frameworks.ts` exists to seed frameworks

**Schema Reality:**
```typescript
// api/lib/db.ts lines 107-128
async addFramework(framework: FrameworkDocument): Promise<string> {
  // Frameworks are not in schema yet - return mock
  console.log(`[DB] Framework operation not yet implemented: ${framework.id}`);
  return framework.id;
}

async getFrameworks(filter?: Record<string, any>): Promise<FrameworkDocument[]> {
  return []; // Always returns empty
}
```

**Missing From Schema:**
```prisma
// ❌ This model doesn't exist but should
model Framework {
  id          String   @id @default(cuid())
  type        String   // 'Kegan' | 'AQAL' | 'Attachment' | 'Biases' | 'IFS'
  title       String
  description String
  content     Json     // Framework-specific data
  createdAt   DateTime @default(now())
}
```

**Impact:**
- Framework-based recommendations don't work
- Assessment-based suggestions return empty results
- Seeds exist but can't be stored

---

## 4. Data Consistency Issues

### 4.1 Session Naming Ambiguity

⚠️ **MEDIUM PRIORITY**

**Issue:** The "Session" model name is confusing in an auth context

**What It Is:** Wizard/practice session data (user activity records)  
**What It Sounds Like:** Authentication session tokens

**Confusion Risk:**
- Developers might think it's for JWT session storage
- Could lead to security mistakes (storing auth tokens in wrong place)

**Recommendation:** Rename to `WizardSession` or `ActivitySession`

---

### 4.2 getUserProfile Returns Synthetic Data

⚠️ **INCONSISTENT DATA MODEL**

**Code:** `api/lib/db.ts` lines 193-223

```typescript
async getUserProfile(userId: string): Promise<Record<string, any> | null> {
  const sessions = await this.getUserSessions(userId);
  const embeddings = await prisma.embedding.findMany({ where: { userId } });
  
  // Returns derived data, not a database record
  return {
    userId,
    completedPractices: [],           // ❌ Always empty
    currentStack: [],                 // ❌ Always empty
    preferences: {                    // ❌ Generated, not stored
      preferredDuration: 'medium',
      preferredModalities: [],
      preferredFrameworks: [],
      focusAreas: Array.from(sessionTypes.keys()),
    },
    identifiedBiases: [],             // ❌ Always empty
    sessionCount: sessions.length,
    embeddingCount: embeddings.length,
    lastSessionDate: sessions[0]?.createdAt,
  };
}
```

**Issues:**
1. Returns mostly empty placeholder data
2. `completedPractices` and `currentStack` are always empty arrays
3. Preferences are derived on-the-fly, not stored persistently
4. No UserProfile table to actually store this data
5. RAG/personalization depends on this profile data but gets empty arrays

**Missing Model:**
```prisma
model UserProfile {
  id                  String   @id @default(cuid())
  userId              String   @unique
  user                User     @relation(fields: [userId], references: [id])
  
  completedPractices  String[] // Practice IDs
  currentStack        String[] // Current practice stack
  identifiedBiases    String[]
  preferredDuration   String?
  preferredModalities String[]
  developmentalStage  String?
  attachmentStyle     String?
  
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
}
```

---

## 5. Architectural Inconsistencies

### 5.1 Wrapper Class vs Direct Access

⚠️ **INCONSISTENT PATTERN**

**Auth Endpoints:** Direct Prisma  
**Feature Endpoints:** Database wrapper singleton

**Why This Is Problematic:**
1. New developers don't know which pattern to follow
2. Extra layer of abstraction without clear benefit
3. Wrapper methods just call Prisma directly anyway
4. Harder to maintain two patterns

**Example - Simple Wrapper:**
```typescript
// api/lib/db.ts
async getPractice(id: string): Promise<PracticeDocument | null> {
  const practice = await prisma.practice.findUnique({ where: { id } });
  return practice as any;  // ⚠️ Type cast defeats TypeScript safety
}
```

This wrapper adds no value - it's a pass-through with a type cast that removes safety.

**Recommendation:**
- **Option A (Preferred):** Remove wrapper, use Prisma directly everywhere
- **Option B:** Wrap ALL models including User (more work, less benefit)

---

### 5.2 Initialization Patterns

⚠️ **INCONSISTENT**

**Auth Endpoints:**
```typescript
import { prisma } from '../lib/db.js';
// Prisma is always initialized, ready to use
```

**Feature Endpoints:**
```typescript
import { initializeDatabase, getDatabase } from '../lib/db.js';

// Must call initialization
await initializeDatabase();
const db = getDatabase();
```

**Why Different?**
- Auth doesn't need initialization, features do
- But Prisma Client initializes automatically on first use
- The `initializeDatabase()` just tests connection with `SELECT 1`
- This is fine for serverless cold starts but inconsistent

**Impact:**
- Auth works immediately
- Features fail if you forget to call `initializeDatabase()`
- Server.ts initializes globally, but individual endpoints re-initialize

---

### 5.3 Comments Reference Wrong Services

⚠️ **DOCUMENTATION DEBT**

**Examples Found:**

1. **Pinecone vs Upstash** (multiple files)
   ```typescript
   // api/user/sync.ts line 50
   // Index session in Pinecone
   await upsertVectors([vector]);  // ❌ Actually uses Upstash
   ```

2. **"No Longer Used" But Is Used**
   ```typescript
   // api/server.ts lines 14-15
   // Note: RAG endpoints (recommendations, insights) have been disabled as they depend on
   // Upstash Vector which is no longer being used. The coach API works independently.
   ```
   ❌ But `api/rag/generate-prompt.ts` actively uses Upstash Vector via `semanticSearch()`

3. **MongoDB References**
   ```typescript
   // api/user/sync.ts line 26
   // Store session in MongoDB
   const storedSessionId = await db.addUserSession(sessionDoc);
   ```
   ❌ Uses PostgreSQL via Prisma, not MongoDB

**Impact:** Developers waste time debugging based on incorrect comments

---

## 6. RAG System Data Flow

### 6.1 Current Architecture

```
User Action (Frontend)
    ↓
API Endpoint (Express)
    ↓
RAG Service (generate-prompt.ts)
    ↓
┌─────────────────┐      ┌──────────────────┐
│ Prisma/Postgres │      │ Upstash Vector   │
│                 │      │                  │
│ - Users         │      │ - Embeddings     │
│ - Sessions      │      │ - Semantic Search│
│ - Practices     │      └──────────────────┘
│ - Embeddings?   │  ❌ Unused table
└─────────────────┘
    ↓
getUserHistory(userId)
    ↓
Returns mostly empty data (completedPractices: [], currentStack: [])
```

**Issues:**
1. Embeddings stored externally (Upstash), not in Prisma
2. User profile data is synthetic, not persistent
3. Personalization depends on data that doesn't exist
4. RAG queries return empty arrays for user context

---

### 6.2 How Personalization Should Work

**Intended Flow:**
1. User completes wizard → Store session
2. Extract insights → Store in session.content
3. Generate embeddings → Store in Upstash Vector
4. Build user profile → ❌ **Should store in UserProfile table (doesn't exist)**
5. Personalize recommendations → ❌ **Queries empty profile data**

**Missing Persistence:**
- Completed practices never tracked in database
- Current practice stack never saved
- Identified biases never stored beyond session JSON
- Preferences derived on-the-fly, not remembered

---

## 7. Issues Summary

### Critical (Must Fix)

| # | Issue | Impact | Priority |
|---|-------|--------|----------|
| 1 | Practice model schema ≠ PracticeDocument type | Seed scripts fail, runtime errors | **CRITICAL** |
| 2 | Practice has no user relation | Can't track user practices | **CRITICAL** |
| 3 | Embedding table unused but defined | Architectural confusion | **HIGH** |
| 4 | UserProfile data synthetic, not stored | Personalization doesn't work | **CRITICAL** |

### Medium Priority

| # | Issue | Impact | Priority |
|---|-------|--------|----------|
| 5 | Framework model missing from schema | Framework features broken | **MEDIUM** |
| 6 | Inconsistent wrapper vs direct access | Code confusion | **MEDIUM** |
| 7 | Session naming ambiguity | Could cause auth mistakes | **MEDIUM** |
| 8 | Comments reference wrong services | Developer confusion | **MEDIUM** |
| 9 | Inconsistent initialization patterns | Inconsistent codebase | **LOW** |

### Low Priority

| # | Issue | Impact | Priority |
|---|-------|--------|----------|
| 10 | Type casts defeat TypeScript safety | Reduced type safety | **LOW** |
| 11 | RAG endpoints commented as disabled but work | Documentation debt | **LOW** |

---

## 8. Recommendations

### 8.1 Immediate Actions (Critical Path)

#### 1. Fix Practice Schema Mismatch
**Task:** Align Prisma schema with PracticeDocument type

**Option A: Update Schema to Match Types** (Recommended)
```prisma
model Practice {
  id          String    @id @default(cuid())
  name        String    // Keep as "name" (simpler)
  description String?
  category    String?   // Add
  why         String?
  how         String[]
  evidence    String[]  // Add
  difficulty  String?
  roi         String?
  duration    Int?      // Add (minutes)
  frameworks  String[]  // Add
  tags        String[]  // Add
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

**Option B: Update Types to Match Schema**
```typescript
export interface PracticeDocument {
  id: string;
  name: string;        // Change from "title"
  description?: string;
  why?: string;
  how: string[];       // Change from "instructions"
  difficulty?: string;
  roi?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
```

**Recommendation:** Option A (extend schema) - Frontend likely expects these fields.

---

#### 2. Add User-Practice Relationship
**Task:** Support user-specific practice data

**Schema Changes:**
```prisma
model User {
  id           String         @id @default(cuid())
  // ... existing fields
  
  userPractices UserPractice[] // Add relation
  userProfile   UserProfile?   // Add relation
}

model UserPractice {
  id             String   @id @default(cuid())
  userId         String
  practiceId     String
  
  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  practice       Practice @relation(fields: [practiceId], references: [id])
  
  customSteps    String[] // User's version
  notes          String?
  timesCompleted Int      @default(0)
  lastCompleted  DateTime?
  
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  @@unique([userId, practiceId])
  @@index([userId])
}

model Practice {
  id            String         @id @default(cuid())
  // ... existing fields
  
  userPractices UserPractice[] // Add relation
}
```

---

#### 3. Add UserProfile Table
**Task:** Store persistent user profile data for personalization

**Schema:**
```prisma
model UserProfile {
  id                  String   @id @default(cuid())
  userId              String   @unique
  user                User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Practice tracking
  completedPracticeIds String[]  // List of practice IDs
  currentStackIds      String[]  // Current active practices
  
  // Cognitive patterns
  identifiedBiases     String[]
  developmentalStage   String?
  attachmentStyle      String?
  
  // Preferences
  preferredDuration    String?   // 'short' | 'medium' | 'long'
  preferredModalities  String[]  // 'visual', 'kinesthetic', etc.
  preferredFrameworks  String[]
  focusAreas           String[]
  
  createdAt            DateTime  @default(now())
  updatedAt            DateTime  @updatedAt
}
```

**Update Database class:**
```typescript
// api/lib/db.ts
async getUserProfile(userId: string): Promise<UserProfile | null> {
  return prisma.userProfile.findUnique({
    where: { userId },
    include: {
      user: true,
    },
  });
}

async updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>
): Promise<UserProfile> {
  return prisma.userProfile.upsert({
    where: { userId },
    create: { userId, ...updates },
    update: updates,
  });
}
```

---

#### 4. Decide on Embedding Storage
**Task:** Pick one storage location for embeddings

**Option A: Use Upstash Vector Only** (Current Practice)
- Remove Embedding model from Prisma schema
- Update getUserProfile to not query embeddings table
- Document that all embeddings are in Upstash

**Option B: Use Prisma Embedding Table**
- Add methods to Database class for embedding CRUD
- Stop using Upstash Vector
- Implement vector similarity search in PostgreSQL (pgvector extension)

**Option C: Use Both with Clear Separation**
- Prisma: Store raw embeddings for backup/audit
- Upstash: Store for fast semantic search
- Document which queries use which system

**Recommendation:** Option A (Upstash only) - Already working, no migration needed.

---

### 8.2 Medium Priority Fixes

#### 5. Add Framework Model
```prisma
model Framework {
  id          String   @id @default(cuid())
  type        String   // 'Kegan', 'AQAL', etc.
  title       String
  description String
  content     Json     // Framework-specific data
  tags        String[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

#### 6. Standardize Data Access
**Choose ONE pattern:**

**Recommended: Direct Prisma Everywhere**
```typescript
// api/auth/signup.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// api/practices/get.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient(); // Or shared instance

// Consistent, simple, leverages Prisma's built-in features
```

Remove Database wrapper class and use Prisma directly.

#### 7. Rename Session Model
```prisma
model ActivitySession {  // Was "Session"
  id        String   @id @default(cuid())
  userId    String
  sessionId String   @unique
  type      String
  content   Json?
  // ... rest of fields
}
```

#### 8. Update Comments
- Replace "Pinecone" with "Upstash Vector"
- Remove "MongoDB" references (it's PostgreSQL)
- Update "no longer used" comments that are incorrect
- Document which services are actually in use

---

### 8.3 Testing Checklist

After implementing fixes, test:

- [ ] User signup creates user and profile
- [ ] User login retrieves correct data
- [ ] Session creation links to user
- [ ] Practice seeding works with updated schema
- [ ] UserProfile stores and retrieves data
- [ ] UserPractice tracks completion
- [ ] Personalization uses real profile data
- [ ] RAG queries return populated user context
- [ ] Framework operations work (after adding model)
- [ ] All migrations run successfully

---

## 9. Migration Plan

### Phase 1: Schema Fixes (Breaking Changes)

1. **Create migration:**
   ```bash
   npx prisma migrate dev --name fix-practice-schema
   ```

2. **Update schema.prisma** with:
   - Extended Practice model (add missing fields)
   - New UserProfile model
   - New UserPractice model
   - New Framework model
   - Rename Session → ActivitySession (optional)

3. **Generate Prisma client:**
   ```bash
   npx prisma generate
   ```

4. **Update seed scripts** to match new schema

### Phase 2: Code Updates

1. **Update type definitions** in `api/lib/types.ts`
2. **Update Database class** or remove if going with direct Prisma
3. **Update all imports** to use correct models
4. **Fix seed scripts** (practices, frameworks)
5. **Update RAG services** to use UserProfile

### Phase 3: Data Migration

1. **Seed practices** with new schema
2. **Create default UserProfiles** for existing users
3. **Migrate existing sessions** if renamed model
4. **Test all API endpoints**

### Phase 4: Documentation

1. **Update README** with current architecture
2. **Document data models** and relationships
3. **Update API documentation**
4. **Add comments** to clarify auth vs feature data

---

## 10. Conclusion

The audit reveals that while **authentication data handling is clean and consistent**, the **feature data layer has significant architectural issues**. The Prisma schema doesn't match the TypeScript types, several models are incomplete or unused, and user profile data exists only as ephemeral computed values rather than persistent storage.

**The core problem:** The system was designed for user personalization but lacks the database schema to support it. The Practice and UserProfile models need major updates to deliver on the intended functionality.

**Priority order:**
1. Fix Practice schema mismatch (blocks seeding)
2. Add UserProfile model (unblocks personalization)
3. Decide on Embedding storage (clarifies architecture)
4. Add UserPractice relation (enables user tracking)
5. Standardize access patterns (improves maintainability)

**Estimated effort:**
- Schema fixes: 2-3 hours
- Migration creation: 1 hour
- Code updates: 4-6 hours
- Testing: 2-3 hours
- **Total: ~10-15 hours**

This audit provides a clear roadmap for bringing the Prisma schema into alignment with the intended system architecture.

---

## Appendix A: Files Analyzed

### Prisma Schema
- `prisma/schema.prisma`

### Auth Endpoints
- `api/auth/signup.ts`
- `api/auth/login.ts`
- `api/auth/logout.ts`

### Database Layer
- `api/lib/db.ts` (Database wrapper class)
- `api/lib/types.ts` (Type definitions)

### Feature Endpoints
- `api/user/sync.ts`
- `api/insights/generate.ts`
- `api/practices/personalize.ts`
- `api/rag/generate-prompt.ts`
- `api/recommendations/personalized.ts`

### Seed Scripts
- `scripts/seed-practices.ts`
- `scripts/seed-frameworks.ts`

### Frontend
- `constants.ts` (Practice definitions)

---

## Appendix B: Model Relationship Diagram

```
User (Auth)
  ├─ email (unique)
  ├─ passwordHash
  │
  ├──< ActivitySession (many)
  │     ├─ sessionId
  │     ├─ type
  │     └─ content (JSON)
  │
  ├──< Embedding (many) ⚠️ UNUSED
  │     ├─ vector
  │     └─ text
  │
  ├──< UserPractice (many) ❌ MISSING
  │     ├─ practiceId →
  │     ├─ customSteps
  │     └─ timesCompleted
  │
  └──< UserProfile (one) ❌ MISSING
        ├─ completedPracticeIds
        ├─ currentStackIds
        └─ identifiedBiases

Practice (Reference Data)
  ├─ name
  ├─ description
  ├─ how []
  └──< UserPractice (many) ❌ MISSING

Framework ❌ MISSING FROM SCHEMA
  ├─ type
  ├─ title
  └─ content (JSON)
```

Legend:
- `<` = one-to-many relationship
- `→` = foreign key reference
- ⚠️ = exists but unused
- ❌ = should exist but doesn't

---

**End of Audit Report**
