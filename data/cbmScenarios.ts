import { CbmBankScenario } from '../types';

export const CBM_SCENARIOS: CbmBankScenario[] = [
  // ==========================================
  // UL (Self / Subjective)
  // ==========================================
  {
    id: 'ul-d1-001',
    quadrant: 'UL',
    difficulty: 1,
    domain: 'self-worth',
    scenarioText: 'You make a minor mistake on a project and someone points it out. You immediately think this means...',
    completions: {
      threat: 'you are incompetent and everyone knows it.',
      neutral: 'you need to correct the error and move on.',
      growth: 'you have an opportunity to learn and improve your attention to detail.'
    },
    onboardingEligible: true
  },
  {
    id: 'ul-d1-002',
    quadrant: 'UL',
    difficulty: 1,
    domain: 'anxiety',
    scenarioText: 'You feel a sudden wave of fatigue in the middle of the afternoon. You interpret this as...',
    completions: {
      threat: 'a sign that something is physically or mentally wrong with you.',
      neutral: 'a normal dip in energy that happens during the day.',
      growth: 'a cue from your body to take a mindful break and recharge.'
    },
    onboardingEligible: true
  },
  {
    id: 'ul-d1-003',
    quadrant: 'UL',
    difficulty: 1,
    domain: 'motivation',
    scenarioText: 'You look at your to-do list for the day and feel overwhelmed. You tell yourself...',
    completions: {
      threat: 'you will never get it all done and are already failing.',
      neutral: 'it is a long list, so you should start with the first item.',
      growth: 'this is a chance to practice prioritization and focus on what matters.'
    },
    onboardingEligible: true
  },
  {
    id: 'ul-d1-004',
    quadrant: 'UL',
    difficulty: 1,
    domain: 'identity',
    scenarioText: 'You try a new hobby but struggle to understand the basics. You assume...',
    completions: {
      threat: 'you are just not a creative or capable person.',
      neutral: 'it takes time to learn new skills.',
      growth: 'embracing the beginner mindset is a valuable experience in itself.'
    },
    onboardingEligible: true
  },

  // ==========================================
  // LL (Relational / Intersubjective)
  // ==========================================
  {
    id: 'll-d1-001',
    quadrant: 'LL',
    difficulty: 1,
    domain: 'relational-rejection',
    scenarioText: 'A close friend cancels plans at the last minute with a vague excuse. You assume...',
    completions: {
      threat: 'they do not want to spend time with you anymore.',
      neutral: 'something unexpected came up in their schedule.',
      growth: 'this gives you unexpected free time for yourself while they handle their needs.'
    },
    onboardingEligible: true
  },
  {
    id: 'll-d1-002',
    quadrant: 'LL',
    difficulty: 1,
    domain: 'communication',
    scenarioText: 'Your partner gives you a short, one-word answer when you ask how their day was. You think...',
    completions: {
      threat: 'they are angry with you about something you did.',
      neutral: 'they are tired and do not feel like talking right now.',
      growth: 'they need space, which is a chance for you to practice giving them grace.'
    },
    onboardingEligible: true
  },
  {
    id: 'll-d1-003',
    quadrant: 'LL',
    difficulty: 1,
    domain: 'social-belonging',
    scenarioText: 'You walk into a room of acquaintances and the conversation suddenly stops. You believe...',
    completions: {
      threat: 'they were just talking negatively about you.',
      neutral: 'the conversation naturally paused as someone entered.',
      growth: 'this is an opening for you to introduce a new, positive topic.'
    },
    onboardingEligible: true
  },
  {
    id: 'll-d1-004',
    quadrant: 'LL',
    difficulty: 1,
    domain: 'conflict',
    scenarioText: 'A colleague disagrees with your idea during a meeting. You feel...',
    completions: {
      threat: 'they are trying to undermine your authority in front of others.',
      neutral: 'they have a different perspective on the project.',
      growth: 'this contrast of ideas will lead to a better final outcome.'
    },
    onboardingEligible: true
  },

  // ==========================================
  // UR (Body / Action / Objective)
  // ==========================================
  {
    id: 'ur-d1-001',
    quadrant: 'UR',
    difficulty: 1,
    domain: 'physical-health',
    scenarioText: 'You notice a strange ache in your lower back after a workout. You conclude...',
    completions: {
      threat: 'you have seriously injured yourself and need medical intervention.',
      neutral: 'your muscles are sore from the physical exertion.',
      growth: 'your body is adapting and getting stronger from the new stimulus.'
    },
    onboardingEligible: true
  },
  {
    id: 'ur-d1-002',
    quadrant: 'UR',
    difficulty: 1,
    domain: 'performance',
    scenarioText: 'You score lower than expected on a performance metric at work. You decide...',
    completions: {
      threat: 'your job is at risk and you are failing.',
      neutral: 'the numbers were lower this quarter than last.',
      growth: 'this data highlights exactly where you need to focus your development.'
    },
    onboardingEligible: true
  },
  {
    id: 'ur-d1-003',
    quadrant: 'UR',
    difficulty: 1,
    domain: 'habit-tracking',
    scenarioText: 'You miss three days of your new meditation habit. You tell yourself...',
    completions: {
      threat: 'you lack discipline and will never stick to anything.',
      neutral: 'you simply missed a few days of the routine.',
      growth: 'this is a perfect moment to practice restarting without self-judgment.'
    },
    onboardingEligible: true
  },
  {
    id: 'ur-d1-004',
    quadrant: 'UR',
    difficulty: 1,
    domain: 'finance',
    scenarioText: 'You see an unexpected charge on your bank statement. You immediately think...',
    completions: {
      threat: 'your identity was stolen and your finances are ruined.',
      neutral: 'there is a charge that needs to be reviewed.',
      growth: 'this is a prompt to review and organize your budget more closely.'
    },
    onboardingEligible: true
  },

  // ==========================================
  // LR (Systemic / Environmental)
  // ==========================================
  {
    id: 'lr-d1-001',
    quadrant: 'LR',
    difficulty: 1,
    domain: 'career-environment',
    scenarioText: 'Your company announces a major organizational restructuring. You assume...',
    completions: {
      threat: 'your role will be eliminated or made much worse.',
      neutral: 'the company is changing its management hierarchy.',
      growth: 'this shakeup might create new opportunities for advancement.'
    },
    onboardingEligible: true
  },
  {
    id: 'lr-d1-002',
    quadrant: 'LR',
    difficulty: 1,
    domain: 'societal',
    scenarioText: 'You read a news headline about economic downturn. You feel...',
    completions: {
      threat: 'everything is collapsing and you will lose everything.',
      neutral: 'the economic indicators are currently trending downward.',
      growth: 'this is a reminder to focus on the local community structures you can influence.'
    },
    onboardingEligible: true
  },
  {
    id: 'lr-d1-003',
    quadrant: 'LR',
    difficulty: 1,
    domain: 'technology',
    scenarioText: 'A new software tool is introduced that changes how you must do your daily tasks. You think...',
    completions: {
      threat: 'this will make your job impossible and obsolete.',
      neutral: 'you will have to learn a new interface.',
      growth: 'mastering this tool will make you more adaptable and efficient.'
    },
    onboardingEligible: true
  },
  {
    id: 'lr-d1-004',
    quadrant: 'LR',
    difficulty: 1,
    domain: 'environment',
    scenarioText: 'Your flight is delayed by three hours due to a systemic weather issue. You conclude...',
    completions: {
      threat: 'the whole trip is ruined and nothing ever goes right.',
      neutral: 'the plane will depart later than originally scheduled.',
      growth: 'you now have dedicated time to read that book you brought.'
    },
    onboardingEligible: true
  }
];

export function getOnboardingScenarios(): CbmBankScenario[] {
  return CBM_SCENARIOS.filter(s => s.onboardingEligible);
}
