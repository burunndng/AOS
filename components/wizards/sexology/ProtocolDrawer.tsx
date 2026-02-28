import React from 'react';
import { X, Clock } from 'lucide-react';
import { SEXOLOGY_PROTOCOLS, type SexologyProtocol } from '../../../data/sexologyProtocols';

interface ProtocolDrawerProps {
  onSelectProtocol: (protocol: SexologyProtocol) => void;
  onClose: () => void;
}

export default function ProtocolDrawer({ onSelectProtocol, onClose }: ProtocolDrawerProps) {
  return (
    <div className="absolute inset-0 bg-stone-950/98 z-10 flex flex-col rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 sm:p-5 border-b border-rose-500/20">
        <div>
          <span className="text-xs text-rose-400 font-mono uppercase tracking-widest">Scarlett's Protocols</span>
          <h2 className="text-lg font-semibold text-slate-100 mt-0.5">Choose a practice</h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-rose-500/10 rounded-lg transition text-slate-400 hover:text-slate-200"
        >
          <X size={20} />
        </button>
      </div>

      <p className="px-4 sm:px-5 pt-3 pb-1 text-xs text-slate-500 leading-relaxed">
        Structured practices you can do right now. Scarlett will debrief with you after.
      </p>

      {/* Protocol list */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
        {SEXOLOGY_PROTOCOLS.map(protocol => (
          <button
            key={protocol.id}
            onClick={() => onSelectProtocol(protocol)}
            className="w-full text-left p-4 rounded-xl border border-rose-500/15 bg-stone-900/50 hover:bg-stone-900 hover:border-rose-500/30 transition group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-slate-100 text-sm group-hover:text-rose-300 transition">
                    {protocol.name}
                  </span>
                </div>
                <p className="text-xs text-slate-500 italic mb-1.5">"{protocol.tagline}"</p>
                <p className="text-xs text-slate-400 leading-relaxed">{protocol.forWhen}</p>
              </div>
              <div className="flex-shrink-0 flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                <Clock size={11} />
                <span className="font-mono whitespace-nowrap">{protocol.duration}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
