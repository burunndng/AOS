import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SectionDivider } from '../shared/SectionDivider.tsx';
import { IntegralBodyPlan, PlanHistoryEntry, WorkoutProgram } from '../../types.ts';
import { formatIntegralBodyPlanAsText, formatWorkoutProgramAsText, downloadAsFile } from '../../services/planExportUtils.ts';
import { getIconComponent } from '../../.claude/lib/iconMap.ts';

interface BodyToolsTabProps {
  setActiveWizard: (wizardName: string | null, linkedInsightId?: string) => void;
  integralBodyPlans?: IntegralBodyPlan[];
  workoutPrograms?: WorkoutProgram[];
  planHistory?: PlanHistoryEntry[];
  onLogPlanFeedback?: (
    planId: string,
    dayDate: string,
    dayName: string,
    feedback: {
      completedWorkout: boolean;
      completedYinPractices: string[];
      intensityFelt: number;
      energyLevel: number;
      blockers?: string;
      notes?: string;
    }
  ) => void;
  getPlanProgress?: (planId: string) => PlanHistoryEntry | null;
  onUpdatePlanStatus?: (planId: string, status: 'active' | 'completed' | 'abandoned') => void;
}

const BodyToolCard = ({ icon, title, description, onStart }: { icon: React.ReactNode; title: string; description: string; onStart: () => void }) => (
  <div className="group relative bg-slate-900/60 border border-emerald-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-emerald-400/60 hover:shadow-lg hover:shadow-emerald-500/10">
    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <div className="relative z-10">
      <div className="flex items-center gap-4 mb-3">
        {icon}
        <h2 className="text-2xl font-bold tracking-tight text-slate-100">{title}</h2>
      </div>
      <p className="text-slate-300 mb-5 flex-grow">{description}</p>
      <button onClick={onStart} className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-sm self-start shadow-md hover:shadow-emerald-500/25">
        Start New Session
      </button>
    </div>
  </div>
);

const OrganicWavePattern = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="body-wave-pattern" x="0" y="0" width="200" height="100" patternUnits="userSpaceOnUse">
        <path
          d="M0 50 Q25 30, 50 50 T100 50 T150 50 T200 50"
          fill="none"
          stroke="rgba(16, 185, 129, 0.08)"
          strokeWidth="1"
        />
        <path
          d="M0 60 Q25 40, 50 60 T100 60 T150 60 T200 60"
          fill="none"
          stroke="rgba(20, 184, 166, 0.06)"
          strokeWidth="0.8"
        />
        <path
          d="M0 40 Q25 20, 50 40 T100 40 T150 40 T200 40"
          fill="none"
          stroke="rgba(16, 185, 129, 0.05)"
          strokeWidth="0.6"
        />
      </pattern>
      <linearGradient id="body-glow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(16, 185, 129, 0.06)" />
        <stop offset="50%" stopColor="rgba(20, 184, 166, 0.04)" />
        <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#body-wave-pattern)" />
    <rect width="100%" height="100%" fill="url(#body-glow)" />
  </svg>
);

export default function BodyToolsTab({
  setActiveWizard,
  integralBodyPlans = [],
  workoutPrograms = []
}: BodyToolsTabProps) {
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [expandedWorkout, setExpandedWorkout] = useState<string | null>(null);

  return (
    <div className="relative min-h-[100dvh]">
      {/* Background Pattern Layer */}
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        <OrganicWavePattern />
      </div>

      {/* Ambient Glow Effects */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 space-y-6 sm:space-y-8 p-1 pb-32 lg:pb-8">
        <header className="relative">
          <div className="absolute -left-2 top-0 w-1 h-full bg-gradient-to-b from-emerald-400 via-emerald-500 to-teal-600 rounded-full" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-mono bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-400 bg-clip-text text-transparent tracking-tighter pl-4">Body Tools</h1>
          <p className="text-slate-300 mt-2 pl-4">Wizards and guided experiences for physical and energetic cultivation.</p>
        </header>

        <SectionDivider />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BodyToolCard
            icon={React.createElement(getIconComponent('NeuroVortex') || getIconComponent('VesselFrame') || 'div', { size: 28, className: 'text-teal-400' })}
            title="Nervous System State Check-In"
            description="Before cognitive or shadow work — locate your polyvagal state (Ventral/Sympathetic/Dorsal) and return to nervous system safety through somatic co-regulation and state-appropriate interventions."
            onStart={() => setActiveWizard('polyvagal-trainer')}
          />
          <BodyToolCard
            icon={React.createElement(getIconComponent('VesselFrame') || 'div', { size: 28, className: 'text-emerald-400' })}
            title="Integral Body Architect"
            description="Synthesize a 7-day plan that balances Yang programming (training, sleep, nutrition) with Yin cultivation (Qigong, breathing, subtle body work)."
            onStart={() => setActiveWizard('integral-body-architect')}
          />
          <BodyToolCard
            icon={React.createElement(getIconComponent('PulseMatrix') || 'div', { size: 28, className: 'text-teal-400' })}
            title="Dynamic Workout Architect"
            description="Generate personalized, adaptive workout programs tailored to your goals, equipment, experience level, and somatic awareness."
            onStart={() => setActiveWizard('dynamic-workout-architect')}
          />
          <BodyToolCard
            icon={React.createElement(getIconComponent('SenseMandala') || 'div', { size: 28, className: 'text-emerald-400' })}
            title="Somatic Practice Generator"
            description="Generate precise, spatially-aware guided practices like Qigong or Somatic Movement using an AI trained on human movement."
            onStart={() => setActiveWizard('somatic')}
          />
          <BodyToolCard
            icon={React.createElement(getIconComponent('Aegis') || 'div', { size: 28, className: 'text-teal-400' })}
            title="Bioenergetics & Breathing"
            description="Explore Reichian-Lowenian bioenergetics practices: grounding, chest opening, pelvic release, and nervous system discharge techniques."
            onStart={() => setActiveWizard('bioenergetics')}
          />
          <BodyToolCard
            icon={React.createElement(getIconComponent('RosaCrucis') || 'div', { size: 28, className: 'text-rose-400' })}
            title="Scarlett"
            description="Expert guidance on sexual health, desire, pleasure, and embodiment (18+ only). Private conversations with Dr. Vex."
            onStart={() => setActiveWizard('sexology-coach')}
          />
          <BodyToolCard
            icon={React.createElement(getIconComponent('SomaticPillar') || getIconComponent('SenseMandala') || 'div', { size: 28, className: 'text-emerald-400' })}
            title="Interoception Training"
            description="Develop sensitivity to internal body signals and somatic wisdom through guided interoceptive awareness practices."
            onStart={() => setActiveWizard('interoception')}
          />
          <BodyToolCard
            icon={React.createElement(getIconComponent('CircadianWave') || getIconComponent('PulseMatrix') || 'div', { size: 28, className: 'text-teal-400' })}
            title="Chronobiology Protocol"
            description="Map your biological rhythms over 3–5 days, identify peak energy windows, and redesign your weekly schedule for optimal alignment."
            onStart={() => setActiveWizard('chronobiology')}
          />
        </div>

        {/* Saved Reports Section */}
        {(integralBodyPlans.length > 0 || workoutPrograms.length > 0) && (
          <>
            <SectionDivider />
            <section className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-100">Your Saved Reports</h2>

              {/* Integral Body Plans */}
              {integralBodyPlans.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-slate-200 flex items-center gap-2">
                    {React.createElement(getIconComponent('VesselFrame') || 'div', { size: 20, className: 'text-emerald-400' })}
                    Integral Body Plans ({integralBodyPlans.length})
                  </h3>
                  <div className="space-y-3">
                    {integralBodyPlans.map((plan) => (
                      <PlanReportCard
                        key={plan.id}
                        plan={plan}
                        isExpanded={expandedPlan === plan.id}
                        onToggle={() => setExpandedPlan(expandedPlan === plan.id ? null : plan.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Workout Programs */}
              {workoutPrograms.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-slate-200 flex items-center gap-2">
                    {React.createElement(getIconComponent('PulseMatrix') || 'div', { size: 20, className: 'text-teal-400' })}
                    Workout Programs ({workoutPrograms.length})
                  </h3>
                  <div className="space-y-3">
                    {workoutPrograms.map((program) => (
                      <WorkoutReportCard
                        key={program.id}
                        program={program}
                        isExpanded={expandedWorkout === program.id}
                        onToggle={() => setExpandedWorkout(expandedWorkout === program.id ? null : program.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        <SectionDivider />

        <section className="space-y-4 py-8">
          <img
            src="https://files.catbox.moe/atn6iy.png"
            alt="Body Integration Map"
            className="w-full rounded-lg shadow-lg border border-emerald-500/20"
          />
        </section>
      </div>
    </div>
  );
}

// Plan Report Card Component
function PlanReportCard({
  plan,
  isExpanded,
  onToggle
}: {
  plan: IntegralBodyPlan;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="bg-slate-900/60 border border-emerald-500/30 rounded-lg overflow-hidden transition-all duration-300 hover:border-emerald-400/50">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-start justify-between hover:bg-emerald-500/5 transition text-left"
      >
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            {React.createElement(getIconComponent('Chronolith') || 'div', { size: 18, className: 'text-emerald-400' })}
            <h4 className="text-lg font-semibold text-slate-100">{plan.goalStatement}</h4>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-slate-300">
            <span>📅 Week of {new Date(plan.weekStartDate).toLocaleDateString()}</span>
            <span>🏋️ {plan.dailyTargets.workoutDays}x workouts</span>
            <span>🧘 {plan.dailyTargets.yinPracticeMinutes}min Yin daily</span>
            <span>💪 {plan.dailyTargets.proteinGrams}g protein target</span>
          </div>
        </div>
        {isExpanded ? <ChevronUp size={20} className="text-emerald-400" /> : <ChevronDown size={20} className="text-slate-300" />}
      </button>

      {isExpanded && (
        <div className="border-t border-emerald-500/20 p-4 bg-slate-950/30 space-y-4">
          {/* Export Buttons */}
          <div className="flex flex-wrap gap-2 pb-4 border-b border-emerald-500/20">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const textContent = formatIntegralBodyPlanAsText(plan);
                downloadAsFile(textContent, `Integral-Body-Plan-${new Date().toISOString().split('T')[0]}`, 'txt');
              }}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-emerald-500/30 rounded-md font-medium transition-colors text-sm"
            >
              {React.createElement(getIconComponent('EngramArchive') || 'div', { size: 16, className: 'text-emerald-400' })}
              Download as TXT
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                const textContent = formatIntegralBodyPlanAsText(plan);
                downloadAsFile(textContent, `Integral-Body-Plan-${new Date().toISOString().split('T')[0]}`, 'pdf');
              }}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-emerald-500/30 rounded-md font-medium transition-colors text-sm"
            >
              {React.createElement(getIconComponent('VectorGate') || 'div', { size: 16, className: 'text-emerald-400' })}
              Download as PDF
            </button>
          </div>

          <div>
            <h5 className="font-semibold text-slate-200 mb-2">Week Summary</h5>
            <p className="text-slate-300 text-sm">{plan.weekSummary}</p>
          </div>

          <div>
            <h5 className="font-semibold text-slate-200 mb-2">Daily Schedule</h5>
            <div className="space-y-2">
              {plan.days.map((day, idx) => (
                <div key={idx} className="bg-slate-900/50 border border-emerald-500/20 rounded p-3">
                  <h6 className="font-medium text-slate-100 mb-1">{day.dayName}</h6>
                  <p className="text-xs text-slate-300">{day.summary}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {day.workout && (
                      <span className="bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded border border-emerald-500/30">
                        💪 {day.workout.name}
                      </span>
                    )}
                    {day.yinPractices.map((practice, pIdx) => (
                      <span key={pIdx} className="bg-teal-500/20 text-teal-300 px-2 py-1 rounded border border-teal-500/30">
                        🧘 {practice.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {plan.shoppingList && plan.shoppingList.length > 0 && (
            <div>
              <h5 className="font-semibold text-slate-200 mb-2">Shopping List</h5>
              <div className="bg-slate-900/50 border border-emerald-500/20 rounded p-3">
                <ul className="text-sm text-slate-300 space-y-1">
                  {plan.shoppingList.slice(0, 5).map((item, idx) => (
                    <li key={idx}>• {item}</li>
                  ))}
                  {plan.shoppingList.length > 5 && (
                    <li className="text-slate-500">... and {plan.shoppingList.length - 5} more items</li>
                  )}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Workout Report Card Component
function WorkoutReportCard({
  program,
  isExpanded,
  onToggle
}: {
  program: WorkoutProgram;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="bg-slate-900/60 border border-teal-500/30 rounded-lg overflow-hidden transition-all duration-300 hover:border-teal-400/50">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-start justify-between hover:bg-teal-500/5 transition text-left"
      >
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            {React.createElement(getIconComponent('PulseMatrix') || 'div', { size: 18, className: 'text-teal-400' })}
            <h4 className="text-lg font-semibold text-slate-100">{program.title}</h4>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-slate-300">
            <span>📅 {new Date(program.date).toLocaleDateString()}</span>
            <span>💪 {program.workouts.length} workout{program.workouts.length > 1 ? 's' : ''}</span>
          </div>
        </div>
        {isExpanded ? <ChevronUp size={20} className="text-teal-400" /> : <ChevronDown size={20} className="text-slate-300" />}
      </button>

      {isExpanded && (
        <div className="border-t border-teal-500/20 p-4 bg-slate-950/30 space-y-4">
          {/* Export Buttons */}
          <div className="flex flex-wrap gap-2 pb-4 border-b border-teal-500/20">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const textContent = formatWorkoutProgramAsText(program);
                downloadAsFile(textContent, `Dynamic-Workout-${new Date().toISOString().split('T')[0]}`, 'txt');
              }}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-teal-500/30 rounded-md font-medium transition-colors text-sm"
            >
              {React.createElement(getIconComponent('EngramArchive') || 'div', { size: 16, className: 'text-teal-400' })}
              Download as TXT
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                const textContent = formatWorkoutProgramAsText(program);
                downloadAsFile(textContent, `Dynamic-Workout-${new Date().toISOString().split('T')[0]}`, 'pdf');
              }}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-teal-500/30 rounded-md font-medium transition-colors text-sm"
            >
              {React.createElement(getIconComponent('VectorGate') || 'div', { size: 16, className: 'text-teal-400' })}
              Download as PDF
            </button>
          </div>

          <div>
            <h5 className="font-semibold text-slate-200 mb-2">Program Summary</h5>
            <p className="text-slate-300 text-sm">{program.summary}</p>
          </div>

          {program.personalizationNotes && (
            <div>
              <h5 className="font-semibold text-slate-200 mb-2">Personalization Notes</h5>
              <p className="text-slate-300 text-sm">{program.personalizationNotes}</p>
            </div>
          )}

          <div>
            <h5 className="font-semibold text-slate-200 mb-2">Workouts</h5>
            <div className="space-y-2">
              {program.workouts.map((workout, idx) => (
                <div key={idx} className="bg-slate-900/50 border border-teal-500/20 rounded p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <h6 className="font-medium text-slate-100">{workout.name}</h6>
                    <span className={`text-xs px-2 py-0.5 rounded border ${workout.intensity === 'light' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                        workout.intensity === 'moderate' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                          'bg-red-500/20 text-red-300 border-red-500/30'
                      }`}>
                      {workout.intensity}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300 space-y-1">
                    <p>⏱️ {workout.duration}min • 🎯 {workout.muscleGroupsFocused.join(', ')}</p>
                    <p>📝 {workout.exercises.length} exercises</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {program.progressionRecommendations && program.progressionRecommendations.length > 0 && (
            <div>
              <h5 className="font-semibold text-slate-200 mb-2">Progression Tips</h5>
              <div className="bg-slate-900/50 border border-teal-500/20 rounded p-3">
                <ul className="text-sm text-slate-300 space-y-1">
                  {program.progressionRecommendations.map((rec, idx) => (
                    <li key={idx}>→ {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
