export type SkillLevel = 'Foundation' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type LearningPath = { id: string; domain: string; level: SkillLevel; title: string; outcomes: string[]; lab: string; assessment: string };
const levels: SkillLevel[] = ['Foundation','Beginner','Intermediate','Advanced','Expert'];
const domains = [
  ['Cybersecurity fundamentals','CIA triad, risk, assets, threat/vulnerability concepts','Build an asset and risk register for a fictional library','Explain confidentiality, integrity and availability with examples'],
  ['Networking and protocols','OSI/TCP-IP models, addressing, DNS, DHCP, routing, HTTP/S, packet concepts','Interpret a supplied, sanitised network-flow summary','Map a packet journey across the TCP/IP layers'],
  ['Operating systems and endpoints','Windows/Linux concepts, users, permissions, processes, services, event logs','Triage a synthetic endpoint event timeline','Explain least privilege and endpoint hardening'],
  ['Cryptography and applied crypto','Encoding vs encryption vs hashing, symmetric/asymmetric crypto, signatures, PKI, TLS, key management','Solve offline encoding puzzles and inspect fictional certificate metadata','Choose appropriate primitives for confidentiality, integrity and authenticity'],
  ['Identity and access management','Authentication, authorisation, MFA, federation, SSO, OAuth/OIDC concepts, lifecycle','Review a fictional access matrix and identify excessive permissions','Design a least-privilege access review'],
  ['Web and application security','HTTP, sessions, input validation, secure design, OWASP risk categories, API security','Review a deliberately safe code snippet and identify defensive fixes','Produce a secure design review with mitigations'],
  ['Cloud security','Shared responsibility, IAM, network boundaries, storage controls, logging, secrets','Audit a fictional cloud configuration report','Create a cloud security baseline and evidence checklist'],
  ['Security operations and SIEM','Telemetry, alert triage, detection logic concepts, event correlation, escalation','Classify synthetic alerts and document an investigation','Write a detection hypothesis and validation plan'],
  ['Incident response','Preparation, identification, containment, eradication, recovery, lessons learned','Run a tabletop incident using fictional evidence','Produce an incident report, timeline and recovery criteria'],
  ['Digital forensics','Evidence integrity, chain of custody, file metadata, timelines, forensic principles','Analyse a provided synthetic evidence manifest','Document defensible findings and limitations'],
  ['Threat intelligence and risk','IOC context, TTP taxonomy, threat modelling, attack-surface concepts, risk treatment','Map fictional observations to a defensive threat model','Communicate confidence, relevance and risk to stakeholders'],
  ['Governance, privacy and assurance','Policies, controls, audit evidence, privacy, data classification, business continuity','Assess a fictional policy/control gap','Create a risk treatment plan and assurance pack'],
  ['Secure development and DevSecOps','Secure SDLC, code review, dependency hygiene, CI security, secrets handling','Review a sample pipeline report for safe configuration','Design security gates for a development lifecycle'],
  ['Network and infrastructure defence','Segmentation, secure administration, firewall policy concepts, resilience','Review a fictional segmentation diagram','Recommend layered controls and monitoring'],
  ['Security architecture and leadership','Zero-trust principles, architecture trade-offs, resilience, metrics, programme design','Evaluate a fictional enterprise architecture','Present a prioritised security roadmap'],
];
export const learningPaths: LearningPath[] = domains.flatMap(([domain,summary], index) => levels.map((level, n) => ({
  id: `${String(index+1).padStart(2,'0')}-${n+1}`,
  domain: String(domain),
  level,
  title: `${String(domain)} — ${level}`,
  outcomes: [
    `Understand ${String(summary).toLowerCase()} at ${level.toLowerCase()} depth.`,
    ['Recognise core terminology and safe practices.','Apply concepts to guided synthetic examples.','Analyse evidence and justify defensive decisions.','Evaluate controls, trade-offs and assurance evidence.','Design, review and communicate an organisation-level approach.'][n],
    'Record assumptions, evidence, limitations and recommended defensive actions.'
  ],
  lab: ['Guided vocabulary and asset-classification exercise','Structured walkthrough using synthetic evidence','Scenario-based analysis with a decision log','Comparative control review and written rationale','Capstone architecture or incident-assurance exercise'][n],
  assessment: ['Knowledge check','Guided practical','Evidence-based case study','Technical review and rationale','Portfolio-quality capstone'][n]
})));
export const domainNames = domains.map(([name]) => String(name));
