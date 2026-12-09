import type { AnswerKey, FirstSessionAnswers } from './model';

export const privacyCopy = 'You can explore without an account. Sign in to save and revisit in this browser. Saved experiments do not sync across devices. This exercise does not send your answers to AI.';
export const unsavedCopy = 'Unsaved answers stay on this screen only. Leaving or reloading loses them. Signing in elsewhere may reset an unsaved exercise.';

export const prompts: Record<AnswerKey, { question: string; guidance: string }> = {
  situation: { question: 'What situation would you like to explore?', guidance: 'A meeting, conversation, decision or recurring difficulty.' },
  prediction: { question: 'What do you expect might happen?', guidance: 'Try to describe something you could observe.' },
  alternatives: { question: 'What else might explain what is happening?', guidance: 'An alternative can be positive, neutral or difficult. It only needs to be plausible.' },
  smallTest: { question: 'What could you do or notice to learn more?', guidance: 'Observing first can be appropriate. Choose something manageable and safe for your situation.' },
  evidence: { question: 'What would you look for?', guidance: 'What might support, challenge or complicate your expectation?' },
  takeaway: { question: 'What do you want to remember or try?', guidance: 'Keep what is useful. You do not have to reach a conclusion.' },
};

export const exampleAnswers: FirstSessionAnswers = {
  situation: 'Alex often has ideas during team meetings but stays quiet. Afterwards, Alex feels frustrated and wonders why speaking up feels so difficult.',
  prediction: 'If I share an unfinished idea, my manager will dismiss it before I can explain.',
  alternatives: 'The manager may interrupt everyone. The meeting format may leave little space for unfinished ideas. Previous experiences may make interruption feel especially likely. The manager might be receptive; Alex does not yet have enough information.',
  smallTest: 'In the next meeting, ask one question about a topic Alex already knows well and notice how the manager responds. Alternatively, first observe how the manager responds when other people ask questions.',
  evidence: 'An open response may challenge the expectation in this situation. Dismissal may support the concern. An unclear response may mean more information is needed.',
  takeaway: 'Use what happened to decide whether another test or a different approach makes sense.',
};

export const exampleNotes: Record<AnswerKey, string> = {
  situation: 'What might Alex be expecting if they speak? “People will think my idea is stupid” is one possibility, not the only explanation.',
  prediction: '“Nobody respects me” may capture a feeling, but it is broad and difficult to test directly. This prediction describes something Alex could notice.',
  alternatives: 'None of these explanations is established fact. A useful alternative does not have to be more positive.',
  smallTest: 'Direct confrontation is not always safe or appropriate. An observation can be a small test too.',
  evidence: 'One observation does not prove a belief true or false. A cautious interpretation can be appropriate.',
  takeaway: 'The prediction, the small test and what to notice can guide a return visit. Alex does not need to force a conclusion.',
};
