import React, { useState } from 'react';
import { ChevronDown, Eye, Mountain, LineChart, Waves, Palette, Loader, Grid, Sparkles } from 'lucide-react';
import { TabShell } from '../../../components/shared/TabShell';
import { HeroSection } from './integralTheory/HeroSection';
import { LevelsSection } from './integralTheory/LevelsSection';
import { LinesSection } from './integralTheory/LinesSection';
import { StatesSection } from './integralTheory/StatesSection';
import { TypesShadowSection } from './integralTheory/TypesShadowSection';
import { SynthesisSection } from './integralTheory/SynthesisSection';
import { IntegralModelsSection } from './integralTheory/IntegralModelsSection';
import { PracticeLabSection } from './integralTheory/PracticeLabSection';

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

interface CollapsiblePanelProps {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({
  id,
  title,
  subtitle,
  icon,
  color,
  isOpen,
  onToggle,
  children
}) => {
  return (
    <div id={id} className={`rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
      isOpen 
        ? `${color} border-opacity-50` 
        : 'border-slate-800 hover:border-slate-700'
    }`}>
      {/* Panel Header Button */}
      <button
        onClick={onToggle}
        className={`w-full px-6 py-5 flex items-center justify-between transition-all duration-300 ${
          isOpen 
            ? 'bg-gradient-to-r ' + color.replace('border-', 'from-').replace('-500', '-900/40 to-slate-900/40')
            : 'bg-slate-900/40 hover:bg-slate-800/60'
        }`}
      >
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg ${
            isOpen ? 'bg-white/10' : 'bg-slate-800/50'
          }`}>
            {icon}
          </div>
          <div className="text-left">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>
          </div>
        </div>
        <ChevronDown 
          size={24} 
          className={`text-slate-400 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Panel Content */}
      <div className={`transition-all duration-500 ease-in-out ${
        isOpen 
          ? 'max-h-[5000px] opacity-100' 
          : 'max-h-0 opacity-0 overflow-hidden'
      }`}>
        <div className="p-8 bg-slate-950/50">
          {children}
        </div>
      </div>
    </div>
  );
};

export default function IntegralTheory({ onNavigateToBrowse }: IntegralTheoryProps) {
  const [openPanels, setOpenPanels] = useState<Set<string>>(new Set(['hero']));

  const togglePanel = (id: string) => {
    setOpenPanels(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const sections = [
    {
      id: 'hero',
      title: "The Integral Operating System",
      subtitle: "Start here: What are you not seeing?",
      icon: <Eye size={20} className="text-indigo-400" />,
      color: "border-indigo-500",
      component: <HeroSection data={integralData.hero} />
    },
    {
      id: 'levels',
      title: "Altitude",
      subtitle: "Levels of consciousness - where you are shapes what you see",
      icon: <Mountain size={20} className="text-amber-400" />,
      color: "border-amber-500",
      component: <LevelsSection data={integralData.levels} />
    },
    {
      id: 'lines',
      title: "Your Developmental Fingerprint",
      subtitle: "Lines of development - growth is beautifully jagged",
      icon: <LineChart size={20} className="text-cyan-400" />,
      color: "border-cyan-500",
      component: <LinesSection data={integralData.lines} />
    },
    {
      id: 'states',
      title: "Waking Up & Growing Up",
      subtitle: "States vs. Stages - glimpses vs. permanent shifts",
      icon: <Waves size={20} className="text-violet-400" />,
      color: "border-violet-500",
      component: <StatesSection data={integralData.states} />
    },
    {
      id: 'typesShadow',
      title: "Shadow & Types",
      subtitle: "The stuff you hide from yourself runs the show",
      icon: <Palette size={20} className="text-rose-400" />,
      color: "border-rose-500",
      component: <TypesShadowSection data={integralData.typesShadow} />
    },
    {
      id: 'synthesis',
      title: "The Living Mandala",
      subtitle: "Four quadrants, one you - integral balance",
      icon: <Grid size={20} className="text-emerald-400" />,
      color: "border-emerald-500",
      component: <SynthesisSection data={integralData.synthesis} onBuildRoutine={onNavigateToBrowse} />
    },
    {
      id: 'models',
      title: "Integral Models & Approaches",
      subtitle: "Beyond Wilber: the diverse family of integral frameworks",
      icon: <Loader size={20} className="text-orange-400" />,
      color: "border-orange-500",
      component: <IntegralModelsSection />
    },
    {
      id: 'practiceLab',
      title: "Your Integral Practice Lab",
      subtitle: "Interactive: Design your custom integral practice",
      icon: <Sparkles size={20} className="text-fuchsia-400" />,
      color: "border-fuchsia-500",
      component: <PracticeLabSection />
    }
  ];

  return (
    <TabShell 
      tab="integral-theory"
      subtitle="The map that shows which territories you've been ignoring"
    >
      <div className="flex gap-8">
        {/* Left sidebar TOC - only visible on larger screens */}
        <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-24 self-start">
          <nav className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-4">
              Sections
            </p>
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => {
                  togglePanel(section.id);
                  // Scroll to section
                  document.getElementById(`section-${section.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                  openPanels.has(section.id)
                    ? 'bg-indigo-500/10 text-indigo-300 border-l-2 border-indigo-500'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  {section.icon}
                  <span className="truncate">{section.title}</span>
                </div>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-4"
>
          {sections.map((section) => (
          <CollapsiblePanel
            key={section.id}
            id={section.id}
            title={section.title}
            subtitle={section.subtitle}
            icon={section.icon}
            color={section.color}
            isOpen={openPanels.has(section.id)}
            onToggle={() => togglePanel(section.id)}
          >
            {section.component}
          </CollapsiblePanel>
          ))}
        </div>
      </div>
    </TabShell>
  );
}
