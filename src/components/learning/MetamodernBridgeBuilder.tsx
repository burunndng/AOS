import React, { useEffect, useState } from 'react';
import { Network, Grid3x3, Sparkles, ChevronDown, BookOpen } from 'lucide-react';
import { TabShell } from '../../../components/shared/TabShell';
import {
  anchorCategories,
  integralAnchors,
  metamodernFrameworks,
  bridgeNarratives,
  bridgeRecipes,
  type AnchorCategory,
  type BridgeNarrative
} from './metamodernBridgeBuilder/bridgeData';
import { BridgeMatrix } from './metamodernBridgeBuilder/BridgeMatrix';
import { FrameworkCards } from './metamodernBridgeBuilder/FrameworkCards';
import { BridgeRecipesSection } from './metamodernBridgeBuilder/BridgeRecipesSection';

/**
 * Metamodern Bridge Builder
 * 
 * Interactive matrix that maps Integral Theory constructs (quadrants, lines, states, polarities)
 * to metamodern frameworks (Game B, Hanzi, Bonnitta Roy, Nordic Bildung, Proto-B spaces).
 * 
 * Provides bridging narratives, tensions/synergies, and mini-practice recipes.
 */

interface CollapsiblePanelProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({
  title,
  subtitle,
  icon,
  color,
  isOpen,
  onToggle,
  children
}) => {
  return (
    <div className={`rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
      isOpen 
        ? `${color} border-opacity-50` 
        : 'border-slate-800 hover:border-slate-700'
    }`}>
      <button
        onClick={onToggle}
        className={`w-full px-6 py-5 flex items-center justify-between transition-all duration-300 ${
          isOpen 
            ? 'bg-gradient-to-r from-slate-900/60 to-slate-900/40'
            : 'bg-slate-900/40 hover:bg-slate-800/60'
        }`}
      >
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg ${
            isOpen ? 'bg-white/10' : 'bg-slate-800/50'
          }`}>
            {icon}
          </div>
          <div className="text-left">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>
          </div>
        </div>
        <ChevronDown 
          size={24} 
          className={`text-slate-400 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div className={`transition-all duration-500 ease-in-out ${
        isOpen 
          ? 'max-h-[5000px] opacity-100' 
          : 'max-h-0 opacity-0 overflow-hidden'
      }`}>
        <div className="p-8 bg-slate-950/50">
          {children}
        </div>
      </div>
    </div>
  );
};

export default function MetamodernBridgeBuilder() {
  const [openPanels, setOpenPanels] = useState<Set<string>>(new Set(['orientation']));
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);
  const [selectedFramework, setSelectedFramework] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<AnchorCategory['id'] | 'all'>('all');

  const togglePanel = (id: string) => {
    setOpenPanels(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectCell = (anchorId: string, frameworkId: string) => {
    setSelectedAnchor(anchorId);
    setSelectedFramework(frameworkId);
  };

  const handleClearSelection = () => {
    setSelectedAnchor(null);
    setSelectedFramework(null);
  };

  // Get bridge narrative for selected cell
  const activeBridge: BridgeNarrative | undefined = 
    selectedAnchor && selectedFramework
      ? bridgeNarratives.find(
          b => b.anchorId === selectedAnchor && b.frameworkId === selectedFramework
        )
      : undefined;

  // Auto-open matrix panel when cell is selected
  useEffect(() => {
    if (activeBridge && !openPanels.has('matrix')) {
      setOpenPanels(prev => new Set([...prev, 'matrix']));
    }
  }, [activeBridge, openPanels]);

  useEffect(() => {
    if (selectedAnchor && categoryFilter !== 'all') {
      const stillVisible = integralAnchors.some(anchor => anchor.id === selectedAnchor && anchor.categoryId === categoryFilter);
      if (!stillVisible) {
        handleClearSelection();
      }
    }
  }, [categoryFilter, selectedAnchor]);

  const sections = [
    {
      id: 'orientation',
      title: 'Metamodern Bridge Builder',
      subtitle: 'Translating Integral Theory into metamodern practice',
      icon: <Network size={20} className="text-violet-400" />,
      color: 'border-violet-500',
      component: (
        <div className="space-y-6">
          <div className="prose prose-invert max-w-none">
            <p className="text-lg text-slate-300 leading-relaxed">
              Integral Theory and metamodern frameworks speak different dialects. They share DNA—both evolved beyond postmodern deconstruction—but Integral maps <em>structure</em> while metamodern movements prototype <em>emergence</em>.
            </p>
            <p className="text-slate-400 leading-relaxed">
              This bridge builder connects AQAL anchors (quadrants, lines, states, polarities) with metamodern frameworks (Game B, Hanzi Freinacht's metamodernism, Bonnitta Roy's process structures, Nordic Bildung, Proto-B practice fields). Each intersection reveals a <strong>bridge statement</strong>, <strong>tension</strong>, <strong>synergy</strong>, and <strong>practice cue</strong>.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-8">
            <div className="bg-gradient-to-br from-violet-900/30 to-slate-900/30 rounded-xl p-6 border border-violet-500/30">
              <h3 className="text-xl font-bold text-violet-300 mb-3">🗺️ Why This Matters</h3>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>• Integral thinkers gain metamodern <em>enactment</em> patterns</li>
                <li>• Metamodern practitioners gain Integral <em>diagnostic</em> precision</li>
                <li>• Both traditions avoid each other's blind spots</li>
                <li>• Specific practices emerge from theoretical synthesis</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-orange-900/30 to-slate-900/30 rounded-xl p-6 border border-orange-500/30">
              <h3 className="text-xl font-bold text-orange-300 mb-3">🧭 How to Navigate</h3>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>• <strong>Matrix</strong>: Click cells to see bridging narratives</li>
                <li>• <strong>Frameworks</strong>: Expand to learn each approach's core moves</li>
                <li>• <strong>Recipes</strong>: Try mini-experiments that blend both traditions</li>
                <li>• <strong>Filters</strong>: Focus on specific Integral categories (quadrants, lines, states, polarities)</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 p-6 bg-gradient-to-r from-indigo-900/20 via-fuchsia-900/20 to-rose-900/20 rounded-xl border border-indigo-500/30">
            <h3 className="text-lg font-bold text-slate-200 mb-2">🌀 The Bridging Principle</h3>
            <p className="text-sm text-slate-400 italic">
              "Integral Theory without metamodern practice becomes intellectual mapping. Metamodern practice without Integral structure drifts into poetic vagueness. The bridge is <strong>where wisdom becomes actionable and action becomes wise</strong>."
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'matrix',
      title: 'Interactive Bridge Matrix',
      subtitle: 'Click any cell to explore the intersection',
      icon: <Grid3x3 size={20} className="text-cyan-400" />,
      color: 'border-cyan-500',
      component: (
        <div className="space-y-6">
          <BridgeMatrix
            anchorCategories={anchorCategories}
            anchors={integralAnchors}
            frameworks={metamodernFrameworks}
            narratives={bridgeNarratives}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            selectedAnchor={selectedAnchor}
            selectedFramework={selectedFramework}
            onSelectCell={handleSelectCell}
          />

          <div className="mt-6">
            {activeBridge ? (
              <div className="p-6 bg-gradient-to-br from-violet-900/40 to-fuchsia-900/40 rounded-xl border-2 border-violet-500/50 shadow-2xl">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{activeBridge.headline}</h3>
                    <div className="flex gap-2 flex-wrap">
                      {activeBridge.tags.map(tag => (
                        <span key={tag} className="text-xs px-2 py-1 rounded-full bg-slate-800/60 text-slate-300">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={handleClearSelection}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4 text-sm">
                  <div>
                    <div className="font-semibold text-violet-300 mb-1">Bridge Statement:</div>
                    <div className="text-slate-200">{activeBridge.bridgeStatement}</div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-rose-950/30 rounded-lg p-4 border border-rose-500/30">
                      <div className="font-semibold text-rose-300 mb-1">⚡ Tension:</div>
                      <div className="text-slate-300">{activeBridge.tension}</div>
                    </div>
                    <div className="bg-green-950/30 rounded-lg p-4 border border-green-500/30">
                      <div className="font-semibold text-green-300 mb-1">✓ Synergy:</div>
                      <div className="text-slate-300">{activeBridge.synergy}</div>
                    </div>
                  </div>

                  <div className="bg-amber-950/30 rounded-lg p-4 border border-amber-500/30">
                    <div className="font-semibold text-amber-300 mb-2">🎯 Practice Cue:</div>
                    <div className="text-slate-200 italic">{activeBridge.practiceCue}</div>
                  </div>

                  <div className="bg-indigo-950/30 rounded-lg p-4 border border-indigo-500/30">
                    <div className="font-semibold text-indigo-300 mb-2">💎 Key Insight:</div>
                    <div className="text-slate-200 font-medium">"{activeBridge.keyInsight}"</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 border border-dashed border-slate-700 rounded-xl text-center text-slate-400">
                Select any matrix cell to see a bridging narrative, tension, synergy, and practice cue.
              </div>
            )}
          </div>
        </div>
      )
    },
    {
      id: 'frameworks',
      title: 'Metamodern Frameworks',
      subtitle: 'Deep dive into each approach',
      icon: <BookOpen size={20} className="text-fuchsia-400" />,
      color: 'border-fuchsia-500',
      component: (
        <FrameworkCards frameworks={metamodernFrameworks} />
      )
    },
    {
      id: 'recipes',
      title: 'Bridge Practice Recipes',
      subtitle: 'Mini-experiments to integrate both traditions',
      icon: <Sparkles size={20} className="text-amber-400" />,
      color: 'border-amber-500',
      component: (
        <BridgeRecipesSection recipes={bridgeRecipes} />
      )
    }
  ];

  return (
    <TabShell 
      tab="metamodern-bridge"
      subtitle="Interactive matrix mapping Integral Theory to metamodern frameworks"
    >
      <div className="space-y-4">
        {sections.map(section => (
          <CollapsiblePanel
            key={section.id}
            title={section.title}
            subtitle={section.subtitle}
            icon={section.icon}
            color={section.color}
            isOpen={openPanels.has(section.id)}
            onToggle={() => togglePanel(section.id)}
          >
            {section.component}
          </CollapsiblePanel>
        ))}
      </div>
    </TabShell>
  );
}
