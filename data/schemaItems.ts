/**
 * Schema Therapy Assessment Items
 * 
 * Complete item bank for the Schema Detective assessments based on Young's Schema Therapy.
 * Includes 424 total items across 4 assessments:
 * - Core Schema Assessment (YSQ-S3): 90 items covering 18 schemas
 * - Mode Identification: 124 items covering 13 modes
 * - Coping Style Assessment: 90 items covering 3 coping styles  
 * - Trigger Pattern Analysis: 120 items covering trigger patterns
 * 
 * Each item uses a 6-point Likert scale:
 * 1 = Completely untrue of me
 * 2 = Mostly untrue of me
 * 3 = Slightly more true than untrue
 * 4 = Moderately true of me
 * 5 = Mostly true of me
 * 6 = Describes me perfectly
 */

import { SchemaTestId, SchemaName, SchemaMode, CopingStyle } from '../types';

// ============================================================================
// Types
// ============================================================================

export interface SchemaItem {
  id: string;
  text: string;
  schema: SchemaName;
  reverseScored?: boolean; // True if higher score indicates LESS schema activation
}

export interface ModeItem {
  id: string;
  text: string;
  mode: SchemaMode;
  reverseScored?: boolean;
}

export interface CopingItem {
  id: string;
  text: string;
  copingStyle: CopingStyle;
  associatedSchema?: SchemaName; // Optional link to specific schema
  reverseScored?: boolean;
}

export interface TriggerItem {
  id: string;
  text: string;
  category: 'interpersonal' | 'performance' | 'intimacy' | 'autonomy' | 'rejection' | 'control';
  reverseScored?: boolean;
}

export interface SchemaTestItems {
  testId: SchemaTestId;
  label: string;
  instructions: string;
  likertLegend: Array<{ value: number; label: string }>;
  items: SchemaItem[] | ModeItem[] | CopingItem[] | TriggerItem[];
  batchSize?: number; // For UI pagination (optional)
}

// ============================================================================
// Likert Scale Legend (used by all tests)
// ============================================================================

export const LIKERT_SCALE = [
  { value: 1, label: 'Completely untrue' },
  { value: 2, label: 'Mostly untrue' },
  { value: 3, label: 'Slightly true' },
  { value: 4, label: 'Moderately true' },
  { value: 5, label: 'Mostly true' },
  { value: 6, label: 'Perfectly describes me' }
];

// ============================================================================
// Core Schema Assessment (YSQ-S3) - 90 items
// ============================================================================

const CORE_SCHEMA_ITEMS: SchemaItem[] = [
  // Abandonment/Instability (5 items)
  { id: 'ems_1', text: 'I worry that people I feel close to will leave me or abandon me.', schema: 'abandonment' },
  { id: 'ems_2', text: 'I need other people so much that I worry about losing them.', schema: 'abandonment' },
  { id: 'ems_3', text: 'I worry that people I love will die soon, even when they are healthy.', schema: 'abandonment' },
  { id: 'ems_4', text: 'I cling to people because I\'m afraid they will leave me.', schema: 'abandonment' },
  { id: 'ems_5', text: 'I am desperate to keep people from leaving me.', schema: 'abandonment' },

  // Mistrust/Abuse (5 items)
  { id: 'ems_6', text: 'I feel that people will take advantage of me.', schema: 'mistrust-abuse' },
  { id: 'ems_7', text: 'I feel that I cannot let my guard down in the presence of other people.', schema: 'mistrust-abuse' },
  { id: 'ems_8', text: 'I am suspicious of other people\'s intentions.', schema: 'mistrust-abuse' },
  { id: 'ems_9', text: 'I\'m usually on the lookout for people\'s ulterior motives.', schema: 'mistrust-abuse' },
  { id: 'ems_10', text: 'If I think someone is out to hurt me, I try to hurt them first.', schema: 'mistrust-abuse' },

  // Emotional Deprivation (5 items)
  { id: 'ems_11', text: 'I haven\'t had one person who really loves me, or has been there for me.', schema: 'emotional-deprivation' },
  { id: 'ems_12', text: 'In general, people have not been there to give me warmth, holding, and affection.', schema: 'emotional-deprivation' },
  { id: 'ems_13', text: 'For much of my life, I haven\'t felt that I am special to someone.', schema: 'emotional-deprivation' },
  { id: 'ems_14', text: 'For the most part, I have not had someone to nurture me or care deeply about everything that happens to me.', schema: 'emotional-deprivation' },
  { id: 'ems_15', text: 'Most of the time, I have not had someone to really listen to me, understand me, or be sensitive to my needs.', schema: 'emotional-deprivation' },

  // Defectiveness/Shame (5 items)
  { id: 'ems_16', text: 'I am fundamentally different from other people.', schema: 'defectiveness-shame' },
  { id: 'ems_17', text: 'No one I desire could love me once they saw my defects.', schema: 'defectiveness-shame' },
  { id: 'ems_18', text: 'I am inherently flawed and defective.', schema: 'defectiveness-shame' },
  { id: 'ems_19', text: 'No man or woman I desire could love me if they really got to know me.', schema: 'defectiveness-shame' },
  { id: 'ems_20', text: 'I am too unacceptable in very basic ways to reveal myself to other people.', schema: 'defectiveness-shame' },

  // Social Isolation/Alienation (5 items)
  { id: 'ems_21', text: 'I don\'t fit in.', schema: 'social-isolation' },
  { id: 'ems_22', text: 'I\'m fundamentally different from other people.', schema: 'social-isolation' },
  { id: 'ems_23', text: 'I don\'t belong; I\'m a loner.', schema: 'social-isolation' },
  { id: 'ems_24', text: 'I feel alienated from other people.', schema: 'social-isolation' },
  { id: 'ems_25', text: 'I feel isolated and alone.', schema: 'social-isolation' },

  // Dependence/Incompetence (5 items)
  { id: 'ems_26', text: 'I can\'t cope well by myself.', schema: 'dependence-incompetence' },
  { id: 'ems_27', text: 'I need other people to help me get by.', schema: 'dependence-incompetence' },
  { id: 'ems_28', text: 'I can\'t handle things on my own.', schema: 'dependence-incompetence' },
  { id: 'ems_29', text: 'I lack common sense.', schema: 'dependence-incompetence' },
  { id: 'ems_30', text: 'My judgment cannot be relied upon in everyday situations.', schema: 'dependence-incompetence' },

  // Vulnerability to Harm or Illness (5 items)
  { id: 'ems_31', text: 'I can\'t escape the feeling that something bad is about to happen.', schema: 'vulnerability' },
  { id: 'ems_32', text: 'I feel that a disaster (natural, criminal, financial, or medical) could strike at any moment.', schema: 'vulnerability' },
  { id: 'ems_33', text: 'I worry that I\'ll lose all my money and become destitute or very poor.', schema: 'vulnerability' },
  { id: 'ems_34', text: 'I worry that I\'m developing a serious illness, even though nothing serious has been diagnosed by a physician.', schema: 'vulnerability' },
  { id: 'ems_35', text: 'I am a fearful person.', schema: 'vulnerability' },

  // Enmeshment/Undeveloped Self (5 items)
  { id: 'ems_36', text: 'My parent(s) and I tend to be overinvolved in each other\'s lives and problems.', schema: 'enmeshment' },
  { id: 'ems_37', text: 'It is very difficult for my parent(s) and me to keep intimate details from each other, without feeling betrayed or guilty.', schema: 'enmeshment' },
  { id: 'ems_38', text: 'My parent(s) and I have to speak to each other almost every day, or else one of us feels guilty, hurt, disappointed, or alone.', schema: 'enmeshment' },
  { id: 'ems_39', text: 'I often feel as if my parent(s) are living through me—I don\'t have a life of my own.', schema: 'enmeshment' },
  { id: 'ems_40', text: 'I often feel that I do not have a separate identity from my parent(s) or partner.', schema: 'enmeshment' },

  // Failure (5 items)
  { id: 'ems_41', text: 'I am incompetent when it comes to achievement.', schema: 'failure' },
  { id: 'ems_42', text: 'Most other people are more capable than I am in areas of work and achievement.', schema: 'failure' },
  { id: 'ems_43', text: 'I\'m not as talented as most people are at their work.', schema: 'failure' },
  { id: 'ems_44', text: 'I\'m not as intelligent as most people when it comes to work (or school).', schema: 'failure' },
  { id: 'ems_45', text: 'I am humiliated by my failures and inadequacies in the work sphere.', schema: 'failure' },

  // Entitlement/Grandiosity (5 items)
  { id: 'ems_46', text: 'I feel that I shouldn\'t have to follow the normal rules and conventions other people do.', schema: 'entitlement-grandiosity' },
  { id: 'ems_47', text: 'I feel that what I have to offer is of greater value than the contributions of others.', schema: 'entitlement-grandiosity' },
  { id: 'ems_48', text: 'I usually put my needs ahead of the needs of others.', schema: 'entitlement-grandiosity' },
  { id: 'ems_49', text: 'I have great difficulty accepting "no" for an answer when I want something from other people.', schema: 'entitlement-grandiosity' },
  { id: 'ems_50', text: 'I\'m special and shouldn\'t have to accept many of the restrictions placed on other people.', schema: 'entitlement-grandiosity' },

  // Insufficient Self-Control/Self-Discipline (5 items)
  { id: 'ems_51', text: 'I have a lot of trouble getting myself to do boring tasks.', schema: 'insufficient-self-control' },
  { id: 'ems_52', text: 'I can\'t discipline myself to complete routine or boring tasks.', schema: 'insufficient-self-control' },
  { id: 'ems_53', text: 'I have rarely been able to stick to my resolutions.', schema: 'insufficient-self-control' },
  { id: 'ems_54', text: 'I can\'t force myself to do things I don\'t enjoy, even when I know it\'s for my own good.', schema: 'insufficient-self-control' },
  { id: 'ems_55', text: 'I have a very difficult time sacrificing immediate gratification to achieve a long-range goal.', schema: 'insufficient-self-control' },

  // Subjugation (5 items)
  { id: 'ems_56', text: 'I let other people have their way because I fear the consequences.', schema: 'subjugation' },
  { id: 'ems_57', text: 'I feel that I have no choice but to give in to other people\'s wishes, or else they will retaliate or reject me in some way.', schema: 'subjugation' },
  { id: 'ems_58', text: 'In relationships, I let the other person have the upper hand.', schema: 'subjugation' },
  { id: 'ems_59', text: 'I\'ve always let others make choices for me, so I really don\'t know what I want for myself.', schema: 'subjugation' },
  { id: 'ems_60', text: 'I feel the major decisions in my life were not really my own.', schema: 'subjugation' },

  // Self-Sacrifice (5 items)
  { id: 'ems_61', text: 'I\'m the one who usually ends up taking care of the people I\'m close to.', schema: 'self-sacrifice' },
  { id: 'ems_62', text: 'I am a good person because I think of others more than of myself.', schema: 'self-sacrifice' },
  { id: 'ems_63', text: 'At work, I\'m usually the one to volunteer to do extra tasks or to put in extra time.', schema: 'self-sacrifice' },
  { id: 'ems_64', text: 'No matter how busy I am, I can always find time for others.', schema: 'self-sacrifice' },
  { id: 'ems_65', text: 'I can get by on very little, because my needs are minimal.', schema: 'self-sacrifice' },

  // Approval-Seeking/Recognition-Seeking (5 items)
  { id: 'ems_66', text: 'I find it hard to really know what I want because I\'ve spent so much of my life doing what others want.', schema: 'approval-seeking' },
  { id: 'ems_67', text: 'Impressing others is a major goal in my life.', schema: 'approval-seeking' },
  { id: 'ems_68', text: 'I often make decisions based on what other people will think, rather than what I really want.', schema: 'approval-seeking' },
  { id: 'ems_69', text: 'Getting approval from others is very important to me.', schema: 'approval-seeking' },
  { id: 'ems_70', text: 'I spend a lot of time worrying about whether people like me or approve of me.', schema: 'approval-seeking' },

  // Negativity/Pessimism (5 items)
  { id: 'ems_71', text: 'Even when things seem to be going well, I feel that it is only temporary.', schema: 'negativity-pessimism' },
  { id: 'ems_72', text: 'If something good happens, I worry that something bad is likely to follow.', schema: 'negativity-pessimism' },
  { id: 'ems_73', text: 'You can\'t be too careful; something will almost always go wrong.', schema: 'negativity-pessimism' },
  { id: 'ems_74', text: 'No matter how hard I work, I worry that I could end up in poverty and lose everything.', schema: 'negativity-pessimism' },
  { id: 'ems_75', text: 'I usually anticipate the worst.', schema: 'negativity-pessimism' },

  // Emotional Inhibition (5 items)
  { id: 'ems_76', text: 'I control myself so much that people think I am unemotional.', schema: 'emotional-inhibition' },
  { id: 'ems_77', text: 'People see me as uptight emotionally.', schema: 'emotional-inhibition' },
  { id: 'ems_78', text: 'I must be the one in control of my emotions; otherwise something bad might happen.', schema: 'emotional-inhibition' },
  { id: 'ems_79', text: 'I find it embarrassing to express my feelings to others.', schema: 'emotional-inhibition' },
  { id: 'ems_80', text: 'I find it hard to be warm and spontaneous.', schema: 'emotional-inhibition' },

  // Unrelenting Standards/Hypercriticalness (5 items)
  { id: 'ems_81', text: 'I must be the best at most of what I do; I can\'t accept second best.', schema: 'unrelenting-standards' },
  { id: 'ems_82', text: 'I try to do my best; I can\'t settle for "good enough."', schema: 'unrelenting-standards' },
  { id: 'ems_83', text: 'I must meet all my responsibilities.', schema: 'unrelenting-standards' },
  { id: 'ems_84', text: 'I feel there is constant pressure for me to achieve and get things done.', schema: 'unrelenting-standards' },
  { id: 'ems_85', text: 'I can\'t let myself off the hook easily or make excuses for my mistakes.', schema: 'unrelenting-standards' },

  // Punitiveness (5 items)
  { id: 'ems_86', text: 'I tend to get very angry when people don\'t do what I think they should do.', schema: 'punitiveness' },
  { id: 'ems_87', text: 'I feel that people who don\'t try hard don\'t deserve to have good things happen to them.', schema: 'punitiveness' },
  { id: 'ems_88', text: 'If I make a mistake, I deserve to be punished.', schema: 'punitiveness' },
  { id: 'ems_89', text: 'I can\'t forgive people who have made serious mistakes.', schema: 'punitiveness' },
  { id: 'ems_90', text: 'I believe in an "eye for an eye" approach to justice.', schema: 'punitiveness' }
];

// ============================================================================
// Mode Identification Assessment - 124 items
// ============================================================================

const MODE_IDENTIFICATION_ITEMS: ModeItem[] = [
  // Vulnerable Child Mode (10 items)
  { id: 'mode_1', text: 'I feel small, helpless, and powerless.', mode: 'vulnerable-child' },
  { id: 'mode_2', text: 'I feel like a frightened child.', mode: 'vulnerable-child' },
  { id: 'mode_3', text: 'I feel lonely and isolated, like nobody cares about me.', mode: 'vulnerable-child' },
  { id: 'mode_4', text: 'I feel needy and want someone to take care of me.', mode: 'vulnerable-child' },
  { id: 'mode_5', text: 'I feel abandoned and alone.', mode: 'vulnerable-child' },
  { id: 'mode_6', text: 'I feel overwhelmed and unable to cope.', mode: 'vulnerable-child' },
  { id: 'mode_7', text: 'I feel fragile and broken.', mode: 'vulnerable-child' },
  { id: 'mode_8', text: 'I feel like I\'m a burden to others.', mode: 'vulnerable-child' },
  { id: 'mode_9', text: 'I feel that no one understands me or my needs.', mode: 'vulnerable-child' },
  { id: 'mode_10', text: 'I feel desperate for affection and reassurance.', mode: 'vulnerable-child' },

  // Angry Child Mode (10 items)
  { id: 'mode_11', text: 'I feel furious and want to attack or destroy something.', mode: 'angry-child' },
  { id: 'mode_12', text: 'I feel enraged that my needs haven\'t been met.', mode: 'angry-child' },
  { id: 'mode_13', text: 'I want to scream, yell, or break things.', mode: 'angry-child' },
  { id: 'mode_14', text: 'I feel intense frustration and want to lash out.', mode: 'angry-child' },
  { id: 'mode_15', text: 'I feel resentful and want revenge.', mode: 'angry-child' },
  { id: 'mode_16', text: 'I feel irritable and short-tempered with everyone.', mode: 'angry-child' },
  { id: 'mode_17', text: 'I feel like I want to hurt someone who has hurt me.', mode: 'angry-child' },
  { id: 'mode_18', text: 'I feel rebellious and want to defy authority.', mode: 'angry-child' },
  { id: 'mode_19', text: 'I feel hostile and aggressive.', mode: 'angry-child' },
  { id: 'mode_20', text: 'I feel that people deserve to be punished for what they\'ve done.', mode: 'angry-child' },

  // Impulsive Child Mode (8 items)
  { id: 'mode_21', text: 'I act on my impulses without thinking about consequences.', mode: 'impulsive-child' },
  { id: 'mode_22', text: 'I do things spontaneously that I later regret.', mode: 'impulsive-child' },
  { id: 'mode_23', text: 'I have trouble controlling my urges and desires.', mode: 'impulsive-child' },
  { id: 'mode_24', text: 'I seek immediate pleasure or excitement.', mode: 'impulsive-child' },
  { id: 'mode_25', text: 'I act without considering how others will be affected.', mode: 'impulsive-child' },
  { id: 'mode_26', text: 'I jump from one thing to another based on my mood.', mode: 'impulsive-child' },
  { id: 'mode_27', text: 'I have difficulty delaying gratification.', mode: 'impulsive-child' },
  { id: 'mode_28', text: 'I make rash decisions that cause problems later.', mode: 'impulsive-child' },

  // Undisciplined Child Mode (8 items)
  { id: 'mode_29', text: 'I can\'t force myself to do boring or routine tasks.', mode: 'undisciplined-child' },
  { id: 'mode_30', text: 'I give up easily when things get difficult or frustrating.', mode: 'undisciplined-child' },
  { id: 'mode_31', text: 'I procrastinate and avoid responsibilities.', mode: 'undisciplined-child' },
  { id: 'mode_32', text: 'I lack the self-discipline to finish what I start.', mode: 'undisciplined-child' },
  { id: 'mode_33', text: 'I choose pleasure over responsibility.', mode: 'undisciplined-child' },
  { id: 'mode_34', text: 'I avoid anything that requires sustained effort.', mode: 'undisciplined-child' },
  { id: 'mode_35', text: 'I have trouble sticking to commitments.', mode: 'undisciplined-child' },
  { id: 'mode_36', text: 'I do only what I feel like doing in the moment.', mode: 'undisciplined-child' },

  // Happy Child Mode (8 items)
  { id: 'mode_37', text: 'I feel joyful and carefree.', mode: 'happy-child' },
  { id: 'mode_38', text: 'I feel playful and spontaneous.', mode: 'happy-child' },
  { id: 'mode_39', text: 'I feel loved and valued.', mode: 'happy-child' },
  { id: 'mode_40', text: 'I feel optimistic and hopeful about life.', mode: 'happy-child' },
  { id: 'mode_41', text: 'I feel secure and at peace.', mode: 'happy-child' },
  { id: 'mode_42', text: 'I feel curious and engaged with the world.', mode: 'happy-child' },
  { id: 'mode_43', text: 'I feel energized and alive.', mode: 'happy-child' },
  { id: 'mode_44', text: 'I feel grateful and appreciative.', mode: 'happy-child' },

  // Compliant Surrender Mode (10 items)
  { id: 'mode_45', text: 'I act passive and submissive around others.', mode: 'compliant-surrender' },
  { id: 'mode_46', text: 'I go along with what others want to avoid conflict.', mode: 'compliant-surrender' },
  { id: 'mode_47', text: 'I don\'t assert my needs or opinions.', mode: 'compliant-surrender' },
  { id: 'mode_48', text: 'I let others make decisions for me.', mode: 'compliant-surrender' },
  { id: 'mode_49', text: 'I act overly agreeable even when I disagree inside.', mode: 'compliant-surrender' },
  { id: 'mode_50', text: 'I suppress my desires to please others.', mode: 'compliant-surrender' },
  { id: 'mode_51', text: 'I feel I have no voice or choice in my life.', mode: 'compliant-surrender' },
  { id: 'mode_52', text: 'I accommodate others at my own expense.', mode: 'compliant-surrender' },
  { id: 'mode_53', text: 'I hide my true feelings to avoid disapproval.', mode: 'compliant-surrender' },
  { id: 'mode_54', text: 'I feel resigned to accepting less than I want.', mode: 'compliant-surrender' },

  // Detached Protector Mode (12 items)
  { id: 'mode_55', text: 'I cut myself off emotionally and feel numb.', mode: 'detached-protector' },
  { id: 'mode_56', text: 'I withdraw from people and isolate myself.', mode: 'detached-protector' },
  { id: 'mode_57', text: 'I avoid intimacy and close connections.', mode: 'detached-protector' },
  { id: 'mode_58', text: 'I feel disconnected from my emotions.', mode: 'detached-protector' },
  { id: 'mode_59', text: 'I shut down when things get too intense.', mode: 'detached-protector' },
  { id: 'mode_60', text: 'I prefer to be alone and avoid social situations.', mode: 'detached-protector' },
  { id: 'mode_61', text: 'I feel emotionally dead or empty inside.', mode: 'detached-protector' },
  { id: 'mode_62', text: 'I distance myself from others to protect myself.', mode: 'detached-protector' },
  { id: 'mode_63', text: 'I avoid thinking about painful topics.', mode: 'detached-protector' },
  { id: 'mode_64', text: 'I space out or zone out during stressful situations.', mode: 'detached-protector' },
  { id: 'mode_65', text: 'I distract myself with activities to avoid feeling.', mode: 'detached-protector' },
  { id: 'mode_66', text: 'I act like things don\'t bother me even when they do.', mode: 'detached-protector' },

  // Detached Self-Soother Mode (10 items)
  { id: 'mode_67', text: 'I use substances (alcohol, drugs) to numb my feelings.', mode: 'detached-self-soother' },
  { id: 'mode_68', text: 'I overeat or binge eat to cope with emotions.', mode: 'detached-self-soother' },
  { id: 'mode_69', text: 'I engage in compulsive activities (gaming, shopping, sex) to escape.', mode: 'detached-self-soother' },
  { id: 'mode_70', text: 'I watch TV or use screens excessively to avoid reality.', mode: 'detached-self-soother' },
  { id: 'mode_71', text: 'I use addictive behaviors to manage stress.', mode: 'detached-self-soother' },
  { id: 'mode_72', text: 'I engage in self-destructive behaviors to feel better temporarily.', mode: 'detached-self-soother' },
  { id: 'mode_73', text: 'I seek constant stimulation to avoid feeling empty.', mode: 'detached-self-soother' },
  { id: 'mode_74', text: 'I use fantasy or daydreaming to escape my problems.', mode: 'detached-self-soother' },
  { id: 'mode_75', text: 'I rely on external things to soothe myself rather than facing feelings.', mode: 'detached-self-soother' },
  { id: 'mode_76', text: 'I can\'t relax without using substances or compulsive activities.', mode: 'detached-self-soother' },

  // Self-Aggrandizer Mode (10 items)
  { id: 'mode_77', text: 'I act superior and look down on others.', mode: 'self-aggrandizer' },
  { id: 'mode_78', text: 'I brag about my accomplishments and talents.', mode: 'self-aggrandizer' },
  { id: 'mode_79', text: 'I expect special treatment and privileges.', mode: 'self-aggrandizer' },
  { id: 'mode_80', text: 'I feel entitled to have things my way.', mode: 'self-aggrandizer' },
  { id: 'mode_81', text: 'I compete with others to prove I\'m better.', mode: 'self-aggrandizer' },
  { id: 'mode_82', text: 'I exaggerate my importance or abilities.', mode: 'self-aggrandizer' },
  { id: 'mode_83', text: 'I dismiss others\' needs as less important than mine.', mode: 'self-aggrandizer' },
  { id: 'mode_84', text: 'I feel I deserve more recognition than others.', mode: 'self-aggrandizer' },
  { id: 'mode_85', text: 'I act arrogant or self-centered.', mode: 'self-aggrandizer' },
  { id: 'mode_86', text: 'I use people to get what I want without feeling guilty.', mode: 'self-aggrandizer' },

  // Bully and Attack Mode (10 items)
  { id: 'mode_87', text: 'I threaten or intimidate others to get my way.', mode: 'bully-attack' },
  { id: 'mode_88', text: 'I attack others verbally when I\'m angry.', mode: 'bully-attack' },
  { id: 'mode_89', text: 'I criticize and belittle people harshly.', mode: 'bully-attack' },
  { id: 'mode_90', text: 'I act aggressive and controlling.', mode: 'bully-attack' },
  { id: 'mode_91', text: 'I enjoy making others feel inferior or weak.', mode: 'bully-attack' },
  { id: 'mode_92', text: 'I use anger to dominate situations.', mode: 'bully-attack' },
  { id: 'mode_93', text: 'I push people around to assert my power.', mode: 'bully-attack' },
  { id: 'mode_94', text: 'I can be cruel or vindictive when crossed.', mode: 'bully-attack' },
  { id: 'mode_95', text: 'I feel powerful when others fear me.', mode: 'bully-attack' },
  { id: 'mode_96', text: 'I attack before someone can hurt me first.', mode: 'bully-attack' },

  // Punitive Parent Mode (14 items)
  { id: 'mode_97', text: 'I am extremely harsh and critical of myself.', mode: 'punitive-parent' },
  { id: 'mode_98', text: 'I tell myself I\'m worthless, bad, or defective.', mode: 'punitive-parent' },
  { id: 'mode_99', text: 'I feel I deserve to be punished for my mistakes.', mode: 'punitive-parent' },
  { id: 'mode_100', text: 'I blame myself for everything that goes wrong.', mode: 'punitive-parent' },
  { id: 'mode_101', text: 'I am cruel and unforgiving toward myself.', mode: 'punitive-parent' },
  { id: 'mode_102', text: 'I feel disgusted with myself.', mode: 'punitive-parent' },
  { id: 'mode_103', text: 'I think I should be ashamed of who I am.', mode: 'punitive-parent' },
  { id: 'mode_104', text: 'I attack myself with harsh internal criticism.', mode: 'punitive-parent' },
  { id: 'mode_105', text: 'I feel I don\'t deserve happiness or good things.', mode: 'punitive-parent' },
  { id: 'mode_106', text: 'I punish myself through deprivation or self-harm.', mode: 'punitive-parent' },
  { id: 'mode_107', text: 'I have a voice in my head that tells me I\'m no good.', mode: 'punitive-parent' },
  { id: 'mode_108', text: 'I feel intense guilt and shame about who I am.', mode: 'punitive-parent' },
  { id: 'mode_109', text: 'I believe I\'m fundamentally bad or evil.', mode: 'punitive-parent' },
  { id: 'mode_110', text: 'I sabotage my own success because I don\'t deserve it.', mode: 'punitive-parent' },

  // Demanding Parent Mode (10 items)
  { id: 'mode_111', text: 'I push myself relentlessly to meet impossibly high standards.', mode: 'demanding-parent' },
  { id: 'mode_112', text: 'I feel I must be perfect or I\'m a failure.', mode: 'demanding-parent' },
  { id: 'mode_113', text: 'I tell myself that good enough is never good enough.', mode: 'demanding-parent' },
  { id: 'mode_114', text: 'I criticize myself for not achieving more.', mode: 'demanding-parent' },
  { id: 'mode_115', text: 'I feel constant pressure to perform and excel.', mode: 'demanding-parent' },
  { id: 'mode_116', text: 'I can never rest or relax because there\'s always more to do.', mode: 'demanding-parent' },
  { id: 'mode_117', text: 'I invalidate my accomplishments because they\'re not good enough.', mode: 'demanding-parent' },
  { id: 'mode_118', text: 'I feel guilty when I\'m not being productive.', mode: 'demanding-parent' },
  { id: 'mode_119', text: 'I should be able to do everything perfectly without help.', mode: 'demanding-parent' },
  { id: 'mode_120', text: 'I set unrealistic expectations for myself and feel like a failure when I don\'t meet them.', mode: 'demanding-parent' },

  // Healthy Adult Mode (4 items)
  { id: 'mode_121', text: 'I can identify and meet my needs in a balanced way.', mode: 'healthy-adult' },
  { id: 'mode_122', text: 'I can set healthy boundaries and stand up for myself respectfully.', mode: 'healthy-adult' },
  { id: 'mode_123', text: 'I can regulate my emotions and respond thoughtfully rather than react impulsively.', mode: 'healthy-adult' },
  { id: 'mode_124', text: 'I can nurture my inner child modes and challenge my maladaptive parent modes.', mode: 'healthy-adult' }
];

// ============================================================================
// Coping Style Assessment - 90 items
// ============================================================================

const COPING_STYLE_ITEMS: CopingItem[] = [
  // Surrender Coping (30 items)
  { id: 'cope_1', text: 'When I feel abandoned, I become clingy and desperate.', copingStyle: 'surrender', associatedSchema: 'abandonment' },
  { id: 'cope_2', text: 'I accept that people will eventually leave me.', copingStyle: 'surrender', associatedSchema: 'abandonment' },
  { id: 'cope_3', text: 'I choose partners who are distant or unavailable.', copingStyle: 'surrender', associatedSchema: 'abandonment' },
  { id: 'cope_4', text: 'I expect to be hurt or betrayed, and I\'m rarely surprised when it happens.', copingStyle: 'surrender', associatedSchema: 'mistrust-abuse' },
  { id: 'cope_5', text: 'I let people take advantage of me because that\'s just how life is.', copingStyle: 'surrender', associatedSchema: 'mistrust-abuse' },
  { id: 'cope_6', text: 'I accept that no one will ever really love me.', copingStyle: 'surrender', associatedSchema: 'emotional-deprivation' },
  { id: 'cope_7', text: 'I don\'t ask for affection because I know I won\'t get it.', copingStyle: 'surrender', associatedSchema: 'emotional-deprivation' },
  { id: 'cope_8', text: 'I accept that I\'m defective and unlovable.', copingStyle: 'surrender', associatedSchema: 'defectiveness-shame' },
  { id: 'cope_9', text: 'I hide who I really am because I know people would reject me.', copingStyle: 'surrender', associatedSchema: 'defectiveness-shame' },
  { id: 'cope_10', text: 'I accept that I don\'t fit in anywhere.', copingStyle: 'surrender', associatedSchema: 'social-isolation' },
  { id: 'cope_11', text: 'I stay on the sidelines because I know I\'m different.', copingStyle: 'surrender', associatedSchema: 'social-isolation' },
  { id: 'cope_12', text: 'I rely on others to take care of me because I can\'t do it myself.', copingStyle: 'surrender', associatedSchema: 'dependence-incompetence' },
  { id: 'cope_13', text: 'I avoid taking on responsibilities because I know I\'ll fail.', copingStyle: 'surrender', associatedSchema: 'dependence-incompetence' },
  { id: 'cope_14', text: 'I constantly worry about disasters and let that control my life.', copingStyle: 'surrender', associatedSchema: 'vulnerability' },
  { id: 'cope_15', text: 'I avoid taking risks because something bad will definitely happen.', copingStyle: 'surrender', associatedSchema: 'vulnerability' },
  { id: 'cope_16', text: 'I let my parent(s) control my life because I need them.', copingStyle: 'surrender', associatedSchema: 'enmeshment' },
  { id: 'cope_17', text: 'I have trouble making decisions without checking with my parent(s) first.', copingStyle: 'surrender', associatedSchema: 'enmeshment' },
  { id: 'cope_18', text: 'I accept that I\'m incompetent and will always fail.', copingStyle: 'surrender', associatedSchema: 'failure' },
  { id: 'cope_19', text: 'I don\'t try hard because I know I won\'t succeed anyway.', copingStyle: 'surrender', associatedSchema: 'failure' },
  { id: 'cope_20', text: 'I give up on my goals when they become difficult.', copingStyle: 'surrender', associatedSchema: 'insufficient-self-control' },
  { id: 'cope_21', text: 'I accept that I have no willpower or self-discipline.', copingStyle: 'surrender', associatedSchema: 'insufficient-self-control' },
  { id: 'cope_22', text: 'I let others dominate me and make my decisions.', copingStyle: 'surrender', associatedSchema: 'subjugation' },
  { id: 'cope_23', text: 'I go along with what others want without expressing my own needs.', copingStyle: 'surrender', associatedSchema: 'subjugation' },
  { id: 'cope_24', text: 'I put everyone else\'s needs before mine, even when it hurts me.', copingStyle: 'surrender', associatedSchema: 'self-sacrifice' },
  { id: 'cope_25', text: 'I take care of others constantly because that\'s my role.', copingStyle: 'surrender', associatedSchema: 'self-sacrifice' },
  { id: 'cope_26', text: 'I constantly seek approval and validation from others.', copingStyle: 'surrender', associatedSchema: 'approval-seeking' },
  { id: 'cope_27', text: 'I make decisions based entirely on what will make others like me.', copingStyle: 'surrender', associatedSchema: 'approval-seeking' },
  { id: 'cope_28', text: 'I expect the worst outcome in every situation.', copingStyle: 'surrender', associatedSchema: 'negativity-pessimism' },
  { id: 'cope_29', text: 'I focus on what could go wrong rather than what could go right.', copingStyle: 'surrender', associatedSchema: 'negativity-pessimism' },
  { id: 'cope_30', text: 'I accept that I\'m cold and unemotional; that\'s just who I am.', copingStyle: 'surrender', associatedSchema: 'emotional-inhibition' },

  // Avoidance Coping (30 items)
  { id: 'cope_31', text: 'I avoid close relationships to prevent being abandoned.', copingStyle: 'avoidance', associatedSchema: 'abandonment' },
  { id: 'cope_32', text: 'I keep people at a distance so they can\'t hurt me.', copingStyle: 'avoidance', associatedSchema: 'abandonment' },
  { id: 'cope_33', text: 'I avoid trusting anyone to protect myself from betrayal.', copingStyle: 'avoidance', associatedSchema: 'mistrust-abuse' },
  { id: 'cope_34', text: 'I stay guarded and never reveal my true self.', copingStyle: 'avoidance', associatedSchema: 'mistrust-abuse' },
  { id: 'cope_35', text: 'I avoid situations where I might need emotional support.', copingStyle: 'avoidance', associatedSchema: 'emotional-deprivation' },
  { id: 'cope_36', text: 'I don\'t let myself want affection because I won\'t get it anyway.', copingStyle: 'avoidance', associatedSchema: 'emotional-deprivation' },
  { id: 'cope_37', text: 'I avoid intimacy so no one will discover my flaws.', copingStyle: 'avoidance', associatedSchema: 'defectiveness-shame' },
  { id: 'cope_38', text: 'I keep secrets about myself to avoid shame.', copingStyle: 'avoidance', associatedSchema: 'defectiveness-shame' },
  { id: 'cope_39', text: 'I avoid social situations to prevent feeling excluded.', copingStyle: 'avoidance', associatedSchema: 'social-isolation' },
  { id: 'cope_40', text: 'I isolate myself rather than risk rejection.', copingStyle: 'avoidance', associatedSchema: 'social-isolation' },
  { id: 'cope_41', text: 'I avoid making decisions independently to prevent mistakes.', copingStyle: 'avoidance', associatedSchema: 'dependence-incompetence' },
  { id: 'cope_42', text: 'I stay dependent on others to avoid having to be responsible.', copingStyle: 'avoidance', associatedSchema: 'dependence-incompetence' },
  { id: 'cope_43', text: 'I avoid anything that feels risky or uncertain.', copingStyle: 'avoidance', associatedSchema: 'vulnerability' },
  { id: 'cope_44', text: 'I stay in my comfort zone to prevent bad things from happening.', copingStyle: 'avoidance', associatedSchema: 'vulnerability' },
  { id: 'cope_45', text: 'I avoid separating from my parent(s) or becoming too independent.', copingStyle: 'avoidance', associatedSchema: 'enmeshment' },
  { id: 'cope_46', text: 'I don\'t develop my own identity to keep the peace with my family.', copingStyle: 'avoidance', associatedSchema: 'enmeshment' },
  { id: 'cope_47', text: 'I avoid challenging tasks to prevent failure.', copingStyle: 'avoidance', associatedSchema: 'failure' },
  { id: 'cope_48', text: 'I don\'t set goals because I\'m afraid I won\'t achieve them.', copingStyle: 'avoidance', associatedSchema: 'failure' },
  { id: 'cope_49', text: 'I procrastinate to avoid having to commit to anything.', copingStyle: 'avoidance', associatedSchema: 'insufficient-self-control' },
  { id: 'cope_50', text: 'I distract myself constantly to avoid boredom or discipline.', copingStyle: 'avoidance', associatedSchema: 'insufficient-self-control' },
  { id: 'cope_51', text: 'I avoid conflict by never expressing my needs or opinions.', copingStyle: 'avoidance', associatedSchema: 'subjugation' },
  { id: 'cope_52', text: 'I stay passive to prevent others from getting angry.', copingStyle: 'avoidance', associatedSchema: 'subjugation' },
  { id: 'cope_53', text: 'I avoid asking for help because I don\'t want to burden others.', copingStyle: 'avoidance', associatedSchema: 'self-sacrifice' },
  { id: 'cope_54', text: 'I keep giving even when exhausted to avoid feeling selfish.', copingStyle: 'avoidance', associatedSchema: 'self-sacrifice' },
  { id: 'cope_55', text: 'I avoid situations where I might be judged or criticized.', copingStyle: 'avoidance', associatedSchema: 'approval-seeking' },
  { id: 'cope_56', text: 'I hide my true opinions to avoid disapproval.', copingStyle: 'avoidance', associatedSchema: 'approval-seeking' },
  { id: 'cope_57', text: 'I avoid hoping for good outcomes to protect myself from disappointment.', copingStyle: 'avoidance', associatedSchema: 'negativity-pessimism' },
  { id: 'cope_58', text: 'I don\'t plan for the future because something bad will ruin it.', copingStyle: 'avoidance', associatedSchema: 'negativity-pessimism' },
  { id: 'cope_59', text: 'I avoid expressing emotions to stay in control.', copingStyle: 'avoidance', associatedSchema: 'emotional-inhibition' },
  { id: 'cope_60', text: 'I suppress my feelings to avoid being vulnerable.', copingStyle: 'avoidance', associatedSchema: 'emotional-inhibition' },

  // Overcompensation Coping (30 items)
  { id: 'cope_61', text: 'I act fiercely independent to prove I don\'t need anyone.', copingStyle: 'overcompensation', associatedSchema: 'abandonment' },
  { id: 'cope_62', text: 'I push people away first before they can leave me.', copingStyle: 'overcompensation', associatedSchema: 'abandonment' },
  { id: 'cope_63', text: 'I attack others before they can hurt me.', copingStyle: 'overcompensation', associatedSchema: 'mistrust-abuse' },
  { id: 'cope_64', text: 'I test people constantly to see if they\'ll betray me.', copingStyle: 'overcompensation', associatedSchema: 'mistrust-abuse' },
  { id: 'cope_65', text: 'I act like I don\'t need affection or care from anyone.', copingStyle: 'overcompensation', associatedSchema: 'emotional-deprivation' },
  { id: 'cope_66', text: 'I become the caretaker so I don\'t have to admit I need care.', copingStyle: 'overcompensation', associatedSchema: 'emotional-deprivation' },
  { id: 'cope_67', text: 'I act superior and perfect to hide my flaws.', copingStyle: 'overcompensation', associatedSchema: 'defectiveness-shame' },
  { id: 'cope_68', text: 'I criticize others harshly to feel less defective myself.', copingStyle: 'overcompensation', associatedSchema: 'defectiveness-shame' },
  { id: 'cope_69', text: 'I act like a lone wolf who doesn\'t need social connection.', copingStyle: 'overcompensation', associatedSchema: 'social-isolation' },
  { id: 'cope_70', text: 'I reject others before they can reject me.', copingStyle: 'overcompensation', associatedSchema: 'social-isolation' },
  { id: 'cope_71', text: 'I refuse help and do everything myself to prove I\'m capable.', copingStyle: 'overcompensation', associatedSchema: 'dependence-incompetence' },
  { id: 'cope_72', text: 'I take on more than I can handle to show I\'m competent.', copingStyle: 'overcompensation', associatedSchema: 'dependence-incompetence' },
  { id: 'cope_73', text: 'I take excessive risks to prove I\'m not afraid.', copingStyle: 'overcompensation', associatedSchema: 'vulnerability' },
  { id: 'cope_74', text: 'I act reckless to show nothing scares me.', copingStyle: 'overcompensation', associatedSchema: 'vulnerability' },
  { id: 'cope_75', text: 'I rebel against my family and cut them off completely.', copingStyle: 'overcompensation', associatedSchema: 'enmeshment' },
  { id: 'cope_76', text: 'I create extreme distance to prove I have my own identity.', copingStyle: 'overcompensation', associatedSchema: 'enmeshment' },
  { id: 'cope_77', text: 'I become a workaholic to prove I\'m not a failure.', copingStyle: 'overcompensation', associatedSchema: 'failure' },
  { id: 'cope_78', text: 'I constantly seek achievements to prove my worth.', copingStyle: 'overcompensation', associatedSchema: 'failure' },
  { id: 'cope_79', text: 'I act entitled and demand special treatment.', copingStyle: 'overcompensation', associatedSchema: 'entitlement-grandiosity' },
  { id: 'cope_80', text: 'I break rules to show I\'m above them.', copingStyle: 'overcompensation', associatedSchema: 'entitlement-grandiosity' },
  { id: 'cope_81', text: 'I become controlling and domineering.', copingStyle: 'overcompensation', associatedSchema: 'subjugation' },
  { id: 'cope_82', text: 'I refuse to compromise to avoid feeling subjugated.', copingStyle: 'overcompensation', associatedSchema: 'subjugation' },
  { id: 'cope_83', text: 'I refuse to help others and focus only on myself.', copingStyle: 'overcompensation', associatedSchema: 'self-sacrifice' },
  { id: 'cope_84', text: 'I demand that others take care of my needs for once.', copingStyle: 'overcompensation', associatedSchema: 'self-sacrifice' },
  { id: 'cope_85', text: 'I act like I don\'t care what anyone thinks of me.', copingStyle: 'overcompensation', associatedSchema: 'approval-seeking' },
  { id: 'cope_86', text: 'I deliberately provoke disapproval to prove I\'m independent.', copingStyle: 'overcompensation', associatedSchema: 'approval-seeking' },
  { id: 'cope_87', text: 'I act overly optimistic to deny negative feelings.', copingStyle: 'overcompensation', associatedSchema: 'negativity-pessimism' },
  { id: 'cope_88', text: 'I take on too much to prove everything will work out.', copingStyle: 'overcompensation', associatedSchema: 'negativity-pessimism' },
  { id: 'cope_89', text: 'I act overly emotional and dramatic.', copingStyle: 'overcompensation', associatedSchema: 'emotional-inhibition' },
  { id: 'cope_90', text: 'I express emotions excessively to prove I\'m not cold.', copingStyle: 'overcompensation', associatedSchema: 'emotional-inhibition' }
];

// ============================================================================
// Trigger Pattern Assessment - 120 items
// ============================================================================

const TRIGGER_PATTERN_ITEMS: TriggerItem[] = [
  // Interpersonal Triggers (30 items)
  { id: 'trig_1', text: 'When someone cancels plans with me at the last minute.', category: 'interpersonal' },
  { id: 'trig_2', text: 'When people don\'t return my calls or messages promptly.', category: 'interpersonal' },
  { id: 'trig_3', text: 'When I feel excluded from social gatherings.', category: 'interpersonal' },
  { id: 'trig_4', text: 'When someone criticizes me in front of others.', category: 'interpersonal' },
  { id: 'trig_5', text: 'When people act distant or cold toward me.', category: 'interpersonal' },
  { id: 'trig_6', text: 'When I sense someone is lying to me.', category: 'interpersonal' },
  { id: 'trig_7', text: 'When people invade my personal space or boundaries.', category: 'interpersonal' },
  { id: 'trig_8', text: 'When I feel misunderstood or not listened to.', category: 'interpersonal' },
  { id: 'trig_9', text: 'When someone breaks a promise.', category: 'interpersonal' },
  { id: 'trig_10', text: 'When people act like they know better than me.', category: 'interpersonal' },
  { id: 'trig_11', text: 'When someone tries to control or dominate me.', category: 'interpersonal' },
  { id: 'trig_12', text: 'When I\'m teased or mocked, even playfully.', category: 'interpersonal' },
  { id: 'trig_13', text: 'When people are late or unreliable.', category: 'interpersonal' },
  { id: 'trig_14', text: 'When someone dismisses my feelings or concerns.', category: 'interpersonal' },
  { id: 'trig_15', text: 'When I feel judged or evaluated by others.', category: 'interpersonal' },
  { id: 'trig_16', text: 'When people don\'t appreciate what I do for them.', category: 'interpersonal' },
  { id: 'trig_17', text: 'When someone questions my decisions or choices.', category: 'interpersonal' },
  { id: 'trig_18', text: 'When I\'m compared unfavorably to others.', category: 'interpersonal' },
  { id: 'trig_19', text: 'When people seem disappointed in me.', category: 'interpersonal' },
  { id: 'trig_20', text: 'When I\'m left out of conversations or activities.', category: 'interpersonal' },
  { id: 'trig_21', text: 'When someone takes credit for my work or ideas.', category: 'interpersonal' },
  { id: 'trig_22', text: 'When people act superior or condescending.', category: 'interpersonal' },
  { id: 'trig_23', text: 'When someone interrupts me when I\'m speaking.', category: 'interpersonal' },
  { id: 'trig_24', text: 'When I feel like I\'m being taken advantage of.', category: 'interpersonal' },
  { id: 'trig_25', text: 'When people make demands on my time without asking.', category: 'interpersonal' },
  { id: 'trig_26', text: 'When someone I trust betrays my confidence.', category: 'interpersonal' },
  { id: 'trig_27', text: 'When I\'m in large groups of people I don\'t know well.', category: 'interpersonal' },
  { id: 'trig_28', text: 'When people act fake or inauthentic around me.', category: 'interpersonal' },
  { id: 'trig_29', text: 'When someone tries to fix or change me.', category: 'interpersonal' },
  { id: 'trig_30', text: 'When I feel obligated to socialize when I need alone time.', category: 'interpersonal' },

  // Performance/Achievement Triggers (25 items)
  { id: 'trig_31', text: 'When I make a mistake at work or school.', category: 'performance' },
  { id: 'trig_32', text: 'When I don\'t meet my own standards or expectations.', category: 'performance' },
  { id: 'trig_33', text: 'When I receive critical feedback on my work.', category: 'performance' },
  { id: 'trig_34', text: 'When others seem to be more successful than me.', category: 'performance' },
  { id: 'trig_35', text: 'When I\'m given a task I\'m not sure I can complete.', category: 'performance' },
  { id: 'trig_36', text: 'When I have to perform in front of others.', category: 'performance' },
  { id: 'trig_37', text: 'When I fail to achieve a goal I set for myself.', category: 'performance' },
  { id: 'trig_38', text: 'When I\'m in competitive situations.', category: 'performance' },
  { id: 'trig_39', text: 'When I feel I\'m not good enough at something.', category: 'performance' },
  { id: 'trig_40', text: 'When deadlines are approaching and I\'m behind.', category: 'performance' },
  { id: 'trig_41', text: 'When I\'m evaluated or assessed by authority figures.', category: 'performance' },
  { id: 'trig_42', text: 'When I have to learn new skills quickly.', category: 'performance' },
  { id: 'trig_43', text: 'When I see others achieve things effortlessly that I struggle with.', category: 'performance' },
  { id: 'trig_44', text: 'When I receive praise that feels undeserved.', category: 'performance' },
  { id: 'trig_45', text: 'When I have to delegate tasks instead of doing them myself.', category: 'performance' },
  { id: 'trig_46', text: 'When my work is scrutinized or examined closely.', category: 'performance' },
  { id: 'trig_47', text: 'When I\'m not the best at something I care about.', category: 'performance' },
  { id: 'trig_48', text: 'When I have to ask for help because I can\'t figure something out.', category: 'performance' },
  { id: 'trig_49', text: 'When I procrastinate and feel guilty about wasted time.', category: 'performance' },
  { id: 'trig_50', text: 'When I\'m promoted or given more responsibility.', category: 'performance' },
  { id: 'trig_51', text: 'When I\'m faced with tasks that require sustained effort.', category: 'performance' },
  { id: 'trig_52', text: 'When I don\'t get recognition I feel I deserve.', category: 'performance' },
  { id: 'trig_53', text: 'When I have to make important decisions under pressure.', category: 'performance' },
  { id: 'trig_54', text: 'When I feel I\'m falling behind others in my career or life.', category: 'performance' },
  { id: 'trig_55', text: 'When I have to admit I don\'t know something.', category: 'performance' },

  // Intimacy/Vulnerability Triggers (20 items)
  { id: 'trig_56', text: 'When someone gets emotionally close to me.', category: 'intimacy' },
  { id: 'trig_57', text: 'When I\'m asked to share my feelings.', category: 'intimacy' },
  { id: 'trig_58', text: 'When someone wants more commitment from me.', category: 'intimacy' },
  { id: 'trig_59', text: 'When people see me cry or show weakness.', category: 'intimacy' },
  { id: 'trig_60', text: 'When someone says "I love you" or expresses deep affection.', category: 'intimacy' },
  { id: 'trig_61', text: 'When physical intimacy is expected or initiated.', category: 'intimacy' },
  { id: 'trig_62', text: 'When I have to talk about my past or childhood.', category: 'intimacy' },
  { id: 'trig_63', text: 'When someone wants to spend all their time with me.', category: 'intimacy' },
  { id: 'trig_64', text: 'When I feel dependent on someone.', category: 'intimacy' },
  { id: 'trig_65', text: 'When someone expresses concern about my well-being.', category: 'intimacy' },
  { id: 'trig_66', text: 'When I\'m in situations that require emotional openness.', category: 'intimacy' },
  { id: 'trig_67', text: 'When someone asks me deep personal questions.', category: 'intimacy' },
  { id: 'trig_68', text: 'When people try to take care of me or nurture me.', category: 'intimacy' },
  { id: 'trig_69', text: 'When I have to trust someone completely.', category: 'intimacy' },
  { id: 'trig_70', text: 'When romantic partners want to discuss "the relationship."', category: 'intimacy' },
  { id: 'trig_71', text: 'When I feel emotionally exposed or vulnerable.', category: 'intimacy' },
  { id: 'trig_72', text: 'When someone wants to know my flaws and insecurities.', category: 'intimacy' },
  { id: 'trig_73', text: 'When I have to express needs or ask for what I want.', category: 'intimacy' },
  { id: 'trig_74', text: 'When people want me to be more emotionally available.', category: 'intimacy' },
  { id: 'trig_75', text: 'When I have to admit I care deeply about someone.', category: 'intimacy' },

  // Autonomy/Control Triggers (20 items)
  { id: 'trig_76', text: 'When people tell me what to do.', category: 'autonomy' },
  { id: 'trig_77', text: 'When I feel my choices are being restricted.', category: 'autonomy' },
  { id: 'trig_78', text: 'When someone tries to manage or micromanage me.', category: 'autonomy' },
  { id: 'trig_79', text: 'When I have to follow rules that don\'t make sense to me.', category: 'autonomy' },
  { id: 'trig_80', text: 'When people make decisions for me without asking.', category: 'autonomy' },
  { id: 'trig_81', text: 'When my freedom or independence is threatened.', category: 'autonomy' },
  { id: 'trig_82', text: 'When I have to ask permission for things.', category: 'autonomy' },
  { id: 'trig_83', text: 'When people question my right to make my own choices.', category: 'autonomy' },
  { id: 'trig_84', text: 'When I feel trapped or stuck in a situation.', category: 'autonomy' },
  { id: 'trig_85', text: 'When others expect me to conform to their expectations.', category: 'autonomy' },
  { id: 'trig_86', text: 'When I have to rely on others for basic needs.', category: 'autonomy' },
  { id: 'trig_87', text: 'When people impose their schedule or plans on me.', category: 'autonomy' },
  { id: 'trig_88', text: 'When I can\'t do things my own way.', category: 'autonomy' },
  { id: 'trig_89', text: 'When authority figures act controlling or rigid.', category: 'autonomy' },
  { id: 'trig_90', text: 'When I have to follow someone else\'s lead.', category: 'autonomy' },
  { id: 'trig_91', text: 'When people act possessive or jealous of my time.', category: 'autonomy' },
  { id: 'trig_92', text: 'When I feel obligated to participate in things I don\'t want to do.', category: 'autonomy' },
  { id: 'trig_93', text: 'When someone checks up on me or monitors my activities.', category: 'autonomy' },
  { id: 'trig_94', text: 'When I\'m expected to be available at all times.', category: 'autonomy' },
  { id: 'trig_95', text: 'When people don\'t respect my boundaries.', category: 'autonomy' },

  // Rejection/Criticism Triggers (25 items)
  { id: 'trig_96', text: 'When someone looks at me with disapproval.', category: 'rejection' },
  { id: 'trig_97', text: 'When I\'m not invited to social events others are attending.', category: 'rejection' },
  { id: 'trig_98', text: 'When people don\'t laugh at my jokes.', category: 'rejection' },
  { id: 'trig_99', text: 'When someone says no to my requests.', category: 'rejection' },
  { id: 'trig_100', text: 'When I\'m ignored or overlooked.', category: 'rejection' },
  { id: 'trig_101', text: 'When romantic interest in me seems to fade.', category: 'rejection' },
  { id: 'trig_102', text: 'When people don\'t respond enthusiastically to my ideas.', category: 'rejection' },
  { id: 'trig_103', text: 'When I sense I\'m not someone\'s favorite.', category: 'rejection' },
  { id: 'trig_104', text: 'When feedback focuses on what I did wrong rather than right.', category: 'rejection' },
  { id: 'trig_105', text: 'When I\'m corrected or told I\'m mistaken.', category: 'rejection' },
  { id: 'trig_106', text: 'When someone ends a conversation abruptly with me.', category: 'rejection' },
  { id: 'trig_107', text: 'When people seem unimpressed by my accomplishments.', category: 'rejection' },
  { id: 'trig_108', text: 'When I\'m not chosen for something I want.', category: 'rejection' },
  { id: 'trig_109', text: 'When someone unfriends or unfollows me on social media.', category: 'rejection' },
  { id: 'trig_110', text: 'When people don\'t validate my experiences or feelings.', category: 'rejection' },
  { id: 'trig_111', text: 'When I\'m left on "read" and not responded to.', category: 'rejection' },
  { id: 'trig_112', text: 'When someone doesn\'t remember important things about me.', category: 'rejection' },
  { id: 'trig_113', text: 'When I\'m the last to be picked or chosen.', category: 'rejection' },
  { id: 'trig_114', text: 'When people talk about plans in front of me that I\'m not part of.', category: 'rejection' },
  { id: 'trig_115', text: 'When my contributions are overlooked in group settings.', category: 'rejection' },
  { id: 'trig_116', text: 'When someone I admire doesn\'t seem to like me back.', category: 'rejection' },
  { id: 'trig_117', text: 'When I feel like people are talking about me behind my back.', category: 'rejection' },
  { id: 'trig_118', text: 'When someone acts like they regret spending time with me.', category: 'rejection' },
  { id: 'trig_119', text: 'When I\'m given negative ratings or reviews.', category: 'rejection' },
  { id: 'trig_120', text: 'When people seem to prefer others over me.', category: 'rejection' }
];

// ============================================================================
// Exported Test Definitions
// ============================================================================

export const SCHEMA_TEST_ITEMS: Record<SchemaTestId, SchemaTestItems> = {
  'core-schema': {
    testId: 'core-schema',
    label: 'Core Schema Assessment (YSQ-S3)',
    instructions: 'Rate each statement based on how well it describes you over your lifetime. There are no right or wrong answers. Please answer as honestly as possible.',
    likertLegend: LIKERT_SCALE,
    items: CORE_SCHEMA_ITEMS,
    batchSize: 15 // Show 15 items at a time for UI pagination
  },
  'mode-identification': {
    testId: 'mode-identification',
    label: 'Mode Identification Assessment',
    instructions: 'Rate each statement based on how often you experience this mode or state. Think about different situations in your life and how you respond emotionally.',
    likertLegend: LIKERT_SCALE,
    items: MODE_IDENTIFICATION_ITEMS,
    batchSize: 15
  },
  'coping-style': {
    testId: 'coping-style',
    label: 'Coping Style Assessment',
    instructions: 'Rate each statement based on how often you use this coping strategy when you\'re triggered or stressed. Consider your typical patterns across different situations.',
    likertLegend: LIKERT_SCALE,
    items: COPING_STYLE_ITEMS,
    batchSize: 15
  },
  'trigger-pattern': {
    testId: 'trigger-pattern',
    label: 'Trigger Pattern Assessment',
    instructions: 'Rate how much each situation triggers strong emotional reactions in you. Consider both the frequency and intensity of your response.',
    likertLegend: LIKERT_SCALE,
    items: TRIGGER_PATTERN_ITEMS,
    batchSize: 15
  }
};

/**
 * Get test items for a specific test
 */
export function getSchemaTestItems(testId: SchemaTestId): SchemaTestItems {
  return SCHEMA_TEST_ITEMS[testId];
}

/**
 * Get item count for a specific test
 */
export function getTestItemCount(testId: SchemaTestId): number {
  return SCHEMA_TEST_ITEMS[testId].items.length;
}

/**
 * Get total item count across all tests
 */
export function getTotalItemCount(): number {
  return Object.values(SCHEMA_TEST_ITEMS).reduce((sum, test) => sum + test.items.length, 0);
}
