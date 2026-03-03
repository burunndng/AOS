

# AXIS 
## Intention & Reflection Practice for Any Experience

---

## Summary

AXIS is a **meta-wizard** that bookends any reflective experience—AI conversations, therapy, journaling, meditation, difficult conversations—with intentional framing before and meaning capture after.

It's not a chatbot. It's not an AI wrapper. It's a **practice**.

---

# PART I — POSITIONING

## What AXIS Is

> A structured container for setting intention before, and harvesting meaning after, any experience where insight might emerge.

AXIS is to reflective experiences what a workout log is to exercise: it doesn't do the work for you, but it makes the work count.

## What AXIS Is Not

- Not a chatbot or AI conversation interface
- Not a replacement for other wizards (IFS, Shadow, Somatic, etc.)
- Not a journaling tool (though it captures reflections)
- Not an interpreter of your experience

## Why AXIS Exists in AOS

Other AOS wizards are **structured processes** guided by AI. AXIS is the inverse:

| Other Wizards | AXIS |
|---------------|-------|
| Structured, guided | Unstructured, user-sovereign |
| Experience happens inside AOS | Experience happens anywhere |
| AI interprets patterns | User states their own patterns |
| Single session, complete | Wraps external experiences |
| Specific modality (IFS, Shadow, etc.) | Modality-agnostic |

AXIS captures the reflective work users do **outside** AOS—therapy sessions, AI chats with Claude/ChatGPT, walking contemplations, difficult conversations—and brings those insights into the Intelligence Hub.

---

# PART II — CORE CONCEPTS

## 1. Identity Anchor

A persistent, user-authored self-description that travels with them across sessions.

**Purpose:** Prevents context collapse. Users don't re-explain who they are each time.

**Contents:** Free-text. May include values, current life context, preferences for interaction style, constraints.

**Mutability:** Editable anytime. System prompts for review after 30 days of no edits.

**Storage:** `localStorage` key: `aura-AXIS-anchor`

---

## 2. Activity Types

AXIS adapts its flow based on what the user is about to do:

| Activity Type | Context Bridge | Reflection Prompts |
|---------------|----------------|-------------------|
| AI conversation | ✅ Show clipboard copy | Standard |
| Journal / write | ❌ Skip | Standard |
| Therapy / coaching | ❌ Skip | Standard |
| Difficult conversation | ❌ Skip | + "How did it land?" |
| Meditation / contemplation | ❌ Skip | + "What arose?" |
| Something else | ❌ Skip | Standard |

---

## 3. Session Lifecycle

```
[Dashboard] 
    → Select activity type
    → [Frame]
        → Set title + intention
    → [Bridge] (AI only)
        → Copy context to clipboard
    → [Away]
        → User does the thing (outside AXIS)
    → [Reflect]
        → Capture what mattered
    → [Close]
        → Mark complete or keep open
    → [Dashboard]
        → Session visible in history
        → Insight in Intelligence Hub
```

---

## 4. Integration with Intelligence Hub

AXIS reflections become `IntegratedInsight` records:

```typescript
{
  mindToolType: 'AXIS',
  mindToolName: session.title,
  detectedPattern: session.title,  // User's framing IS the pattern
  mindToolShortSummary: reflection.salience,
  mindToolReport: /* structured reflection */,
  generatedBy: 'user',  // Not AI-interpreted
  suggestedShadowWork: [],  // AXIS doesn't prescribe
  suggestedNextSteps: [],   // AXIS doesn't prescribe
}
```

Intelligence Hub then:
- Includes AXIS insights in cross-wizard synthesis
- Detects patterns across AXIS + other wizards
- May recommend AXIS sessions based on emerging themes

---

# PART III — USER FLOWS

## Flow 1: Dashboard (Entry Point)

```
┌─────────────────────────────────────────────────────────┐
│  AXIS                                                  │
│  Intention & Reflection Practice                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  YOUR ANCHOR                                    [Edit]  │
│  ┌───────────────────────────────────────────────────┐  │
│  │ "I'm a 34-year-old engineer navigating career     │  │
│  │ transition. I value directness and dislike        │  │
│  │ platitudes. Working on being less conflict-       │  │
│  │ avoidant."                                        │  │
│  │                                                   │  │
│  │ Last updated: 12 days ago                         │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  WHAT ARE YOU ABOUT TO DO?                              │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │  ◉ Have an AI conversation                      │    │
│  │  ○ Journal / write                              │    │
│  │  ○ Therapy / coaching session                   │    │
│  │  ○ Difficult conversation                       │    │
│  │  ○ Meditation / contemplation                   │    │
│  │  ○ Something else                               │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│                    [ Start Framing ]                    │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  OPEN SESSIONS (2)                      [View History]  │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │ ○ Career anxiety                     3 days ago │    │
│  │ ○ Relationship pattern               1 week ago │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**First-time user:** If no anchor exists, show anchor creation before dashboard.

---

## Flow 2: Session Framing

```
┌─────────────────────────────────────────────────────────┐
│  ← Back                                                 │
│                                                         │
│  FRAME YOUR SESSION                                     │
│  AI Conversation                                        │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  What is this session about?                            │
│  ┌───────────────────────────────────────────────────┐  │
│  │ Career decision: whether to take the new offer    │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  What do you want from this?                            │
│  ┌───────────────────────────────────────────────────┐  │
│  │ Clarity on what's driving my hesitation           │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  How will you know if this was useful? (optional)       │
│  ┌───────────────────────────────────────────────────┐  │
│  │ I can name the fear specifically                  │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│                    [ Continue ]                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Required fields:** Title, Intention
**Optional fields:** Success criteria

---

## Flow 3: Context Bridge (AI Conversations Only)

```
┌─────────────────────────────────────────────────────────┐
│  ← Back                                                 │
│                                                         │
│  CONTEXT PACKAGE                                        │
│  Copy this into your AI conversation                    │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │ === SESSION CONTEXT ===                           │  │
│  │                                                   │  │
│  │ WHO I AM:                                         │  │
│  │ I'm a 34-year-old engineer navigating career      │  │
│  │ transition. I value directness and dislike        │  │
│  │ platitudes. Working on being less conflict-       │  │
│  │ avoidant.                                         │  │
│  │                                                   │  │
│  │ THIS SESSION:                                     │  │
│  │ Career decision: whether to take the new offer    │  │
│  │                                                   │  │
│  │ MY INTENTION:                                     │  │
│  │ Clarity on what's driving my hesitation           │  │
│  │                                                   │  │
│  │ Please help me stay focused on this intention.    │  │
│  │                                                   │  │
│  │ === END CONTEXT ===                               │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│         [ Copy to Clipboard ]  ← Primary action         │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  When you're done with your conversation, return here.  │
│                                                         │
│         [ I'm Done — Ready to Reflect ]                 │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**For non-AI activities:** Skip this screen entirely.

---

## Flow 4: Waiting State (Non-AI Activities)

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  SESSION ACTIVE                                         │
│  Therapy / Coaching Session                             │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  "Career decision: whether to take the new offer"       │
│                                                         │
│  Intention: Clarity on what's driving my hesitation     │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  Go do your thing.                                      │
│  When you're ready, come back and capture what mattered.│
│                                                         │
│         [ I'm Done — Ready to Reflect ]                 │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│         [ Cancel Session ]                              │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Flow 5: Reflection Capture

```
┌─────────────────────────────────────────────────────────┐
│  ← Back                                                 │
│                                                         │
│  REFLECT                                                │
│  "Career decision: whether to take the new offer"       │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │ ⚠ PATTERN NOTICED                                 │  │
│  │                                                   │  │
│  │ You've explored similar sessions 3 times in the   │  │
│  │ past 2 weeks.                                     │  │
│  │                                                   │  │
│  │ Is today meaningfully different?                  │  │
│  │                                        [Dismiss]  │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  What stood out? *                                      │
│  ┌───────────────────────────────────────────────────┐  │
│  │ The hesitation isn't about the job—it's about     │  │
│  │ leaving my team. I feel responsible for them.     │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  What changed, if anything?                             │
│  ┌───────────────────────────────────────────────────┐  │
│  │ I realized I'm conflating loyalty with obligation │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  What remains open?                                     │
│  ┌───────────────────────────────────────────────────┐  │
│  │ Need to examine why I take on so much responsi-   │  │
│  │ bility for others' feelings                       │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│                    [ Save Reflection ]                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**RPL Banner:** Appears only when patterns detected. Dismissible. 48-hour cooldown per pattern type.

---

## Flow 6: Session Closure

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  ✓ REFLECTION SAVED                                     │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  Is this session complete?                              │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │                                                 │    │
│  │  [ Close Session ]     [ Keep Open ]            │    │
│  │                                                 │    │
│  │  This topic is resolved   I'll return to this   │    │
│  │  for now.                 later.                │    │
│  │                                                 │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Flow 7: History View

```
┌─────────────────────────────────────────────────────────┐
│  ← Dashboard                                            │
│                                                         │
│  SESSION HISTORY                                        │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  [ All ] [ Open ] [ Closed ]                            │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │ Career decision: whether to take the new offer    │  │
│  │ AI Conversation · Today · ● Open                  │  │
│  │                                                   │  │
│  │ "The hesitation isn't about the job—it's about    │  │
│  │ leaving my team..."                               │  │
│  │                                          [Close]  │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │ Relationship pattern with mom                     │  │
│  │ Therapy Session · 5 days ago · ✓ Closed           │  │
│  │                                                   │  │
│  │ "I keep trying to fix her feelings instead of     │  │
│  │ letting her have them..."                         │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │ Morning sit - restlessness                        │  │
│  │ Meditation · 1 week ago · ✓ Closed                │  │
│  │                                                   │  │
│  │ "The restlessness is avoidance of the inbox..."   │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

# PART IV — DATA ARCHITECTURE

## Types

```typescript
// Add to types.ts

// Activity types for AXIS
type AXISActivityType = 
  | 'ai-conversation'
  | 'journal'
  | 'therapy'
  | 'difficult-conversation'
  | 'meditation'
  | 'other';

// Identity Anchor
interface AXISAnchor {
  content: string;
  updatedAt: string;  // ISO timestamp
}

// Session (stored in localStorage)
interface AXISSession {
  id: string;
  activityType: AXISActivityType;
  title: string;
  intention: string;
  successCriteria?: string;
  status: 'active' | 'reflecting' | 'closed';
  createdAt: string;
  closedAt?: string;
  insightId?: string;  // Links to IntegratedInsight after reflection saved
}

// Add 'AXIS' to existing wizardType union
// Add 'user' to generatedBy options in IntegratedInsight
```

## Storage

| Data | Location | Key/Table |
|------|----------|-----------|
| Identity Anchor | localStorage | `aura-AXIS-anchor` |
| Sessions | localStorage | `aura-AXIS-sessions` |
| RPL Cooldowns | localStorage | `aura-AXIS-rpl-cooldowns` |
| Reflections | Supabase | `integrated_insights` table |

## IntegratedInsight Creation

```typescript
// services/AXISService.ts

import { v4 as uuidv4 } from 'uuid';
import type { IntegratedInsight, AXISSession, AXISActivityType } from '../types';

interface AXISReflectionInput {
  salience: string;
  delta?: string;
  residue?: string;
}

const ACTIVITY_LABELS: Record<AXISActivityType, string> = {
  'ai-conversation': 'AI Conversation',
  'journal': 'Journal',
  'therapy': 'Therapy/Coaching',
  'difficult-conversation': 'Difficult Conversation',
  'meditation': 'Meditation',
  'other': 'Reflection',
};

export function createAXISInsight(
  session: AXISSession,
  reflection: AXISReflectionInput,
  userId: string,
  authUserId?: string
): IntegratedInsight {
  const activityLabel = ACTIVITY_LABELS[session.activityType];
  
  const reportParts = [
    `**Activity:** ${activityLabel}`,
    `**Intention:** ${session.intention}`,
    session.successCriteria ? `**Success Criteria:** ${session.successCriteria}` : null,
    ``,
    `**What stood out:**`,
    reflection.salience,
    reflection.delta ? `\n**What changed:**\n${reflection.delta}` : null,
    reflection.residue ? `\n**What remains open:**\n${reflection.residue}` : null,
  ].filter(Boolean).join('\n');

  return {
    id: uuidv4(),
    
    // Wizard identification
    mindToolType: 'AXIS',
    mindToolSessionId: session.id,
    mindToolName: session.title,
    
    // Content
    mindToolReport: reportParts,
    mindToolShortSummary: reflection.salience.slice(0, 200),
    
    // Pattern = user's own framing
    detectedPattern: session.title,
    
    // AXIS doesn't prescribe practices
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    
    // Metadata
    dateCreated: new Date().toISOString(),
    status: 'pending',
    
    // User-generated, not AI-interpreted
    generatedBy: 'user',
    confidenceScore: 1.0,
    
    // User IDs for RLS
    userId,
    authUserId,
  };
}
```

---

# PART V — PATTERN DETECTION (RPL)

## What Triggers Prompts

| Pattern | Detection | Threshold |
|---------|-----------|-----------|
| Title Repetition | Jaccard similarity on session titles | >70% across 3+ sessions in 14 days |
| High Frequency | Session count | >4 sessions in 24 hours |
| Open Session Accumulation | Open session count | >7 open sessions |

## Implementation

```typescript
// hooks/useAXISRPL.ts

import { useMemo } from 'react';

const STOPWORDS = new Set(['the', 'a', 'an', 'is', 'are', 'was', 'i', 'me', 'my', 'to', 'of', 'and', 'in', 'on', 'for', 'with', 'about', 'this', 'that', 'it']);

function tokenize(text: string): Set<string> {
  return new Set(
    text.toLowerCase()
      .split(/\W+/)
      .filter(w => w.length > 2 && !STOPWORDS.has(w))
  );
}

function jaccard(a: string, b: string): number {
  const setA = tokenize(a);
  const setB = tokenize(b);
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return union.size === 0 ? 0 : intersection.size / union.size;
}

interface RPLTrigger {
  type: 'title-repetition' | 'high-frequency' | 'open-accumulation';
  message: string;
  question: string;
}

export function useAXISRPL(
  currentTitle: string,
  sessions: AXISSession[],
  cooldowns: AXISRPLCooldown[]
): RPLTrigger | null {
  
  return useMemo(() => {
    const now = Date.now();
    
    // Check cooldowns
    const isOnCooldown = (type: string) => {
      const cd = cooldowns.find(c => c.patternType === type);
      return cd && new Date(cd.expiresAt).getTime() > now;
    };
    
    // Title repetition (last 14 days)
    if (!isOnCooldown('title-repetition')) {
      const twoWeeksAgo = now - 14 * 24 * 60 * 60 * 1000;
      const recentSessions = sessions.filter(s => 
        new Date(s.createdAt).getTime() > twoWeeksAgo
      );
      const similarCount = recentSessions.filter(s => 
        jaccard(s.title, currentTitle) > 0.7
      ).length;
      
      if (similarCount >= 3) {
        return {
          type: 'title-repetition',
          message: `You've explored similar topics ${similarCount} times in the past 2 weeks.`,
          question: 'Is today meaningfully different?',
        };
      }
    }
    
    // High frequency (last 24 hours)
    if (!isOnCooldown('high-frequency')) {
      const oneDayAgo = now - 24 * 60 * 60 * 1000;
      const recentCount = sessions.filter(s => 
        new Date(s.createdAt).getTime() > oneDayAgo
      ).length;
      
      if (recentCount >= 4) {
        return {
          type: 'high-frequency',
          message: `You've started ${recentCount} sessions in the last 24 hours.`,
          question: 'Is this frequency serving you?',
        };
      }
    }
    
    // Open session accumulation
    if (!isOnCooldown('open-accumulation')) {
      const openCount = sessions.filter(s => s.status !== 'closed').length;
      
      if (openCount > 7) {
        return {
          type: 'open-accumulation',
          message: `You have ${openCount} open sessions.`,
          question: 'Would it help to close some of these?',
        };
      }
    }
    
    return null;
  }, [currentTitle, sessions, cooldowns]);
}
```

---

# PART VI — COMPONENT STRUCTURE

```
components/wizards/AXIS/
├── AXISWizard.tsx              # Main entry, state machine
├── views/
│   ├── AXISDashboard.tsx       # Anchor + activity selection + open sessions
│   ├── AXISFraming.tsx         # Title + intention form
│   ├── AXISBridge.tsx          # Context package + copy (AI only)
│   ├── AXISWaiting.tsx         # "Go do your thing" (non-AI)
│   ├── AXISReflection.tsx      # Capture form + RPL banner
│   ├── AXISClosure.tsx         # Close or keep open
│   └── AXISHistory.tsx         # Session list
├── components/
│   ├── AXISAnchorEditor.tsx    # Anchor display/edit
│   ├── AXISActivityPicker.tsx  # Radio group for activity type
│   ├── AXISSessionCard.tsx     # Session in history list
│   └── AXISRPLBanner.tsx       # Pattern prompt
├── hooks/
│   ├── useAXISAnchor.ts        # localStorage anchor
│   ├── useAXISSessions.ts      # localStorage sessions
│   ├── useAXISRPL.ts           # Pattern detection
│   └── useAXISInsight.ts       # Save to IntegratedInsight
└── utils/
    ├── contextPackage.ts        # Generate clipboard text
    └── similarity.ts            # Jaccard implementation
```

---

# PART VII — IMPLEMENTATION CHECKLIST

## Phase 1: Core Flow (MVP)

- [ ] Add types to `types.ts` (`AXISActivityType`, `AXISAnchor`, `AXISSession`)
- [ ] Add `'AXIS'` to `wizardType` union
- [ ] Add `'user'` to `generatedBy` union in `IntegratedInsight`
- [ ] Create directory structure
- [ ] Implement `useAXISAnchor` hook
- [ ] Implement `useAXISSessions` hook
- [ ] Implement `AXISWizard.tsx` (state machine)
- [ ] Implement `AXISDashboard.tsx`
- [ ] Implement `AXISFraming.tsx`
- [ ] Implement `AXISBridge.tsx` with clipboard copy
- [ ] Implement `AXISWaiting.tsx`
- [ ] Implement `AXISReflection.tsx`
- [ ] Implement `AXISClosure.tsx`
- [ ] Implement `createAXISInsight` service
- [ ] Add lazy loading to `App.tsx`
- [ ] Add navigation entry

## Phase 2: Polish

- [ ] Implement `AXISHistory.tsx`
- [ ] Implement `useAXISRPL` hook
- [ ] Implement `AXISRPLBanner.tsx`
- [ ] Add anchor revision prompt (30-day check)
- [ ] Style per Alchemical Void design system
- [ ] Test Intelligence Hub integration (AXIS insights appear in synthesis)

## Phase 3: Edge Cases

- [ ] First-time user flow (no anchor)
- [ ] Empty states (no sessions, no open sessions)
- [ ] Very long anchor/reflection text handling
- [ ] Session recovery (if user closes browser mid-session)

---

# PART VIII — WHAT AXIS REFUSES

Even if requested, AXIS will not add:

| Feature | Reason |
|---------|--------|
| AI interpretation of reflections | Violates human sovereignty |
| Practice recommendations | Other wizards + Intelligence Hub do this |
| Mood tracking | Not the purpose |
| Conversation logging | Privacy; user owns their data elsewhere |
| Gamification / streaks | Antithetical to reflective practice |
| Notifications | User returns when ready |
| Social sharing | Private practice |

---

# PART IX — SUCCESS CRITERIA

AXIS is successful if:

1. **Users complete the loop** — Frame → Do → Reflect → Close
2. **Insights appear in Intelligence Hub** — Cross-wizard synthesis includes AXIS
3. **Users return** — Open sessions get reflected on and closed
4. **Context Bridge gets used** — Clipboard copies happen for AI sessions
5. **RPL prompts aren't annoying** — Low dismiss-and-opt-out rate

---

**Status: Ready for implementation.**
