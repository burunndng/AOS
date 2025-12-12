import React from 'react';
import { HeroSection } from './integralTheory/HeroSection';
import { LevelsSection } from './integralTheory/LevelsSection';
import { LinesSection } from './integralTheory/LinesSection';
import { StatesSection } from './integralTheory/StatesSection';
import { TypesShadowSection } from './integralTheory/TypesShadowSection';
import { SynthesisSection } from './integralTheory/SynthesisSection';

const integralData = {
  hero: {
    title: "You Are Here. But Where is 'Here'?",
    subtitle: "The Integral Operating System (IOS)",
    body: "Most growth systems focus on just one slice of the pie—like just psychology, or just fitness. Integral Theory is a 'Theory of Everything' for self-development. It ensures you cross-train Body, Mind, Spirit, and Shadow so nothing gets left behind."
  },
  levels: {
    title: "Growing Up",
    concept: "Levels of Consciousness",
    description: "Just as an atom becomes a molecule, then a cell, human consciousness grows in stages. We don't lose the previous stages; we add to them.",
    stages: [
      { color: "bg-red-500", label: "Red", title: "Egocentric", desc: "Power & Vitality. Focus: 'I want it now.'", superpower: "Courage", trap: "Impulsiveness" },
      { color: "bg-blue-600", label: "Blue", title: "Absolutistic", desc: "Order & Truth. Focus: 'Do the right thing.'", superpower: "Discipline", trap: "Rigidity" },
      { color: "bg-orange-500", label: "Orange", title: "Rational", desc: "Science & Success. Focus: 'Win the game.'", superpower: "Innovation", trap: "Greed" },
      { color: "bg-green-500", label: "Green", title: "Pluralistic", desc: "Harmony & Connection. Focus: 'Include everyone.'", superpower: "Compassion", trap: "Indecision" },
      { color: "bg-yellow-400", label: "Yellow", title: "Integral", desc: "Systemic. Focus: 'Learn to be.'", superpower: "Flow", trap: "Over-complexity" },
      { color: "bg-teal-400", label: "Turquoise", title: "Holistic", desc: "Global. Focus: 'Heal the whole.'", superpower: "Wholeness", trap: "Dissociation" }
    ],
    callout: {
      title: "The Pre/Trans Fallacy",
      text: "Don't confuse 'Childish' (Pre-Rational) with 'Spiritual' (Trans-Rational). Both disregard rules, but one does it because they can't follow them, the other because they have outgrown them."
    }
  },
  lines: {
    title: "The Myth of 'The Smart Person'",
    concept: "Lines of Development",
    description: "Growth is rarely a straight line. It is normal to be highly advanced in one area while lagging behind in another.",
    axes: [
      { label: "Cognitive", desc: "What you know & understand." },
      { label: "Emotional", desc: "What you feel & how you react." },
      { label: "Moral", desc: "What you consider 'right'." },
      { label: "Interpersonal", desc: "How you relate to others." },
      { label: "Spiritual", desc: "Your ultimate concern." }
    ],
    caption: "A jagged shape isn't broken—it's your map. Focus on the dips, not the peaks."
  },
  states: {
    title: "Waking Up",
    concept: "States of Consciousness",
    description: "A 'Stage' is where you live; a 'State' is where you visit. The goal is to turn States into Traits.",
    cards: [
      { title: "Gross", subtitle: "Waking State", text: "Physical reality, logic, doing mode." },
      { title: "Subtle", subtitle: "Dreaming State", text: "Creativity, visualization, feeling mode." },
      { title: "Causal", subtitle: "Deep Sleep", text: "Formlessness, pure silence, being mode." },
      { title: "Witness", subtitle: "Non-Dual", text: "The awareness that watches all three." }
    ]
  },
  typesShadow: {
    title: "Cleaning Up",
    concept: "Types & Shadow",
    types: {
      agency: "I am asserting my freedom to follow my path.",
      communion: "I am seeking connection to support the whole.",
      lesson: "Neither is better. They are just different lenses."
    },
    shadow: {
      intro: "You cannot grow past what you repress. Shadow work is re-owning the parts of yourself you've pushed away.",
      process: [
        { step: "1. FACE IT", desc: "Describe the problem as 'It' (3rd Person)." },
        { step: "2. TALK TO IT", desc: "Dialogue with 'You' (2nd Person)." },
        { step: "3. BE IT", desc: "Re-own it as 'I' (1st Person)." }
      ]
    }
  },
  synthesis: {
    title: "Putting It All Together",
    concept: "The 4 Core Modules",
    intro: "To evolve, we engage in Integral Cross-Training. If you leave one module out, the table wobbles.",
    grid: [
      { title: "BODY", subtitle: "Physical", text: "Weights, Yoga, Diet, Sleep.", micro: "Do 10 Squats." },
      { title: "MIND", subtitle: "Cognitive", text: "Reading, Debate, Perspective-taking.", micro: "Read 1 page." },
      { title: "SPIRIT", subtitle: "States", text: "Meditation, Prayer, Silence.", micro: "3 conscious breaths." },
      { title: "SHADOW", subtitle: "Psychological", text: "Therapy, Journaling, 3-2-1.", micro: "Name one irritation." }
    ],
    cta: "Build My Routine"
  }
};

interface IntegralTheoryProps {
  onNavigateToBrowse?: () => void;
}

export default function IntegralTheory({ onNavigateToBrowse }: IntegralTheoryProps) {
  return (
    <div className="w-full bg-slate-950 text-slate-100 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-24">
        <HeroSection data={integralData.hero} />
        <LevelsSection data={integralData.levels} />
        <LinesSection data={integralData.lines} />
        <StatesSection data={integralData.states} />
        <TypesShadowSection data={integralData.typesShadow} />
        <SynthesisSection data={integralData.synthesis} onBuildRoutine={onNavigateToBrowse} />
      </div>
    </div>
  );
}
