'use client';

import { useState } from 'react';
import { decoders, type DecoderName } from './decode';

/** A small workbench, so nobody has to paste evidence into another website. */
export function Decoder() {
  const [text, setText] = useState('');
  const [kind, setKind] = useState<DecoderName>('Base64');
  const [shift, setShift] = useState(1);
  const output = text.trim() ? decoders[kind](text.trim(), shift) : '';
  return (
    <section className="decoder" aria-labelledby="decoder-title">
      <h2 id="decoder-title">Decoder</h2>
      <p>Paste a piece of evidence and choose how to read it.</p>
      <div className="controls">
        <label className="grow"><span>Text to decode</span><input value={text} autoComplete="off" spellCheck={false} onChange={(e) => setText(e.target.value)} /></label>
        <label><span>Read it as</span><select value={kind} onChange={(e) => setKind(e.target.value as DecoderName)}>{Object.keys(decoders).map((name) => <option key={name}>{name}</option>)}</select></label>
        {kind === 'Shifted letters' && <label><span>Move back by</span><input type="number" min={1} max={25} value={shift} onChange={(e) => setShift(Math.min(25, Math.max(1, Math.round(Number(e.target.value)) || 1)))} /></label>}
      </div>
      <output className="artifact">{text.trim() ? output ?? `That does not read as ${kind}.` : 'The result appears here.'}</output>
    </section>
  );
}
