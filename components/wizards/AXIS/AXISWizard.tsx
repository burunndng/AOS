/**
 * AXIS Wizard
 * State machine managing the full session lifecycle
 */

import React, { useState } from 'react';
import { X } from 'lucide-react';
// Removed @radix-ui/react-dialog import to fix build error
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
  
  const { sessions, loading, refreshSessions } = useAXISSessions(userId);
  const { activeAnchor, refreshAnchor } = useAXISAnchor(userId);
  const { rplState, triggerRPL, dismissRPL } = useAXISRPL(userId);

  const handleClose = () => {
    onClose();
  };

  const handleStartSession = (activityType: AXISActivityType) => {
    setCurrentStep('framing');
  };

  const handleFramingComplete = (framingData: any) => {
    setCurrentStep('bridge');
  };

  const handleBridgeComplete = (bridgeData: any) => {
    setCurrentStep('waiting');
  };

  const handleReadyToReflect = () => {
    setCurrentStep('reflection');
  };

  const handleReflectionComplete = async (reflectionData: AXISReflectionData) => {
    setCurrentStep('closure');
  };

  const handleCloseSession = () => {
    refreshSessions();
    setCurrentStep('dashboard');
    setCurrentSession(null);
  };

  const handleKeepOpen = () => {
    refreshSessions();
    setCurrentStep('dashboard');
    setCurrentSession(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 md:p-6">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Fixed: Replaced DialogTitle with VisuallyHidden h2 for accessibility without external dependencies */}
        <VisuallyHidden>
          <h2>AXIS Session Wizard</h2>
        </VisuallyHidden>

        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full border-2 border-indigo-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-100">AXIS</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {rplState.isVisible && (
            <AXISRPLBanner 
              suggestion={rplState.suggestion} 
              onAccept={() => triggerRPL(rplState.suggestion?.id as RPLTrigger)}
              onDismiss={dismissRPL}
            />
          )}

          {currentStep === 'dashboard' && (
            <AXISDashboard
              sessions={sessions}
              activeAnchor={activeAnchor}
              onStartSession={handleStartSession}
              onViewHistory={() => setCurrentStep('history')}
            />
          )}

          {currentStep === 'framing' && (
            <AXISFraming
              onComplete={handleFramingComplete}
              onBack={() => setCurrentStep('dashboard')}
            />
          )}

          {currentStep === 'bridge' && (
            <AXISBridge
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
                setCurrentStep('dashboard');
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
