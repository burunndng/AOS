import React from 'react';
import { motion } from 'framer-motion';
import HeroSection from './integralTheory/HeroSection';
import LevelsSection from './integralTheory/LevelsSection';
import LinesSection from './integralTheory/LinesSection';
import StatesSection from './integralTheory/StatesSection';
import TypesShadowSection from './integralTheory/TypesShadowSection';
import SynthesisSection from './integralTheory/SynthesisSection';

const integralData = {
  hero: {
    title: "You Are Here. But Where is 'Here'?",
    subtitle: "The Integral Operating System (IOS)",
    body: "Most growth systems focus on just one slice of the pie—like just psychology, or just fitness. Integral Theory is a 'Theory of Everything' for self-development. It ensures you cross-train Body, Mind, Spirit, and Shadow so nothing gets left behind. To navigate your life, you need the 5 Keys: Levels, Lines, States, Types, and Quadrants."
  },
  levels: {
    title: "Growing Up (Levels of Consciousness)",
    concept: "The Spiral of Development",
    description: "Just as an atom becomes a molecule, then a cell, human consciousness grows in stages. We don't lose the previous stages; we add to them. We use 'Spiral Dynamics' colors to map these altitudes.",
    stages: [
      { color: "bg-red-500", label: "Red", title: "Egocentric", desc: "Power & Vitality. The rebellious rockstar. Focus: 'I want it now.' Superpower: Courage/Will.", trap: "Impulsiveness." },
      { color: "bg-blue-600", label: "Blue", title: "Absolutistic", desc: "Order & Truth. The disciplined saint. Focus: 'Do the right thing.' Superpower: Discipline/Ethics.", trap: "Rigidity." },
      { color: "bg-orange-500", label: "Orange", title: "Rational", desc: "Science & Success. The achiever. Focus: 'Win the game.' Superpower: Innovation/Reason.", trap: "Greed/Materialism." },
      { color: "bg-green-500", label: "Green", title: "Pluralistic", desc: "Harmony & Connection. The empath. Focus: 'Include everyone.' Superpower: Compassion/Equality.", trap: "Indecision/Consensus." },
      { color: "bg-yellow-400", label: "Yellow", title: "Integral (Tier 1)", desc: "Systemic. The synthesizer. Focus: 'Learn to be.' Superpower: Flow/Flexibility.", trap: "Over-complexity." },
      { color: "bg-teal-400", label: "Turquoise", title: "Holistic (Tier 2)", desc: "Global. The unified self. Focus: 'Heal the whole.' Superpower: Wholeness.", trap: "Dissociation." }
    ],
    callout: {
      title: "The Pre/Trans Fallacy",
      text: "Don't confuse 'Childish' (Pre-Rational) with 'Spiritual' (Trans-Rational). Both disregard rules, but one does it because they can't follow them, the other because they have outgrown them."
    }
  },
  lines: {
    title: "The Myth of 'The Smart Person'",
    concept: "Lines of Development",
    description: "Growth is rarely a straight line. It is normal to be highly advanced in one area (like Cognition) while lagging behind in another (like Relationships). These are your 'Lines'.",
    axes: [
      { label: "Cognitive", desc: "What you know & understand." },
      { label: "Emotional", desc: "What you feel & how you react." },
      { label: "Moral", desc: "What you consider 'right'." },
      { label: "Interpersonal", desc: "How you relate to others." },
      { label: "Spiritual", desc: "Your ultimate concern." }
    ],
    caption: "A jagged shape isn't broken—it's your map. Focus your practice on the dips, not the peaks."
  },
  states: {
    title: "Waking Up (States of Consciousness)",
    concept: "Weather vs. Climate",
    description: "A 'Stage' is where you live; a 'State' is where you visit. You can have a peak spiritual experience (State) regardless of your Level. The goal is to turn States into Traits.",
    cards: [
      { title: "Gross", subtitle: "Waking State", text: "Physical reality, logic, the body. Doing mode." },
      { title: "Subtle", subtitle: "Dreaming State", text: "Creativity, visualization, deep emotion, flow. Feeling mode." },
      { title: "Causal", subtitle: "Deep Sleep", text: "Formlessness, pure silence, the Void. Being mode." },
      { title: "The Witness", subtitle: "Non-Dual", text: "The awareness that watches all three. The 'I' that never changes." }
    ]
  },
  typesShadow: {
    title: "Cleaning Up (Types & Shadow)",
    concept: "The Filter & The Mirror",
    types: {
      agency: "I am asserting my freedom to follow my path.",
      communion: "I am seeking connection to support the whole.",
      lesson: "Neither is better. They are just different lenses."
    },
    shadow: {
      intro: "You cannot grow past what you repress. Shadow work is the art of re-owning the parts of yourself you've pushed away.",
      process: [
        { step: "1. FACE IT", desc: "Describe the problem as 'It' (3rd Person)." },
        { step: "2. TALK TO IT", desc: "Dialogue with the problem as 'You' (2nd Person)." },
        { step: "3. BE IT", desc: "Re-own the quality as 'I' (1st Person)." }
      ]
    }
  },
  synthesis: {
    title: "Putting It All Together",
    concept: "The 4 Core Modules",
    intro: "Theory is useless without practice. To evolve, we engage in Integral Cross-Training. If you leave one module out, the table wobbles.",
    grid: [
      { title: "BODY", subtitle: "Physical", text: "Weights, Yoga, Diet, Sleep.", micro: "Do 10 Squats." },
      { title: "MIND", subtitle: "Cognitive", text: "Reading, Debate, Perspective-taking.", micro: "Read 1 page of philosophy." },
      { title: "SPIRIT", subtitle: "States", text: "Meditation, Prayer, Silence.", micro: "Take 3 conscious breaths." },
      { title: "SHADOW", subtitle: "Psychological", text: "Therapy, Journaling, 3-2-1 Process.", micro: "Identify one thing that irritated you." }
    ],
    cta: "Build My Routine"
  }
};

export default function IntegralTheory() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  };

  return (
    <motion.div
      className="w-full bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Hero Section */}
      <motion.div variants={itemVariants}>
        <HeroSection data={integralData.hero} />
      </motion.div>

      {/* Levels Section */}
      <motion.div variants={itemVariants}>
        <LevelsSection data={integralData.levels} />
      </motion.div>

      {/* Lines Section */}
      <motion.div variants={itemVariants}>
        <LinesSection data={integralData.lines} />
      </motion.div>

      {/* States Section */}
      <motion.div variants={itemVariants}>
        <StatesSection data={integralData.states} />
      </motion.div>

      {/* Types & Shadow Section */}
      <motion.div variants={itemVariants}>
        <TypesShadowSection data={integralData.typesShadow} />
      </motion.div>

      {/* Synthesis Section */}
      <motion.div variants={itemVariants}>
        <SynthesisSection data={integralData.synthesis} />
      </motion.div>
    </motion.div>
  );
}
