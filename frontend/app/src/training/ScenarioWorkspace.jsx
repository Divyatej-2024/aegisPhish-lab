import React from 'react';
import { scenarioThemes } from './scenarios';

function Record({ title, note, fields }) {
  return <div className="record"><h3>{title}</h3>{note && <p className="quiet">{note}</p>}
    <dl>{fields.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></div>;
}

/** The evidence for one case. The two records sit side by side so the mismatch is easy to see. */
export default function ScenarioWorkspace({ scenario, stage, revealed, steps, busy, onReveal, onContinue }) {
  const inspected = stage > 0 || revealed;
  const verified = stage > 1 || (stage === 1 && revealed);
  return <div className="workspace-case">
    <p className="brief">{scenario.brief}</p>
    <div className="compare">
      <div>
        <Record title={scenario.artifact} note={scenarioThemes[scenario.type].panel} fields={scenario.fields}/>
        {inspected ? <p className="finding"><b>Finding:</b> {steps[0].evidence}</p>
          : <button type="button" className="primary" disabled={busy} onClick={onReveal}>{steps[0].action}</button>}
      </div>
      <div>
        {stage === 0 ? <div className="record waiting"><h3>Trusted record</h3><p className="quiet">Inspect the report first. Then you can check it against a source you trust.</p></div>
          : verified ? <><Record title={scenario.source} note="Trusted record" fields={scenario.reference}/><p className="finding"><b>Finding:</b> {steps[1].evidence}</p></>
          : <><div className="record waiting"><h3>{scenario.source}</h3><p className="quiet">Trusted record, not opened yet.</p></div><button type="button" className="primary" disabled={busy} onClick={onReveal}>{steps[1].action}</button></>}
      </div>
    </div>
    {stage < 2 && revealed && <button type="button" className="primary" disabled={busy} onClick={onContinue}>{stage === 0 ? 'Continue to verify' : 'Continue to decide'}</button>}
  </div>;
}
