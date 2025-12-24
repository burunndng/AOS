# STATUS.md

Concise changelog tracking all modifications to the AOS codebase. Updated with each change to maintain clarity on what's been done and current progress.

---

## Session: Vercel Deployment Optimization

**Date**: 2025-12-24

### Change: Restructure API Handlers to Fix Serverless Function Limit

**Problem**:
- Vercel was auto-detecting 13+ TypeScript files in `api/` subdirectories as separate serverless functions
- Exceeded hobby plan limit of 12 functions
- Error: "No more than 12 Serverless Functions can be added to a Deployment on Hobby plan"

**Root Cause**:
- Vercel's auto-detection creates serverless functions for ANY .ts/.js files in the `api/` directory structure
- Files meant as imports/dependencies were being treated as standalone functions

**Solution**:
- Moved all API handler modules from `api/[module]/` to `lib/api-handlers/[module]/`
- Now only `api/server.ts` exists in the `api/` directory
- Helper modules are imported dependencies, not detected as separate functions

**Files Restructured** (13 files moved):
- `api/coach/` → `lib/api-handlers/coach/` (1 file)
- `api/insights/` → `lib/api-handlers/insights/` (4 files)
- `api/middleware/` → `lib/api-handlers/middleware/` (1 file)
- `api/mind/` → `lib/api-handlers/mind/` (1 file)
- `api/practices/` → `lib/api-handlers/practices/` (1 file)
- `api/rag/` → `lib/api-handlers/rag/` (1 file)
- `api/recommendations/` → `lib/api-handlers/recommendations/` (1 file)
- `api/shadow/` → `lib/api-handlers/shadow/` (1 file)
- `api/user/` → `lib/api-handlers/user/` (2 files)

**Files Updated**:
1. **api/server.ts**
   - Updated all imports from `./[module]/` to `../lib/api-handlers/[module]/`
   - Example: `from './coach/generate-response.js'` → `from '../lib/api-handlers/coach/generate-response.js'`
   - All API routes and middleware still function identically

**Result**:
- ✅ Only 1 serverless function (`api/server.ts`) instead of 13+
- ✅ Well under hobby plan limit (1 vs 12 maximum)
- ✅ All API functionality fully preserved
- ✅ Build verified: compiles with no errors

---

## Session: Initial Setup

**Date**: 2025-12-24

### Change 1: Create STATUS.md and Update CLAUDE.md
- **Created**: `STATUS.md` as central changelog
- **Updated**: `CLAUDE.md` - Added STATUS.md reference to Documentation section
- **Purpose**: Track all changes concisely in one place for easy navigation

## Session: Mobile Optimization

**Date**: 2025-12-24

### Change 2-5: Mobile-Friendly Redesign (Critical Fixes)

**Problem**: App appeared "zoomed in" on mobile; AI Coach displayed as full-width bar; dashboard visualizations consumed entire screen.

**Files Modified**:
1. **index.css** - Viewport & text scaling
   - Added `-webkit-text-size-adjust`, `-moz-text-size-adjust`, `-ms-text-size-adjust: 100%` to prevent browser zoom
   - Added `.pb-safe` utility class for iOS home indicator safe area padding

2. **Coach.tsx** - AI Coach mobile layout (line 294)
   - Mobile: Changed from `bottom-4 right-4 left-4 h-[50vh]` to `bottom-0 left-0 right-0 h-[40vh]` (bottom-sheet style)
   - Added `rounded-t-2xl` for mobile, `sm:rounded-lg` for desktop
   - Added `pb-safe` for iOS safe area and `max-h-[500px]` constraint

3. **DashboardTab.tsx** - Responsive dashboard
   - AQAL visualization: Changed `height: '80vh'` to responsive `h-[50vh] sm:h-[60vh] lg:h-[80vh]`
   - PDF handling: Added mobile download prompt (hidden on mobile: `sm:hidden`), iframe viewer desktop-only (`hidden sm:block`)
   - Uses `aspect-[8.5/11]` for better PDF aspect ratio on desktop

4. **App.tsx** - Overflow prevention (line 1847)
   - Added `overflow-x-hidden` to main content area to prevent horizontal scrolling

**Result**: Mobile UX significantly improved - less "zoomed in" appearance, AI Coach as sliding bottom sheet, dashboard accessible without excessive scrolling.

---

## Session: Library Expansion

**Date**: 2025-12-24

### Change 6: Add Physiological Sigh and Grounded Breathing Exercise

**File Modified**: `data/healingAudios.ts`

**New Exercise Added**:
- **ID**: `physiological-sigh-breathing`
- **Title**: Physiological Sigh and Grounded Breathing
- **Category**: Breathing Techniques
- **Audio URL**: `https://files.catbox.moe/70d2oo.mp3`
- **Symbol**: 🜨 (Alchemical breath/spirit symbol)
- **Goal**: Rapidly reduce stress and restore nervous system calm
- **Mechanism**: (B) Physiological Sigh - Evidence-based stress relief
- **Description**: A guided practice combining the physiological sigh technique with grounding breathing to rapidly reduce stress and restore calm to your nervous system.

**Result**: Breathing Techniques library expanded to 3 practices (Coherent Breathing, Physiological Sigh & Grounded Breathing, and others). Exercise automatically available in Library tab via HealingAudios data structure.

---
