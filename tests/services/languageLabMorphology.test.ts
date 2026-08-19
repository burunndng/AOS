import { describe, it, expect } from 'vitest';
import { 
  analyzePhraseNeoLatin, 
  analyzePhraseSanskrit, 
  analyzePhraseQuenya, 
  analyzePhraseEsperanto,
  generateParadigm 
} from '../../services/languageLabMorphology';
import { neoLatinLexicon, sanskritLexicon, quenyaLexicon, esperantoLexicon } from '../../services/languageLabLexicons';

describe('Language Lab Morphological Engines', () => {
  
  describe('Neo-Latin Engine', () => {
    it('inflects a 1st declension feminine noun correctly (terra)', () => {
      const result = analyzePhraseNeoLatin(['terra'], neoLatinLexicon);
      expect(result.romanization).toBe('terra');
      expect(result.forms[0].role).toBe('noun.nom.sg');
    });

    it('inflects a 2nd declension masculine noun correctly (amicus)', () => {
      const result = analyzePhraseNeoLatin(['amicus'], neoLatinLexicon);
      expect(result.romanization).toBe('amicus');
    });

    it('handles unknown words gracefully', () => {
      const result = analyzePhraseNeoLatin(['unknownword'], neoLatinLexicon);
      expect(result.forms[0].role).toBe('unknown');
    });
  });

  describe('Sanskrit Engine', () => {
    it('applies basic sandhi (-as + vowel -> -o)', () => {
      // Manual test lexicon entry for "nara" if it were there, 
      // but let's use existing words. 
      // "yoga" + "agni" (fictional sequence)
      const result = analyzePhraseSanskrit(['yoga', 'agni'], sanskritLexicon);
      // "yoga" is n.m.a, so no -as here. 
      // If we had "naras agni" -> "naro agni"
      const customLex = [{ w: 'naras', g: 'n.m.a', e: 'man' }];
      const result2 = analyzePhraseSanskrit(['naras', 'agni'], [...sanskritLexicon, ...customLex]);
      expect(result2.romanization).toContain('naro agni');
    });

    it('generates Devanagari script (simplified)', () => {
      const result = analyzePhraseSanskrit(['yoga'], sanskritLexicon);
      expect(result.nativeScript).toBe('यओगअ'); 
    });
  });

  describe('Neo-Latin Engine - Advanced', () => {
    it('inflects vocative singular correctly for 3rd declension (homo)', () => {
      const entry = neoLatinLexicon.find(l => l.w === 'homo')!;
      const paradigm = generateParadigm(entry, 'neo-latin');
      expect(paradigm.paradigm['voc.sg']).toBe('homo');
    });
  });

  describe('Quenya Engine', () => {
    it('returns error message for non-attested words', () => {
      const result = analyzePhraseQuenya(['computer'], quenyaLexicon);
      expect(result.romanization).toBe("[No attested root for 'computer']");
    });

    it('finds attested words (elen)', () => {
      const result = analyzePhraseQuenya(['elen'], quenyaLexicon);
      expect(result.romanization).toBe('elen');
    });
  });

  describe('Esperanto Engine', () => {
    it('applies regular verb endings (-as)', () => {
      const result = analyzePhraseEsperanto(['ami'], esperantoLexicon);
      expect(result.romanization).toBe('amas');
    });

    it('applies regular noun endings (-o)', () => {
      const result = analyzePhraseEsperanto(['homo'], esperantoLexicon);
      expect(result.romanization).toBe('homo');
    });
  });
});
