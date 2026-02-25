/**
 * Safety Banner Component
 * Displays crisis support resources when concerning language is detected
 */

import React from 'react';
import { AlertTriangle, Phone, MessageCircle, ExternalLink } from 'lucide-react';
import type { CrisisLevel } from '../../types';
import { CRISIS_RESOURCES } from '../../utils/crisisDetection';

interface SafetyBannerProps {
  crisisLevel: CrisisLevel;
  className?: string;
}

export default function SafetyBanner({ crisisLevel, className = '' }: SafetyBannerProps) {
  if (crisisLevel === 'none') {
    return null;
  }

  const isHighCrisis = crisisLevel === 'high';

  return (
    <div
      className={`
        rounded-lg border-2 p-5 space-y-4
        ${isHighCrisis
          ? 'bg-red-900/20 border-red-500/60'
          : 'bg-amber-900/20 border-amber-500/60'
        }
        ${className}
      `}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          size={24}
          className={`flex-shrink-0 mt-1 ${isHighCrisis ? 'text-red-400' : 'text-amber-400'}`}
        />
        <div className="flex-1 space-y-3">
          <div>
            <h3 className={`text-lg font-semibold ${isHighCrisis ? 'text-red-300' : 'text-amber-300'}`}>
              {isHighCrisis ? 'Immediate Support Available' : 'Support Resources'}
            </h3>
            <p className="text-slate-300 mt-1 text-sm leading-relaxed">
              {isHighCrisis
                ? 'I notice you may be experiencing significant distress. This reflection tool is not a substitute for immediate support. Please reach out to a crisis resource or trusted person.'
                : 'I notice you\'re working through something difficult. If you need additional support beyond this exercise, resources are available.'}
            </p>
          </div>

          <div className="bg-slate-900/40 rounded-lg p-4 space-y-3 border border-slate-700/50">
            <div className="flex items-start gap-3">
              <Phone size={20} className="text-emerald-400 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold text-slate-200">
                  {CRISIS_RESOURCES.us.name}
                </div>
                <div className="text-slate-300 mt-1">
                  Call or text: <span className="font-mono text-emerald-300 font-semibold">{CRISIS_RESOURCES.us.phone}</span>
                </div>
                <div className="text-slate-400 text-xs mt-1">
                  Available 24/7 • Free • Confidential
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MessageCircle size={20} className="text-teal-400 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold text-slate-200">
                  Crisis Text Line
                </div>
                <div className="text-slate-300 mt-1">
                  {CRISIS_RESOURCES.us.text}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ExternalLink size={20} className="text-teal-400 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold text-slate-200">
                  International Resources
                </div>
                <a
                  href={CRISIS_RESOURCES.international.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-400 hover:text-teal-300 underline text-sm mt-1 inline-block"
                >
                  {CRISIS_RESOURCES.international.name}
                </a>
                <div className="text-slate-400 text-xs mt-1">
                  {CRISIS_RESOURCES.international.description}
                </div>
              </div>
            </div>
          </div>

          {isHighCrisis && (
            <div className="text-red-300 text-sm font-medium">
              ⚠️ If you are in immediate danger, please call emergency services (911 in the US) or go to your nearest emergency room.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
