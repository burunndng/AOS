/**
 * Schema Reflection Wizard
 * Main component: 7-step guided exploration of emotional schemas with AI analysis and chat
 */

import React, { useState, useEffect } from 'react';
import { WizardFrame } from '../../shared/WizardFrame';
import {
  SchemaReflectionSession,
  generateReflectionQuestions,
  generateStructuredQuestions,
  analyzeSchemaResponses,
  getSchemaExplorationResponse,
  saveSchemaReflectionSession,
  createNewSession,
  calculatePrimarySchema,
  SchemaResonance,
  QuestionResponse,
  AIAnalysisResult,
  ChatMessage
} from '../../../services/schemaReflectionService';
import { schemas } from './schemaContent';
import SchemaIntro from './SchemaIntro';
import SchemaBrowser from './SchemaBrowser';
import SchemaDeepDive from './SchemaDeepDive';
import SchemaReflection from './SchemaReflection';
import SchemaQuestions from './SchemaQuestions';
import SchemaAnalysis from './SchemaAnalysis';
import SchemaChat from './SchemaChat';
import SchemaSummary from './SchemaSummary';

type Step = 'intro' | 'browse' | 'deep_dive' | 'questions' | 'analysis' | 'chat' | 'reflection' | 'summary';

interface SchemaReflectionWizardProps {
  onClose: () => void;
  userId: string;
}

export default function SchemaReflectionWizard({
  onClose,
  userId
}: SchemaReflectionWizardProps) {
  const [currentStep, setCurrentStep] = useState<Step>('intro');
  const [session, setSession] = useState<SchemaReflectionSession | null>(null);
  const [selectedSchemas, setSelectedSchemas] = useState<Map<string, number>>(new Map());
  const [currentSchemaIndex, setCurrentSchemaIndex] = useState(0);
  const [reflectionText, setReflectionText] = useState('');
  const [reflectionQuestions, setReflectionQuestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // New state for enhanced assessment (Phase 2)
  const [structuredQuestions, setStructuredQuestions] = useState<QuestionResponse[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Map<string, QuestionResponse>>(new Map());
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Initialize from storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('aura-schema-reflection-session');
    if (saved) {
      try {
        const savedSession = JSON.parse(saved) as SchemaReflectionSession;
        setSession(savedSession);
        // Reconstruct selected schemas map from session
        const schemaMap = new Map<string, number>();
        savedSession.explored_schemas.forEach(e => {
          schemaMap.set(e.schema_id, e.resonance_rating);
        });
        setSelectedSchemas(schemaMap);
        setReflectionText(savedSession.reflection_text);
        setReflectionQuestions(savedSession.reflection_prompts);

        // Restore enhanced assessment data if available
        if (savedSession.reflection_responses) {
          const responseMap = new Map<string, QuestionResponse>();
          savedSession.reflection_responses.forEach(r => {
            responseMap.set(r.questionId, r);
          });
          setResponses(responseMap);
        }
        if (savedSession.ai_analysis) {
          setAiAnalysis(savedSession.ai_analysis);
        }
        if (savedSession.chat_history) {
          setChatMessages(savedSession.chat_history);
        }
      } catch (error) {
        console.error('[SchemaReflectionWizard] Error loading saved session:', error);
        setSession(createNewSession());
      }
    } else {
      setSession(createNewSession());
    }
  }, []);

  // Save session to storage whenever it changes
  useEffect(() => {
    if (session) {
      try {
        localStorage.setItem('aura-schema-reflection-session', JSON.stringify(session));
      } catch (error) {
        console.error('[SchemaReflectionWizard] Error saving session:', error);
      }
    }
  }, [session]);

  // Auto-save structured questions when generated
  useEffect(() => {
    if (structuredQuestions.length > 0 && session) {
      try {
        const draft = {
          ...session,
          reflection_prompts: structuredQuestions.map(q => q.question)
        };
        localStorage.setItem('aura-schema-reflection-session', JSON.stringify(draft));
      } catch (error) {
        console.error('[SchemaReflectionWizard] Error saving questions:', error);
      }
    }
  }, [structuredQuestions]);

  // Auto-save responses with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (responses.size > 0 && session) {
        try {
          const draft = {
            ...session,
            reflection_responses: Array.from(responses.values())
          };
          localStorage.setItem('aura-schema-reflection-session', JSON.stringify(draft));
        } catch (error) {
          console.error('[SchemaReflectionWizard] Error saving responses:', error);
        }
      }
    }, 1000); // Debounce 1 second

    return () => clearTimeout(timer);
  }, [responses, session]);

  // Auto-save analysis when generated
  useEffect(() => {
    if (aiAnalysis && session) {
      try {
        const draft = {
          ...session,
          ai_analysis: aiAnalysis
        };
        localStorage.setItem('aura-schema-reflection-session', JSON.stringify(draft));
      } catch (error) {
        console.error('[SchemaReflectionWizard] Error saving analysis:', error);
      }
    }
  }, [aiAnalysis, session]);

  // Auto-save chat history when messages are added
  useEffect(() => {
    if (chatMessages.length > 0 && session) {
      try {
        const draft = {
          ...session,
          chat_history: chatMessages
        };
        localStorage.setItem('aura-schema-reflection-session', JSON.stringify(draft));
      } catch (error) {
        console.error('[SchemaReflectionWizard] Error saving chat history:', error);
      }
    }
  }, [chatMessages, session]);

  const handleSchemaToggle = (schema_id: string, selected: boolean) => {
    const newMap = new Map(selectedSchemas);
    if (selected && !newMap.has(schema_id)) {
      newMap.set(schema_id, 3); // Default rating: 3
    } else if (!selected && newMap.has(schema_id)) {
      newMap.delete(schema_id);
    }
    setSelectedSchemas(newMap);
  };

  const handleRating = (schema_id: string, rating: 1 | 2 | 3 | 4 | 5) => {
    const newMap = new Map(selectedSchemas);
    newMap.set(schema_id, rating);
    setSelectedSchemas(newMap);
  };

  const handleReflectionChange = (text: string) => {
    setReflectionText(text);
  };

  const handleResponseChange = (questionId: string, text: string) => {
    const newResponses = new Map(responses);
    const question = structuredQuestions.find(q => q.questionId === questionId);
    if (question) {
      newResponses.set(questionId, {
        ...question,
        response: text,
        timestamp: new Date().toISOString()
      });
    }
    setResponses(newResponses);
  };

  const handleSendChatMessage = async (message: string) => {
    if (!aiAnalysis) return;

    // Add user message to history
    const userMessage: ChatMessage = {
      role: 'user',
      text: message,
      timestamp: new Date().toISOString()
    };
    setChatMessages(prev => [...prev, userMessage]);
    setIsChatLoading(true);

    try {
      const schema = schemas.find(s => s.schema_id === session?.primary_schema);
      if (schema) {
        const response = await getSchemaExplorationResponse(
          [...chatMessages, userMessage],
          message,
          schema,
          aiAnalysis,
          Array.from(responses.values())
        );

        setChatMessages(prev => [...prev, {
          role: 'assistant',
          text: response.message,
          timestamp: new Date().toISOString()
        }]);
      }
    } catch (err) {
      console.error('[SchemaReflectionWizard] Chat error:', err);
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        text: 'I encountered an issue. Please try again.',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const getSelectedSchemasList = (): SchemaResonance[] => {
    return Array.from(selectedSchemas.entries()).map(([schema_id, rating]) => ({
      schema_id,
      resonance_rating: rating as 1 | 2 | 3 | 4 | 5
    }));
  };

  const handleNext = async () => {
    setError('');

    switch (currentStep) {
      case 'intro':
        setCurrentStep('browse');
        break;

      case 'browse':
        if (selectedSchemas.size === 0) {
          setError('Please select at least one schema to continue');
          return;
        }
        setCurrentStep('deep_dive');
        setCurrentSchemaIndex(0);
        break;

      case 'deep_dive':
        const selected = getSelectedSchemasList();
        if (currentSchemaIndex < selected.length - 1) {
          setCurrentSchemaIndex(currentSchemaIndex + 1);
        } else {
          // Move to questions with the primary schema
          const primarySchema = calculatePrimarySchema(selected);
          setSession(prev => prev ? { ...prev, explored_schemas: selected, primary_schema: primarySchema } : null);

          // Generate 18 structured questions
          setIsLoading(true);
          const schema = schemas.find(s => s.schema_id === primarySchema);
          if (schema) {
            const questions = await generateStructuredQuestions(
              schema.schema_id,
              schema.plain_name,
              schema.full_description,
              schema.common_origins,
              schema.example_manifestations
            );
            setStructuredQuestions(questions);
            setCurrentQuestionIndex(0);
            setResponses(new Map());
          }
          setIsLoading(false);
          setCurrentStep('questions');
        }
        break;

      case 'questions':
        // Validate all responses have at least 30 characters
        const allAnswered = structuredQuestions.every(q => {
          const response = responses.get(q.questionId);
          return response && response.response.trim().length >= 30;
        });

        if (!allAnswered) {
          setError('Please provide a response of at least 30 characters for each question.');
          return;
        }

        // Move to analysis
        setCurrentStep('analysis');
        setIsAnalyzing(true);

        try {
          const schema = schemas.find(s => s.schema_id === session?.primary_schema);
          const primaryRating = session?.explored_schemas.find(e => e.schema_id === session?.primary_schema)?.resonance_rating || 3;

          if (schema) {
            const analysis = await analyzeSchemaResponses(
              schema,
              Array.from(responses.values()),
              primaryRating
            );
            setAiAnalysis(analysis);
          }
        } catch (err) {
          console.error('[SchemaReflectionWizard] Analysis generation error:', err);
          setError('Failed to generate analysis. Please try again.');
        } finally {
          setIsAnalyzing(false);
        }
        break;

      case 'analysis':
        // Initialize chat with a greeting
        if (aiAnalysis) {
          const schema = schemas.find(s => s.schema_id === session?.primary_schema);
          const greeting: ChatMessage = {
            role: 'assistant',
            text: `I've analyzed your responses about ${schema?.plain_name || 'this pattern'}. The key themes that emerged are: ${aiAnalysis.key_themes.slice(0, 2).join(', ')}. What would you like to explore first?`,
            timestamp: new Date().toISOString()
          };
          setChatMessages([greeting]);
          setCurrentStep('chat');
        }
        break;

      case 'chat':
        // Move to summary and save
        if (!session) break;

        const finalSession: SchemaReflectionSession = {
          ...session,
          explored_schemas: getSelectedSchemasList(),
          primary_schema: calculatePrimarySchema(getSelectedSchemasList()),
          reflection_prompts: structuredQuestions.map(q => q.question),
          reflection_responses: Array.from(responses.values()),
          ai_analysis: aiAnalysis || undefined,
          chat_history: chatMessages,
          reflection_text: '', // Keep for backward compatibility
          completed: true
        };

        setIsLoading(true);
        try {
          const success = await saveSchemaReflectionSession(finalSession, userId);
          setIsLoading(false);

          if (success) {
            setSession(finalSession);
            setCurrentStep('summary');
          } else {
            setError('Failed to save session. Please try again.');
          }
        } catch (err) {
          console.error('[SchemaReflectionWizard] Save error:', err);
          setError('Failed to save session. Please try again.');
          setIsLoading(false);
        }
        break;

      case 'summary':
        // Clear storage and close
        localStorage.removeItem('aura-schema-reflection-session');
        onClose();
        break;

      case 'reflection':
        // Legacy support: if someone is on reflection step, go to summary
        if (!session) break;
        const legacySession: SchemaReflectionSession = {
          ...session,
          explored_schemas: getSelectedSchemasList(),
          primary_schema: calculatePrimarySchema(getSelectedSchemasList()),
          reflection_prompts: reflectionQuestions,
          reflection_text: reflectionText,
          completed: true
        };

        setIsLoading(true);
        const success = await saveSchemaReflectionSession(legacySession, userId);
        setIsLoading(false);

        if (success) {
          setSession(legacySession);
          setCurrentStep('summary');
        } else {
          setError('Failed to save reflection. Please try again.');
        }
        break;
    }
  };

  const handleBack = () => {
    switch (currentStep) {
      case 'browse':
        setCurrentStep('intro');
        break;
      case 'deep_dive':
        if (currentSchemaIndex > 0) {
          setCurrentSchemaIndex(currentSchemaIndex - 1);
        } else {
          setCurrentStep('browse');
        }
        break;
      case 'questions':
        if (currentQuestionIndex > 0) {
          setCurrentQuestionIndex(currentQuestionIndex - 1);
        } else {
          setCurrentStep('deep_dive');
          setCurrentSchemaIndex(getSelectedSchemasList().length - 1);
        }
        break;
      case 'analysis':
        setCurrentStep('questions');
        setCurrentQuestionIndex(structuredQuestions.length - 1);
        break;
      case 'chat':
        setCurrentStep('analysis');
        break;
      case 'summary':
        setCurrentStep('chat');
        break;
      case 'reflection':
        // Legacy: back from reflection goes to deep_dive
        setCurrentStep('deep_dive');
        setCurrentSchemaIndex(getSelectedSchemasList().length - 1);
        break;
    }
  };

  const getStepNumber = (): number => {
    const steps: Step[] = ['intro', 'browse', 'deep_dive', 'questions', 'analysis', 'chat', 'summary'];
    const index = steps.indexOf(currentStep);
    if (currentStep === 'questions') {
      // Progress through questions is sub-steps of step 4
      return 4;
    }
    return index >= 0 ? index + 1 : 1;
  };

  const getTotalSteps = (): number => 7;

  const getNextButtonText = (): string => {
    if (currentStep === 'intro') return 'Begin Exploration';
    if (currentStep === 'browse') return `Continue with ${selectedSchemas.size}`;
    if (currentStep === 'deep_dive') {
      const selected = getSelectedSchemasList();
      return currentSchemaIndex < selected.length - 1 ? 'Next Schema' : 'Continue to Questions';
    }
    if (currentStep === 'questions') {
      return currentQuestionIndex < structuredQuestions.length - 1 ? 'Next Question' : 'Analyze Responses';
    }
    if (currentStep === 'analysis') return isAnalyzing ? 'Analyzing...' : 'Continue to Chat';
    if (currentStep === 'chat') return 'Save & Complete';
    if (currentStep === 'reflection') return 'Save & Complete';
    return 'Finish';
  };

  return (
    <WizardFrame
      title="Schema Reflection"
      currentStep={getStepNumber()}
      totalSteps={getTotalSteps()}
      isLoading={isLoading}
      showBackButton={currentStep !== 'intro'}
      nextButtonText={getNextButtonText()}
      onClose={onClose}
      onBack={handleBack}
      onNext={handleNext}
      accentColor="amber"
      headerSlot={
        currentStep === 'intro' && (
          <div className="bg-amber-950/30 border border-amber-900/50 rounded-lg p-4">
            <p className="text-sm text-amber-100">
              This wizard explores emotional patterns called schemas—blueprints formed in childhood that shape how we relate to ourselves and others. This is for reflection only, not diagnosis.
            </p>
          </div>
        )
      }
    >
      {error && (
        <div className="mb-6 p-4 bg-red-950/30 border border-red-900 rounded-lg">
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      {currentStep === 'intro' && <SchemaIntro />}

      {currentStep === 'browse' && (
        <SchemaBrowser
          schemas={schemas}
          selectedSchemas={selectedSchemas}
          onToggle={handleSchemaToggle}
        />
      )}

      {currentStep === 'deep_dive' && (
        <SchemaDeepDive
          schemas={schemas}
          selectedSchemas={getSelectedSchemasList()}
          currentIndex={currentSchemaIndex}
          onRating={handleRating}
        />
      )}

      {currentStep === 'questions' && session && (() => {
        const schema = schemas.find(s => s.schema_id === session.primary_schema);
        if (!schema) return null;
        return (
          <SchemaQuestions
            schema={schema}
            questions={structuredQuestions}
            currentIndex={currentQuestionIndex}
            onResponseChange={handleResponseChange}
            onNext={() => {
              if (currentQuestionIndex < structuredQuestions.length - 1) {
                setCurrentQuestionIndex(currentQuestionIndex + 1);
              } else {
                handleNext();
              }
            }}
            onBack={() => {
              if (currentQuestionIndex > 0) {
                setCurrentQuestionIndex(currentQuestionIndex - 1);
              }
            }}
          />
        );
      })()}

      {currentStep === 'analysis' && session && (() => {
        const schema = schemas.find(s => s.schema_id === session.primary_schema);
        if (!schema) return null;
        return (
          <SchemaAnalysis
            schema={schema}
            analysis={aiAnalysis || {
              key_themes: [],
              severity_assessment: '',
              protective_strategies: [],
              comparison_to_typical: '',
              personalized_recommendations: [],
              raw_analysis: '',
              generated_at: new Date().toISOString()
            }}
            isLoading={isAnalyzing}
          />
        );
      })()}

      {currentStep === 'chat' && session && (() => {
        const schema = schemas.find(s => s.schema_id === session.primary_schema);
        if (!schema) return null;
        return (
          <SchemaChat
            schema={schema}
            analysis={aiAnalysis || {
              key_themes: [],
              severity_assessment: '',
              protective_strategies: [],
              comparison_to_typical: '',
              personalized_recommendations: [],
              raw_analysis: '',
              generated_at: new Date().toISOString()
            }}
            messages={chatMessages}
            onSendMessage={handleSendChatMessage}
            isLoading={isChatLoading}
          />
        );
      })()}

      {currentStep === 'reflection' && session && (() => {
        const schema = schemas.find(s => s.schema_id === session.primary_schema);
        if (!schema) return null;
        return (
          <SchemaReflection
            schema={schema}
            questions={reflectionQuestions}
            reflectionText={reflectionText}
            onReflectionChange={handleReflectionChange}
          />
        );
      })()}

      {currentStep === 'summary' && session && (
        <SchemaSummary
          session={session}
          schemas={schemas}
          onClose={onClose}
        />
      )}
    </WizardFrame>
  );
}
