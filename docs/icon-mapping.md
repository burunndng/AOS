# Lucide → Sacred Geometry Icon Mapping

**Validated 2026-11-19** during the full Lucide removal sweep. Every target below was checked against the actual exports of the two sacred icon libraries; **0 references to `lucide-react` remain in `components/` or `src/`**.

The previous version of this file referenced six exports that do not exist (`HeartIcon`, `BellIcon`, `GridIcon`, `PinIcon`, `MenuIcon`, `Box`) — all mappings here are live.

## The two libraries

| Library | Module path | Default size | Supported props |
|---|---|---|---|
| Sacred Geometry ("geo") | `components/visualizations/SacredGeometryIcons` (104 exports) | **64px** | `size`, `color`, `className`, `style` |
| Sacred Nav ("nav") | `components/shared/SacredNavIcons` (45 exports) | **24px** | `size`, `className`, `strokeWidth`, `style` |

Shared type: `SacredIconComponent` in `.claude/lib/iconMap.ts` (the `LucideIcon` replacement for registry fields, e.g. `TabTheme.icon`).

### Migration rules (what the sweep applied)

1. **JSX tags** rename 1:1 per the table below; JSX without a `size` prop gets `size={24}` (Lucide's default) so geo icons don't balloon to 64px.
2. **`size` prop** is the only sizing channel; Sacred Geo icons ignore `strokeWidth` and `fill` — move `fill` into `style={{ fill: ... }}`, drop `strokeWidth` (nav icons only).
3. **`onClick` on an icon** becomes a wrapping `<button type="button">` (better a11y than a clickable SVG).
4. **Registry fields** (`icon: LucideIcon` → `icon: SacredIconComponent`) use the type from `.claude/lib/iconMap`.
5. **Tailwind `w-*`/`h-*` classes** override the SVG width/height attributes, so className-sized sites are safe even with the 64px default.

## Consolidation (targets shared by several Lucide names)

| Sacred target | Module | Replaces Lucide names |
|---|---|---|
| `AOSArrowIcon` | geo | `ArrowLeft`, `ArrowLeftRight`, `ArrowRight`, `ArrowUp`, `ArrowUpDown`, `ArrowUpRight`, `ChevronDown`, `ChevronLeft`, `ChevronRight`, `ChevronUp`, `Download`, `Edit`, `Edit2`, `Edit3`, `LogIn`, `LogOut`, `Maximize2`, `Send`, `Upload` |
| `AOSBrainIcon` | geo | `Brain`, `BrainCircuit` |
| `AOSClockIcon` | geo | `Clock`, `History`, `Pause` |
| `AOSConfirmIcon` | geo | `Award`, `Check`, `CheckCircle`, `CheckCircle2`, `Medal`, `Target`, `Trophy` |
| `AOSRejectIcon` | geo | `AlertCircle`, `AlertTriangle`, `Trash2`, `X`, `XCircle` |
| `AbrahadabraIcon` | geo | `Wand2` |
| `AegisIcon` | geo | `Shield` |
| `AetherBreathIcon` | geo | `Activity`, `Cloud`, `ExternalLink`, `HelpCircle`, `Info`, `Loader`, `Loader2`, `MessageCircle`, `MessageSquare`, `Play`, `PlayCircle`, `Settings`, `User`, `Users`, `Wind`, `Wrench` |
| `AlgorithmIcon` | geo | `Bot`, `Cpu`, `Terminal` |
| `AscensionFlameIcon` | geo | `BarChart3`, `Flame`, `LineChart`, `TrendingUp` |
| `AstralCompassIcon` | geo | `Map` |
| `BodhicittaBloomIcon` | geo | `Heart` |
| `ChronolithIcon` | geo | `Calendar` |
| `CipherWeaveIcon` | geo | `Languages` |
| `DefusionPrismIcon` | geo | `Filter` |
| `DyadBridgeIcon` | geo | `Link2` |
| `EnneagramStarIcon` | geo | `Crown`, `Star` |
| `FocusApertureIcon` | geo | `Crosshair` |
| `IcosahedronIcon` | geo | `Layers`, `Mountain` |
| `LightningPathIcon` | geo | `Zap` |
| `MerkabaIcon` | geo | `Circle`, `RefreshCw`, `RotateCcw`, `RotateCw` |
| `OrbitEclipseIcon` | geo | `Orbit` |
| `OuroborosGateIcon` | geo | `Repeat` |
| `PatternMandalaIcon` | geo | `Palette` |
| `PolarityScaleIcon` | geo | `GitCompare`, `GitCompareArrows`, `Scale`, `Tag` |
| `ResonanceFieldIcon` | geo | `Waves` |
| `ResonatorIcon` | geo | `Bell`, `Mic`, `MicOff`, `Volume2`, `VolumeX` |
| `SeedOfLifeIcon` | geo | `Lightbulb`, `Plus`, `Sparkles` |
| `StackArchitectIcon` | geo | `Archive` |
| `StructuralLatticeIcon` | geo | `Construction`, `Table` |
| `ThirdEyeIcon` | geo | `Eye`, `EyeIcon` |
| `TwinPillarsIcon` | geo | `Copy` |
| `UmbraFragmentIcon` | geo | `Ghost` |
| `VesselFrameIcon` | geo | `Box`, `Coins`, `Printer`, `Quote`, `StickyNote` |
| `CompassRoseIcon` | nav | `Compass` |
| `EyeOfHorusIcon` | nav | `Scan`, `Search` |
| `FlowerOfLifeIcon` | nav | `Flower2` |
| `GrowthSpiralIcon` | nav | `Footprints`, `Leaf`, `Sprout` |
| `MandalaIcon` | nav | `Grid`, `Grid3x3` |
| `NetworkNodesIcon` | nav | `Network` |
| `SacredLockIcon` | nav | `Lock`, `Pin` |
| `ScrollIcon` | nav | `Book`, `BookOpen`, `ClipboardList`, `FileJson`, `FileText`, `Library`, `List`, `Menu` |
| `SealedDocumentIcon` | nav | `BookmarkCheck`, `BookmarkPlus`, `Save` |
| `SolarWheelIcon` | nav | `Sun` |
| `SquaredCircleIcon` | nav | `Layout` |
| `SwordIcon` | nav | `Swords` |
| `TriadKnotIcon` | nav | `GripVertical`, `MoreVertical` |
| `TripleMoonIcon` | nav | `Moon` |
| `TriquetraIcon` | nav | `Flag` |

## Full mapping (135 Lucide component names → 1 target each)

> The 136th imported Lucide name is the `LucideIcon` **type** — it maps to `SacredIconComponent` (rule 4 above).

| Lucide | Module | Sacred Geometry icon |
|---|---|---|
| `Activity` | geo | `AetherBreathIcon` |
| `AlertCircle` | geo | `AOSRejectIcon` |
| `AlertTriangle` | geo | `AOSRejectIcon` |
| `Archive` | geo | `StackArchitectIcon` |
| `ArrowLeft` | geo | `AOSArrowIcon` |
| `ArrowLeftRight` | geo | `AOSArrowIcon` |
| `ArrowRight` | geo | `AOSArrowIcon` |
| `ArrowUp` | geo | `AOSArrowIcon` |
| `ArrowUpDown` | geo | `AOSArrowIcon` |
| `ArrowUpRight` | geo | `AOSArrowIcon` |
| `Award` | geo | `AOSConfirmIcon` |
| `BarChart3` | geo | `AscensionFlameIcon` |
| `Bell` | geo | `ResonatorIcon` |
| `Book` | nav | `ScrollIcon` |
| `BookmarkCheck` | nav | `SealedDocumentIcon` |
| `BookmarkPlus` | nav | `SealedDocumentIcon` |
| `BookOpen` | nav | `ScrollIcon` |
| `Bot` | geo | `AlgorithmIcon` |
| `Box` | geo | `VesselFrameIcon` |
| `Brain` | geo | `AOSBrainIcon` |
| `BrainCircuit` | geo | `AOSBrainIcon` |
| `Calendar` | geo | `ChronolithIcon` |
| `Check` | geo | `AOSConfirmIcon` |
| `CheckCircle` | geo | `AOSConfirmIcon` |
| `CheckCircle2` | geo | `AOSConfirmIcon` |
| `ChevronDown` | geo | `AOSArrowIcon` |
| `ChevronLeft` | geo | `AOSArrowIcon` |
| `ChevronRight` | geo | `AOSArrowIcon` |
| `ChevronUp` | geo | `AOSArrowIcon` |
| `Circle` | geo | `MerkabaIcon` |
| `ClipboardList` | nav | `ScrollIcon` |
| `Clock` | geo | `AOSClockIcon` |
| `Cloud` | geo | `AetherBreathIcon` |
| `Coins` | geo | `VesselFrameIcon` |
| `Compass` | nav | `CompassRoseIcon` |
| `Construction` | geo | `StructuralLatticeIcon` |
| `Copy` | geo | `TwinPillarsIcon` |
| `Cpu` | geo | `AlgorithmIcon` |
| `Crosshair` | geo | `FocusApertureIcon` |
| `Crown` | geo | `EnneagramStarIcon` |
| `Download` | geo | `AOSArrowIcon` |
| `Edit` | geo | `AOSArrowIcon` |
| `Edit2` | geo | `AOSArrowIcon` |
| `Edit3` | geo | `AOSArrowIcon` |
| `ExternalLink` | geo | `AetherBreathIcon` |
| `Eye` | geo | `ThirdEyeIcon` |
| `EyeIcon` | geo | `ThirdEyeIcon` |
| `FileJson` | nav | `ScrollIcon` |
| `FileText` | nav | `ScrollIcon` |
| `Filter` | geo | `DefusionPrismIcon` |
| `Flag` | nav | `TriquetraIcon` |
| `Flame` | geo | `AscensionFlameIcon` |
| `Flower2` | nav | `FlowerOfLifeIcon` |
| `Footprints` | nav | `GrowthSpiralIcon` |
| `Ghost` | geo | `UmbraFragmentIcon` |
| `GitCompare` | geo | `PolarityScaleIcon` |
| `GitCompareArrows` | geo | `PolarityScaleIcon` |
| `Grid` | nav | `MandalaIcon` |
| `Grid3x3` | nav | `MandalaIcon` |
| `GripVertical` | nav | `TriadKnotIcon` |
| `Heart` | geo | `BodhicittaBloomIcon` |
| `HelpCircle` | geo | `AetherBreathIcon` |
| `History` | geo | `AOSClockIcon` |
| `Info` | geo | `AetherBreathIcon` |
| `Languages` | geo | `CipherWeaveIcon` |
| `Layers` | geo | `IcosahedronIcon` |
| `Layout` | nav | `SquaredCircleIcon` |
| `Leaf` | nav | `GrowthSpiralIcon` |
| `Library` | nav | `ScrollIcon` |
| `Lightbulb` | geo | `SeedOfLifeIcon` |
| `LineChart` | geo | `AscensionFlameIcon` |
| `Link2` | geo | `DyadBridgeIcon` |
| `List` | nav | `ScrollIcon` |
| `Loader` | geo | `AetherBreathIcon` |
| `Loader2` | geo | `AetherBreathIcon` |
| `Lock` | nav | `SacredLockIcon` |
| `LogIn` | geo | `AOSArrowIcon` |
| `LogOut` | geo | `AOSArrowIcon` |
| `Map` | geo | `AstralCompassIcon` |
| `Maximize2` | geo | `AOSArrowIcon` |
| `Medal` | geo | `AOSConfirmIcon` |
| `Menu` | nav | `ScrollIcon` |
| `MessageCircle` | geo | `AetherBreathIcon` |
| `MessageSquare` | geo | `AetherBreathIcon` |
| `Mic` | geo | `ResonatorIcon` |
| `MicOff` | geo | `ResonatorIcon` |
| `Moon` | nav | `TripleMoonIcon` |
| `MoreVertical` | nav | `TriadKnotIcon` |
| `Mountain` | geo | `IcosahedronIcon` |
| `Network` | nav | `NetworkNodesIcon` |
| `Orbit` | geo | `OrbitEclipseIcon` |
| `Palette` | geo | `PatternMandalaIcon` |
| `Pause` | geo | `AOSClockIcon` |
| `Pin` | nav | `SacredLockIcon` |
| `Play` | geo | `AetherBreathIcon` |
| `PlayCircle` | geo | `AetherBreathIcon` |
| `Plus` | geo | `SeedOfLifeIcon` |
| `Printer` | geo | `VesselFrameIcon` |
| `Quote` | geo | `VesselFrameIcon` |
| `RefreshCw` | geo | `MerkabaIcon` |
| `Repeat` | geo | `OuroborosGateIcon` |
| `RotateCcw` | geo | `MerkabaIcon` |
| `RotateCw` | geo | `MerkabaIcon` |
| `Save` | nav | `SealedDocumentIcon` |
| `Scale` | geo | `PolarityScaleIcon` |
| `Scan` | nav | `EyeOfHorusIcon` |
| `Search` | nav | `EyeOfHorusIcon` |
| `Send` | geo | `AOSArrowIcon` |
| `Settings` | geo | `AetherBreathIcon` |
| `Shield` | geo | `AegisIcon` |
| `Sparkles` | geo | `SeedOfLifeIcon` |
| `Sprout` | nav | `GrowthSpiralIcon` |
| `Star` | geo | `EnneagramStarIcon` |
| `StickyNote` | geo | `VesselFrameIcon` |
| `Sun` | nav | `SolarWheelIcon` |
| `Swords` | nav | `SwordIcon` |
| `Table` | geo | `StructuralLatticeIcon` |
| `Tag` | geo | `PolarityScaleIcon` |
| `Target` | geo | `AOSConfirmIcon` |
| `Terminal` | geo | `AlgorithmIcon` |
| `Trash2` | geo | `AOSRejectIcon` |
| `TrendingUp` | geo | `AscensionFlameIcon` |
| `Trophy` | geo | `AOSConfirmIcon` |
| `Upload` | geo | `AOSArrowIcon` |
| `User` | geo | `AetherBreathIcon` |
| `Users` | geo | `AetherBreathIcon` |
| `Volume2` | geo | `ResonatorIcon` |
| `VolumeX` | geo | `ResonatorIcon` |
| `Wand2` | geo | `AbrahadabraIcon` |
| `Waves` | geo | `ResonanceFieldIcon` |
| `Wind` | geo | `AetherBreathIcon` |
| `Wrench` | geo | `AetherBreathIcon` |
| `X` | geo | `AOSRejectIcon` |
| `XCircle` | geo | `AOSRejectIcon` |
| `Zap` | geo | `LightningPathIcon` |

---
*Generated from the validated sweep mapping (`/tmp/opencode/icon-map.js`); all targets verified against library exports at time of writing.*
