import { LanguageKey, LanguageLabResult } from '../types.ts';
import { neoLatinData, quenyaData, esperantoData, sanskritData } from './languageLabData.ts';

const HISTORY_KEY = 'aura-language-lab-history';
const MAX_HISTORY = 20;

type LanguageDataset = typeof neoLatinData | typeof quenyaData | typeof esperantoData | typeof sanskritData;

const DATASETS: Record<LanguageKey, LanguageDataset> = {
  'neo-latin': neoLatinData,
  'quenya': quenyaData,
  'evolved-esperanto': esperantoData,
  'living-sanskrit': sanskritData,
};

/**
 * Generate a language composition from curated lexicon.
 * Input phrase is decomposed into conceptual chunks,
 * mapped to curated vocabulary, and assembled with morphology rules.
 */
export async function generateLanguage(
  languageKey: LanguageKey,
  inputPhrase: string
): Promise<LanguageLabResult> {
  const dataset = DATASETS[languageKey];
  if (!dataset) {
    return fallbackResult(languageKey, inputPhrase);
  }

  // Simple lexicon-based composition:
  // 1. Break input phrase into words
  // 2. Find semantic matches in wordBank
  // 3. Construct output with morphology rules
  // 4. Return with linguistic metadata

  const words = inputPhrase.toLowerCase().split(/\s+/);
  const translatedWords: string[] = [];

  for (const word of words) {
    // Find best match in wordBank
    const match = dataset.wordBank.find(
      w => w.english.toLowerCase().includes(word.toLowerCase()) ||
           w.english.toLowerCase() === word.toLowerCase()
    );
    if (match) {
      translatedWords.push(match.word);
    } else {
      // No match: keep English word marked
      translatedWords.push(`[${word}]`);
    }
  }

  const romanization = translatedWords.join(' ');

  // Pick first example sentence as template
  const exampleTemplate = dataset.exampleSentences[0];
  const nativeScript = (dataset as any).exampleSentences[0].devanagari || undefined;

  const result: LanguageLabResult = {
    languageKey,
    inputPhrase,
    romanization,
    nativeScript,
    grammaticalNotes: dataset.morphology.nounClasses || dataset.morphology.caseSystem,
    exampleSentences: dataset.exampleSentences.slice(0, 3).map(s => ({
      original: s.sanskrit || s.quenya || s.esperanto || s.latin,
      gloss: s.gloss,
      translation: s.english
    })),
    revivalPhilosophy: dataset.revivalPhilosophy,
    generatedAt: new Date().toISOString()
  };

  saveToHistory(result);
  return result;
}

function fallbackResult(languageKey: LanguageKey, inputPhrase: string): LanguageLabResult {
  return {
    languageKey,
    inputPhrase,
    romanization: inputPhrase,
    grammaticalNotes: 'Language dataset unavailable.',
    exampleSentences: [
      { original: inputPhrase, gloss: '—', translation: inputPhrase }
    ],
    revivalPhilosophy: 'Curated lexicon data could not be loaded.',
    generatedAt: new Date().toISOString()
  };
}

export function loadHistory(): LanguageLabResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToHistory(result: LanguageLabResult) {
  try {
    const history = loadHistory();
    const trimmed = [result, ...history].slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // localStorage unavailable
  }
}
