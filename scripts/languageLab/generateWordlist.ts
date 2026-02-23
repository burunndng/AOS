import { neoLatinLexicon, sanskritLexicon, quenyaLexicon, esperantoLexicon, LexiconEntry } from '../../services/languageLabLexicons';

const args = process.argv.slice(2);
const langArg = args.indexOf('--lang');
const formatArg = args.indexOf('--format');

if (langArg === -1) {
  console.log('Usage: npx tsx generateWordlist.ts --lang <lang> [--format <csv|json|table>]');
  process.exit(1);
}

const lang = args[langArg + 1];
const format = formatArg === -1 ? 'table' : args[formatArg + 1];

const LEXICONS: Record<string, LexiconEntry[]> = {
  'neo-latin': neoLatinLexicon,
  'living-sanskrit': sanskritLexicon,
  'quenya': quenyaLexicon,
  'evolved-esperanto': esperantoLexicon,
};

const lexicon = LEXICONS[lang];
if (!lexicon) {
  console.error(`Error: Language "${lang}" not found.`);
  process.exit(1);
}

if (format === 'json') {
  console.log(JSON.stringify(lexicon, null, 2));
} else if (format === 'csv') {
  console.log('word,grammar,english');
  lexicon.forEach(e => console.log(`${e.w},${e.g},${e.e}`));
} else {
  console.log(`
Wordlist: ${lang} (${lexicon.length} entries)`);
  console.log('='.repeat(60));
  console.log(`${'WORD'.padEnd(20)} | ${'GRAMMAR'.padEnd(15)} | ${'ENGLISH'}`);
  console.log('-'.repeat(60));
  lexicon.forEach(e => {
    console.log(`${e.w.padEnd(20)} | ${e.g.padEnd(15)} | ${e.e}`);
  });
}
