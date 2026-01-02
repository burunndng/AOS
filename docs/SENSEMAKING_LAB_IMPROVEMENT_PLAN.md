# Sensemaking Lab Improvement Plan
## Making it Didactic and Distinct from Wizards

**Date:** December 18, 2025
**Status:** Planning Phase
**Goal:** Transform Sensemaking Lab into a teaching-focused learning environment that is clearly differentiated from action-oriented wizards

---

## 1. CURRENT STATE ANALYSIS

### 1.1 What Sensemaking Lab Currently Has

**File:** `/home/user/AOS/src/components/learning/SensemakingLab.tsx`

Current features:
- ✅ Educational intro section ("What is Sensemaking?")
- ✅ Question Refinery (raw question → focal question transformation)
- ✅ AI Insights button (Intelligence Hub integration)
- ✅ Integration Note (whatChanged, nextAction, falsifier fields)
- ✅ Lens Picker (4 wizard launchers: Eight Zones, IFS, 3-2-1, Perspective Shifter)
- ✅ Session management (save/load with search)
- ✅ localStorage persistence (`aura-sensemaking-lab-*` keys)

### 1.2 What Wizards Do (Action-Oriented Pattern)

Analyzed 6 representative wizards:

**Eight Zones Wizard** (`components/wizards/EightZonesWizard.tsx`):
- Multi-step process (ONBOARDING → TOPIC → ZONE_1-8 → SYNTHESIS → COMPLETE)
- AI-enhanced zone analysis for each of 8 zones
- Connection dialogues between zones
- Final synthesis with blind spots, novel insights, recommendations
- Saves complete `EightZonesSession` with all zone analyses

**IFS Wizard** (`components/wizards/IFSWizard.tsx`):
- Live chat interface with AI facilitator
- TTS support (LMNT integration)
- Phase progression (IDENTIFY → EXPLORE → DEEPEN → UNBURDEN → INTEGRATE → CLOSING)
- Automatic part profile extraction (role, fears, positive intent)
- Session summary generation

**3-2-1 Wizard** (`components/wizards/ThreeTwoOneWizard.tsx`):
- Shadow work process (TRIGGER → FACE_IT → TALK_TO_IT → BE_IT → INTEGRATE → SUMMARY)
- Socratic dialogue with AI for perspective exploration
- Somatic prompts for embodiment work
- Structured integration plan output

**Perspective Shifter** (`components/wizards/PerspectiveShifterWizard.tsx`):
- 4-perspective analysis (1st/2nd/3rd/witness person)
- AI reflection on each perspective
- Synthesis of all perspectives
- Action plan generation
- Downloadable session report

**Meditation Wizard** (`components/wizards/MeditationWizard.tsx`):
- Assessment-based recommendation engine
- Matches user to meditation practices via algorithm
- Educational but recommendation-focused
- NOT a practice itself, but helps choose one

**Bias Detective** (`components/wizards/BiasDetectiveWizard.tsx`):
- Decision analysis workflow
- Bias diagnosis via LLM
- Scenario generation showing alternative framings
- Commitment and learning extraction

### 1.3 Key Wizard Characteristics (What Makes Them "Wizards")

All wizards share these patterns:
- ✅ **Multi-step guided process** with clear progression
- ✅ **AI-generated personalized content** based on user input
- ✅ **Completion artifact** (synthesis, report, action plan)
- ✅ **Save & resume** with draft state
- ✅ **Framework APPLICATION** - user applies framework to their specific situation
- ✅ **Action-oriented** - produces decisions, insights, commitments
- ✅ **Session-based** - discrete completion events
- ✅ **linkedInsightId** support (Intelligence Hub integration)

---

## 2. IDENTIFIED OVERLAPS (Problems)

### 2.1 Critical Overlaps

| Current Feature | Wizard Equivalent | Problem |
|----------------|-------------------|---------|
| **Lens Picker** | Just launches wizards | No teaching about WHEN/WHY to use each lens |
| **Question Refinery** | Wizard input fields | Many wizards start with question definition |
| **AI Insights button** | Wizard AI enhancements | Generic vs. context-specific |
| **Integration Note** | Wizard completion steps | Happens independently, not informed by wizard work |
| **Falsifier field** | Bias Detective scenarios | Cognitive biases are wizard territory |

### 2.2 What's Missing (Educational Gaps)

The current Sensemaking Lab doesn't teach:
- ❌ **Meta-skills**: How to recognize when you need sensemaking
- ❌ **Framework comparison**: Why choose Eight Zones vs. Perspective Shifter vs. 3-2-1?
- ❌ **Question craft**: What makes a question useful vs. unhelpful?
- ❌ **Pattern recognition**: Common stuck-points and which tools address them
- ❌ **Integration practices**: How to turn insights into behavior change
- ❌ **Self-awareness**: Noticing your own cognitive patterns

### 2.3 Core Issue

**Sensemaking Lab tries to DO sensemaking (wizard behavior) instead of TEACH sensemaking (didactic behavior).**

The Lens Picker is particularly problematic:
- Shows wizard cards with "Best for: X" text
- BUT doesn't explain the underlying frameworks
- Doesn't help users choose
- Doesn't show examples
- Just launches the wizard (which itself teaches its framework)

---

## 3. DESIGN PRINCIPLES FOR IMPROVED SENSEMAKING LAB

### 3.1 Core Purpose (Revised)

**Sensemaking Lab is a didactic learning environment for developing sensemaking as a meta-skill.**

It should:
- **Explain frameworks** before applying them
- **Teach pattern recognition** (what kind of stuck-ness you're experiencing)
- **Build question-asking skills** (metacognitive awareness)
- **Compare approaches** (when to use what)
- **Show examples** (how others have used frameworks)
- **Track learning progress** (skill development over time)

### 3.2 Clear Differentiation from Wizards

| Sensemaking Lab (Didactic) | Wizards (Action-Oriented) |
|---------------------------|--------------------------|
| **Explains** frameworks | **Applies** frameworks |
| **Teaches** when/why to use tools | **Guides** you through using a tool |
| **Shows** examples and patterns | **Generates** your specific output |
| **Conceptual** understanding | **Procedural** execution |
| **Meta-level** (how you think) | **Object-level** (what you think about) |
| **Reusable learning** | **Session-specific artifact** |
| **Skill-building** | **Problem-solving** |

### 3.3 User Journey

```
Sensemaking Lab (Learn) → Wizard (Do)
       ↓                        ↓
   "I'm confused         "I'll use Eight Zones
    about when to use    because I need to see
    which framework"     multiple perspectives
                         on this complex issue"
```

The Lab should **prepare** users for effective wizard use, not replace wizards.

---

## 4. SPECIFIC IMPROVEMENTS

### 4.1 Feature: Framework Encyclopedia (Replaces "Lens Picker")

**Purpose:** Teach users about each sensemaking framework with rich context

**Design:**

```typescript
interface FrameworkExplanation {
  name: string; // "Eight Zones (AQAL)", "Internal Family Systems", etc.
  tagline: string; // "Multi-perspective integral analysis"

  theory: {
    origin: string; // "Developed by Ken Wilber..."
    coreIdea: string; // "Every phenomenon can be viewed from 8 distinct perspectives..."
    researchBasis?: string; // Links to papers, books
  };

  whenToUse: {
    bestFor: string[]; // ["Complex situations with many stakeholders", "Seeing blind spots"]
    notGoodFor: string[]; // ["Quick decisions", "Purely emotional processing"]
    recognitionCues: string[]; // ["You feel like people are talking past each other", "Solutions seem one-dimensional"]
  };

  howItWorks: {
    steps: string[]; // High-level process overview
    durationEstimate: string; // "15-30 minutes"
    outputType: string; // "Synthesis report with blind spots and novel insights"
  };

  examples: {
    scenario: string;
    question: string;
    outcome: string;
  }[];

  comparison: {
    similarTo: string; // "Perspective Shifter (both use multiple viewpoints)"
    differentFrom: string; // "IFS (Eight Zones is external perspectives; IFS is internal parts)"
  };

  relatedWizardId: string; // "eight-zones"
}
```

**UI Layout:**
- Expandable/collapsible framework cards
- Each card shows: Theory → When to Use → How It Works → Examples → Try It
- "Compare Frameworks" toggle to see side-by-side
- Search/filter by use case ("I'm stuck in conflict" → suggests IFS, 3-2-1, Perspective Shifter)

**Educational Elements:**
- Animated diagrams (e.g., AQAL quadrants, IFS parts model)
- Video explainers (optional, future enhancement)
- Quiz: "Which framework would you use for...?"

### 4.2 Feature: Sensemaking Skill Builder (Interactive Lessons)

**Purpose:** Teach core sensemaking meta-skills through interactive exercises

**Lessons to Include:**

1. **"The Art of Question Crafting"**
   - Input: Vague question ("I'm unhappy at work")
   - Teaches: Specificity, scope, answerability
   - Output: Refined question ("What aspects of my role drain my energy vs. energize me?")
   - Exercise: Transform 5 vague → specific questions

2. **"Recognizing Your Cognitive Patterns"**
   - Input: Recent decision you made
   - Teaches: Common biases (confirmation, availability, anchoring)
   - Output: Self-awareness of your default patterns
   - Exercise: Identify your top 3 thinking traps

3. **"Choosing the Right Lens"**
   - Input: Stuck situation description
   - Teaches: Decision tree for framework selection
   - Output: Recommended framework with reasoning
   - Exercise: Decision tree walkthrough with 3 scenarios

4. **"From Insight to Integration"**
   - Input: An insight you've had
   - Teaches: Falsifiability, actionability, specificity
   - Output: Integration plan (what changed, next action, reality check)
   - Exercise: Convert 3 insights into action commitments

**Implementation:**
- Step-by-step guided walkthrough (like wizards, but teaching concepts not applying frameworks)
- Progress tracking (4/4 lessons completed)
- Unlocks as user completes them
- Stores completion in localStorage: `aura-sensemaking-skills-progress`

### 4.3 Feature: Question Quality Analyzer (Enhanced Question Refinery)

**Purpose:** Teach what makes questions useful by analyzing them in real-time

**Current State:**
- Two text fields: raw question → focal question
- No teaching, just transformation

**Improved Version:**

```typescript
interface QuestionAnalysis {
  question: string;

  metrics: {
    specificity: number; // 0-100
    answerability: number; // 0-100
    scope: 'too-narrow' | 'appropriate' | 'too-broad';
  };

  type: 'exploratory' | 'diagnostic' | 'evaluative' | 'binary' | 'vague';

  strengths: string[]; // ["Uses concrete example", "Focuses on single aspect"]
  improvements: string[]; // ["Could be more specific about timeframe", "Try 'What...' instead of 'Should I...'"]

  suggestedFrameworks: {
    name: string;
    reasoning: string;
  }[];

  examples: {
    worse: string; // "Why am I unhappy?" (too vague)
    current: string; // User's question
    better: string; // "What specific work conditions contribute to my dissatisfaction vs. satisfaction?"
  };
}
```

**UI:**
- User types raw question
- Live quality metrics update as they type (like a password strength meter)
- "Analyze" button generates full analysis
- Side-by-side: Original → Refined (with explanations)
- "Why is this better?" expandable tooltip for each suggestion

**Educational Value:**
- Teaches question quality dimensions
- Shows examples of progression (vague → specific)
- Explains question types and what they're good for

### 4.4 Feature: Sensemaking Pattern Library

**Purpose:** Show common stuck-patterns and which frameworks address them

**Structure:**

```typescript
interface SensemakingPattern {
  id: string;
  name: string; // "Stuck in Binary Thinking"
  description: string; // "You see only two options (stay/leave, yes/no) when more exist"

  recognitionCues: string[]; // "Feeling torn between extremes", "Using 'either/or' language"

  exampleScenarios: {
    situation: string;
    whatItLooksLike: string;
  }[];

  recommendedFrameworks: {
    frameworkName: string;
    why: string;
    successRate: number; // 0-100 (from anonymized user data)
  }[];

  relatedPatterns: string[]; // Other pattern IDs
}
```

**Common Patterns to Include:**
1. **Stuck in Binary Thinking** → Perspective Shifter, Eight Zones
2. **Can't See Blind Spots** → Eight Zones, Bias Detective
3. **Inner Conflict / Self-Sabotage** → IFS, 3-2-1
4. **Triggered by Others** → 3-2-1 Shadow Work
5. **Overwhelmed by Complexity** → Eight Zones, Decision analysis
6. **Repeating Same Mistakes** → Bias Detective
7. **Lack Clarity on Values** → Values clarification wizard (future)

**UI:**
- Browse patterns as cards
- Click pattern → See examples + recommended frameworks
- "I'm experiencing this" button → Quick-launch to suggested wizard with pattern context pre-filled

### 4.5 Feature: Meta-Reflection Journal (Enhanced Integration Note)

**Purpose:** Guide reflection on the sensemaking PROCESS, not just content

**Current State:**
- 3 fields: whatChanged, nextAction, falsifier
- No guidance on HOW to reflect

**Improved Version:**

**Prompts:**
1. **Pattern Recognition**: "What did you notice about HOW you think?" (not what you think)
2. **Blind Spots**: "What surprised you about your assumptions?"
3. **Framework Effectiveness**: "Which framework was most useful? Why?"
4. **Integration**: "What specific behavior will change based on this?"
5. **Falsification**: "What evidence would prove this insight wrong?"
6. **Recurring Themes**: "Does this connect to patterns you've seen before?"

**Storage:**
```typescript
interface MetaReflection {
  sessionId: string;
  date: string;
  wizardUsed?: string; // "eight-zones", "ifs", etc.

  processNotices: string; // How you think
  blindSpots: string;
  frameworkEffectiveness: string;
  behaviorChange: string;
  falsifier: string;
  recurringThemes: string;
}
```

**UI:**
- Tabbed interface: "After Session Reflection"
- Auto-populates after closing a wizard (if session has linkedInsightId)
- Shows past reflections with pattern highlighting

### 4.6 Feature: Learning Progress Dashboard

**Purpose:** Track sensemaking skill development over time

**Metrics to Track:**

```typescript
interface LearningProgress {
  skillsCompleted: {
    lessonId: string;
    completedAt: string;
  }[];

  questionQuality: {
    date: string;
    avgSpecificity: number;
    avgAnswerability: number;
  }[];

  frameworksUsed: {
    name: string;
    timesUsed: number;
    lastUsed: string;
  }[];

  patternsIdentified: {
    patternId: string;
    count: number;
    resolved: boolean;
  }[];

  integrationRate: number; // % of sessions with completed meta-reflections

  streakDays: number; // Consecutive days with sensemaking activity
}
```

**UI:**
- Visual dashboard with charts
- "Your Sensemaking Journey" timeline
- Badges/achievements (optional, motivational)
- "Most-used framework" insights
- "Questions are getting 23% more specific over time" insights

---

## 5. IMPLEMENTATION PLAN

### 5.1 File Structure

**Primary File:**
- `src/components/learning/SensemakingLab.tsx` (refactor existing)

**New Files to Create:**
- `src/components/learning/sensemaking/FrameworkEncyclopedia.tsx`
- `src/components/learning/sensemaking/SkillBuilder.tsx`
- `src/components/learning/sensemaking/QuestionAnalyzer.tsx`
- `src/components/learning/sensemaking/PatternLibrary.tsx`
- `src/components/learning/sensemaking/MetaReflectionJournal.tsx`
- `src/components/learning/sensemaking/ProgressDashboard.tsx`

**Data Files:**
- `src/data/sensemakingFrameworks.ts` (framework definitions)
- `src/data/sensemakingPatterns.ts` (common patterns)
- `src/data/sensemakingLessons.ts` (skill builder content)

**Services:**
- `src/services/questionAnalysisService.ts` (LLM-based question analysis)
- `src/services/sensemakingProgressService.ts` (metrics tracking)

**Types:**
- Add to `types.ts` or create `src/lib/sensemaking-types.ts`

### 5.2 localStorage Keys

```typescript
// New keys
'aura-sensemaking-progress' // LearningProgress
'aura-sensemaking-skills' // Completed lessons
'aura-sensemaking-reflections' // MetaReflection[]
'aura-sensemaking-question-history' // Past questions with quality metrics

// Keep existing
'aura-sensemaking-lab-draft' // SensemakingLabDraft
'aura-sensemaking-lab-sessions' // SensemakingLabSession[]
'aura-sensemaking-lab-insights' // Cached AI insights
```

### 5.3 Implementation Phases

**Phase 1: Foundation (Must-Have)**
1. ✅ Refactor current SensemakingLab.tsx into sections
2. ✅ Create Framework Encyclopedia (replace Lens Picker)
   - Define frameworks in `sensemakingFrameworks.ts`
   - Build expandable framework cards
   - Add "Compare" view
3. ✅ Enhance Question Refinery → Question Quality Analyzer
   - Add quality metrics
   - Create `questionAnalysisService.ts`
   - Add live feedback UI

**Phase 2: Core Learning Features (Should-Have)**
4. ✅ Build Pattern Library
   - Define patterns in `sensemakingPatterns.ts`
   - Create pattern browser UI
   - Link patterns to frameworks
5. ✅ Create Meta-Reflection Journal
   - Replace basic Integration Note
   - Add guided prompts
   - Store reflections separately

**Phase 3: Skill Development (Nice-to-Have)**
6. ✅ Build Skill Builder lessons
   - Define 4 core lessons
   - Create step-by-step lesson UI
   - Add completion tracking
7. ✅ Create Progress Dashboard
   - Implement metrics tracking
   - Build visualization components
   - Add insights generation

**Phase 4: Polish & Integration**
8. ✅ Connect to Intelligence Hub
   - Ensure frameworks can receive `linkedInsightId`
   - Pass context when launching wizards
9. ✅ Add search/filter functionality
10. ✅ Responsive design audit
11. ✅ Accessibility improvements

### 5.4 Step-by-Step Implementation

#### Step 1: Refactor Existing SensemakingLab.tsx

**Changes:**
- Extract current "Lens Picker" section into separate component
- Rename to make clear it's being deprecated
- Keep existing Question Refinery and Integration Note for now
- Add tabs/sections for new features

**Files:**
- Edit: `src/components/learning/SensemakingLab.tsx`

#### Step 2: Create Framework Encyclopedia

**Files to Create:**
1. `src/data/sensemakingFrameworks.ts`
   ```typescript
   import { FrameworkExplanation } from '../lib/sensemaking-types';

   export const frameworks: FrameworkExplanation[] = [
     {
       name: "Eight Zones (AQAL)",
       tagline: "Multi-perspective integral analysis",
       theory: {
         origin: "Developed by Ken Wilber as part of Integral Theory...",
         coreIdea: "Every phenomenon can be viewed from 8 distinct zones...",
         researchBasis: "Based on Integral Theory (AQAL framework)..."
       },
       whenToUse: {
         bestFor: ["Complex situations with multiple stakeholders", ...],
         notGoodFor: ["Quick decisions under time pressure", ...],
         recognitionCues: ["People seem to be talking past each other", ...]
       },
       // ... rest of definition
     },
     // IFS, 3-2-1, Perspective Shifter, etc.
   ];
   ```

2. `src/components/learning/sensemaking/FrameworkEncyclopedia.tsx`
   - Expandable framework cards
   - Compare mode
   - "Try This Framework" buttons that launch wizards with context

**Integration:**
- Add to SensemakingLab as new section (replaces Lens Picker)

#### Step 3: Build Question Quality Analyzer

**Files to Create:**
1. `src/services/questionAnalysisService.ts`
   ```typescript
   import { callGrokThenGeminiJson } from './geminiService';
   import type { QuestionAnalysis } from '../lib/sensemaking-types';

   export async function analyzeQuestionQuality(question: string): Promise<QuestionAnalysis> {
     const prompt = `Analyze this question for quality...`;
     return await callGrokThenGeminiJson<QuestionAnalysis>({...});
   }
   ```

2. `src/components/learning/sensemaking/QuestionAnalyzer.tsx`
   - Quality meter UI (specificity, answerability, scope)
   - Live feedback as user types
   - "Analyze" button for full analysis
   - Side-by-side comparison (original → refined)

**Integration:**
- Replace current "Question Refinery" section in SensemakingLab

#### Step 4: Create Pattern Library

**Files to Create:**
1. `src/data/sensemakingPatterns.ts`
   ```typescript
   export const patterns: SensemakingPattern[] = [
     {
       id: "binary-thinking",
       name: "Stuck in Binary Thinking",
       description: "You see only two options (stay/leave, yes/no) when more exist",
       recognitionCues: [
         "Using 'either/or' language frequently",
         "Feeling torn between two extremes",
         "Others suggest options you hadn't considered"
       ],
       exampleScenarios: [
         {
           situation: "Career decision",
           whatItLooksLike: "'I either stay in this job I hate or quit and risk everything'"
         }
       ],
       recommendedFrameworks: [
         {
           frameworkName: "Perspective Shifter",
           why: "Helps you see third and fourth options by viewing from multiple angles",
           successRate: 87
         },
         {
           frameworkName: "Eight Zones",
           why: "Reveals options by examining all 8 perspectives on the situation",
           successRate: 82
         }
       ],
       relatedPatterns: ["overwhelmed-by-complexity", "cant-see-blind-spots"]
     },
     // More patterns...
   ];
   ```

2. `src/components/learning/sensemaking/PatternLibrary.tsx`
   - Browse patterns as cards
   - Pattern detail view
   - "I'm experiencing this" → Quick-launch framework

**Integration:**
- Add as new section/tab in SensemakingLab

#### Step 5: Build Meta-Reflection Journal

**Files to Create:**
1. `src/components/learning/sensemaking/MetaReflectionJournal.tsx`
   - Guided prompts (process notices, blind spots, etc.)
   - Past reflections view
   - Auto-populate after wizard completion

**Data Structure:**
```typescript
interface MetaReflection {
  sessionId: string;
  date: string;
  wizardUsed?: string;
  processNotices: string;
  blindSpots: string;
  frameworkEffectiveness: string;
  behaviorChange: string;
  falsifier: string;
  recurringThemes: string;
}
```

**Integration:**
- Replace current "Integration Note" section
- Add listener for wizard completion events to auto-trigger reflection prompt

#### Step 6: Create Skill Builder

**Files to Create:**
1. `src/data/sensemakingLessons.ts` - Define 4 lesson structures
2. `src/components/learning/sensemaking/SkillBuilder.tsx` - Lesson UI with exercises

**Lessons:**
- "The Art of Question Crafting"
- "Recognizing Your Cognitive Patterns"
- "Choosing the Right Lens"
- "From Insight to Integration"

**Integration:**
- Add as new section in SensemakingLab
- Show progress (X/4 completed)

#### Step 7: Build Progress Dashboard

**Files to Create:**
1. `src/services/sensemakingProgressService.ts` - Metrics tracking and insights
2. `src/components/learning/sensemaking/ProgressDashboard.tsx` - Visualization

**Metrics:**
- Skills completed
- Question quality trends
- Frameworks used
- Patterns identified
- Integration rate
- Streak tracking

**Integration:**
- Add as new section/tab in SensemakingLab

### 5.5 Updated SensemakingLab Structure

```tsx
export default function SensemakingLab() {
  const [activeSection, setActiveSection] = useState<'overview' | 'frameworks' | 'patterns' | 'skills' | 'questions' | 'reflection' | 'progress'>('overview');

  return (
    <div>
      {/* Header with section tabs */}
      <nav>
        <button onClick={() => setActiveSection('overview')}>Overview</button>
        <button onClick={() => setActiveSection('frameworks')}>Frameworks</button>
        <button onClick={() => setActiveSection('patterns')}>Patterns</button>
        <button onClick={() => setActiveSection('skills')}>Skills</button>
        <button onClick={() => setActiveSection('questions')}>Question Lab</button>
        <button onClick={() => setActiveSection('reflection')}>Reflections</button>
        <button onClick={() => setActiveSection('progress')}>Progress</button>
      </nav>

      {/* Content sections */}
      {activeSection === 'overview' && <OverviewSection />}
      {activeSection === 'frameworks' && <FrameworkEncyclopedia />}
      {activeSection === 'patterns' && <PatternLibrary />}
      {activeSection === 'skills' && <SkillBuilder />}
      {activeSection === 'questions' && <QuestionAnalyzer />}
      {activeSection === 'reflection' && <MetaReflectionJournal />}
      {activeSection === 'progress' && <ProgressDashboard />}
    </div>
  );
}
```

---

## 6. RESEARCH & THEORETICAL FOUNDATION

### 6.1 Sensemaking Frameworks to Reference

**Core Theory:**
1. **Karl Weick's Sensemaking Theory**
   - Enactment (action creates meaning)
   - Selection (choosing plausible interpretations)
   - Retention (learning from experience)
   - Source: *Sensemaking in Organizations* (1995)

2. **Cynefin Framework** (Dave Snowden)
   - Domains: Clear, Complicated, Complex, Chaotic, Confused
   - Different decision-making approaches for each domain
   - Relevance: Helps users choose which framework suits their situation's complexity

3. **Double-Loop Learning** (Chris Argyris)
   - Single-loop: Change actions
   - Double-loop: Change underlying assumptions
   - Relevance: Meta-reflection teaches double-loop learning

4. **Reflective Practice** (Donald Schön)
   - Reflection-in-action vs. reflection-on-action
   - Knowing-in-action
   - Relevance: Meta-reflection journal embodies this

5. **Integral Theory (AQAL)** (Ken Wilber)
   - Already referenced in Eight Zones
   - Quadrants: Interior/Exterior × Individual/Collective
   - Relevance: Framework for the Framework Encyclopedia

**Metacognition Research:**
- Flavell (1979) - Metacognitive knowledge and regulation
- Schraw & Dennison (1994) - Metacognitive Awareness Inventory
- Relevance: Skill Builder teaches metacognitive awareness

**Critical Thinking:**
- Paul & Elder's Elements of Thought
- Facione's Critical Thinking Disposition
- Relevance: Question Quality Analyzer teaches thinking about thinking

### 6.2 Educational Design Principles

**Constructivism:**
- Learners construct knowledge through experience
- Application: Skill Builder exercises are experiential, not lecture-based

**Scaffolding:**
- Provide support structures that are gradually removed
- Application: Question Analyzer shows metrics → suggestions → eventually user internalizes quality standards

**Metacognitive Instruction:**
- Explicit teaching of thinking strategies
- Application: Meta-Reflection prompts make cognitive processes visible

**Spaced Repetition:**
- Review concepts at increasing intervals
- Application: Progress Dashboard shows repeated patterns, encouraging recognition

### 6.3 Content Sources for Framework Encyclopedia

For each framework, reference:
- **Eight Zones (AQAL)**: Wilber's *Integral Spirituality*, *A Theory of Everything*
- **IFS**: Schwartz's *Internal Family Systems Therapy*, *No Bad Parts*
- **3-2-1 Shadow Work**: Wilber's *Integral Life Practice*, Ken Wilber's 3-2-1 process
- **Perspective Shifter**: Buddhist Lojong practice, Ken Wilber's perspective-taking
- **Bias Detective**: Kahneman's *Thinking, Fast and Slow*, cognitive bias literature

---

## 7. HOW IT DIFFERS FROM WIZARDS (Summary Table)

| Dimension | Sensemaking Lab (Didactic) | Wizards (Action) |
|-----------|---------------------------|------------------|
| **Primary Goal** | Teach sensemaking skills | Apply framework to specific problem |
| **User Intent** | "I want to learn how to think better" | "I need to solve this specific problem" |
| **Output** | Understanding, skills, awareness | Synthesis report, action plan, insights |
| **Reusability** | Skills transfer to all situations | Session-specific artifact |
| **LLM Use** | Teaching (analyze questions, explain) | Generating (create synthesis, probe) |
| **Completion** | Skill mastery (progressive) | Session completion (discrete) |
| **Content** | Explanatory (frameworks, patterns, examples) | Generative (user's specific content) |
| **Focus** | Meta-level (HOW you think) | Object-level (WHAT you think about) |
| **Examples** | Generic, illustrative | Personal, specific |
| **Time Investment** | Short lessons (5-10 min) OR ongoing skill development | Full session (15-45 min) |
| **Saved Data** | Progress, reflections, skill completion | Session transcripts, syntheses, insights |

**User Journey:**
```
1. User feels confused/stuck
     ↓
2. Opens Sensemaking Lab → Reads Pattern Library → "Oh, I'm in binary thinking"
     ↓
3. Sees recommended frameworks → Learns about Perspective Shifter in Encyclopedia
     ↓
4. Decides to try it → Clicks "Try This Framework" → Launches Perspective Shifter Wizard
     ↓
5. Completes wizard session → Gets synthesis
     ↓
6. Returns to Sensemaking Lab → Meta-Reflection Journal prompts appear
     ↓
7. Reflects on PROCESS ("I noticed I default to 1st-person perspective and resist 2nd-person")
     ↓
8. Insight stored → Progress Dashboard updated → Skill development tracked
```

---

## 8. SUCCESS METRICS

### 8.1 User Engagement Metrics

- **Learning Completion Rate**: % of users who complete Skill Builder lessons
- **Framework Understanding**: Pre/post quiz scores on framework selection
- **Question Quality Improvement**: Average quality metrics over time
- **Pattern Recognition**: % of users who identify their patterns before launching wizards
- **Reflection Completion**: % of wizard sessions followed by meta-reflection

### 8.2 Behavioral Metrics

- **Wizard Selection Accuracy**: Do users choose appropriate frameworks? (Track pattern → framework → user rating of usefulness)
- **Integration Success**: Do users report behavior change in meta-reflections?
- **Repeat Use**: Do users return to Sensemaking Lab for learning vs. just launching wizards?

### 8.3 Qualitative Metrics

- User feedback on usefulness of each section
- Testimonials about skill development
- Reported "aha moments" from lessons

---

## 9. RISKS & MITIGATIONS

### 9.1 Risk: Too Much Content (Overwhelming)

**Mitigation:**
- Progressive disclosure: Start with Overview, unlock sections as needed
- Clear navigation with tabs
- "Quick Start" path: Pattern Library → Framework → Wizard

### 9.2 Risk: Users Skip Learning, Go Straight to Wizards

**Mitigation:**
- Add onboarding flow: First-time users see Skill Builder intro
- Wizard launcher shows "Learn about this framework first" link
- Progress Dashboard shows skill gaps

### 9.3 Risk: LLM Costs for Question Analysis

**Mitigation:**
- Cache common question patterns
- Use cheaper model (Haiku) for quality metrics
- Only use full analysis on "Analyze" button click, not live

### 9.4 Risk: Content Maintenance Burden

**Mitigation:**
- Framework content is static data (easy to update)
- Pattern library starts small (6-8 patterns), grows over time
- Lessons are one-time creation, minimal maintenance

---

## 10. OPEN QUESTIONS FOR USER

Before starting implementation, clarify:

1. **Scope**: Should we implement all features (Phases 1-4) or prioritize?
   - Recommendation: Start with Phase 1 (Foundation) + Phase 2 (Core Learning)

2. **Framework Content**: Should we write all framework explanations ourselves or pull from existing Aura docs?
   - Recommendation: Start with 4 frameworks (Eight Zones, IFS, 3-2-1, Perspective Shifter), expand later

3. **LLM Integration**: Use Intelligence Hub for question analysis or separate service?
   - Recommendation: Separate `questionAnalysisService` for clarity

4. **Navigation**: Tabs vs. single scrolling page vs. multi-page?
   - Recommendation: Tabs for desktop, accordion for mobile

5. **Existing Sessions**: What to do with existing saved Sensemaking Lab sessions?
   - Recommendation: Migrate to "Reflections" section, keep backward compatible

---

## 11. NEXT STEPS

1. **User Review & Approval** of this plan
2. **Finalize Scope**: Which phases to implement?
3. **Content Creation**: Write framework explanations, pattern definitions, lesson content
4. **Phase 1 Implementation**: Refactor SensemakingLab + Framework Encyclopedia + Question Analyzer
5. **Phase 2 Implementation**: Pattern Library + Meta-Reflection Journal
6. **Testing & Iteration**: User feedback on didactic effectiveness
7. **Phase 3+**: Skill Builder + Progress Dashboard (if approved)

---

## 12. APPENDIX: FILE PATHS

### Files to Create
```
src/components/learning/sensemaking/
  ├── FrameworkEncyclopedia.tsx
  ├── SkillBuilder.tsx
  ├── QuestionAnalyzer.tsx
  ├── PatternLibrary.tsx
  ├── MetaReflectionJournal.tsx
  └── ProgressDashboard.tsx

src/data/
  ├── sensemakingFrameworks.ts
  ├── sensemakingPatterns.ts
  └── sensemakingLessons.ts

src/services/
  ├── questionAnalysisService.ts
  └── sensemakingProgressService.ts

src/lib/
  └── sensemaking-types.ts (or add to types.ts)
```

### Files to Modify
```
src/components/learning/SensemakingLab.tsx (major refactor)
types.ts (add new interfaces)
```

---

**End of Plan**

This plan transforms Sensemaking Lab from a hybrid tool (trying to do sensemaking) into a pure learning environment (teaching sensemaking skills). It's clearly differentiated from wizards, provides educational value, and prepares users for more effective wizard use.
