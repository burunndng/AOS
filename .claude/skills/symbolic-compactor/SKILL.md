---
name: symbolic-compactor
description: Compress verbose prose into dense symbolic notation using logic, status, structure, and analytical frameworks. Decompress symbolic notation back to prose. Use when you need to reduce text volume while preserving meaning (notes, summaries, analysis, planning) or when you need to understand compact symbolic representations.
---

# Symbolic Compactor

Transform text between verbose prose and dense symbolic notation. Compress complex information into parseable symbols from logic, status indicators, data structures, and analytical frameworks. Reverse any compression back to natural language.

## When to Use This Skill

- **Compress:** Summarize meetings, plans, decisions, or analysis using symbols
- **Decompress:** Expand symbolic notation back to readable prose for sharing or presentation
- **Analyze:** Use symbolic notation to clarify relationships, logic, and causality
- **Simplify:** Reduce documentation length while preserving all meaning

## Quick Start

### Compress: Prose → Symbols

User: "I attended a meeting. The project is on track. Revenue is up 15%. Team morale is mixed but the deadline looks achievable."

```symbolic
Project Status:
├── Track: ✓
├── 💰: ↑+15%
├── Morale: (~)
└── Deadline: ✓ (achievable)
```

### Decompress: Symbols → Prose

User: "P(success) = 0.7 ± 0.1, Evidence: team skills strong + timeline tight"

**Prose:** "The probability of success is about 70% with a 10% margin of error. We have strong team skills but a tight timeline, which are the key factors informing this estimate."

---

## Domain Reference

Use these symbol systems to compress different types of information:

### DOMAIN: STATUS & PROGRESS

Indicate completion, approval, failure, or state:

| Symbol | Meaning |
|--------|---------|
| ✓ | done, complete, yes, correct, approved |
| ✗ | failed, no, rejected, incorrect |
| ⚠️ | warning, caution, risk, attention needed |
| ❌ | blocked, error, critical issue |
| ⏳ | pending, waiting, in progress |
| 🔄 | recurring, retry, ongoing, refresh |
| ⏸ | paused, on hold |
| ▶ | active, started, running |
| ■ | stopped, terminated |
| ○/◐/● | empty / half full / full (progress) |
| 🆕 | new, fresh |
| 📌 | pinned, important |

**Example:** Task completion with dependencies
```symbolic
Backend API: ✓
├── Tests: ✓
├── Docs: ⏳[waiting for review]
└── Deploy: ❌ [blocked by security review]
```

### DOMAIN: PRIORITY & RATING

Mark urgency, importance, or quality:

| Symbol | Meaning |
|--------|---------|
| P0, P1, P2, P3 | Priority (P0 = critical, P3 = low) |
| 🔴 🟡 🟢 | Urgent / Medium / OK (traffic light) |
| ★★★☆☆ | Rating (1-5 stars, filled = score) |
| ↑↑ ↑ — ↓ ↓↓ | Relative importance or trend |
| [!] [!!] [!!!] | Escalating emphasis |
| #1 #2 #3 | Ranking or ordering |

**Example:** Bug severity and priority
```symbolic
Login Bug: P0 🔴 [!!!] ★★★★☆ [4/5 severity]
```

### DOMAIN: SENTIMENT & TONE

Convey opinions, attitudes, or emotional valence:

| Symbol | Meaning |
|--------|---------|
| (+) | positive, pro, good, favorable |
| (-) | negative, con, bad, unfavorable |
| (~) | neutral, mixed, ambivalent |
| (!) | notable, emphasis |
| (!!) | strong emphasis |
| (?) | uncertain, questionable |
| (??) | very uncertain, dubious |
| 💡 | idea, insight |
| ⚡ | urgent, energetic, exciting |

**Example:** Product feedback
```symbolic
Product Feedback:
├── Features: (+) intuitive (!)
├── Price: (-) expensive
├── Value: (?) uncertain
└── Overall: (~) mixed feelings
```

### DOMAIN: ENTITY MARKERS

Identify key entities quickly:

| Symbol | Meaning | Symbol | Meaning |
|--------|---------|--------|---------|
| 👤 | person | 📅 | date |
| 👥 | group/team | ⏰ | time/deadline |
| 🏢 | organization | 💰 | money/budget |
| 📍 | location | 📧 | email/message |
| 🔗 | link/URL | 📄 | document |
| 🔧 | tool/config | 🎯 | goal/target |
| 📊 | data/metrics | 🔑 | key/credential |
| 🏷️ | tag/label | 💬 | comment |

**Example:** Meeting summary
```symbolic
Meeting: 👤John + 👤Sarah @📍HQ
📅Tue ⏰14:00 re:💰budget-Q3
Outcome: ✓ approved
Next: 📧send documentation
```

### DOMAIN: COMMON SHORTHAND

Standard abbreviations that compound with symbols:

| Shorthand | Meaning | Shorthand | Meaning |
|-----------|---------|-----------|---------|
| w/ | with | vs | versus |
| w/o | without | re: | regarding |
| b/c | because | @ | at, mention, location |
| b/t | between | # | number, tag |
| & | and | + | plus, addition |
| ~ | approximately | etc. | et cetera |
| e.g. | for example | i.e. | that is |
| n/a | not applicable | tbd | to be determined |
| asap | as soon as possible | imo | in my opinion |
| aka | also known as | incl. | including |
| excl. | excluding | req | required |
| opt | optional | def | default |
| min/max | minimum/maximum | avg | average |
| est | estimated | exp | expected |
| prev/next | previous/next | curr | current |

**Example:** Meeting notes
```symbolic
Meeting w/ John & Sarah re: budget
~14:00, ~2hr duration
Action items:
├── John: draft proposal (asap)
├── Sarah: review prev. data
└── Me: send agenda (by Fri)
```

### DOMAIN: HIERARCHY & STRUCTURE

Show relationships, nesting, and organization:

| Symbol | Meaning | Symbol | Meaning |
|--------|---------|--------|---------|
| └── | last child | { } | object/collection |
| ├── | sibling/branch | [ ] | list/array |
| │ | continuation line | ( ) | tuple/group |
| / | path (A/B/C) | key:val | attribute |
| >> | depth level | ... | continuation |
| . | property access | null/∅ | empty |

**Example:** Organization structure
```symbolic
Company/
├── Engineering
│   ├── Backend [3 engineers]
│   └── Frontend [2 engineers]
├── Product
│   └── [1 manager]
└── Sales
    ├── [5 reps]
    └── [1 manager]
```

### DOMAIN: COMPARISON & CHANGE

Show differences, trends, and relationships:

| Symbol | Meaning | Symbol | Meaning |
|--------|---------|--------|---------|
| > < = | greater, less, equal | ↑ ↓ | increase, decrease |
| ≈ | approximately equal | ↗ ↘ | trending up/down |
| ≠ | not equal | Δ | delta, change |
| >> << | much greater/less | +X% -X% | percentage change |
| ×  ÷ | multiply, divide | old→new | transition |

**Example:** Financial performance
```symbolic
Q3 Results:
├── Revenue: ↑+15% ($2.1M)
├── Costs: ↓-3% ($800K)
├── Profit: ↑↑+25% ($1.3M)
└── Growth rate: ↗ trending up
```

---

## Analytical Frameworks

Use these for deeper analysis and reasoning:

### FRAMEWORK: CONDITIONS & LOGIC

Formalize if/then rules and requirements:

| Symbol | Meaning |
|--------|---------|
| → | if...then |
| ∧ | and (both must be true) |
| ∨ | or (at least one) |
| ¬ | not (negation) |
| ↔ | if and only if |
| ⊕ | exclusive or (one or other, not both) |
| ∀ | for all (universal) |
| ∃ | there exists |
| ∴ | therefore |
| ∵ | because |

**Example:** Access control rule
```symbolic
Admin access = (User.role = "admin") ∧ (MFA enabled) ∧ (IP whitelisted)
∴ Grant access
```

### FRAMEWORK: SETS & GROUPS

Classify and group information:

| Symbol | Meaning |
|--------|---------|
| { } | set (collection) |
| ⊂ | subset (is part of) |
| ∈ | element of (belongs to) |
| ∉ | not element of |
| ∪ | union (or, combine) |
| ∩ | intersection (and, overlap) |
| \ | difference (remove) |
| ∅ | empty set |
| \|S\| | size/count of set |

**Example:** User segmentation
```symbolic
Premium = {x ∈ Customers | PayMonthly(x) ∧ Active(x)}
VIP = Premium ∩ HighValue
At-Risk = Customers \ {ActiveInLast30Days}
```

### FRAMEWORK: STATES & PROCESSES

Model workflows and state transitions:

| Symbol | Meaning |
|--------|---------|
| S₀, S₁... | states (numbered) |
| → | transition |
| →[trigger]→ | labeled transition |
| S* | terminal state (end) |
| ⟳ | loop/retry |
| ∥ | parallel processes |
| ⊕ | branch/choice point |
| ◇ | decision point |

**Example:** Order workflow
```symbolic
Order workflow:
S₀: pending
  →[payment received]→ S₁: paid
  →[shipped]→ S₂: in transit
  →[delivered]→ S₃* (complete)

Retry on fail: →[fail]→ ⟳ {×3 max}
```

### FRAMEWORK: OPTIMIZATION

Formalize goals and constraints:

| Symbol | Meaning |
|--------|---------|
| max(X) | maximize X |
| min(X) | minimize X |
| s.t. | subject to (constraints) |
| X ⟷ Y | tradeoff between X and Y |
| X ∝ Y | X scales with Y |
| X ⊗ Y | X conflicts with Y |
| argmax(f) | value that maximizes f |

**Example:** Product prioritization
```symbolic
Objective: max(user_value), min(effort)
Constraints:
  s.t. team_size ≤ 5
  s.t. deadline ≤ Q2
Tradeoffs:
  value ⟷ complexity
  speed ⟷ quality
```

### FRAMEWORK: FEEDBACK LOOPS

Understand system dynamics and reinforcement:

| Symbol | Meaning |
|--------|---------|
| input → [process] → output | flow |
| output ⟲ input | feedback loop |
| (+) loop | reinforcing (amplifies) |
| (-) loop | balancing (stabilizes) |
| ε = desired - actual | error signal |

**Example:** Procrastination cycle
```symbolic
Procrastination loop:
Task ⟹ Anxiety ⟹ [Avoidance] ⟹ Relief (short)
      ↑_________________________⟲ Anxiety (builds)
Type: (+) reinforcing, vicious cycle
```

### FRAMEWORK: BELIEF UPDATE

Track how beliefs change with evidence:

| Symbol | Meaning |
|--------|---------|
| Prior → [Evidence] → Posterior | belief shift |
| P(H) → P(H\|E) | probability update |
| E↑ → P(H)↑ | evidence strengthens |
| ⊕ | confirms prior |
| ⊖ | contradicts prior |

**Example:** Project risk assessment
```symbolic
Prior: P(project_succeeds) = 0.6
Evidence: strong team hiring ⊕
Evidence: timeline compressed ⊖
Posterior: P(project_succeeds) = 0.65
Shift: +0.05 (net positive despite pressure)
```

### FRAMEWORK: CAUSALITY

Distinguish correlation from true causation:

| Symbol | Meaning |
|--------|---------|
| A ⟹ B | A causes B (strong) |
| A ⇢ B | A influences B (weak) |
| A ← C → B | C confounds (affects both) |
| A → M → B | M mediates (A's indirect effect) |
| A ⫫ B | A and B independent |
| A ↯ B | A blocks/prevents B |

**Example:** Feature adoption analysis
```symbolic
Feature adoption ⟹ Retention
    ↑
Initial tutorial (mediates the effect)

Competing_feature ↯ adoption (blocks it)
```

---

## Compression Levels

### Light Compression
Use for summaries that stay close to prose:
```symbolic
Meeting brief:
Team: ready ✓
Timeline: tight (⏳ for marketing)
Budget: approved ✓
Risk: (?) product-market fit unclear
Next: beta launch Fri
```

### Medium Compression
Balance symbols with readability:
```symbolic
Project Q3:
├── Engineering: ✓ on schedule
├── Product: ⏳ waiting for design review
├── 💰: est. $250K (approved)
├── Risk: ⚠️ dependency on vendor (external)
└── Objective: launch.beta asap
```

### Max Compression
Density-optimized, requires legend:
```symbolic
P0↑Q3: Eng✓|Prod⏳[design]|💰$250K|⚠️vendor|→launch_β_asap
```

---

## Decompression Examples

When you encounter compressed notation, expand it back:

**Input (max compression):**
```symbolic
Login: ✓works | Auth:(+)secure|(-side_effects | 🎯99.9%uptime)
```

**Output (prose):**
"Login functionality works. Authentication is secure and meets the 99.9% uptime goal, though there are some minor side effects to address."

---

## Process: How to Compress

1. **Identify key entities** - people, dates, goals, status
2. **Choose domains** - which symbol systems apply?
3. **Preserve relationships** - use hierarchy (└──, ├──) to show structure
4. **Use shorthand** - combine symbols for density
5. **Add context** - parentheses or brackets for explanations
6. **Verify fidelity** - can someone decompress this back to original meaning?

## Process: How to Decompress

1. **Identify symbols** - what does each symbol mean?
2. **Resolve hierarchy** - understand the tree/nesting structure
3. **Expand relationships** - convert →, ⟹, ⊕, ⊖ into "because", "causes", etc.
4. **Restore full words** - replace abbreviations and shorthand
5. **Add context** - explain parenthetical details and bracketed notes
6. **Read naturally** - ensure prose flows without symbol jarring

---

## Reference: Complete Symbol Inventory

**Status:** ✓ ✗ ⚠️ ❌ ⏳ 🔄 ⏸ ▶ ■ ○◐● 🆕 📌

**Priority:** P0 P1 P2 P3 🔴 🟡 🟢 ★ ↑↑ ↑ — ↓ ↓↓ [!] [!!] [!!!] #

**Sentiment:** (+) (-) (~) (!) (!!) (?) (??) 💡 ⚡

**Entities:** 👤 👥 🏢 📍 🔗 🔧 📊 🏷️ 📅 ⏰ 💰 📧 📄 🎯 🔑 💬

**Logic:** → ∧ ∨ ¬ ↔ ⊕ ∀ ∃ ∴ ∵

**Sets:** { } ⊂ ∈ ∉ ∪ ∩ \ ∅ |S|

**Structure:** └── ├── │ / >> . key:val ... [ ] ( )

**Comparison:** > < = ≈ ≠ >> << ↑ ↓ ↗ ↘ Δ +% -%× ÷ old→new

**States:** S₀ → →[label]→ S* ⟳ ∥ ⊕ ◇

**Optimization:** max min s.t. ⟷ ∝ ⊗ argmax

**Feedback:** ⟲ (+) (-) ε

**Belief:** Prior Posterior ⊕ ⊖ P(H|E)

**Causality:** ⟹ ⇢ ← ⫫ ↯

---

## Tips for Effective Compression

✓ **Preserve meaning first** - if decompression is hard, you've lost fidelity
✓ **Use hierarchy** - nested structure carries information
✓ **Be consistent** - same symbol = same meaning throughout
✓ **Add legends** - for max compression, explain unusual symbols
✓ **Test decomposition** - can you expand it back correctly?
✗ **Don't over-compress** - readability matters for practical use
✗ **Don't mix domains arbitrarily** - stay coherent
✗ **Don't invent symbols** - stick to the standard set

---

## Bundled Resources

### scripts/
Optional: Python helper for validation and compression analysis.

**Not strictly necessary** (Claude can compress directly), but useful for:
- Validating symbol syntax
- Suggesting domain selections
- Counting compression ratio
- Expanding compressed notation systematically

See `scripts/compressor_helper.py` for utilities.
