# STATUS.md

Concise changelog tracking all modifications to the AOS codebase. Updated with each change to maintain clarity on what's been done and current progress.

---

## Session: Mobile-Friendly UI + Vercel Deployment Optimization

**Date**: 2025-12-24

### Changes Applied

#### Change 1: Mobile-Friendly AI Coach Layout

**File**: `components/shared/Coach.tsx` (line 294)

**Desktop (sm: breakpoint)**:
- Fixed position: `bottom-6 right-6`
- Floating panel layout
- Width: 384px (w-96) with max-width constraint
- Height: 60vh

**Mobile**:
- Full-width: `left-0 right-0`
- Bottom-sheet style: `bottom-0` (fixed to screen bottom)
- Height: 40vh for better accessibility
- Rounded corners: `rounded-t-2xl` (only top corners)
- Safe area padding: `pb-safe` for iOS home indicator

**Result**: AI Coach displays as a sliding bottom-sheet on mobile instead of a floating panel, improving mobile UX and finger reachability.

#### Change 2: Mobile Viewport Text-Size Optimization

**File**: `index.html` (added to style section)

**Changes**:
```css
html {
  /* Prevent browser auto-zoom on mobile */
  -webkit-text-size-adjust: 100%;
  -moz-text-size-adjust: 100%;
  -ms-text-size-adjust: 100%;
}
```

**Coverage**: Prevents auto-zoom on Safari (webkit), Firefox (moz), and Edge/IE (ms)

**Result**: Eliminates "zoomed in" appearance on mobile devices, ensures consistent text sizing across all browsers.

#### Change 3: Restructure API Handlers to Fix Serverless Function Limit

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

#### Change 4: Update vercel.json Configuration

**File**: `vercel.json`

**Changes**:
- Removed `api/coach/generate-response.ts` from functions configuration (file no longer exists)
- Kept only `api/server.ts` in functions configuration
- Updated configuration to match actual file structure after API restructure

**Result**:
- ✅ No configuration errors during Vercel deployment
- ✅ Vercel correctly detects only 1 serverless function
- ✅ vercel.json matches actual codebase structure

### Summary of Session Changes

**Mobile UX Improvements**:
- AI Coach displays as bottom-sheet on mobile (40vh) instead of floating panel
- Prevents browser auto-zoom across all browsers (webkit, moz, ms)
- Maintains full desktop experience (60vh Coach, floating position)
- iOS safe area padding for notched devices

**Vercel Deployment Fixes**:
- API handlers restructured from `api/` to `lib/api-handlers/`
- Vercel serverless function count: 1 (was 13+)
- Within hobby plan limit: 1 vs 12 maximum
- vercel.json updated to match actual file structure
- All API functionality preserved

**Build Status**:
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

---

## Session: Architectural Refactor & UI Finalization

**Date**: 2025-12-24

### Change 8: Major Refactor of App.tsx
- **Goal**: Resolve "God Component" anti-pattern by extracting state and logic into custom hooks.
- **New Hooks Created**:
  - `usePracticeManager.ts`: Practice stack and completion tracking.
  - `useNavigation.ts`: Tab and wizard navigation stack.
  - `useWizardSessions.ts`: Handlers and persistence for 20+ wizards.
  - `useAIServices.ts`: Gemini/Grok integration and Intelligence Hub triggers.
  - `useUserSession.ts`: User profile and auth state.
  - `useModalManager.ts`: Modal states and easter egg logic.
- **App.tsx Modification**: Reduced from 2000+ lines to ~300 lines by orchestrating the new hooks.

### Change 9: AI Coach Bubble - Layout Fix (Final)
- **Problem**: Component was being squashed by the main flex container.
- **Change**: Wrapped the Coach in a `fixed` container with `z-50` and `pointer-events-none` (inner content `pointer-events-auto`) at the root of `App.tsx`.
- **Result**: AI Coach is now perfectly circular and correctly positioned on all screen sizes, regardless of main content overflow.
