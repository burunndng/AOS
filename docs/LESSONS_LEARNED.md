# Lessons Learned - AOS Development

## Common Mistakes to Avoid

### 1. Custom React Hook Return Type Mismatches
[...Existing content preserved...]

---

### 9. Vercel Serverless vs. Prisma (The "Function Invocation Failed" Trap)
**What happened:**
- The app crashed on Vercel (`FUNCTION_INVOCATION_FAILED`) because the API route tried to initialize `PrismaClient`.
- In a serverless environment (Vercel), maintaining a persistent DB connection pool is difficult without specialized proxies (e.g., Prisma Accelerate).
- The error logs were opaque, leading to wasted debugging time.

**Why it happened:**
- We tried to run a standard Node.js/Express backend pattern inside Vercel's serverless functions without configuring the build for it properly.
- `ts-node` in scripts conflicted with Vercel's build process.

**How to prevent:**
- ✅ **Pivot to Client-Side Architecture**: For personal tools, `localStorage` + Client-Side AI (via OpenRouter/Firebase) is 10x more stable and free.
- ✅ **Stub the Database**: If you must remove the DB, *stub* the export files (`lib/db.ts`) so imports don't break, rather than deleting the files.
- ✅ **Check `tsconfig.json`**: `moduleResolution: bundler` works for Vite (frontend) but breaks server-side code. Keep them separate.

---

### 10. The "Card Grid" Monotony vs. "Chapter Reader" UX
**What happened:**
- We defaulted to a "Grid of Cards" layout for the "Journey" tab, which felt generic and "gamified" (low quality).
- The user rejected it, asking for something "practical, easy to read, simple, dark, and beautiful."

**The Fix:**
- We switched to a **Split-View "Chapter Reader" Layout**:
    - **Sidebar**: Persistent navigation ("The Path").
    - **Main Pane**: A document-style reading area ("The Lesson").
- This elevated the perceived value of the content from "widgets" to "curriculum."

**How to leverage:**
- ✅ **Context-Aware Layouts**: Don't use grids for everything. If the goal is *reading/learning*, use a Reader layout.
- ✅ **Editorial Typography**: Large serif headings and relaxed spacing signal "quality" better than boxes and borders.

---

### 11. Stale Closure Bugs in Auto-Save Hooks
**What happened:**
- The `JourneyTab` auto-save effect overwrote the user's progress.
- `useEffect` captured the *initial* state of `journeyProgress` and wrote it back, erasing subsequent updates.

**How to prevent:**
- ✅ **Use `useRef` for Mutable State**: Store the "latest" state in a ref (`progressRef.current = journeyProgress`) and read from *that* inside the effect or callback.
- ✅ **Atomic Updates**: When possible, pass a functional update to the setter (e.g., `setState(prev => ...)`), though this is harder with complex object merges.

---

[...Existing content preserved...]

**Last Updated:** January 3, 2026 (No-DB Pivot & Journey Redesign)