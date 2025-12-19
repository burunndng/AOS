# How to Access PracticeFrequencyHeatmap in AOS

## Quick Answer
The **PracticeFrequencyHeatmap** visualization is accessible from the **Practice Streaks** tab via the **"View Heatmap"** button.

---

## Step-by-Step Instructions

### 1. Open the Practice Streaks Tab
- Look for the **Zap icon** (⚡) in the main navigation
- Tab name: "Practice Streaks"

### 2. Find the "View Heatmap" Button
- Location: **Top-right corner** of the tab header
- Color: **Purple** background (`bg-purple-600/20`)
- Icon: **Calendar** icon (📅)
- Text: **"View Heatmap"**

### 3. Click to Open
- Clicking opens a **full-screen overlay** with the heatmap
- Shows your **past 90 days** of practice completions
- Click the **X button** (top-right) to close

---

## Visual Location

```
┌─────────────────────────────────────────────────────────────┐
│  AOS Application                                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Main Navigation Tabs                                  │  │
│  │ [Home] [Practice] [⚡Practice Streaks] [AQAL] [...]   │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ Practice Streaks                    [📅 View Heatmap] ││  ← BUTTON HERE
│  │ Consistency is key. Build streaks...                  ││
│  ├─────────────────────────────────────────────────────────┤│
│  │                                                         ││
│  │  Practice Cards with Streak Information                ││
│  │  ┌─────────────────────────────────────────────┐      ││
│  │  │ Practice Name                  🔥           │      ││
│  │  │ Current: 5 days    Longest: 10 days        │      ││
│  │  └─────────────────────────────────────────────┘      ││
│  │                                                         ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

---

## Technical Details

### Component Path
- **File**: `/components/tabs/StreaksTab.tsx`
- **Lazy Import**: Line 8
- **Button Code**: Lines 129-135
- **Render Logic**: Lines 221-228

### Button Implementation
```typescript
<button
  onClick={() => setShowHeatmap(true)}
  className="flex items-center gap-2 px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/50 rounded-lg text-purple-300 transition-colors"
>
  <Calendar size={20} />
  <span className="font-semibold">View Heatmap</span>
</button>
```

### Heatmap Component Usage
```typescript
{showHeatmap && (
  <Suspense fallback={<LoadingFallback />}>
    <PracticeFrequencyHeatmap
      completionHistory={completionHistory}
      findModuleKey={findModuleKey}
      onClose={() => setShowHeatmap(false)}
    />
  </Suspense>
)}
```

---

## What You'll See

### Heatmap Features
- **90-day calendar grid** (GitHub-style contribution graph)
- **Color-coded by module**:
  - 🟧 Orange = Body practices
  - 🟦 Blue = Mind practices
  - 🟪 Purple = Spirit practices
  - ⬜ Gray = Shadow practices
- **Tooltips on hover**: Date + list of practices completed
- **Visual intensity**: Darker = more practices completed
- **Module legend**: Bottom of visualization

### Example Layout
```
┌───────────────────────────────────────────────────┐
│  Practice Frequency Heatmap               [X]     │
├───────────────────────────────────────────────────┤
│                                                   │
│  Mon  [▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢]    │
│  Tue  [▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢]    │
│  Wed  [▢][▢][■][■][▢][▢][■][▢][▢][▢][▢][▢][▢]    │
│  Thu  [▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢]    │
│  Fri  [▢][▢][■][■][■][▢][■][▢][▢][▢][▢][▢][▢]    │
│  Sat  [▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢]    │
│  Sun  [▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢]    │
│                                                   │
│  Legend:                                          │
│  🟧 Body  🟦 Mind  🟪 Spirit  ⬜ Shadow           │
└───────────────────────────────────────────────────┘
```

---

## Data Source

### Where the Data Comes From
The heatmap reads from:
- **completionHistory** prop: `Record<string, string[]>`
  - Key: Practice ID
  - Value: Array of completion dates (YYYY-MM-DD format)
- Stored in **localStorage** with key prefix `aura-`
- Managed by the main App component and passed down

### Example Data Structure
```typescript
completionHistory = {
  "meditation-practice": ["2024-12-01", "2024-12-02", "2024-12-05"],
  "strength-training": ["2024-12-01", "2024-12-03", "2024-12-06"],
  "shadow-work": ["2024-12-02", "2024-12-04"]
}
```

---

## Troubleshooting

### "I don't see the button"
- Make sure you're on the **Practice Streaks** tab (Zap icon)
- Look in the **top-right** of the tab header
- Button should be **purple** with a **Calendar icon**

### "The heatmap is empty"
- You need to **complete practices** first
- Data is tracked when you mark practices as complete
- Only shows practices from your **practice stack**

### "The heatmap won't close"
- Click the **X button** in the top-right corner
- Or press **Escape** key (if implemented)

---

## Related Documentation
- [Complete Visualizations Guide](../NEWLY_CREATED_VISUALIZATIONS.md)
- [Visualization Catalog](./VISUALIZATIONS_CATALOG.md)
- [Quick Reference](./VISUALIZATIONS_QUICK_REFERENCE.md)
- [All Visualization Locations](./VISUALIZATION_LOCATIONS.md)

---

*Last Updated*: December 19, 2024  
*Component*: PracticeFrequencyHeatmap.tsx  
*Integration Status*: ✅ Active and accessible
