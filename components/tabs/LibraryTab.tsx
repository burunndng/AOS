import React, { lazy, Suspense, useState, useMemo } from 'react';
import HealingAudios from '../shared/HealingAudios';
import VideoLibraryItem from '../shared/VideoLibraryItem';
import LibraryFilters from '../shared/LibraryFilters';
import { libraryVideos } from '../../data/libraryVideos';

const ILPKnowledgeGraph = lazy(() => import('../visualizations/ILPKnowledgeGraph.tsx').then(module => ({ default: module.ILPKnowledgeGraph })));

export default function LibraryTab() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'Theory', name: 'Theory' },
    { id: 'Mind', name: 'Mind' },
    { id: 'Body', name: 'Body' },
    { id: 'Shadow', name: 'Shadow' },
    { id: 'Spirit', name: 'Spirit' },
  ];

  const filteredVideos = useMemo(() => {
    return libraryVideos.filter(video => {
      const matchesSearch =
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'all' ||
        video.domain === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20">
      <header className="mb-12">
        <h1 className="text-5xl font-bold font-mono text-slate-100 tracking-tighter mb-4 bg-gradient-to-r from-slate-100 to-slate-500 bg-clip-text text-transparent">
          Library
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
          A curated ecosystem of intellectual maps, somatic recordings, and transformative recordings designed to deepen your practice.
        </p>
      </header>

      {/* Dynamic Filters */}
      <LibraryFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={categories}
      />

      {/* Practice Map Section */}
      <section id="knowledge-graph" className="scroll-mt-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
              <span className="text-purple-500 text-2xl">⬢</span>
              Integral Practice Map
            </h2>
            <p className="text-slate-400 text-sm mt-1">Explore the interconnected nodes of the AOS knowledge architecture.</p>
          </div>
        </div>
        <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm">
          <Suspense fallback={<div className="flex items-center justify-center h-96"><div className="text-neutral-400 animate-pulse">Initializing Knowledge Manifest...</div></div>}>
            <ILPKnowledgeGraph />
          </Suspense>
        </div>
      </section>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent my-12" />

      {/* Audio Practices Section */}
      <section id="audio-practices" className="scroll-mt-20">
        {(selectedCategory === 'all' || selectedCategory === 'Body' || selectedCategory === 'Mind') && (
          <HealingAudios />
        )}
      </section>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-purple-900/20 to-transparent my-12" />

      {/* Videos Section */}
      <section id="video-library" className="scroll-mt-20 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-100 tracking-tight flex items-center gap-3">
              <span className="text-purple-500 text-2xl">⟐</span>
              Transformative Teachings
            </h2>
            <p className="text-slate-400 text-sm mt-2 max-w-xl">
              Deep dives into integral theory, developmental psychology, and the mechanics of human growth.
            </p>
          </div>
          {filteredVideos.length > 0 && (
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest whitespace-nowrap">
              Showing {filteredVideos.length} of {libraryVideos.length} resources
            </div>
          )}
        </div>

        {filteredVideos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-1">
            {filteredVideos.map((video) => (
              <VideoLibraryItem key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900/20 border border-dashed border-slate-800 rounded-2xl">
            <div className="text-slate-600 mb-2">No resources found matching your criteria.</div>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
              className="text-purple-400 hover:text-purple-300 text-xs font-bold uppercase tracking-widest"
            >
              Clear all filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

