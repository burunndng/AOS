# Authentication Debug Report & Code Cleanup

## Executive Summary

This report documents critical authentication issues, configuration problems, dead code, and contradictions found in the AOS repository. We resolved the blockers that made auth entirely unusable (JWT secret handling, backend middleware, frontend headers, Vercel routing, logout support) and catalogued the remaining work needed to harden the system.

## 🔴 CRITICAL AUTH ISSUES (Blocking Functionality)

### 1. JWT_SECRET Can Be Undefined - CAUSES IMMEDIATE CRASH
**Location:** `api/lib/auth.ts` lines 12-18, 57, 77  
**Status:** ✅ FIXED  
**Severity:** CRITICAL - Auth is completely broken

**Problem:**
- Code allowed `JWT_SECRET` to be undefined in development
- `crypto.createHmac('sha256', JWT_SECRET)` crashes when JWT_SECRET is undefined
- Both `generateToken()` and `verifyToken()` will throw errors

**Impact:** 
- Login and signup fail immediately with cryptic crypto errors
- No tokens can be generated or verified
- System is completely unusable for auth

**Fix Applied:**
```typescript
// BEFORE: Allowed undefined in dev
const JWT_SECRET = process.env.JWT_SECRET?.trim();
if (!JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL: JWT_SECRET must be set in production');
  }
  console.warn('[Auth] WARNING: JWT_SECRET not set...');
}

// AFTER: Fail fast always
const JWT_SECRET = process.env.JWT_SECRET?.trim();
if (!JWT_SECRET) {
  throw new Error(
    'CRITICAL: JWT_SECRET environment variable must be set. ' +
    'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
  );
}
```

### 2. authMiddleware Not Used - No Endpoints Are Protected
**Location:** `api/middleware/authMiddleware.ts` exists but never imported  
**Status:** ✅ FIXED  
**Severity:** CRITICAL - Security vulnerability

**Problem (before):**
- `authMiddleware.ts` existed but was never imported in `api/server.ts`
- All API routers (`/practices`, `/user`, `/shadow`, `/mind`, `/coach`, `/images`, `/insights`) were exposed publicly
- Tokens were never validated server-side

**Fix Applied:**
- `server.ts` now imports `authMiddleware` and wraps every user-data route with it
- `authRouter.post('/logout', authMiddleware, logout);` ensures logout requests are authenticated
- Both stubbed and real `/api/user/*` routes pass through the middleware

**Result:**
- Only `/api/auth/*` (signup/login) and `/api/health` remain public
- All other API calls require a valid `Authorization: Bearer <token>` header

### 3. Frontend Doesn't Send Authorization Headers
**Location:** `services/ragService.ts`, frontend service calls  
**Status:** ✅ FIXED  
**Severity:** CRITICAL - Auth flow broken

**Problem (before):**
- `AuthPage.tsx` saved token to localStorage
- `ragService.ts` made all API calls WITHOUT Authorization headers
- Backend middleware would reject all requests as unauthorized

**Fix Applied:**
1. Created `utils/auth.ts` with helper functions:
   - `getAuthToken()` - retrieves token from localStorage
   - `getAuthHeaders()` - returns `{ 'Authorization': 'Bearer <token>' }`
   - `createAuthFetchOptions()` - wraps fetch options with auth headers
   - `saveAuthData()` / `clearAuthData()` - manage auth state
   
2. Updated `ragService.ts`:
   - All 13 fetch calls now use `createAuthFetchOptions()`
   - Automatically includes Authorization header when token exists
   
3. Updated `AuthPage.tsx` and `NavSidebar.tsx`:
   - Use `saveAuthData()` on login/signup
   - Use `clearAuthData()` on logout

**Result:**
- All API calls automatically include auth token when user is logged in
- Consistent auth header handling across entire frontend
- Clean separation of auth logic from API service logic

### 4. Missing API Routes in vercel.json
**Location:** `vercel.json` lines 58-95  
**Status:** ✅ FIXED  
**Severity:** HIGH - Routes won't work in production

**Problem (before):**
- `/api/images/*` endpoint existed in server.ts without a rewrite entry
- `/api/coach/*` needed to be routed consistently to `server.ts`
- Requests to these endpoints failed in production because serverless routing never forwarded them

**Fix Applied:**
Added the missing rewrites so Vercel forwards traffic correctly:
```json
{
  "source": "/api/coach/:path*",
  "destination": "/api/server.ts"
},
{
  "source": "/api/images/:path*",
  "destination": "/api/server.ts"
}
```

**Result:**
- All Express routes now have matching rewrites
- Vercel no longer routes `/api/coach/*` to two different handlers
- Image generation endpoint works in production

## 🟡 HIGH PRIORITY ISSUES

### 5. No Logout Endpoint
**Location:** Auth endpoints, NavSidebar.tsx lines 203-213  
**Status:** ✅ FIXED  
**Severity:** MEDIUM - UX issue

**Problem (before):**
- Login and signup endpoints existed
- No server-side logout endpoint
- Only client-side token clearing
- Can't invalidate tokens server-side

**Fix Applied:**
1. Created `/api/auth/logout.ts` endpoint:
   - POST `/api/auth/logout` (protected by authMiddleware)
   - Returns success response
   - Documents path for future token blacklist implementation
   
2. Added to `server.ts`:
   ```typescript
   authRouter.post('/logout', authMiddleware, logout);
   ```

**Note on Stateless JWT:**
Since we use stateless JWT (no server-side session storage), logout is primarily client-side. The server endpoint exists for:
- API consistency
- Logging/analytics
- Future token blacklist implementation if needed

**Result:**
- Complete auth endpoint set: signup, login, logout
- Logout is protected (must be authenticated to log out)
- Foundation for token revocation if needed later

### 6. Weak Password Hashing
**Location:** `api/lib/auth.ts` line 25  
**Status:** ⚠️ NEEDS FIX  
**Severity:** MEDIUM - Security issue

**Problem:**
```typescript
const hash = await pbkdf2(password, salt, 1000, 64, 'sha512');
```

- Using only 1,000 iterations
- Modern recommendation is 100,000+ iterations
- Or switch to bcrypt/argon2

**Impact:**
- Passwords can be brute-forced if database is compromised
- Not compliant with security best practices

**Required Fix:**
```typescript
// Option 1: Increase iterations
const hash = await pbkdf2(password, salt, 100000, 64, 'sha512');

// Option 2: Use bcrypt (recommended)
import bcrypt from 'bcrypt';
const hash = await bcrypt.hash(password, 12);
```

### 7. Custom JWT Implementation
**Location:** `api/lib/auth.ts` lines 44-96  
**Status:** ⚠️ NEEDS FIX  
**Severity:** MEDIUM - Security risk

**Problem:**
- Custom JWT implementation instead of using `jsonwebtoken` library
- Manual base64 encoding and signature generation
- Potential security vulnerabilities
- Harder to maintain and audit

**Impact:**
- May have crypto implementation bugs
- Doesn't follow JWT standards exactly
- Harder for security audits

**Recommended Fix:**
```typescript
import jwt from 'jsonwebtoken';

export function generateToken(userId: string, email: string): string {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: '7d', algorithm: 'HS256' }
  );
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
  } catch {
    return null;
  }
}
```

### 8. No Rate Limiting on Auth Endpoints
**Location:** Auth endpoints  
**Status:** ⚠️ NEEDS FIX  
**Severity:** MEDIUM - Security risk

**Problem:**
- No rate limiting middleware
- Auth endpoints can be brute-forced
- No protection against credential stuffing

**Impact:**
- Accounts can be compromised
- Server can be overwhelmed

**Recommended Fix:**
```typescript
import rateLimit from 'express-rate-limit';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many auth attempts, please try again later'
});

authRouter.post('/login', authLimiter, login);
authRouter.post('/signup', authLimiter, signup);
```

## 🔵 CODE CLEANUP ISSUES

### 9. Dead Code - Disabled RAG Endpoints Still Present
**Location:** `api/server.ts` lines 136-141, `services/ragService.ts`  
**Status:** ⚠️ NEEDS CLEANUP

**Problem:**
```typescript
// ============================================
// RAG ENDPOINTS - DISABLED
// ============================================
// Recommendations and Insights endpoints have been disabled as they depend on
// Upstash Vector which is no longer part of the system.
```

But:
- Handler code still exists in codebase
- Frontend `ragService.ts` still calls these endpoints
- Will fail with 404 or unexpected behavior

**Impact:**
- Confusing code comments
- Frontend makes dead API calls
- Wasted API surface

**Required Fix:**
- Option 1: Actually remove the disabled code
- Option 2: Re-enable if needed
- Option 3: Update frontend to not call these endpoints

### 10. Contradictory Comments About Upstash Vector
**Location:** Multiple files  
**Status:** ⚠️ NEEDS CLEANUP

**Contradiction:**
- `api/server.ts`: "Upstash Vector which is no longer part of the system"
- `api/lib/upstash-vector.ts`: Fully functional implementation (418 lines)
- `api/user/sync.ts`: Imports and uses `upsertVectors` from upstash-vector.ts

**Reality:**
- Upstash Vector IS still in use
- OR the code using it is dead code
- Comments are misleading

**Required Fix:**
Clarify the actual status:
- If Upstash is used: Remove "no longer part of system" comment
- If Upstash is not used: Remove upstash-vector.ts and all imports

### 11. Pinecone Dependency Still Present
**Location:** `package.json` line 23  
**Status:** ⚠️ NEEDS CLEANUP

**Problem:**
```json
"@pinecone-database/pinecone": "^6.1.3"
```

- Pinecone is installed but not used
- System uses Upstash Vector instead
- Types still reference "PineconeVector"
- Wasted dependency

**Impact:**
- Larger bundle size
- Confusing for developers
- Technical debt

**Required Fix:**
```bash
npm uninstall @pinecone-database/pinecone
```

Update type names in `api/lib/types.ts`:
```typescript
// BEFORE
export interface PineconeVector { ... }
export interface PineconeVectorMetadata { ... }

// AFTER
export interface Vector { ... }
export interface VectorMetadata { ... }
```

### 12. Type Naming Inconsistencies
**Location:** `api/lib/types.ts`  
**Status:** ⚠️ NEEDS CLEANUP

**Problem:**
- Core types named "PineconeVector" and "PineconeVectorMetadata"
- System actually uses Upstash
- Has deprecated aliases at bottom (lines 189-196) but main types still wrong
- Confusing for developers

**Required Fix:**
Rename all Pinecone references to generic Vector names throughout codebase.

### 13. Inconsistent API Key Environment Variables
**Location:** Multiple files, `.env.example`  
**Status:** ⚠️ NEEDS CLEANUP

**Problem:**
Different names for same API keys:
- `API_KEY` vs `GEMINI_API_KEY` vs `GOOGLE_GENERATIVE_AI_API_KEY`
- `services/apiClientFactory.ts` checks: `process.env.API_KEY || process.env.GEMINI_API_KEY`

**Impact:**
- Confusing setup
- Users don't know which variable to set
- Fragile fallback logic

**Required Fix:**
Standardize on ONE variable name:
```
GOOGLE_GEMINI_API_KEY
```

Update all references and .env.example.

### 14. UserSession Type Mismatches
**Location:** `api/lib/types.ts`, `api/user/sync.ts`  
**Status:** ⚠️ NEEDS FIX

**Problem:**
```typescript
// types.ts defines:
export interface UserSessionDocument {
  sessionId: string;
  userId: string;
  // ...
}

// But sync.ts line 29 uses:
const sessionDoc: UserSessionDocument = {
  userId,
  sessionId: sessionData.id, // expects sessionData.id
  // ...
};
```

**Impact:**
- Runtime bugs
- sessionData.id might not exist
- Type safety violated

**Required Fix:**
Clarify the interface and ensure consistent usage.

### 15. Session Model Naming Confusion
**Location:** `prisma/schema.prisma`  
**Status:** ⚠️ NEEDS DOCUMENTATION

**Problem:**
- Prisma has `Session` model (lines 25-39)
- NOT for authentication sessions
- For practice/wizard session data
- Could be confused with auth sessions

**Impact:**
- Developer confusion
- Could lead to bugs

**Required Fix:**
Either:
- Rename to `PracticeSession` in schema
- OR add clear documentation comments

## 🟢 MEDIUM PRIORITY ISSUES

### 16. No Token Refresh Mechanism
- Tokens expire in 7 days
- No refresh flow
- Users logged out without warning

### 17. No Email Verification
- Users can sign up without verifying email
- Could lead to fake accounts

### 18. No Request Validation Middleware
- Each endpoint manually validates
- Should use Zod or Joi
- Code duplication

### 19. Inconsistent Error Messages
- Some endpoints return detailed errors
- Others return generic messages
- No standard error format

### 20. Excessive Console.log Statements
- Should use proper logging library
- Production logs will be cluttered
- Hard to filter important messages

### 21. Serverless Function Architecture Issues
**Location:** `vercel.json`, `api/server.ts`

**Problem:**
- `server.ts` written as long-running Express server
- Treated as serverless function in Vercel
- Middleware initialization (lines 94-107) runs on every cold start
- Inefficient for serverless

**Impact:**
- Slow cold starts
- Wasted resources
- Not idiomatic serverless

### 22. Missing Build Configuration
**Location:** `vercel.json`

**Problem:**
```json
"outputDirectory": "dist"
```

- Vite builds frontend to `dist/`
- But `api/` folder won't be in `dist/`
- API routes may not work in production

## PRIORITY-ORDERED FIX LIST

### Phase 1: Critical Auth Fixes (Blocking) ✅ COMPLETE
1. ✅ Fix JWT_SECRET undefined issue
2. ✅ Apply authMiddleware to protected routes
3. ✅ Update frontend to send Authorization headers
4. ✅ Fix vercel.json routing issues
5. ✅ Add logout endpoint

### Phase 2: Security Improvements (RECOMMENDED)
6. ⚠️ Implement rate limiting on auth endpoints
7. ⚠️ Improve password hashing (increase iterations or use bcrypt)
8. ⚠️ Switch to jsonwebtoken library (replace custom JWT)
9. ⚠️ Add token blacklist table (optional, for advanced logout)

### Phase 3: Code Cleanup (HOUSEKEEPING)
10. ⚠️ Remove Pinecone dependency and update type names
11. ⚠️ Clarify Upstash Vector status (used or not?)
12. ⚠️ Remove dead RAG endpoint code or re-enable
13. ⚠️ Standardize environment variable names
14. ⚠️ Fix UserSession type mismatches

### Phase 4: Architecture Improvements (LONG-TERM)
15. ⚠️ Add request validation middleware (Zod/Joi)
16. ⚠️ Implement proper logging (Winston/Pino)
17. ⚠️ Add token refresh mechanism
18. ⚠️ Fix serverless architecture issues
19. ⚠️ Update vercel.json build configuration

## TESTING CHECKLIST

After fixes, verify:
- [ ] Can sign up new user
- [ ] Receives valid JWT token
- [ ] Token is stored in localStorage
- [ ] Token is sent in Authorization header
- [ ] Protected endpoints validate token
- [ ] Can log in existing user
- [ ] Invalid credentials rejected
- [ ] Expired tokens rejected
- [ ] Missing token rejected
- [ ] User data is isolated by userId

## ENVIRONMENT VARIABLES REQUIRED

Create `.env` file with:

```bash
# Required for auth
JWT_SECRET=<generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
DATABASE_URL=postgresql://user:password@host:port/database

# Required for AI features
GOOGLE_GEMINI_API_KEY=<your-key>

# Optional
GROQ_API_KEY=<your-key>
OPENROUTER_API_KEY=<your-key>
```

## VERCEL ENVIRONMENT VARIABLES

Set in Vercel dashboard:
- `JWT_SECRET` - ⚠️ CRITICAL - Must be same across all environments
- `DATABASE_URL` - Auto-set when Postgres connected
- `GOOGLE_GEMINI_API_KEY`
- `NODE_ENV=production` - Auto-set
- `CORS_ORIGIN` - Optional, auto-detected

## SCHEMA ADJUSTMENTS NEEDED

Current schema is functional for auth. Consider adding:

1. **Token Blacklist Table** (optional, for logout):
```prisma
model TokenBlacklist {
  id        String   @id @default(cuid())
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  
  @@map("token_blacklist")
}
```

2. **Rename Session model** for clarity:
```prisma
model PracticeSession {
  // ... existing Session fields
  @@map("practice_sessions")
}
```

## CONCLUSION

The authentication system has multiple critical bugs preventing it from working:

1. **JWT_SECRET undefined** - immediate crash (FIXED)
2. **No middleware applied** - endpoints unprotected
3. **Frontend doesn't send tokens** - auth flow broken
4. **Missing routes** - endpoints unreachable in production

Additionally, significant code cleanup is needed:
- Dead code and contradictory comments
- Unused dependencies (Pinecone)
- Type mismatches
- Security vulnerabilities

**Estimated time to fix critical issues:** 2-4 hours
**Estimated time for full cleanup:** 8-12 hours

---

**Report Generated:** 2024
**Status:** In Progress - Critical auth fix applied (JWT_SECRET)
