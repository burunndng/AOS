# Aura ILP: High-ROI Improvement Roadmap

**Created**: December 13, 2025
**Status**: Ready for implementation after Infrastructure Fixes (TypeScript cleanup complete)

---

## Executive Summary

Aura ILP is feature-complete for core wizards and LLM integration. The highest-ROI improvements focus on:
1. **Data portability** (export/backup) - Users can safely leave
2. **Session continuity** - Pick up where they left off across devices
3. **Cross-wizard insights** - Connect patterns across different practices
4. **Mobile experience** - Responsive fixes for growing mobile usage
5. **Performance** - Optimize bundle and re-renders for slow networks

These improvements increase user retention and engagement without requiring new features.

---

## 🏆 Top 7 High-ROI Opportunities

### 1. ⭐⭐⭐⭐⭐ Session Data Export/Backup System

**ROI Score**: 9/10
**Effort**: 2-3 days
**Impact**: Users trust the app with their personal development data; export enables backup, portability, and data ownership

**What Users Need**:
- One-click export of all data (JSON, PDF, or CSV formats)
- Backup timestamp and size tracking
- Import capability to restore from backup
- Delete-and-restore option for privacy concerns

**Implementation Approach**:
```
1. Create ExportDataWizard component in /components/wizards/
2. Add export service: /services/dataExportService.ts
   - Collect all localStorage data (sessions, insights, practices, preferences)
   - Transform to standardized JSON schema
   - Generate PDF with readable formatting (practice logs, insights timeline)
3. Add import service: /services/dataImportService.ts
   - Validate imported data schema
   - Merge or replace strategy (user choice)
   - Error recovery if partial import
4. Add to SettingsTab or create new DataManagementTab
5. Update types.ts with ExportData interface
```

**Files**:
- Create: `components/wizards/ExportDataWizard.tsx`, `services/dataExportService.ts`, `services/dataImportService.ts`
- Modify: `App.tsx` (route), `constants.ts` (export schemas), `types.ts` (ExportData interface)

**Dependencies**: None (pure localStorage)

**Quick Win**: Start with JSON export only (1 day), add PDF later

---

### 2. ⭐⭐⭐⭐⭐ Cross-Device Session Sync (localStorage → Cloud Sync)

**ROI Score**: 9/10
**Effort**: 3-4 days
**Impact**: Users can start on phone, continue on desktop (huge UX improvement)

**What Users Need**:
- Sessions auto-sync when offline, upload when online
- Conflict resolution if edited in two places
- One-time setup (no auth needed, device-specific token)
- Sync status indicator

**Implementation Approach**:
```
1. Create /services/cloudSyncService.ts
   - Use localStorage + optional backend sync
   - If no SYNC_ENDPOINT: purely local (current behavior)
   - If SYNC_ENDPOINT: async background sync
2. Add SyncProvider in App.tsx
   - Track online/offline status
   - Queue changes while offline
   - Auto-upload on reconnect
3. Implement last-write-wins conflict resolution
4. Add sync status to UI (small indicator in header)
5. Store sync metadata in localStorage
```

**Files**:
- Create: `services/cloudSyncService.ts`, `contexts/SyncContext.tsx`
- Modify: `App.tsx` (SyncProvider), `types.ts` (SyncMetadata)

**Dependencies**: Optional backend endpoint (if not provided, feature disabled gracefully)

**Note**: Can ship as localStorage-only initially, add cloud sync later

---

### 3. ⭐⭐⭐⭐⭐ Guided Journey Mode (Linear ILP Programs)

**ROI Score**: 8/10
**Effort**: 3-4 days
**Impact**: Onboards new users with structured progression instead of "explore everything"

**What Users Need**:
- Pre-designed 4-week/8-week/12-week ILP programs
- Each day: 1-2 wizard recommendations in sequence
- Progress tracking (day 1/28 complete)
- Option to stay on-program or freestyle

**Implementation Approach**:
```
1. Define Journey data structure in constants.ts
   - 3 templates: Foundations (4w), Integral Self (8w), Mastery (12w)
   - Each has daily wizard sequence + estimated time
2. Create JourneyWizard.tsx in /components/wizards/
   - Shows current day + recommended wizards
   - Tracks completion
   - Links to Intelligence Hub insights
3. Add currentJourney to localStorage (aura-current-journey)
4. Add JourneyProgressTab to /components/tabs/
   - Timeline view of all days
   - Stats: days completed, wizards used, insights generated
5. Integrate with RecommendationsTab as "Follow a Journey" option
```

**Files**:
- Create: `components/wizards/JourneyWizard.tsx`, `components/tabs/JourneyProgressTab.tsx`
- Create: `data/journeys.ts` (journey definitions)
- Modify: `App.tsx`, `constants.ts`, `types.ts`

**Dependencies**: Intelligence Hub (for linking insights)

---

### 4. ⭐⭐⭐⭐ Mobile Responsive Optimization

**ROI Score**: 8/10
**Effort**: 2-3 days
**Impact**: Mobile users get 30%+ engagement boost with proper responsiveness

**What to Fix**:
- Modals: Ensure full-screen on mobile, not 90vw
- Grids: Adjust column counts for mobile (1col mobile → 3col desktop)
- Touch targets: Minimum 44px for all buttons
- Wizard forms: Stack inputs vertically on mobile
- Visualization: Scale D3 graphs to screen width
- Sidebar: Confirm hamburger menu works on all tabs

**Implementation Approach**:
```
1. Audit: Run on mobile device (iPhone 12 recommended)
   - Check each tab: Dashboard, Stack, Browse, etc.
   - Check each wizard: IFS, 3-2-1, EightZones
   - Check modals: Practice info, explanations
2. Fix breakpoints: Ensure md: prefixes are used for desktop-only
3. Test touch interactions: All buttons minimum 44px
4. Optimize modals: Use max-w-full on mobile
5. Test performance: Ensure <3s load on 4G
```

**Files**:
- Modify: Component files with responsive issues (Glob: `components/**/*.tsx` and fix)
- Test: Run `npm run build && npm run preview` on mobile

**Dependencies**: None

**Quick Win**: Fix top 3 tabs first (Dashboard, Stack, Recommendations)

---

### 5. ⭐⭐⭐⭐ Practice Streak Gamification

**ROI Score**: 7/10
**Effort**: 2 days
**Impact**: Habit formation + retention through achievement psychology

**What Users Need**:
- Streak counter for daily practices
- Badges for milestones (7 day, 30 day, 100 day streaks)
- Streak reset warning (you're about to lose your streak!)
- Weekly digest email with stats (when/if email added)

**Implementation Approach**:
```
1. Extend PracticeTracker in localStorage
   - Add lastPracticedDate, currentStreak, longestStreak
   - Add streakHistory for analytics
2. Create StreakWidget component in /components/shared/
   - Show current streak prominently
   - Celebrate milestones with animation
3. Add streak logic to StreaksTab
   - Auto-calculate based on session timestamps
   - Show streak calendar (heatmap style)
4. Add notifications:
   - Daily reminder to practice (via browser notification)
   - Streak broken warning before reset
```

**Files**:
- Create: `components/shared/StreakWidget.tsx`, `services/streakService.ts`
- Modify: `components/tabs/StreaksTab.tsx`, `types.ts`

**Dependencies**: None

---

### 6. ⭐⭐⭐ Session Templates (Pre-filled Wizards)

**ROI Score**: 7/10
**Effort**: 2 days
**Impact**: New users have less blank-page anxiety, faster onboarding

**What Users Need**:
- "Start Shadow Session" button that auto-fills Shadow toolkit with example topics
- "Quick Mind Check-in" template for 15-min mind exploration
- "Daily Body Scan" template pre-configured for body practice
- Easy template customization

**Implementation Approach**:
```
1. Define templates in constants.ts
   - Each template = pre-filled wizard state
   - Examples: "Shadow Belief Work", "Daily Spirit Connect", "Body Integration"
2. Create TemplateSelector component
   - Modal with 6-8 common templates
   - Shows estimated time + description
3. Modify each wizard to accept initialState
   - If template provided, use instead of default
4. Add "Save as Template" feature
   - Users can create custom templates from completed sessions
```

**Files**:
- Create: `components/modals/TemplateSelector.tsx`, `data/wizardTemplates.ts`
- Modify: Wizard components to accept initialState, `App.tsx`

**Dependencies**: None

---

### 7. ⭐⭐⭐ Advanced Analytics Dashboard

**ROI Score**: 6/10
**Effort**: 3 days
**Impact**: Users see their growth patterns, increases engagement

**What Users Need**:
- Wizard usage heatmap (which wizards used when)
- Insight generation timeline
- Modality balance (shadow/mind/body/spirit % of sessions)
- Emotion/energy trends over time
- Most valuable insights (by revisit count)

**Implementation Approach**:
```
1. Create AnalyticsService
   - Parse all localStorage data
   - Generate metrics: usage, patterns, trends
   - Calculate 30/90/365-day views
2. Create AnalyticsDashboardTab
   - Use D3 for heatmap of wizard usage
   - Bar chart for modality balance
   - Line chart for insight generation frequency
3. Add export analytics (for ExportDataWizard)
4. Integrate with Intelligence Hub
   - Show insights for top 3 patterns
```

**Files**:
- Create: `components/tabs/AnalyticsDashboardTab.tsx`, `services/analyticsService.ts`
- Modify: `App.tsx`, `types.ts`

**Dependencies**: D3 (already in project)

---

## 📊 Implementation Roadmap

### Phase 1: Foundation (Week 1)
**Effort**: 5-7 days
**Revenue Impact**: High (users trust app with data)

1. **Session Data Export/Backup** (2-3 days) ← START HERE
   - Users can backup their progress
   - Builds trust immediately

2. **Mobile Responsive Optimization** (2-3 days)
   - Fix top 3 tabs and main wizards
   - Enable growth on mobile

### Phase 2: Engagement (Week 2)
**Effort**: 4-5 days
**Revenue Impact**: High (retention)

3. **Guided Journey Mode** (3-4 days)
   - Onboard new users with structure
   - Clear progression path

4. **Practice Streak Gamification** (1-2 days)
   - Quick win, high impact
   - Habit reinforcement

### Phase 3: Enhancement (Week 3+)
**Effort**: 3-4 days per feature
**Revenue Impact**: Medium

5. **Cross-Device Session Sync** (3-4 days)
   - Optional cloud integration
   - Huge UX win if built

6. **Session Templates** (2 days)
   - Reduce blank-page anxiety
   - Faster user onboarding

7. **Advanced Analytics** (3 days)
   - Show user their growth
   - Validation of practice value

---

## 🎯 Quick Start: What to Build First

### RECOMMENDED START: Feature #1 (Export/Backup)
**Why**:
- Lowest risk (pure localStorage)
- Highest trust impact (users control their data)
- Enables other features (import for migration)
- 2-3 days to MVP
- Every other feature will need this eventually

**Implementation Path**:
```
Day 1:
  - Create ExportDataWizard.tsx skeleton
  - Create dataExportService.ts
  - Collect all localStorage data

Day 2:
  - Implement JSON export
  - Test with real localStorage data
  - Add to SettingsTab

Day 3:
  - Implement import
  - Add validation
  - Error handling
  - Type-check passes
```

### THEN: Feature #4 (Mobile Fixes)
**Why**:
- Enables growth on mobile (30% of users)
- Quick ROI (2-3 days)
- Foundation for journey mode

### THEN: Feature #3 (Journey Mode)
**Why**:
- Drives onboarding
- Structures user progression
- Integrates with Intelligence Hub perfectly

---

## 🚀 Architecture Decisions

### Data Export Format
**Decision**: Start with JSON, add PDF later
- **JSON**: Fast to implement, machine-readable, importable
- **PDF**: Beautiful but slower, good for sharing

### Sync Strategy
**Decision**: localStorage-first, optional cloud later
- **Pro**: Works immediately without backend
- **Con**: Limited to one device
- **Evolution**: Add optional sync endpoint later

### Journey Templates
**Decision**: Hard-coded in constants, not wizard-generated
- **Pro**: Consistent, tested paths
- **Con**: Requires code change to add new journeys
- **Evolution**: Load from Intelligence Hub suggestions later

---

## ⚠️ Risks & Mitigations

| Risk | Probability | Mitigation |
|------|-------------|-----------|
| Export breaks localStorage parsing | Low | Validate in tests, add error boundary |
| Mobile changes break desktop | Medium | Test both, use Tailwind breakpoints properly |
| Journey recommendations don't match user level | Medium | Let Intelligence Hub personalize, allow skipping |
| Sync creates data corruption | Medium | Last-write-wins is simple but imperfect; add conflict UI later |
| Performance regression from analytics | Low | Memoize calculations, limit to 90-day window |

---

## 📋 Next Steps

1. **Pick Feature #1 (Export/Backup)** ← Recommended
2. **Create component structure** following existing patterns
3. **Build and test locally**
4. **Type-check passes**
5. **Commit to branch**
6. **Ask for PR review**

---

## 💡 Success Metrics

After implementing these features:
- **Retention**: Sessions per user ↑ 30%+
- **Trust**: Users complete 5+ wizards before churning
- **Engagement**: Daily active users ↑ 25%+
- **Growth**: Referrals from friends ↑ (data portability = trust)

