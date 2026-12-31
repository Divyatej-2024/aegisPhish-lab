import React, { useState } from 'react';
import { lessons, modules } from './lessons';
import { scenarioThemes, scenarios } from './scenarios';
import { concepts } from './coaching';
import { caseStatus, statusLabel } from './progress';

const playbook = [
  ['Pause', 'Do not click, reply or open anything yet.'],
  ['Inspect', 'Read the details and write down what matters.'],
  ['Verify', 'Check a record or contact that did not come from the message.'],
  ['Respond', 'Follow the agreed process, and change no more than you need to.'],
  ['Report', 'Use the official reporting route and keep the evidence.'],
  ['Follow up', 'Do what the security team asks, then review what happened.'],
];

export function CaseLibrary({ answers, onOpen }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [channel, setChannel] = useState('all');
  const [module, setModule] = useState('all');
  const q = search.trim().toLowerCase();
  const visible = lessons.filter((l) => {
    const s = scenarios[l.id - 1];
    return (!q || [l.title, l.walkthrough.role, modules[l.module - 1], s.artifact, s.brief].join(' ').toLowerCase().includes(q))
      && (module === 'all' || String(l.module) === module) && (channel === 'all' || s.type === channel) && (filter === 'all' || caseStatus(answers, l) === filter);
  });
  return <>
    <div className="controls">
      <label className="grow"><span>Search cases</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)}/></label>
      <label><span>Progress</span><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All</option>{Object.entries(statusLabel).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label><span>Kind</span><select value={channel} onChange={(e) => setChannel(e.target.value)}><option value="all">All</option>{Object.entries(scenarioThemes).map(([id, t]) => <option key={id} value={id}>{t.name}</option>)}</select></label>
      <label><span>Topic</span><select value={module} onChange={(e) => setModule(e.target.value)}><option value="all">All</option>{modules.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}</select></label>
    </div>
    <p role="status" className="quiet">{visible.length ? `${visible.length} of ${lessons.length} cases` : 'No cases match. Change the search or filters.'}</p>
    <ul className="case-list">{visible.map((l) => {
      const status = caseStatus(answers, l);
      return <li key={l.id}><button type="button" onClick={() => onOpen(l.id)}>
        <span className={'cell ' + status} aria-hidden="true">{l.id}</span>
        <span><strong>{l.title}</strong><span className="quiet">{scenarios[l.id - 1].brief}</span></span>
        <span className="quiet">{statusLabel[status]}</span>
      </button></li>;
    })}</ul>
  </>;
}

export default function LearningHub({ answers, onOpen }) {
  const [tab, setTab] = useState('cases');
  const [term, setTerm] = useState('');
  const found = concepts.filter(([name, text]) => (name + ' ' + text).toLowerCase().includes(term.toLowerCase().trim()));
  return <section>
    <h1>Library</h1>
    <div className="tabs" role="group" aria-label="Library section">
      {[['cases', 'Cases'], ['concepts', 'Glossary'], ['playbook', 'Playbook']].map(([id, name]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>)}
    </div>
    {tab === 'cases' && <CaseLibrary answers={answers} onOpen={onOpen}/>}
    {tab === 'concepts' && <>
      <div className="controls"><label className="grow"><span>Search the glossary</span><input type="search" value={term} onChange={(e) => setTerm(e.target.value)}/></label></div>
      <p role="status" className="quiet">{found.length ? `${found.length} terms` : 'No terms match that search.'}</p>
      <dl className="glossary">{found.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
    </>}
    {tab === 'playbook' && <ol className="playbook">{playbook.map(([name, text]) => <li key={name}><strong>{name}</strong><p>{text}</p></li>)}</ol>}
  </section>;
}
