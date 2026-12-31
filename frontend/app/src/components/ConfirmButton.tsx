'use client';

import { useState } from 'react';

/** Asks once more before something that cannot be undone. */
export function ConfirmButton({ label, question, confirm, disabled, onConfirm }: { label: string; question: string; confirm: string; disabled?: boolean; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button type="button" disabled={disabled} onClick={() => setAsking(true)}>{label}</button>;
  return (
    <span className="confirm" role="group" aria-label={label}>
      <span>{question}</span>
      <button type="button" autoFocus onClick={() => { setAsking(false); onConfirm(); }}>{confirm}</button>
      <button type="button" onClick={() => setAsking(false)}>Cancel</button>
    </span>
  );
}
