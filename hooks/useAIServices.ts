import { useState, useCallback } from 'react';
import * as geminiService from '../services/geminiService';
import { generateEnhancedRecommendationsForApp } from '../services/enhancedRecommendationHelper';
import { getIntelligentGuidance, clearGuidanceCache } from '../services/intelligenceHub';
import { aggregateUserContext } from '../utils/contextAggregator';
import { AllPractice, IntegratedInsight, EnhancedRecommendationSet, IntelligentGuidance, AqalReportData, Practice } from '../types';

export function useAIServices(
  practiceStack: AllPractice[],
  integratedInsights: IntegratedInsight[],
  corePractices: any,
  practiceNotes: Record<string, string>,
  completedToday: Record<string, boolean>,
  userProfile: any
) {
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [enhancedRecommendations, setEnhancedRecommendations] = useState<EnhancedRecommendationSet | null>(null);
  const [intelligentGuidance, setIntelligentGuidance] = useState<IntelligentGuidance | null>(null);
  const [isGuidanceLoading, setIsGuidanceLoading] = useState(false);
  const [guidanceError, setGuidanceError] = useState<string | null>(null);
  const [aqalReport, setAqalReport] = useState<AqalReportData | null>(null); // Note: Could be persistent if needed
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const generateRecommendations = useCallback(async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const stackInfo = practiceStack.map(p => `- ${p.name}: ${practiceNotes[p.id] || 'No notes.'}`).join('\n');
      const completionInfo = `Completed today: ${Object.values(completedToday).filter(Boolean).length}/${practiceStack.length}`;
      const context = `Current Stack:\n${stackInfo}\n\n${completionInfo}`;

      const recs = await geminiService.generateRecommendations(context);
      setRecommendations(recs);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Failed to get recommendations.");
    } finally {
      setAiLoading(false);
    }
  }, [practiceStack, practiceNotes, completedToday]);

  const handleGenerateEnhancedRecommendations = useCallback(async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const enhanced = await generateEnhancedRecommendationsForApp(
        practiceStack,
        integratedInsights,
        Object.values(corePractices).flat() as AllPractice[],
        practiceNotes,
        completedToday
      );
      setEnhancedRecommendations(enhanced);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Failed to generate enhanced recommendations.");
    } finally {
      setAiLoading(false);
    }
  }, [practiceStack, integratedInsights, corePractices, practiceNotes, completedToday]);

  const handleGenerateIntelligentGuidance = useCallback(async () => {
    setIsGuidanceLoading(true);
    setGuidanceError(null);
    try {
      const context = aggregateUserContext(
        practiceStack,
        practiceNotes,
        integratedInsights,
        completedToday
      );
      const guidance = await getIntelligentGuidance(context, userProfile);
      setIntelligentGuidance(guidance);
    } catch (e) {
      setGuidanceError(e instanceof Error ? e.message : "Failed to generate intelligent guidance.");
    } finally {
      setIsGuidanceLoading(false);
    }
  }, [practiceStack, practiceNotes, integratedInsights, completedToday, userProfile]);

  const generateAqalReport = useCallback(async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const richContext = aggregateUserContext(
        practiceStack,
        practiceNotes,
        integratedInsights,
        completedToday
      );

      // Transform IntelligenceContext to the format expected by generateAqalReport
      const practiceData = {
        practices: richContext.currentPracticeStack.map(p => ({
          name: p.name,
          module: (p as any).module || 'unknown',
          completedToday: richContext.completionHistory.some(
            c => c.practiceId === p.id && c.completed
          )
        })),
        insights: richContext.integratedInsights.map(i => i.detectedPattern),
        keganStage: richContext.developmentalStage
      };

      const report = await geminiService.generateAqalReport(practiceData);
      setAqalReport(report);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Failed to generate AQAL report.");
    } finally {
      setAiLoading(false);
    }
  }, [practiceStack, practiceNotes, integratedInsights, completedToday]);

  return {
    recommendations,
    enhancedRecommendations,
    intelligentGuidance,
    setIntelligentGuidance,
    isGuidanceLoading,
    guidanceError,
    aqalReport,
    setAqalReport,
    aiLoading,
    aiError,
    generateRecommendations,
    handleGenerateEnhancedRecommendations,
    handleGenerateIntelligentGuidance,
    generateAqalReport,
    clearGuidanceCache
  };
}