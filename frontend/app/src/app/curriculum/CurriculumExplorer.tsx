'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { learningPaths, domainNames } from '@/curriculum/catalog';

const levels = ['All levels', 'Foundation', 'Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;

export default function CurriculumExplorer() {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('All domains');
  const [level, setLevel] = useState<(typeof levels)[number]>('All levels');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return learningPaths.filter((path) => {
      const matchesDomain = domain === 'All domains' || path.domain === domain;
      const matchesLevel = level === 'All levels' || path.level === level;
      const haystack = [path.title, path.domain, path.level, ...path.outcomes, path.lab, path.assessment].join(' ').toLowerCase();
      return matchesDomain && matchesLevel && (!q || haystack.includes(q));
    });
  }, [query, domain, level]);

  const grouped = useMemo(() => domainNames.map((name) => ({
    name,
    paths: filtered.filter((path) => path.domain === name),
  })).filter((group) => group.paths.length > 0), [filtered]);

  function clearFilters() {
    setQuery('');
    setDomain('All domains');
    setLevel('All levels');
  }

  return (
    <main className="aegis-learning-page">
      <div className="aegis-learning-wrap">
        <Link href="/training" className="aegis-back-link">← Back to Academy</Link>
        <header className="aegis-learning-hero">
          <p className="aegis-eyebrow">AEGIS LEARNING ARCHITECTURE</p>
          <h1>Cybersecurity, from foundation to expert.</h1>
          <p>Explore structured pathways across 15 defensive security domains. Filter by topic or level, then use the guided practical and assessment to build evidence of what you understand.</p>
          <div className="aegis-metric-grid">
            <div><strong>15</strong><span>Core domains</span></div>
            <div><strong>5</strong><span>Progression levels</span></div>
            <div><strong>{learningPaths.length}</strong><span>Learning pathways</span></div>
          </div>
        </header>

        <section className="aegis-filter-panel" aria-label="Find a learning pathway">
          <div className="aegis-filter-heading">
            <div><p className="aegis-eyebrow">PATHWAY FINDER</p><h2>Find your next subject</h2></div>
            <span className="aegis-result-count" aria-live="polite">{filtered.length} of {learningPaths.length} pathways</span>
          </div>
          <div className="aegis-filter-controls">
            <label className="aegis-search-field"><span>Search topics and skills</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try SIEM, TLS, incident response…" /></label>
            <label><span>Domain</span><select value={domain} onChange={(event) => setDomain(event.target.value)}><option>All domains</option>{domainNames.map((name) => <option key={name}>{name}</option>)}</select></label>
            <label><span>Level</span><select value={level} onChange={(event) => setLevel(event.target.value as (typeof levels)[number])}>{levels.map((item) => <option key={item}>{item}</option>)}</select></label>
            <button type="button" className="aegis-clear-button" onClick={clearFilters}>Clear filters</button>
          </div>
        </section>

        {filtered.length === 0 ? (
          <section className="aegis-empty-state"><h2>No matching pathways</h2><p>Try a broader search or clear one of the filters.</p><button onClick={clearFilters} className="aegis-action-primary">Show all pathways</button></section>
        ) : (
          <div className="aegis-domain-groups">
            {grouped.map((group, index) => <section className="aegis-domain-section" key={group.name}>
              <div className="aegis-domain-heading"><span>{String(index + 1).padStart(2, '0')}</span><h2>{group.name}</h2><small>{group.paths.length} {group.paths.length === 1 ? 'pathway' : 'pathways'}</small></div>
              <div className="aegis-pathway-grid">{group.paths.map((path) => <article className="aegis-pathway-card" key={path.id}>
                <div className="aegis-card-meta"><span>{path.level}</span><small>{path.id}</small></div>
                <h3>{path.title}</h3>
                <h4>Learning outcomes</h4>
                <ul>{path.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
                <div className="aegis-card-detail"><strong>Guided practical</strong><p>{path.lab}</p></div>
                <div className="aegis-card-detail"><strong>Assessment</strong><p>{path.assessment}</p></div>
              </article>)}</div>
            </section>)}
          </div>
        )}

        <section className="aegis-learning-cta"><div><p className="aegis-eyebrow">PRACTISE WHAT YOU LEARN</p><h2>Move from concepts to decisions.</h2><p>Use the offline cryptography course or solve defensive CTF puzzles built around fictional evidence.</p></div><div className="aegis-cta-actions"><Link href="/curriculum/cryptography">Applied cryptography →</Link><Link href="/ctf">Defensive CTF →</Link></div></section>
        <p className="aegis-data-note">Pathway catalogue version 1.0 · 15 domains · 75 pathways. Practical activities are designed around synthetic evidence and authorised learning environments.</p>
      </div>
    </main>
  );
}
