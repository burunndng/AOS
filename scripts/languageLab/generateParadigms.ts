import { neoLatinLexicon, LexiconEntry } from '../../services/languageLabLexicons';
import { generateParadigm } from '../../services/languageLabMorphology';

const args = process.argv.slice(2);
const langArg = args.indexOf('--lang');
const wordArg = args.indexOf('--word');

if (langArg === -1 || wordArg === -1) {
  console.log('Usage: npx tsx generateParadigms.ts --lang <lang> --word <word>');
  process.exit(1);
}

const lang = args[langArg + 1];
const targetWord = args[wordArg + 1];

const LEXICONS: Record<string, LexiconEntry[]> = {
  'neo-latin': neoLatinLexicon,
};

const lexicon = LEXICONS[lang];
if (!lexicon) {
  console.error(`Error: Language "${lang}" not found.`);
  process.exit(1);
}

const entry = lexicon.find(l => l.w === targetWord);
if (!entry) {
  console.error(`Error: Word "${targetWord}" not found in ${lang} lexicon.`);
  process.exit(1);
}

const result = generateParadigm(entry, lang);

console.log(`
Inflection Table for: ${result.headword} (${entry.g})`);
console.log('='.repeat(40));

const roles = Object.keys(result.paradigm);
const maxRoleLen = Math.max(...roles.map(r => r.length));

roles.forEach(role => {
  console.log(`${role.padEnd(maxRoleLen)} | ${result.paradigm[role]}`);
});
console.log('='.repeat(40));
