# Bioenergetics & Breathing Wizard - MVP Specification

**Status**: Ready for Implementation
**Target**: Body Tools Tab integration
**Approach**: Single-session practice generator + guided instructions + lightweight chatbot
**No AI text generation. No TTS. Curated technique library.**

---

## 1. OVERVIEW

A stunning, minimal UI for exploring Reichian-Lowenian bioenergetics practices. Users select a practice from a visual menu, then enter a sub-wizard modal that provides:

- **Visual explanation** (text + simple diagrams)
- **Chatbot Q&A sidebar** (curated knowledge base, no LLM)
- **Step-by-step guided practice** with body position cues
- **Session data saved** for Intelligence Hub synthesis

**Key design principle**: Minimal text on menu. Rich, embodied explanations in sub-wizard. Chatbot answers common questions (no long generation delays).

---

## 2. PRACTICE LIBRARY (MVP)

Start with core Lowenian techniques. Each practice has:

```typescript
interface BioenergenticsPractice {
  id: string;
  name: string;
  shortDescription: string; // 1-2 lines for menu
  intention: string; // "Release chest armor," "Build grounding," etc.
  duration: { min: number; max: number }; // in minutes
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  focusSegments: string[]; // Which of the 7 segments it targets
  safetyNotes: string[];
  contraindications: string[];
  evidenceLevel: 'Strong' | 'Moderate' | 'Emerging';
  primaryMechanism: string; // What's happening physiologically
}
```

### MVP Practices (8 Core Techniques)

1. **Standing Meditation (Grounding Foundation)**
   - Duration: 3-5 min
   - Segments: Pelvic, Legs
   - Difficulty: Beginner
   - Mechanism: Proprioceptive ground contact, vagal tone stabilization
   - Evidence: Strong (Polyvagal Theory, Somatic Experiencing)

2. **Heel Drops (Leg Activation)**
   - Duration: 2-3 min
   - Segments: Pelvic, Legs, Whole Body
   - Difficulty: Beginner
   - Mechanism: Shock absorption triggering neurogenic tremor
   - Evidence: Moderate (TRE research, Lowen observation)

3. **Forward Bend with Knee Bend (Lower Body Release)**
   - Duration: 1-3 min
   - Segments: Pelvic, Abdominal, Legs
   - Difficulty: Beginner
   - Mechanism: Diaphragm release, leg tremoring discharge
   - Evidence: Strong (Lowenian technique, Somatic Experiencing)

4. **The Bow / Arch (Chest Opening)**
   - Duration: 30-90 seconds per round (3-5 rounds)
   - Segments: Thoracic, Diaphragmatic
   - Difficulty: Intermediate
   - Mechanism: Pectoral stretch, thoracic charge building, sound-assisted release
   - Evidence: Moderate (Lowen signature technique)
   - Prerequisite: Good grounding (recommend starting with #1, #2, #3)

5. **Pelvic Rocking (Pelvic Release)**
   - Duration: 2-3 min
   - Segments: Pelvic
   - Difficulty: Intermediate
   - Mechanism: Pelvic armor softening, sexual/aggressive energy release
   - Evidence: Moderate (Lowen, Hyatt)
   - Note: Shame/defense common; chatbot addresses

6. **Connected Breathing (Charge Building)**
   - Duration: 5-15 min (user selects)
   - Segments: All (especially Thoracic, Diaphragmatic)
   - Difficulty: Intermediate
   - Mechanism: Hyperventilation controlled, charge activation, emotion release
   - Evidence: Moderate (Holotropic Breathwork lineage)
   - Safety: Titration critical; can trigger hyperventilation or tetany

7. **Extended Exhalation (Vagal Activation)**
   - Duration: 3-5 min
   - Segments: Diaphragmatic, Nervous System
   - Difficulty: Beginner
   - Mechanism: Parasympathetic activation via extended exhale (vagal tone)
   - Evidence: Strong (Polyvagal Theory, HRV research)
   - Complement to discharge work

8. **Sound + Movement Integration (Advanced Discharge)**
   - Duration: 5-10 min
   - Segments: All (especially Oral, Thoracic)
   - Difficulty: Advanced
   - Mechanism: Vibrational armor breaking, emotional expression
   - Evidence: Emerging (Hyatt, somatic psychology)
   - Safety: Requires prior grounding; consent-based intensity

---

## 3. ARCHITECTURE

### 3.1 Component Structure

```
BioenergęticsWizard (container, lazy-loaded)
├── Menu Screen (grid of 8 practices)
└── Sub-Wizard Modal
    ├── Explanation Tab (text + diagrams)
    ├── Guided Practice Tab (step-by-step instructions)
    ├── Chatbot Sidebar (Q&A, persistent across tabs)
    └── Session Controls (start, pause, save, close)
```

### 3.2 File Structure

```
components/
├── BioenergeneticsWizard.tsx        (main container)
├── BioenergeneticsMenu.tsx          (grid of 8 practices)
└── BioenergeneticsSubWizard.tsx     (modal with tabs + chatbot)

data/
└── bioenergeneticsLibrary.ts        (practice definitions + chatbot KB)

services/
└── bioenergeneticsSessionService.ts (session save/load logic)

types.ts (additions)
├── BioenergeneticsPractice (interface)
├── BioenergeneticsSession (interface)
└── ChatbotMessage (interface)
```

### 3.3 Data Model

```typescript
// types.ts additions

export interface BioenergeneticsPractice {
  id: string;
  name: string;
  shortDescription: string;
  intention: string;
  duration: { min: number; max: number };
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  focusSegments: string[];
  safetyNotes: string[];
  contraindications: string[];
  evidenceLevel: 'Strong' | 'Moderate' | 'Emerging';
  primaryMechanism: string;

  // Sub-wizard content
  explanation: {
    overview: string; // 2-3 paragraphs
    mechanism: string; // What's happening physiologically
    benefits: string[];
    whenToUse: string;
  };

  steps: BioenergeneticsStep[];

  // Chatbot knowledge base
  commonQuestions: {
    question: string;
    answer: string;
  }[];
}

export interface BioenergeneticsStep {
  order: number;
  title: string;
  instructions: string; // Clear, embodied cues
  duration?: string; // "30-60 seconds" or "until you feel trembling"
  cues: string[]; // Body sensation cues, breath coordination
  safety?: string;
  ifModified?: string; // "If you feel numb, try this instead"
}

export interface BioenergeneticsSession {
  id: string;
  userId: string;
  date: string;
  practiceId: string;
  practiceName: string;

  // Session data
  completedAt?: string;
  durationMinutes?: number;
  currentStep?: number;

  // Subjective experience
  intentionSet?: string;
  sensationsNoticed?: string[];
  emotionsArose?: string[]; // "relief", "tears", "anger", etc.
  vibrationObserved?: boolean;
  vibrationLocation?: string;

  // Safety data
  sudsAtStart?: number; // 0-10 distress scale
  sudsAtEnd?: number;
  sudsMax?: number;
  dissociationOccurred?: boolean;
  overwhelmOccurred?: boolean;

  // Notes
  userNotes?: string;
  linkedInsightId?: string; // For Intelligence Hub
}

export interface ChatbotMessage {
  role: 'user' | 'bot';
  text: string;
  timestamp: number;
}
```

---

## 4. UI / UX DESIGN PRINCIPLES

### Menu Screen (Visual Grid)

- **Dark, elegant grid layout** (2-3 columns on desktop, 1-2 on mobile)
- **Card per practice**:
  - Icon (simple, geometric)
  - Practice name
  - Intention (e.g., "Release chest armor")
  - Difficulty badge (Beginner / Intermediate / Advanced)
  - Brief hover tooltip with safety notes
  - Click → opens sub-wizard modal

**Visual design**: Minimal text. Icons communicate. Hover reveals more. Click to explore.

### Sub-Wizard Modal

**Layout**:
- Left side (70%): Tabs + Content
  - Tab 1: **Explanation** (overview, mechanism, when to use)
  - Tab 2: **Guided Practice** (step-by-step instructions)
  - Tab 3: **Before You Start** (safety checklist, contraindications)

- Right side (30%): **Chatbot sidebar**
  - Message history
  - Input field
  - Common quick replies (buttons for quick access)
  - Always visible, scrollable

**Explanation Tab**:
- Clean typography
- 2-3 short paragraphs (not walls of text)
- Simple SVG or ASCII diagrams showing body positions (optional for MVP)
- Evidence level badge
- "Ready to start?" button

**Guided Practice Tab**:
- Large, clear step counter (e.g., "Step 3 of 5")
- Current step instructions in large, readable text
- Cues in a secondary color (e.g., teal)
- Duration estimate
- "Ready?" → "Start Timer" → "Next Step" / "Pause"
- Safety reminders interspersed
- Finish screen with summary

**Chatbot Sidebar**:
- List of chat messages
- Quick reply buttons (based on practice):
  - "I feel numb, what should I do?"
  - "Is this normal?"
  - "Can I modify this?"
  - "Safety concerns"
  - (Dynamically populated based on practice)
- Text input field
- Responses pulled from practice's `commonQuestions` array
- If question doesn't match KB, show: "Good question. Check the resources or consult a somatic practitioner."

---

## 5. CHATBOT KNOWLEDGE BASE (Curated, No LLM)

Each practice has a set of pre-written Q&A pairs. Pattern: **question → answer**.

**Example for "The Bow"**:

```typescript
commonQuestions: [
  {
    question: "I don't feel anything. Am I doing it wrong?",
    answer: "No. Armoring means you may be dissociated from sensation. This is normal. Keep the position steady, breathe into your chest, and let sensations come on their own timeline. Never force feeling."
  },
  {
    question: "Is the arching and sound required?",
    answer: "The sound is important—it breaks the armoring from the inside. But start gentle. You can whisper 'AHHH' instead of shouting. Over time, you may find voice wants to come louder."
  },
  {
    question: "What if I feel panicked?",
    answer: "Come out of the position immediately. Stand upright. Take 3-5 slow, full breaths. Ground your feet. You're safe. You can try again, or try a gentler practice like Standing Meditation or Extended Exhalation instead."
  },
  {
    question: "Is this safe for someone with back pain?",
    answer: "Back arching may exacerbate certain conditions. If you have spinal issues, consult your doctor first. A gentler alternative: try the Chest Opening with hands behind you, but keep your spine neutral (no arch)."
  }
]
```

**Chatbot behavior**:
1. User types question
2. System checks if question keywords match any `commonQuestions`
3. If match found: display answer from KB
4. If no match: show "That's a great question! For personalized guidance on [topic], consider consulting a somatic practitioner or therapist."

**No LLM generation. Pure keyword matching → curated responses.**

---

## 6. SESSION SAVING & INTELLIGENCE HUB INTEGRATION

After completing (or starting) a practice, show:

```
Session Summary
───────────────
Practice: The Bow (Chest Opening)
Duration: 8 minutes
Intention: Release heartbreak
Sensations: Trembling in chest, tight throat
Emotions: Sadness, relief
Vibration observed: Yes (thoracic)

[Save to Journal] [Continue Exploring] [Close]
```

**Session data saved to localStorage** (like other wizards):

```typescript
const bioenergeneticsSession: BioenergeneticsSession = {
  id: 'sess-bio-xyz',
  userId,
  date: new Date().toISOString(),
  practiceId: 'bow-chest',
  practiceName: 'The Bow',
  completedAt: new Date().toISOString(),
  durationMinutes: 8,
  intentionSet: 'Release heartbreak',
  sensationsNoticed: ['trembling', 'tight throat', 'chest vibration'],
  emotionsArose: ['sadness', 'relief'],
  vibrationObserved: true,
  vibrationLocation: 'thoracic',
  sudsAtStart: 6,
  sudsAtEnd: 4,
  userNotes: 'Felt vulnerable. Unexpected tears.'
};

// Save to App state
setSessionDrafts(prev => ({
  ...prev,
  bioenergetics: session
}));

// Also save to backend when synced
```

**Intelligence Hub integration**:
- Session data appears in user context aggregation
- Synthesis agent can note patterns ("Multiple chest-opening sessions + sadness emotions → possible unresolved grief related to intimacy")
- Recommendations can reference bioenergetics sessions

---

## 7. SAFETY ARCHITECTURE

### Pre-Practice Checklist (Before You Start Tab)

- ✅ You're not in acute crisis or severe dissociation
- ✅ You're not pregnant (unless practice explicitly safe)
- ✅ You don't have uncontrolled high blood pressure
- ✅ No sharp injuries or recent surgery
- ✅ You have read the contraindications

**If user indicates crisis**: Show crisis support resources, pause session.

### During Practice

- **SUDS tracking**: Every 2-3 steps, ask: "Distress level 0-10?"
- **If SUDS ≥ 8**: Show pause button + grounding option
- **Dissociation detection**: "Are you feeling numb or disconnected?" If yes → recommend pause + grounding exercise

### Session Warnings

- "Stop if you feel sharp pain (not stretch)"
- "If numb or 'floaty', come out and ground immediately"
- "Some practices may trigger emotional release—this is the point, but go at your own pace"

---

## 8. WIREFRAME / LAYOUT

```
╔════════════════════════════════════════════════════════════╗
║                  BIOENERGETICS & BREATHING                 ║
║  Select a practice to begin. All sessions are saved.       ║
╚════════════════════════════════════════════════════════════╝

┌─────────────┬─────────────┬─────────────┐
│  Standing   │  Heel       │  Forward    │
│  Meditation │  Drops      │  Bend       │
│             │             │             │
│  Beginner   │  Beginner   │  Beginner   │
│ ─────────── │ ─────────── │ ─────────── │
│ Foundation  │ Activation  │ Release     │
│             │             │             │
│   [START]   │   [START]   │   [START]   │
└─────────────┴─────────────┴─────────────┘

┌─────────────┬─────────────┬─────────────┐
│  The Bow    │  Pelvic     │  Connected  │
│  (Arch)     │  Rocking    │  Breathing  │
│             │             │             │
│ Intermediate│ Intermediate│ Intermediate│
│ ─────────── │ ─────────── │ ─────────── │
│ Chest       │ Pelvic      │ Full-Body   │
│ Opening     │ Release     │ Charge      │
│             │             │             │
│   [START]   │   [START]   │   [START]   │
└─────────────┴─────────────┴─────────────┘

┌─────────────┬─────────────┬─────────────┐
│  Extended   │  Sound +    │  [Future]   │
│  Exhalation │  Movement   │             │
│             │             │             │
│  Beginner   │  Advanced   │             │
│ ─────────── │ ─────────── │ ─────────── │
│ Vagal       │ Discharge   │             │
│ Activation  │ Integration │             │
│             │             │             │
│   [START]   │   [START]   │             │
└─────────────┴─────────────┴─────────────┘
```

### Sub-Wizard Modal Layout

```
┌──────────────────────────────────────────────────────────┐
│ X                  The Bow (Chest Opening)            [?] │
├──────────────────────┬──────────────────────────────────┤
│ [Explanation]        │ CHATBOT SIDEBAR                  │
│ [Guided Practice]    │                                  │
│ [Before You Start]   │ Hi! Any questions about this     │
│                      │ practice?                        │
│                      │                                  │
│ ═════════════════════│ [I feel numb—what do I do?]      │
│                      │ [Is this normal?]                │
│ EXPLANATION          │ [Safety concerns]                │
│                      │ [Can I modify this?]             │
│ The Bow is a         │                                  │
│ powerful chest-      │ ─────────────────────────────    │
│ opening practice...  │                                  │
│ [diagram showing     │ Ask me anything about the       │
│  body arch]          │ practice...                      │
│                      │ ________________                 │
│ Mechanism: Opens     │ [Send]                           │
│ thoracic segment...  │                                  │
│                      │                                  │
│ [Ready to Start?]    │                                  │
│                      │                                  │
└──────────────────────┴──────────────────────────────────┘
```

### Guided Practice Tab

```
┌──────────────────────────────────────────────────────────┐
│                    Step 3 of 5                            │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  STAND WITH FEET SHOULDER-WIDTH APART                    │
│  TOES SLIGHTLY INWARD                                    │
│                                                           │
│  Place your fists on your lower back (sacrum area).      │
│  Bend your knees slightly. Push your hips forward.       │
│  Let your spine arch back. Open your chest like a sail.  │
│                                                           │
│  [diagram: stick figure in arch position]                │
│                                                           │
│  CUES:                                                   │
│  • Hips push forward, not back                           │
│  • Breathe into your chest                               │
│  • Let trembling happen                                  │
│  • If panicked, release the position immediately         │
│                                                           │
│  Duration: 30-60 seconds or until trembling begins       │
│                                                           │
│  ⏱ [00:00 / 01:00]                                        │
│                                                           │
│  [Pause]  [Next Step]                                    │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

## 9. IMPLEMENTATION ROADMAP

### Phase 1 (MVP): Core Infrastructure
- [ ] Create `BioenergeneticsWizard.tsx` (container)
- [ ] Create `BioenergeneticsMenu.tsx` (grid of 8 practices)
- [ ] Create `BioenergeneticsSubWizard.tsx` (modal with tabs + chatbot)
- [ ] Add types to `types.ts`
- [ ] Create `bioenergeneticsLibrary.ts` (practice definitions + KB)
- [ ] Add to `BodyToolsTab.tsx` as menu item
- [ ] Add lazy-load to `App.tsx`

### Phase 2 (Enhancement): Polish & Integration
- [ ] Session persistence + Intelligence Hub integration
- [ ] Simple SVG diagrams for each practice (if needed)
- [ ] SUDS tracking + dissociation detection
- [ ] Better chatbot keyword matching
- [ ] Add to Body Module landing page

### Phase 3 (Advanced): Expansion
- [ ] Add more practices (Full-Body Tension-Discharge, Facial Release, etc.)
- [ ] Video tutorials (when available)
- [ ] Progression tracking (which practices, how often)
- [ ] Grouping into "Journeys" (Beginner Grounding Path, etc.)

---

## 10. KEY DECISIONS

1. **No AI generation**: Curated knowledge base + keyword matching chatbot. Fast, reliable, no hallucinations.
2. **Single-session focus**: User picks one practice, does it, saves it. No multi-week journeys yet.
3. **Minimal explanations**: Menu is visual. Sub-wizard is rich. Chatbot answers questions.
4. **Embodied cues**: Instructions use body sensation language ("feel your feet," "let trembling happen").
5. **No TTS**: Text-based. Users read cues and follow at their own pace.
6. **Safety-first**: Contraindications, dissociation detection, crisis resources.
7. **Session-based data**: Every practice saved for Intelligence Hub synthesis.

---

## 11. CONTENT NOTES

- All safety notes and contraindications pulled from Lowen, Hyatt, modern Somatic Experiencing
- Evidence claims backed by cited research
- Language follows app standards: "may support," "some people notice," never "will cure"
- Tone: Direct, encouraging, embodied (not mystical)

---

## 12. SUCCESS CRITERIA

- ✅ Users can discover and start a bioenergetics practice in <30 seconds from Body Tools Tab
- ✅ Sub-wizard UI is visually stunning and minimal
- ✅ Chatbot answers 90%+ of common practice questions without LLM latency
- ✅ Session data saved and appears in Intelligence Hub context
- ✅ No safety incidents (proper contraindications, grounding options)
- ✅ Users report feeling calm, grounded, or emotionally processed after sessions

---

**Ready to implement.**
