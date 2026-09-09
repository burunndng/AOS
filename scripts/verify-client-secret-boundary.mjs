import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST_DIR = fileURLToPath(new URL('../dist/', import.meta.url));
const TEXT_EXTENSIONS = new Set(['.js', '.css', '.html', '.json', '.map', '.webmanifest']);

const FORBIDDEN_PATTERNS = [
  { label: 'VITE_OPENROUTER_API_KEY', pattern: /VITE_OPENROUTER_API_KEY/ },
  { label: 'VITE_GEMINI_API_KEY', pattern: /VITE_GEMINI_API_KEY/ },
  { label: 'VITE_DEEPINFRA_API_KEY', pattern: /VITE_DEEPINFRA_API_KEY/ },
  { label: 'VITE_OPENAI_API_KEY', pattern: /VITE_OPENAI_API_KEY/ },
  { label: 'VITE_SUPABASE_SERVICE_ROLE_KEY', pattern: /VITE_SUPABASE_SERVICE_ROLE_KEY/ },
  { label: 'OpenRouter secret value', pattern: /sk-or-v1-[A-Za-z0-9_-]{20,}/ },
  { label: 'OpenAI secret value', pattern: /sk-[A-Za-z0-9_-]{20,}/ },
  { label: 'Google secret value', pattern: /AIza[A-Za-z0-9_-]{20,}/ },
];

function collectTextAssets(directory) {
  const assets = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filePath = join(directory, entry.name);

    if (entry.isDirectory()) {
      assets.push(...collectTextAssets(filePath));
    } else if (TEXT_EXTENSIONS.has(extname(entry.name))) {
      assets.push(filePath);
    }
  }

  return assets;
}

if (!existsSync(DIST_DIR)) {
  console.error('Missing dist/. Run npm run build before checking the client bundle.');
  process.exit(1);
}

const findings = [];
const assets = collectTextAssets(DIST_DIR);

for (const asset of assets) {
  const contents = readFileSync(asset, 'utf8');

  for (const { label, pattern } of FORBIDDEN_PATTERNS) {
    if (pattern.test(contents)) {
      findings.push(`${asset}: ${label}`);
    }
  }
}

if (findings.length > 0) {
  console.error('Client secret boundary failed. Findings:');
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log(`Client secret boundary passed (${assets.length} text assets checked).`);
