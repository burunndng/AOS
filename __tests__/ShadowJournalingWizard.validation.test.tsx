/**
 * @vitest-environment jsdom
 */
import fs from 'node:fs';
import React from 'react';
import { render, screen } from '@testing-library/react';
import FieldError from '../components/shared/FieldError';
import { describe, it, expect } from 'vitest';

const SRC = 'components/wizards/ShadowJournalingWizard.tsx';
const src = () => fs.readFileSync(SRC, 'utf8');

describe('FieldError component (SJ-P1-2)', () => {
  it('renders an alert with the supplied message', () => {
    render(<FieldError msg="This field is required for the reflection." />);
    expect(screen.getByRole('alert')).toHaveTextContent('This field is required for the reflection.');
  });
});

describe('ShadowJournalingWizard validation wiring (SJ-P1-2)', () => {
  it('tracks the first invalid field instead of only using a generic error', () => {
    const s = src();
    expect(s).toMatch(/invalidFieldId/);
    expect(s).toMatch(/setInvalidFieldId\(field\.id\)/);
    expect(s).not.toMatch(/Please complete all required fields\./);
  });

  it('highlights and scrolls to the missing field', () => {
    const s = src();
    expect(s).toMatch(/id=\{`field-\$\{field\.id\}`\}/);
    expect(s).toMatch(/ring-violet-500\/40/);
    expect(s).toMatch(/scrollIntoView/);
    expect(s).toMatch(/<FieldError/);
  });
});
