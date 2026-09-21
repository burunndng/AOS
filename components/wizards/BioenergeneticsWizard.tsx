import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BioenergeneticsPractice, BioenergeneticsSession, IntegratedInsight } from '../../types.ts';
import BioenergeneticsMenu from '../shared/BioenergeneticsMenu.tsx';
import BioenergeneticsSubWizard from './BioenergeneticsSubWizard.tsx';
import { saveBioenergeneticsSession } from '../../services/bioenergeneticsSessionService.ts';
import { bioenergeneticsPractices as bioenergeneticsData } from '../../data/bioenergeneticsLibrary.ts';
import { useAuth } from '../../contexts/AuthContext';

interface BioenergeneticsWizardProps {
  onClose: () => void;
  onSessionSave?: (session: BioenergeneticsSession) => void;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, wizardType: string, sessionId: string) => void;
}

export default function BioenergeneticsWizard({ onClose, onSessionSave, insightContext, markInsightAsAddressed }: BioenergeneticsWizardProps) {
  const { user } = useAuth();
  const [selectedPractice, setSelectedPractice] = useState<BioenergeneticsPractice | null>(null);
  const [linkedInsightId] = useState<string | undefined>(insightContext?.id);
  const [bioenergeneticsPractices] = useState<BioenergeneticsPractice[]>(bioenergeneticsData);
  const [userId] = useState<string>(() => user?.id ?? '');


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

  return (
    <div>
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedPractice ? 'practice' : 'menu'}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        >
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
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
