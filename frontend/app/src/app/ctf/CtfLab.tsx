'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

type Challenge = {
  id: string;
  domain: string;
  title: string;
  level: string;
  prompt: string;
  hint: string;
  answers: string[];
  explanation: string;
};

const STORAGE_KEY = 'aegis.ctf.progress.v1';
const challenges: Challenge[] = [
  {id:'CRYPTO-01',domain:'Cryptography',title:'Encoding is not encryption',level:'Foundation',prompt:'A learner sees a Base64-encoded string in a training worksheet. Is Base64 a form of encryption or an encoding format?',hint:'Base64 is a reversible representation, not a confidentiality control.',answers:['encoding'],explanation:'Encoding changes representation. It does not provide secrecy, integrity or authentication.'},
  {id:'CRYPTO-02',domain:'Cryptography',title:'Hashing purpose',level:'Beginner',prompt:'A system stores a password verifier using a purpose-built password hashing function with a unique salt. What is the primary purpose?',hint:'Think one-way verification rather than recovering the original password.',answers:['password verification','verification'],explanation:'Password hashing supports verification without storing plaintext passwords. Production systems should use a modern password-hashing scheme and appropriate parameters.'},
  {id:'CRYPTO-03',domain:'Cryptography',title:'Integrity check',level:'Beginner',prompt:'A training file has a published SHA-256 digest from a trusted source. What does a matching digest help verify?',hint:'It is about detecting changes to the file.',answers:['integrity','file integrity'],explanation:'A cryptographic hash can help detect modification when the reference digest is trusted. A hash alone does not prove who published the file.'},
  {id:'CRYPTO-04',domain:'Cryptography',title:'Public-key roles',level:'Intermediate',prompt:'In a standard digital-signature design, which key does the signer use to create a signature?',hint:'The matching public key is used by others to verify.',answers:['private key'],explanation:'A signer creates a digital signature with their private key; verifiers use the corresponding public key.'},
  {id:'CRYPTO-05',domain:'Cryptography',title:'TLS purpose',level:'Intermediate',prompt:'Name the protocol family commonly used to protect web traffic in transit between a browser and a website.',hint:'It is used by HTTPS.',answers:['tls','transport layer security'],explanation:'TLS provides transport protection, including encryption and integrity, and supports server authentication through certificates.'},
  {id:'NET-01',domain:'Networking',title:'Name resolution',level:'Foundation',prompt:'Which service translates human-readable hostnames into IP addresses?',hint:'Three letters; often queried before a connection.',answers:['dns','domain name system'],explanation:'DNS provides distributed name resolution. Defenders monitor unexpected DNS patterns and protect resolver configuration.'},
  {id:'NET-02',domain:'Networking',title:'Transport choice',level:'Beginner',prompt:'Which transport protocol provides an ordered, reliable byte stream?',hint:'Compare TCP with UDP.',answers:['tcp','transmission control protocol'],explanation:'TCP provides reliable, ordered delivery. UDP does not provide the same delivery guarantees.'},
  {id:'SOC-01',domain:'Security Operations',title:'Alert prioritisation',level:'Intermediate',prompt:'A synthetic alert shows repeated failed logins followed by a successful login from an unfamiliar location. What is the first analyst activity?',hint:'Preserve evidence and follow the identity incident playbook.',answers:['triage','alert triage'],explanation:'Triage the alert, validate context using approved telemetry, assess account risk and follow the documented escalation process.'},
  {id:'IR-01',domain:'Incident Response',title:'Evidence handling',level:'Intermediate',prompt:'What record documents who collected, accessed, transferred and handled an evidence item?',hint:'Think documented possession and handling.',answers:['chain of custody','chain-of-custody'],explanation:'A chain-of-custody record documents collection, access, transfer and handling. Follow approved evidence procedures.'},
  {id:'IAM-01',domain:'Identity',title:'Least privilege',level:'Foundation',prompt:'A learner account has administrator rights despite needing only read access. Which principle is being violated?',hint:'Grant only what is needed.',answers:['least privilege','principle of least privilege'],explanation:'Least privilege limits permissions to the minimum required for the task and duration.'},
  {id:'WEB-01',domain:'Application Security',title:'Input validation',level:'Beginner',prompt:'A web application accepts a date field. Which side must validate type and range before processing?',hint:'Client-side checks can be bypassed.',answers:['server side validation','server-side validation'],explanation:'The server must validate all untrusted input. Client-side validation improves usability but is not a security boundary.'},
  {id:'GRC-01',domain:'Governance',title:'Risk treatment',level:'Advanced',prompt:'What formal record captures planned controls, owners, deadlines and residual risk for an identified risk?',hint:'A management record for treating identified risk.',answers:['risk treatment plan'],explanation:'A risk treatment plan records selected controls, owners, timelines, acceptance decisions and residual risk.'},
  {id:'END-01',domain:'Endpoint Security',title:'Patch prioritisation',level:'Foundation',prompt:'A fictional endpoint is missing a security update for a widely exploited vulnerability. Which activity should be prioritised?',hint:'Apply the organisation’s risk-based update process.',answers:['patching','security patching','apply the security update'],explanation:'Prioritise remediation using exposure, exploitability, asset criticality and the approved change process.'},
  {id:'CLOUD-01',domain:'Cloud Security',title:'Shared responsibility',level:'Beginner',prompt:'In cloud security, what model explains which controls belong to the provider and which remain the customer’s responsibility?',hint:'It has two words and is central to cloud governance.',answers:['shared responsibility','shared responsibility model'],explanation:'The shared responsibility model separates provider obligations from customer responsibilities, which vary by service type.'},
  {id:'FORENSICS-01',domain:'Digital Forensics',title:'Evidence integrity',level:'Intermediate',prompt:'What should an analyst calculate and record to help demonstrate that a forensic evidence file has not changed?',hint:'A fixed-length digest generated by a cryptographic function.',answers:['hash','cryptographic hash','hash value'],explanation:'A cryptographic hash recorded at acquisition and rechecked later helps detect changes. It should be combined with documented evidence handling.'},
  {id:'SDLC-01',domain:'Secure Development',title:'Dependency hygiene',level:'Advanced',prompt:'A software project needs to identify known vulnerabilities in third-party packages. Which review activity should be part of its development pipeline?',hint:'It reviews external libraries and package versions.',answers:['dependency scanning','software composition analysis','sca'],explanation:'Dependency scanning or software composition analysis identifies package risks so maintainers can assess and remediate them.'},
  {id:'BCP-01',domain:'Resilience',title:'Recovery objective',level:'Advanced',prompt:'Which metric defines the maximum targeted amount of data loss measured in time?',hint:'It is paired with recovery time objective.',answers:['rpo','recovery point objective'],explanation:'Recovery Point Objective (RPO) defines the maximum acceptable data-loss window, expressed as time.'},
  {id:'IAM-02',domain:'Identity',title:'Multi-factor authentication',level:'Foundation',prompt:'A sign-in requires a password and a separate authenticator approval. What control is being used?',hint:'More than one factor is required.',answers:['mfa','multi factor authentication','multi-factor authentication'],explanation:'Multi-factor authentication combines distinct factor categories to make account compromise harder.'}
];

const normalise = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ');
const isCorrect = (challenge: Challenge, answer: string) => challenge.answers.some((expected) => normalise(expected) === normalise(answer));

export default function CtfLab() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hints, setHints] = useState<Record<string, boolean>>({});
  const [solved, setSolved] = useState<string[]>([]);
  const [filter, setFilter] = useState('All');
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setSolved(parsed.filter((id): id is string => typeof id === 'string' && challenges.some((challenge) => challenge.id === id)));
      }
    } catch {
      setNotice('Saved progress could not be read. You can still practise in this session.');
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(solved));
    } catch {
      setNotice('Browser storage is unavailable. Progress may not persist after this session.');
    }
  }, [solved, ready]);

  const domains = useMemo(() => ['All', ...Array.from(new Set(challenges.map((challenge) => challenge.domain)))], []);
  const visible = useMemo(() => challenges.filter((challenge) => filter === 'All' || challenge.domain === filter), [filter]);
  const percent = Math.round((solved.length / challenges.length) * 100);

  function checkAnswer(challenge: Challenge) {
    const correct = isCorrect(challenge, answers[challenge.id] || '');
    setChecked((current) => ({...current, [challenge.id]: true}));
    if (correct) {
      setSolved((current) => current.includes(challenge.id) ? current : [...current, challenge.id]);
      setNotice('Correct answer saved on this device.');
    }
  }

  function resetProgress() {
    if (!window.confirm('Clear all saved CTF progress from this browser?')) return;
    setSolved([]);
    setAnswers({});
    setChecked({});
    setHints({});
    setNotice('Device-only CTF progress cleared.');
  }

  return (
    <main className="aegis-learning-page">
      <div className="aegis-learning-wrap">
        <Link href="/training" className="aegis-back-link">← Back to Academy</Link>
        <header className="aegis-learning-hero aegis-ctf-hero">
          <p className="aegis-eyebrow">AEGIS CYBER RANGE / OFFLINE CTF</p>
          <h1>Capture the Flag — defensive puzzles.</h1>
          <p>Practise security concepts through fictional evidence and short knowledge challenges. No live targets, executable payloads, credential collection or external connections.</p>
          <div className="aegis-ctf-progress">
            <div className="aegis-progress-top"><strong>{solved.length} / {challenges.length} challenges solved</strong><span>{ready ? `${percent}% complete` : 'Loading saved progress…'}</span></div>
            <div className="aegis-progress-track" role="progressbar" aria-label="CTF completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{width: `${percent}%`}} /></div>
            <p>Progress is stored locally in this browser only. It is not uploaded to your learner account.</p>
          </div>
        </header>

        {notice && <p className="aegis-inline-notice" role="status">{notice}</p>}
        <section className="aegis-ctf-toolbar">
          <div><p className="aegis-eyebrow">CHALLENGE LIBRARY</p><h2>Choose a topic</h2></div>
          <label><span>Filter by domain</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{domains.map((domain) => <option key={domain}>{domain}</option>)}</select></label>
          <button type="button" className="aegis-clear-button" onClick={resetProgress}>Reset saved progress</button>
        </section>

        <div className="aegis-ctf-grid">
          {visible.map((challenge) => {
            const correct = isCorrect(challenge, answers[challenge.id] || '');
            const isSolved = solved.includes(challenge.id);
            return <article className={`aegis-challenge-card ${isSolved ? 'is-solved' : ''}`} key={challenge.id}>
              <div className="aegis-card-meta"><span>{challenge.domain}</span><small>{challenge.level} · {challenge.id}</small></div>
              <h2>{challenge.title}</h2>
              <p className="aegis-challenge-prompt">{challenge.prompt}</p>
              <label className="aegis-answer-label" htmlFor={challenge.id}>Your answer</label>
              <div className="aegis-answer-row"><input id={challenge.id} value={answers[challenge.id] || ''} onChange={(event) => {setAnswers((current) => ({...current, [challenge.id]: event.target.value}));setChecked((current) => ({...current, [challenge.id]: false}));}} onKeyDown={(event) => {if (event.key === 'Enter') checkAnswer(challenge);}} placeholder="Enter a short answer" autoComplete="off" /><button type="button" className="aegis-action-primary" onClick={() => checkAnswer(challenge)}>Check answer</button></div>
              <div className="aegis-challenge-actions"><button type="button" className="aegis-text-button" aria-expanded={!!hints[challenge.id]} onClick={() => setHints((current) => ({...current, [challenge.id]: !current[challenge.id]}))}>{hints[challenge.id] ? 'Hide hint' : 'Show hint'}</button>{isSolved && <span className="aegis-solved-label">✓ Solved</span>}</div>
              {hints[challenge.id] && <p className="aegis-hint-panel"><strong>Hint:</strong> {challenge.hint}</p>}
              {checked[challenge.id] && <div className={`aegis-feedback ${correct ? 'is-correct' : 'needs-review'}`} role="status"><strong>{correct ? 'Correct — challenge complete.' : 'Not quite — review the concept.'}</strong><p>{challenge.explanation}</p></div>}
            </article>;
          })}
        </div>

        <section className="aegis-learning-cta"><div><p className="aegis-eyebrow">KEEP LEARNING</p><h2>Build the concepts behind the answers.</h2><p>Continue into the full curriculum or take the applied cryptography course.</p></div><div className="aegis-cta-actions"><Link href="/curriculum">Explore all domains →</Link><Link href="/curriculum/cryptography">Study cryptography →</Link></div></section>
        <p className="aegis-data-note">CTF dataset version 2.0 · {challenges.length} synthetic challenges · Device-only progress · No external target interaction.</p>
      </div>
    </main>
  );
}
