import { execSync } from 'node:child_process';
import { describe, it, expect } from 'vitest';

// Scoped guard: only the 4 audited foyer/wizard surfaces must be Lucide-free
// Full-repo sweep is intentionally deferred (80+ files) — track as follow-up debt.
const AUDITED_FILES = [
  'components/shared/AppOnboarding.tsx',
  'components/wizards/ShadowJournalingWizard.tsx',
  'components/wizards/ThreeTwoOneWizard.tsx',
  'components/tabs/DashboardTab.tsx',
];

describe('icon system — audited surfaces have no Lucide', () => {
  it('fails if any audited file still imports lucide-react', () => {
    const cmd = `grep -R "from 'lucide-react'" ${AUDITED_FILES.join(' ')} 2>/dev/null || true`;
    const out = execSync(cmd, { encoding: 'utf8' });
    expect(out.trim()).toBe('');
  });
});
