import { neoLatinLexicon, sanskritLexicon, quenyaLexicon, esperantoLexicon, LexiconEntry } from '../../services/languageLabLexicons';

const NEO_LATIN_TAGS = /^n\.(m|f|n)\.([1-5]i?|irr)$|^adj\.(12|3|irr)$|^v\.([1-4]|irr|irr\.dep)(\.dep)?$/;
const SANSKRIT_TAGS = /^n\.(m|f|n)\.(a|ā|i|u|ī|ū|c|n)$|^v\.([1-9]|10)[pā]{1,2}$/;
const QUENYA_TAGS = /^n\.(v|c)$|^adj$|^v$/;
const ESPERANTO_TAGS = /^n$|^adj$|^v$|^adv$|^prep$|^conj$|^interj$/;

function validate(name: string, lexicon: LexiconEntry[], tagRegex: RegExp, requiresAtt: boolean = false) {
  console.log(`\nValidating ${name} Lexicon (${lexicon.length} entries)...`);
  let errors = 0;
  const seen = new Set<string>();

  lexicon.forEach((entry, idx) => {
    const id = `${entry.w} (${idx})`;
    
    if (!entry.w || !entry.g || !entry.e) {
      console.error(`[ERROR] Missing fields: ${id}`);
      errors++;
    }

    if (!tagRegex.test(entry.g)) {
      console.error(`[ERROR] Invalid tag format "${entry.g}": ${id}`);
      errors++;
    }

    if (requiresAtt && !entry.att) {
      console.error(`[ERROR] Missing citation (att:): ${id}`);
      errors++;
    }

    if (seen.has(entry.w)) {
      console.warn(`[WARN] Duplicate headword: ${entry.w}`);
    }
    seen.add(entry.w);
  });

  if (errors === 0) {
    console.log(`✓ ${name} clean.`);
  } else {
    console.error(`✗ ${name} has ${errors} errors.`);
  }
  return errors;
}

const totalErrors = 
  validate('Neo-Latin', neoLatinLexicon, NEO_LATIN_TAGS) +
  validate('Sanskrit', sanskritLexicon, SANSKRIT_TAGS) +
  validate('Quenya', quenyaLexicon, QUENYA_TAGS, true) +
  validate('Esperanto', esperantoLexicon, ESPERANTO_TAGS);

if (totalErrors > 0) {
  process.exit(1);
} else {
  console.log('\n[TOTAL] All lexicons passed validation.');
  process.exit(0);
}
