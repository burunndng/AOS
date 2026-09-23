import { describe, expect, it } from 'vitest';
import { getAllTools } from './toolsData';
import {
  WIZARD_REGISTRY,
  getWizardDefinition,
  getWizardSessionType,
  resolveWizardId,
} from './wizardRegistry';
import { practices } from '../constants';

describe('wizardRegistry', () => {
  it('resolves every tool card to a canonical definition', () => {
    for (const tool of getAllTools()) {
      const definition = getWizardDefinition(tool.wizardId);

      expect(definition, tool.name).not.toBeNull();
      expect(definition?.routeId).toBe(tool.wizardId);
      expect(definition?.module).toBe(tool.module);
    }
  });

  it('resolves legacy route and coach aliases', () => {
    expect(resolveWizardId('three-two-one')).toBe('321');
    expect(resolveWizardId('threeTwoOne')).toBe('321');
    expect(resolveWizardId('practice-designer')).toBe('integral-practice-designer');
    expect(resolveWizardId('bodyArchitect')).toBe('integral-body-architect');
  });

  it('exposes a stable session type for every registered definition', () => {
    for (const definition of WIZARD_REGISTRY) {
      expect(getWizardSessionType(definition.id), definition.id).toBe(definition.sessionType);
    }
  });

  it('rejects unknown identifiers instead of inventing routes', () => {
    expect(resolveWizardId('not-a-real-wizard')).toBeNull();
    expect(getWizardDefinition('not-a-real-wizard')).toBeNull();
  });

  it('resolves every practice wizardKey to a wizard definition (aqal is tab-routed)', () => {
    for (const modulePractices of Object.values(practices)) {
      for (const practice of modulePractices) {
        if (!practice.wizardKey) continue;
        // 'aqal' opens the AQAL tab, not a wizard route.
        if (practice.wizardKey === 'aqal') {
          expect(resolveWizardId('aqal'), practice.id).toBeNull();
          continue;
        }
        expect(getWizardDefinition(practice.wizardKey), `${practice.id} -> ${practice.wizardKey}`).not.toBeNull();
      }
    }
  });
});
