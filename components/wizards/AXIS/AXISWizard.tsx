/**
 * AXIS Wizard
 * State machine managing the full session lifecycle
 */

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { DialogTitle } from '@radix-ui/react-dialog';
import { VisuallyHidden } from '../../shared/VisuallyHidden';
import type { AXISSession, AXISActivityType, AXISReflection as AXISReflectionData } from '../../../types';
import { useAXISAnchor } from './hooks/useAXISAnchor';
import { useAXISSessions } from './hooks/useAXISSessions';
import { useAXISRPL, type RPLTrigger } from './hooks/useAXISRPL';
import { createAXISInsight } from '../../../services/AXISService';
import AXISDashboard from './views/AXISDashboard';
import AXISFraming from './views/AXISFraming';
import AXISBridge from './views/AXISBridge';
import AXISWaiting from './views/AXISWaiting';
import AXISReflectionView from './views/AXISReflection';
import AXISClosure from './views/AXISClosure';
import AXISHistory from './views/AXISHistory';
import AXISRPLBanner from './components/AXISRPLBanner';

type Step = 'dashboard' | 'anchor-create' | 'framing' | 'bridge' | 'waiting' | 'reflection' | 'closure' | 'history';

interface AXISWizardProps {
  userId: string;
  authUserId?: string;
  onClose: () => void;
}

export default function AXISWizard({ userId, authUserId, onClose }: AXISWizardProps) {
  const [currentStep, setCurrentStep] = useState<Step>('dashboard');
  const [currentSession, setCurrentSession] = useState<AXISSession | null>(null);
  const [dismissedRPL, setDismissedRPL] = useState<RPLTrigger | null>(null);

  const { anchor, hasAnchor, saveAnchor, createAnchor } = useAXISAnchor();
  const { sessions, createSession, updateSessionStatus, linkInsight } = useAXISSessions();
  const rplTrigger = useAXISRPL(sessions, anchor?.updatedAt);

  // Framing step handlers
  const handleStartFraming = (activityType: AXISActivityType) => {
    setCurrentStep('framing');
  };

  const handleFramingComplete = (title: string, intention: string, successCriteria?: string, activityType?: AXISActivityType) => {
    const session = createSession(activityType || 'other', title, intention, successCriteria);
    setCurrentSession(session);

    // Route based on activity type
    if (activityType === 'ai-conversation') {
      setCurrentStep('bridge');
    } else {
      setCurrentStep('waiting');
    }
  };

  // Bridge step (AI only)
  const handleBridgeComplete = () => {
    setCurrentStep('waiting');
  };

  // Waiting step
  const handleReadyToReflect = () => {
    setCurrentStep('reflection');
  };

  // Reflection step
  const handleReflectionComplete = (reflection: AXISReflectionData) => {
    if (!currentSession) return;

    try {
      // Create insight from reflection
      const insight = createAXISInsight(currentSession, reflection, userId, authUserId);

      // Link insight to session (stores in localStorage)
      linkInsight(currentSession.id, insight.id);

      // TODO: Phase 4 - Save insight to Supabase when user authenticates
      console.log('[AXIS] Insight created:', insight);

      // Update session status
      updateSessionStatus(currentSession.id, 'reflecting');
      setCurrentStep('closure');
    } catch (e) {
      console.error('[AXIS] Error completing reflection:', e);
    }
  };

  // Closure step
  const handleCloseSession = () => {
    if (currentSession) {
      updateSessionStatus(currentSession.id, 'closed');
    }
    setCurrentStep('dashboard');
    setCurrentSession(null);
  };

  const handleKeepOpen = () => {
    setCurrentStep('dashboard');
    setCurrentSession(null);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-950 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Accessibility: Hidden DialogTitle for screen readers */}
        <DialogTitle asChild>
          <VisuallyHidden>AXIS - Intention & Reflection Practice</VisuallyHidden>
        </DialogTitle>

        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
          <h1 className="text-xl font-serif text-amber-50">AXIS</h1>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* RPL Banner (show on dashboard) */}
          {currentStep === 'dashboard' && rplTrigger && !dismissedRPL && (
            <div className="mb-6">
              <AXISRPLBanner
                trigger={rplTrigger}
                onDismiss={() => setDismissedRPL(rplTrigger)}
              />
            </div>
          )}

          {currentStep === 'dashboard' && (
            <AXISDashboard
              anchor={anchor}
              hasAnchor={hasAnchor}
              sessionCount={sessions.length}
              openSessionCount={sessions.filter(s => s.status !== 'closed').length}
              onStartFraming={handleStartFraming}
              onViewHistory={() => setCurrentStep('history')}
              onCreateAnchor={(content) => {
                createAnchor(content);
                setCurrentStep('dashboard');
              }}
              onEditAnchor={(content) => {
                saveAnchor(content);
              }}
            />
          )}

          {currentStep === 'framing' && (
            <AXISFraming
              onComplete={handleFramingComplete}
              onBack={() => setCurrentStep('dashboard')}
            />
          )}

          {currentStep === 'bridge' && currentSession && (
            <AXISBridge
              session={currentSession}
              onComplete={handleBridgeComplete}
              onBack={() => setCurrentStep('framing')}
            />
          )}

          {currentStep === 'waiting' && currentSession && (
            <AXISWaiting
              session={currentSession}
              onReady={handleReadyToReflect}
              onBack={() => setCurrentStep(currentSession.activityType === 'ai-conversation' ? 'bridge' : 'framing')}
              onCancel={() => {
                setCurrentStep('dashboard');
                setCurrentSession(null);
              }}
            />
          )}

          {currentStep === 'reflection' && currentSession && (
            <AXISReflectionView
              session={currentSession}
              onComplete={handleReflectionComplete}
              onBack={() => setCurrentStep('waiting')}
            />
          )}

          {currentStep === 'closure' && currentSession && (
            <AXISClosure
              session={currentSession}
              onClose={handleCloseSession}
              onKeepOpen={handleKeepOpen}
            />
          )}

          {currentStep === 'history' && (
            <AXISHistory
              sessions={sessions}
              onBack={() => setCurrentStep('dashboard')}
              onSelectSession={(session) => {
                // Just navigate back for now; could expand to edit/view sessions
                setCurrentStep('dashboard');
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
