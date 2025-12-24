/**
 * Lazy loaders for large data files
 * Dynamically import data files only when needed to reduce initial bundle size
 * Removes 363KB from initial bundle
 */

export const loadILPQuizzes = async () => {
  const module = await import('../data/ilpGraphQuizzes');
  return module.ilpGraphQuizzes;
};

export const loadMeditationPractices = async () => {
  const module = await import('../data/meditationPractices');
  return module.meditationPractices;
};

export const loadBioenergeneticsLibrary = async () => {
  const module = await import('../data/bioenergeneticsLibrary');
  return module.bioenergeneticsPractices;
};

export const loadBiasLibrary = async () => {
  const module = await import('../data/biasLibrary');
  return module.BIAS_LIBRARY;
};

export const loadHealingAudios = async () => {
  const module = await import('../data/healingAudios');
  return module.healingAudios;
};
