/**
 * Schema Reflection Wizard
 * Main component: 5-step guided exploration of emotional schemas
 */

import React, { useState, useEffect } from 'react';
import { WizardFrame } from '../../shared/WizardFrame';
import {
  SchemaReflectionSession,
  generateReflectionQuestions,
  saveSchemaReflectionSession,
  createNewSession,
  calculatePrimarySchema,
  SchemaResonance
} from '../../../services/schemaReflectionService';
import { schemas } from './schemaContent';
import SchemaIntro from './SchemaIntro';
import SchemaBrowser from './SchemaBrowser';
import SchemaDeepDive from './SchemaDeepDive';
import SchemaReflection from './SchemaReflection';
import SchemaSummary from './SchemaSummary';

type Step = 'intro' | 'browse' | 'deep_dive' | 'reflection' | 'summary';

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
          // Move to reflection with the primary schema
          const primarySchema = calculatePrimarySchema(selected);
          setSession(prev => prev ? { ...prev, explored_schemas: selected, primary_schema: primarySchema } : null);

          // Generate reflection questions
          setIsLoading(true);
          const schema = schemas.find(s => s.schema_id === primarySchema);
          if (schema) {
            const questions = await generateReflectionQuestions(
              schema.schema_id,
              schema.plain_name,
              schema.full_description
            );
            setReflectionQuestions(questions);
          }
          setIsLoading(false);
          setCurrentStep('reflection');
        }
        break;

      case 'reflection':
        if (!session) break;
        const finalSession: SchemaReflectionSession = {
          ...session,
          explored_schemas: getSelectedSchemasList(),
          primary_schema: calculatePrimarySchema(getSelectedSchemasList()),
          reflection_prompts: reflectionQuestions,
          reflection_text: reflectionText,
          completed: true
        };

        setIsLoading(true);
        const success = await saveSchemaReflectionSession(finalSession, userId);
        setIsLoading(false);

        if (success) {
          setSession(finalSession);
          setCurrentStep('summary');
        } else {
          setError('Failed to save reflection. Please try again.');
        }
        break;

      case 'summary':
        // Clear storage and close
        localStorage.removeItem('aura-schema-reflection-session');
        onClose();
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
      case 'reflection':
        setCurrentStep('deep_dive');
        setCurrentSchemaIndex(getSelectedSchemasList().length - 1);
        break;
      case 'summary':
        setCurrentStep('reflection');
        break;
    }
  };

  const getStepNumber = (): number => {
    const steps: Step[] = ['intro', 'browse', 'deep_dive', 'reflection', 'summary'];
    return steps.indexOf(currentStep) + 1;
  };

  const getTotalSteps = (): number => 5;

  // For deep_dive step, count the selected schemas in progress
  const getDeepDiveStepNumber = (): number => {
    if (currentStep !== 'deep_dive') return getStepNumber();
    return 3; // Deep dive is always step 3
  };

  const getNextButtonText = (): string => {
    if (currentStep === 'intro') return 'Begin Exploration';
    if (currentStep === 'browse') return `Continue with ${selectedSchemas.size}`;
    if (currentStep === 'deep_dive') {
      const selected = getSelectedSchemasList();
      return currentSchemaIndex < selected.length - 1 ? 'Next Schema' : 'Continue to Reflection';
    }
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
