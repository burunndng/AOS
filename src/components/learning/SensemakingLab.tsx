import React, { useEffect, useMemo, useState } from 'react';

// NOTE: This is intentionally self-contained and uses localStorage keys:
// - aura-sensemaking-lab-draft
// - aura-sensemaking-lab-sessions

export type SensemakingLabDraft = {
  rawQuestion: string;
  focalQuestion: string;
  whatChanged: string;
  nextAction: string;
  falsifier: string;
  updatedAt: number;
};

export type SensemakingLabSession = {
  id: string;
  createdAt: number;
  draft: SensemakingLabDraft;
};

const DRAFT_KEY = 'aura-sensemaking-lab-draft';
const SESSIONS_KEY = 'aura-sensemaking-lab-sessions';

function safeJsonParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function nowId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const emptyDraft = (): SensemakingLabDraft => ({
  rawQuestion: '',
  focalQuestion: '',
  whatChanged: '',
  nextAction: '',
  falsifier: '',
  updatedAt: Date.now(),
});

/**
 * Sensemaking Lab MVP
 * - Question Refinery
 *   - rawQuestion (textarea)
 *   - focalQuestion (input) defaults to rawQuestion until user edits it
 * - Integration Note fields: whatChanged, nextAction, falsifier
 * - localStorage persistence
 * - Lens Picker: single Eight Zones card that triggers Eight Zones wizard without any prefill
 */
export default function SensemakingLab(props: {
  // We keep props optional/minimal so the component is easy to wire into existing tab router.
  // If the host has an Eight Zones wizard launcher, pass it in; otherwise we fall back to a custom event.
  onLaunchEightZonesWizard?: (opts?: { prefill?: unknown }) => void;
}) {
  const [hasEditedFocal, setHasEditedFocal] = useState(false);

  const [draft, setDraft] = useState<SensemakingLabDraft>(() => {
    const saved = safeJsonParse<SensemakingLabDraft>(localStorage.getItem(DRAFT_KEY));
    return saved ?? emptyDraft();
  });

  const sessions: SensemakingLabSession[] = useMemo(() => {
    return (
      safeJsonParse<SensemakingLabSession[]>(localStorage.getItem(SESSIONS_KEY)) ?? []
    ).sort((a, b) => b.createdAt - a.createdAt);
  }, []);

  // Persist draft
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft]);

  // Keep focalQuestion defaulting to rawQuestion until user edits focalQuestion manually.
  useEffect(() => {
    if (!hasEditedFocal) {
      setDraft((d) => ({ ...d, focalQuestion: d.rawQuestion, updatedAt: Date.now() }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.rawQuestion]);

  const update = (patch: Partial<SensemakingLabDraft>) => {
    setDraft((d) => ({ ...d, ...patch, updatedAt: Date.now() }));
  };

  const resetDraft = () => {
    setHasEditedFocal(false);
    setDraft(emptyDraft());
  };

  const saveSession = () => {
    const next: SensemakingLabSession = {
      id: nowId(),
      createdAt: Date.now(),
      draft,
    };
    const existing =
      safeJsonParse<SensemakingLabSession[]>(localStorage.getItem(SESSIONS_KEY)) ?? [];
    localStorage.setItem(SESSIONS_KEY, JSON.stringify([next, ...existing]));
  };

  const launchEightZones = () => {
    if (props.onLaunchEightZonesWizard) {
      // Explicitly pass nothing / no prefill
      props.onLaunchEightZonesWizard({ prefill: undefined });
      return;
    }
    // Fallback: emit a custom event the host app can listen to.
    window.dispatchEvent(
      new CustomEvent('aura:launch-eight-zones-wizard', {
        detail: { prefill: undefined },
      })
    );
  };

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Sensemaking Lab (MVP)</div>
          <div style={{ fontSize: 12, opacity: 0.75 }}>
            Draft autosaves to localStorage.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={saveSession} type="button">
            Save session
          </button>
          <button onClick={resetDraft} type="button">
            Reset draft
          </button>
        </div>
      </div>

      {/* Question Refinery */}
      <section style={{ border: '1px solid rgba(0,0,0,0.1)', borderRadius: 10, padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Question Refinery</div>

        <label style={{ display: 'block', fontSize: 12, opacity: 0.8, marginBottom: 6 }}>
          Raw question
        </label>
        <textarea
          value={draft.rawQuestion}
          onChange={(e) => update({ rawQuestion: e.target.value })}
          placeholder="Type the messy version..."
          rows={4}
          style={{ width: '100%', resize: 'vertical' }}
        />

        <div style={{ height: 12 }} />

        <label style={{ display: 'block', fontSize: 12, opacity: 0.8, marginBottom: 6 }}>
          Focal question
        </label>
        <input
          value={draft.focalQuestion}
          onChange={(e) => {
            setHasEditedFocal(true);
            update({ focalQuestion: e.target.value });
          }}
          placeholder="Clarify what you want to answer"
          style={{ width: '100%' }}
        />
        <div style={{ marginTop: 6, fontSize: 12, opacity: 0.75 }}>
          Defaults to the raw question until you edit it.
        </div>
      </section>

      {/* Integration Note */}
      <section style={{ border: '1px solid rgba(0,0,0,0.1)', borderRadius: 10, padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Integration Note</div>

        <label style={{ display: 'block', fontSize: 12, opacity: 0.8, marginBottom: 6 }}>
          What changed?
        </label>
        <textarea
          value={draft.whatChanged}
          onChange={(e) => update({ whatChanged: e.target.value })}
          rows={3}
          style={{ width: '100%', resize: 'vertical' }}
        />

        <div style={{ height: 12 }} />

        <label style={{ display: 'block', fontSize: 12, opacity: 0.8, marginBottom: 6 }}>
          Next action
        </label>
        <textarea
          value={draft.nextAction}
          onChange={(e) => update({ nextAction: e.target.value })}
          rows={2}
          style={{ width: '100%', resize: 'vertical' }}
        />

        <div style={{ height: 12 }} />

        <label style={{ display: 'block', fontSize: 12, opacity: 0.8, marginBottom: 6 }}>
          Falsifier (what would prove this wrong?)
        </label>
        <textarea
          value={draft.falsifier}
          onChange={(e) => update({ falsifier: e.target.value })}
          rows={2}
          style={{ width: '100%', resize: 'vertical' }}
        />
      </section>

      {/* Lens Picker */}
      <section style={{ border: '1px solid rgba(0,0,0,0.1)', borderRadius: 10, padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Lens Picker</div>
        <div
          role="button"
          tabIndex={0}
          onClick={launchEightZones}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') launchEightZones();
          }}
          style={{
            border: '1px solid rgba(0,0,0,0.12)',
            borderRadius: 12,
            padding: 12,
            cursor: 'pointer',
            maxWidth: 520,
          }}
        >
          <div style={{ fontWeight: 700 }}>Eight Zones</div>
          <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>
            Launch the Eight Zones wizard (no prefill).
          </div>
        </div>
      </section>

      {/* Recent sessions (minimal) */}
      <section style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: 10, padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Saved sessions</div>
        {sessions.length === 0 ? (
          <div style={{ fontSize: 12, opacity: 0.75 }}>No saved sessions yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sessions.slice(0, 5).map((s) => (
              <div
                key={s.id}
                style={{
                  border: '1px solid rgba(0,0,0,0.08)',
                  borderRadius: 10,
                  padding: 10,
                }}
              >
                <div style={{ fontSize: 12, opacity: 0.75 }}>
                  {new Date(s.createdAt).toLocaleString()}
                </div>
                <div style={{ marginTop: 4, fontWeight: 600 }}>
                  {s.draft.focalQuestion || s.draft.rawQuestion || 'Untitled'}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
