# STATUS.md

Concise changelog tracking all modifications to the AOS codebase. Updated with each change to maintain clarity on what's been done and current progress.

---

## Session: Mobile-Friendly UI + Vercel Deployment Optimization

**Date**: 2025-12-24

**Branch**: `feat/mobile-friendly-ui`

**PR**: #542

### Change 1: Mobile-Friendly UI Improvements

**Files Modified**:

1. **components/Coach.tsx** (line 228)
   - Redesigned AI Coach for mobile bottom-sheet layout
   - Mobile: `bottom-0`, full-width (`left-0 right-0`), `h-[40vh]`, `rounded-t-2xl`
   - Desktop: `bottom-6 right-6`, `h-[60vh]`, `rounded-lg`
   - Added iOS safe area padding for home indicator
   - Max-height constraint (500px) for larger screens
   - **Result**: AI Coach displays as sliding bottom sheet on mobile instead of floating panel

2. **index.html** (lines 260-266)
   - Added `-webkit-text-size-adjust: 100%` (Safari/Chrome)
   - Added `-moz-text-size-adjust: 100%` (Firefox)
   - Added `-ms-text-size-adjust: 100%` (Edge/IE)
   - **Result**: Prevents browser auto-zoom, eliminates "zoomed in" appearance on mobile

### Change 2: Restructure API Folder to Prevent Vercel Auto-Detection of Serverless Functions

**Problem**:
- Vercel was auto-detecting all 22 `.ts` files in `api/` subdirectories as separate serverless functions
- This exceeded hobby plan limit of 12 functions
- Error: "No more than 12 Serverless Functions can be added to a Deployment on Hobby plan"

**Root Cause**:
- Vercel automatically creates serverless functions for ANY .ts/.js file in the `api/` folder structure
- Even files meant only as imports/dependencies were treated as separate functions

**Solution - Folder Restructure**:
- Moved all API helper modules out of `api/` folder to `lib/api-handlers/`
- Now only `api/server.ts` exists in `api/` folder
- Helper modules are imported dependencies, not separate functions detected by Vercel

**Files Restructured** (22 files moved):
- `api/auth/` → `lib/api-handlers/auth/` (signup, login, logout)
- `api/coach/` → `lib/api-handlers/coach/`
- `api/insights/` → `lib/api-handlers/insights/`
- `api/lib/` → `lib/api-handlers/lib/`
- `api/middleware/` → `lib/api-handlers/middleware/`
- `api/mind/` → `lib/api-handlers/mind/`
- `api/practices/` → `lib/api-handlers/practices/`
- `api/rag/` → `lib/api-handlers/rag/`
- `api/recommendations/` → `lib/api-handlers/recommendations/`
- `api/shadow/` → `lib/api-handlers/shadow/`
- `api/user/` → `lib/api-handlers/user/`

**Files Updated**:
1. **api/server.ts**
   - Updated all imports from `./` to `../lib/api-handlers/`
   - Example: `from './auth/signup.js'` → `from '../lib/api-handlers/auth/signup.js'`
   - All API routes and middleware still function identically

2. **lib/api-handlers/**/*.ts** (21 files)
   - Fixed internal relative imports to account for new location
   - Example: `from '../../lib/'` → `from '../lib/'`
   - All cross-module imports updated

**Configuration** (No changes needed):
- `.vercelignore`: Only excludes `api/generate-image.ts` (truly unused)
- `vercel.json`: Still defines only `api/server.ts` as serverless function
- New folder structure automatically solves the problem

**Result**:
- ✅ Only 1 serverless function (`api/server.ts`) instead of 12+
- ✅ Well under hobby plan limit (1 vs 12 maximum)
- ✅ All API functionality fully preserved:
  - Authentication (signup, login, logout)
  - Insights generation and explanation
  - Recommendations engine
  - Shadow work tools
  - User synchronization
  - Practice personalization
  - RAG system
  - All others
- ✅ Cleaner, more organized project structure
- ✅ No changes to API endpoints or functionality

### Summary of Session

**Frontend UX Improvements**:
- Mobile: AI Coach displays as bottom-sheet instead of floating panel
- All devices: Proper text sizing (no browser zoom)
- iOS: Safe area padding for notched devices
- Responsive: Desktop Coach maintains original sizing

**Backend/Deployment Optimization**:
- API helpers restructured out of `api/` folder
- All imports updated (22 files)
- Vercel function count: 1 (meets hobby plan requirement)
- All functionality preserved

**Build Status**: ✅ Ready for Vercel deployment

---
