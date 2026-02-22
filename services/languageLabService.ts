import { LanguageKey, LanguageLabResult } from '../types.ts';
import { neoLatinData, quenyaData, esperantoData, sanskritData } from './languageLabData.ts';
import { neoLatinLexicon, sanskritLexicon, quenyaLexicon, esperantoLexicon } from './languageLabLexicons';
import { 
  analyzePhraseNeoLatin, 
  analyzePhraseSanskrit, 
  analyzePhraseQuenya, 
  analyzePhraseEsperanto 
} from './languageLabMorphology';

const HISTORY_KEY = 'aura-language-lab-history';
const MAX_HISTORY = 20;

const LEXICONS = {
  'neo-latin': neoLatinLexicon,
  'living-sanskrit': sanskritLexicon,
  'quenya': quenyaLexicon,
  'evolved-esperanto': esperantoLexicon,
};

const ENGINES = {
  'neo-latin': analyzePhraseNeoLatin,
  'living-sanskrit': analyzePhraseSanskrit,
  'quenya': analyzePhraseQuenya,
  'evolved-esperanto': analyzePhraseEsperanto,
};

const DATASETS: Record<LanguageKey, any> = {
  'neo-latin': neoLatinData,
  'quenya': quenyaData,
  'evolved-esperanto': esperantoData,
  'living-sanskrit': sanskritData,
};

export async function generateLanguage(
  languageKey: LanguageKey,
  inputPhrase: string
): Promise<LanguageLabResult> {
  const dataset = DATASETS[languageKey];
  const engine = ENGINES[languageKey];
  const lexicon = LEXICONS[languageKey];

  if (!engine || !lexicon) {
    return fallbackResult(languageKey, inputPhrase);
  }

  const tokens = inputPhrase.toLowerCase().split(/\s+/).filter(Boolean);
  const morph = engine(tokens, lexicon);

  const result: LanguageLabResult = {
    languageKey,
    inputPhrase,
    romanization: morph.romanization,
    nativeScript: morph.nativeScript,
    grammaticalNotes: morph.grammaticalNotes,
    exampleSentences: dataset?.exampleSentences?.slice(0, 3).map((s: any) => ({
      original: s.sanskrit || s.quenya || s.esperanto || s.latin,
      gloss: s.gloss,
      translation: s.english
    })) || [],
    revivalPhilosophy: dataset?.revivalPhilosophy || 'Revival focused on rule-based morphological composition.',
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
    grammaticalNotes: 'Language dataset or engine unavailable.',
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
