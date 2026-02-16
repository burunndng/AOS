import React, { useState, useEffect } from 'react';
import { BioenergeneticsPractice, BioenergeneticsSession, IntegratedInsight } from '../../types.ts';
import BioenergeneticsMenu from '../shared/BioenergeneticsMenu.tsx';
import BioenergeneticsSubWizard from './BioenergeneticsSubWizard.tsx';
import { saveBioenergeneticsSession } from '../../services/bioenergeneticsSessionService.ts';
import { StorageManager } from '../../.claude/lib/storageManager.ts';

interface BioenergeneticsWizardProps {
  onClose: () => void;
  onSessionSave?: (session: BioenergeneticsSession) => void;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, wizardType: string, sessionId: string) => void;
}

export default function BioenergeneticsWizard({ onClose, onSessionSave, insightContext, markInsightAsAddressed }: BioenergeneticsWizardProps) {
  const [selectedPractice, setSelectedPractice] = useState<BioenergeneticsPractice | null>(null);
  const [linkedInsightId] = useState<string | undefined>(insightContext?.id);
  const [bioenergeneticsPractices, setBioenergeneticsPractices] = useState<BioenergeneticsPractice[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [userId] = useState(() => {
    try {
      const id = StorageManager.getUntyped('userId') as string | null;
      return id || `user-${Math.random().toString(36).substr(2, 9)}`;
    } catch {
      return `user-${Math.random().toString(36).substr(2, 9)}`;
    }
  });

  useEffect(() => {
    // Dynamically import bioenergetics data to reduce main bundle
    import('../../data/bioenergeneticsLibrary.ts').then(module => {
      setBioenergeneticsPractices(module.bioenergeneticsPractices || []);
      setIsDataLoading(false);
    }).catch(err => {
      console.error('[BioenergeneticsWizard] Failed to load data:', err);
      setIsDataLoading(false);
    });
  }, []);

  const handlePracticeSelect = (practice: BioenergeneticsPractice) => {
    setSelectedPractice(practice);
  };

  const handleSessionSave = async (session: BioenergeneticsSession) => {
    try {
      await saveBioenergeneticsSession(session);
      if (onSessionSave) {
        onSessionSave(session);
      }
    } catch (error) {
      console.error('Failed to save bioenergetics session:', error);
    }
  };

  const handleBack = () => {
    setSelectedPractice(null);
  };

  // Show loading state while data is being loaded dynamically
  if (isDataLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-stone-400">Loading practices...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {!selectedPractice ? (
        <BioenergeneticsMenu
          practices={bioenergeneticsPractices}
          onSelectPractice={handlePracticeSelect}
          onClose={onClose}
        />
      ) : (
        <BioenergeneticsSubWizard
          practice={selectedPractice}
          userId={userId}
          onBack={handleBack}
          onSessionSave={handleSessionSave}
          linkedInsightId={linkedInsightId}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      )}
    </div>
  );
}
