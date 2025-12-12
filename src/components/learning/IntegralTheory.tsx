import React from 'react';
import { HeroSection } from './integralTheory/HeroSection';
import { LevelsSection } from './integralTheory/LevelsSection';
import { LinesSection } from './integralTheory/LinesSection';
import { StatesSection } from './integralTheory/StatesSection';
import { TypesShadowSection } from './integralTheory/TypesShadowSection';
import { SynthesisSection } from './integralTheory/SynthesisSection';

const integralData = {
  hero: {
    title: "You Can't See the Glasses You're Wearing",
    subtitle: "The Integral Operating System",
    body: "You can't fix your relationship problems by doing more push-ups. (Well, you could try.) Integral Theory is the map that shows which territories you've been ignoring—and why that matters.",
    koan: "What's the shape of the box you don't know you're thinking inside?"
  },
  levels: {
    title: "Altitude",
    concept: "Levels of Consciousness",
    description: "The you at 7 couldn't imagine the you at 17. The you right now can't imagine who you'll become next. Consciousness doesn't just expand—it restructures.",
    stages: [
      {
        color: "bg-red-500",
        label: "Red",
        title: "Power",
        desc: "I want it. I take it. Now.",
        superpower: "Raw aliveness. Zero hesitation.",
        trap: "Burning bridges. Burning out.",
        realLife: "The founder who bulldozes feedback. The toddler having a meltdown. The part of you that just wants to scream.",
        shadow: "You might despise 'weak' people—because you've disowned your own vulnerability."
      },
      {
        color: "bg-blue-600",
        label: "Blue",
        title: "Order",
        desc: "There's a right way. Follow it.",
        superpower: "Discipline. Sacred duty. Clear conscience.",
        trap: "Rigidity. Dogma. 'My way or hell.'",
        realLife: "The military officer. The fundamentalist. The part of you that needs rules to feel safe.",
        shadow: "You might judge 'sinners'—while secretly envying their freedom."
      },
      {
        color: "bg-orange-500",
        label: "Orange",
        title: "Achievement",
        desc: "The game is winnable. I can win it.",
        superpower: "Innovation. Meritocracy. Scientific truth.",
        trap: "Greed. Burnout. Contempt for the 'lazy.'",
        realLife: "The Silicon Valley entrepreneur. The rationalist blogger. The part of you tracking metrics.",
        shadow: "You might dismiss meditation as 'unproductive'—because you're afraid to stop performing."
      },
      {
        color: "bg-green-500",
        label: "Green",
        title: "Belonging",
        desc: "Everyone's voice matters. Include all.",
        superpower: "Empathy. Equality. Healing communities.",
        trap: "Analysis paralysis. Toxic tolerance.",
        realLife: "The activist. The therapist. The part of you that can't say no.",
        shadow: "You might rage at 'the system'—while avoiding your own inner hierarchy."
      },
      {
        color: "bg-yellow-400",
        label: "Yellow",
        title: "Integration",
        desc: "Every stage is partial. Let's dance.",
        superpower: "Systems thinking. Paradox fluency.",
        trap: "Over-complexity. Detached abstraction.",
        realLife: "The metamodern theorist. The integral coach. The part of you reading this and nodding.",
        shadow: "You might feel subtle superiority—forgetting you still have an ego."
      },
      {
        color: "bg-teal-400",
        label: "Turquoise",
        title: "Holistic",
        desc: "Everything arises together. Heal the whole.",
        superpower: "Global care. Planetary consciousness.",
        trap: "Dissociation from the messiness of form.",
        realLife: "The systems mystic. The earth shaman. The part of you that feels everything connected.",
        shadow: "You might bypass practical needs—calling it 'transcendence.'"
      }
    ],
    callout: {
      title: "The Pre/Trans Trap",
      text: "A toddler and a sage both reject rules. One hasn't learned them. The other has outgrown them. Don't confuse the two—especially in yourself."
    }
  },
  lines: {
    title: "Your Developmental Fingerprint",
    concept: "Lines of Development",
    description: "The brilliant quantum physicist who can't process their feelings. The emotionally intelligent therapist who avoids complex ideas. You. Growth is jagged. That's the point.",
    axes: [
      { label: "Cognitive", desc: "How complex can you think?", example: "From concrete thinking to paradox fluency" },
      { label: "Emotional", desc: "How do you feel your feelings?", example: "From reactive to responsive to witnessing" },
      { label: "Moral", desc: "Who counts in your circle of care?", example: "From me to my tribe to all beings" },
      { label: "Interpersonal", desc: "How do you relate?", example: "From transactional to empathic to integral" },
      { label: "Spiritual", desc: "What's your ultimate concern?", example: "From mythic belief to direct experience to nondual awareness" },
      { label: "Somatic", desc: "How embodied are you?", example: "From numb to sensing to flow" },
      { label: "Creative", desc: "How do you make meaning?", example: "From copying to innovating to channeling" },
      { label: "Shadow", desc: "What are you avoiding?", example: "From projection to ownership to integration" }
    ],
    caption: "Your jagged shape isn't broken. It's your treasure map. The valleys show where your gold is buried."
  },
  states: {
    title: "States vs. Stages",
    concept: "Waking Up & Growing Up",
    description: "You access profound peace in meditation—then flip someone off in traffic. States are glimpses. Stages are where you actually live. The practice: turn states into traits.",
    cards: [
      {
        title: "Gross",
        subtitle: "Waking Reality",
        text: "Matter. Logic. The world of forms. Right here, right now.",
        practice: "Feel the chair. Hear the sounds. No story—just sensation."
      },
      {
        title: "Subtle",
        subtitle: "Dream & Vision",
        text: "Images. Archetypes. The realm of light and creativity.",
        practice: "Close your eyes. What shapes appear? What colors?"
      },
      {
        title: "Causal",
        subtitle: "Formless Depth",
        text: "The void. Pure awareness. The silence beneath all noise.",
        practice: "Rest as the space in which everything appears."
      },
      {
        title: "Witness",
        subtitle: "Ever-Present",
        text: "The 'you' watching all three. Never born. Never dies.",
        practice: "Notice you're noticing. Who's reading this?"
      }
    ]
  },
  typesShadow: {
    title: "The Stuff You Hide From Yourself",
    concept: "Shadow & Types",
    types: {
      agency: "Freedom. Autonomy. Assertion. The Ascender.",
      communion: "Connection. Belonging. Harmony. The Descender.",
      lesson: "You need both. You probably over-identify with one and disown the other. (That's your shadow.)"
    },
    shadow: {
      intro: "You can't outgrow what you won't own. The parts of yourself you've exiled don't disappear—they run the show from backstage. Shadow work is the practice of taking back your projections.",
      process: [
        { step: "Face It", desc: "'That person is so arrogant.' (Describe it out there.)" },
        { step: "Talk To It", desc: "'You think you're better than everyone.' (Speak to it directly.)" },
        { step: "Be It", desc: "'I am arrogant sometimes.' (Own it as yourself.)" }
      ],
      prompt: "What irritates you most in others right now?"
    }
  },
  synthesis: {
    title: "The Living Mandala",
    concept: "Four Quadrants. One You.",
    intro: "Every practice touches all four territories. But most people camp in one quadrant and wonder why growth feels partial. Balance isn't boring—it's holistic power.",
    grid: [
      {
        title: "I",
        subtitle: "Interior-Individual",
        text: "Your consciousness. Your shadows. Your altitude.",
        micro: "Three conscious breaths.",
        examples: "Meditation, therapy, journaling, shadow work, developmental assessment"
      },
      {
        title: "WE",
        subtitle: "Interior-Collective",
        text: "Shared meaning. Culture. Relationships. How we see together.",
        micro: "Ask someone how they're really doing.",
        examples: "Authentic relating, couples work, community ritual, cultural healing"
      },
      {
        title: "IT",
        subtitle: "Exterior-Individual",
        text: "Your body. Your brain. Your behaviors. The material you.",
        micro: "10 squats. Right now.",
        examples: "Exercise, nutrition, sleep hygiene, neurofeedback, somatic practices"
      },
      {
        title: "ITS",
        subtitle: "Exterior-Collective",
        text: "Systems. Structures. Institutions. The world we share.",
        micro: "Name one system you're part of.",
        examples: "Organizational development, activism, policy work, ecological restoration"
      }
    ],
    cta: "Explore Practices"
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
