'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { learningPaths, domainNames } from '@/curriculum/catalog';

const LEVELS = ['Foundation', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

export default function CurriculumExplorer() {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const [level, setLevel] = useState('');

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = learningPaths.filter((path) =>
      (!domain || path.domain === domain) && (!level || path.level === level) &&
      (!q || [path.title, path.domain, path.level, ...path.outcomes, path.lab, path.assessment].join(' ').toLowerCase().includes(q)));
    return domainNames.map((name) => ({ name, paths: matches.filter((p) => p.domain === name) })).filter((g) => g.paths.length);
  }, [query, domain, level]);
  const count = groups.reduce((sum, g) => sum + g.paths.length, 0);
  const filtered = Boolean(query.trim() || domain || level);

  return (
    <main className="page">
      <h1>{domainNames.length} security areas, five levels each</h1>
      <p className="lead">Study outlines: what to learn, what to practise and how to test yourself. The full lessons so far are <Link href="/curriculum/cryptography">applied cryptography</Link> and the <Link href="/training">cases</Link>.</p>
      <div className="controls">
        <label className="grow"><span>Search topics and skills</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <label><span>Area</span><select value={domain} onChange={(e) => setDomain(e.target.value)}><option value="">All areas</option>{domainNames.map((d) => <option key={d}>{d}</option>)}</select></label>
        <label><span>Level</span><select value={level} onChange={(e) => setLevel(e.target.value)}><option value="">All levels</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <button type="button" disabled={!filtered} onClick={() => { setQuery(''); setDomain(''); setLevel(''); }}>Clear</button>
      </div>
      <p role="status" className="quiet">{count ? `${count} of ${learningPaths.length} outlines` : 'Nothing matches. Try a broader search, or clear the filters.'}</p>
      <div className="areas">
        {groups.map((group) => (
          <section key={group.name}>
            <h2>{group.name}</h2>
            {group.paths.map((path) => (
              <details key={path.id}>
                <summary><b>{path.level}</b> {path.title}</summary>
                <h3>What to learn</h3>
                <ul className="bullets">{path.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
                <h3>Practise</h3><p>{path.lab}</p>
                <h3>Test yourself</h3><p>{path.assessment}</p>
              </details>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
