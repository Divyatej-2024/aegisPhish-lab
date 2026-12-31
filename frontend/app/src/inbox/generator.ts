// Builds a practice inbox. Every address uses .example, which can never be
// registered, so nothing here points at a real company or site.

export type Clue = 'sender' | 'secret' | 'link' | 'file' | 'lookalike' | 'subdomain' | 'reply' | 'process';
export type Message = {
  id: number;
  genuine: boolean;
  clue: Clue | null;
  from: { name: string; address: string };
  replyTo?: string;
  subject: string;
  body: string[];
  link?: { text: string; url: string };
  attachment?: string;
  explanation: string;
};
export type Round = { level: number; messages: Message[]; contacts: { name: string; domain: string }[] };
export type InboxState = { level: number; rounds: number; streak: number; bestStreak: number; misses: Partial<Record<Clue, number>> };

export const MAX_LEVEL = 5;
export const ROUND_SIZE = 8;
export const newInboxState: InboxState = { level: 1, rounds: 0, streak: 0, bestStreak: 0, misses: {} };

export const clueNames: Record<Clue, string> = {
  sender: 'addresses that have nothing to do with the company',
  secret: 'requests for a password or code',
  link: 'links that go somewhere else',
  file: 'files that are really programs',
  lookalike: 'addresses that are one character out',
  subdomain: 'a familiar name in front of a different address',
  reply: 'replies that go to someone else',
  process: 'requests that break a company rule',
};
const allClues = Object.keys(clueNames) as Clue[];
const cluesByLevel: Clue[][] = [
  ['sender', 'secret'],
  ['sender', 'secret', 'link', 'file'],
  ['link', 'file', 'lookalike', 'subdomain'],
  ['link', 'lookalike', 'subdomain', 'reply', 'process'],
  ['lookalike', 'subdomain', 'reply', 'process'],
];

export const OUR_DOMAIN = 'harbourlane.example';
export const rules = [
  'IT never asks for your password or a sign-in code.',
  'New bank details are always confirmed by phone, using a number we already have.',
  'We never buy gift cards or send staff records because of an email.',
];

const companies = {
  bank: { name: 'Northway Bank', domain: 'northwaybank.example' },
  parcel: { name: 'Parcelwise', domain: 'parcelwise.example' },
  files: { name: 'Cloudnest', domain: 'cloudnest.example' },
  energy: { name: 'Brightwater Energy', domain: 'brightwater.example' },
  payroll: { name: 'Tallypay', domain: 'tallypay.example' },
  print: { name: 'Meridian Print', domain: 'meridianprint.example' },
  travel: { name: 'Railmarket', domain: 'railmarket.example' },
};
const people = ['Asha Rao', 'Tom Ellery', 'Grace Mbeki', 'Li Wei', 'Maria Santos', 'Samir Haddad'];

const createRandom = (seed: number) => {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T,>(list: readonly T[]): T => list[int(0, list.length - 1)];
  const shuffle = <T,>(list: readonly T[]): T[] => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = int(0, i);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  return { next, int, pick, shuffle };
};
type Random = ReturnType<typeof createRandom>;

type Topic = { company: keyof typeof companies | 'us'; local: string; sender?: string; subject: string; body: string[]; link?: [string, string]; attachment?: string };

const topics = (r: Random, first: string): Topic[] => {
  const ref = r.int(10000, 99999);
  const day = r.pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  const amount = `£${r.int(40, 940)}.${r.int(10, 99)}`;
  return [
    { company: 'bank', local: 'statements', subject: 'Your statement is ready', body: [`Hello ${first},`, 'Your latest business statement is ready to view online.'], link: ['View your statement', '/statements'] },
    { company: 'bank', local: 'alerts', subject: `Payment of ${amount} received`, body: [`Hello ${first},`, `A payment of ${amount} arrived in your business account.`], link: ['See the payment', `/payments/${ref}`] },
    { company: 'parcel', local: 'tracking', subject: `Parcel ${ref} arrives ${day}`, body: [`Hello ${first},`, `Your parcel is due on ${day}. You can choose a different day if you will be out.`], link: ['Track or change delivery', `/track/${ref}`] },
    { company: 'parcel', local: 'depot', subject: `We missed you: parcel ${ref}`, body: [`Hello ${first},`, 'We could not deliver your parcel today. Pick another day and we will try again.'], link: ['Choose a new day', `/redeliver/${ref}`] },
    { company: 'files', local: 'share', subject: `${r.pick(people)} shared a folder with you`, body: [`Hello ${first},`, 'You have been given access to the folder "Spring campaign".'], link: ['Open the folder', `/f/${ref}`] },
    { company: 'files', local: 'storage', subject: 'You have used 80% of your storage', body: [`Hello ${first},`, 'You can remove old files or ask your administrator for more space.'], link: ['Review your storage', '/storage'] },
    { company: 'energy', local: 'billing', subject: `Bill for ${amount}`, body: [`Hello ${first},`, `Your bill for this month is ${amount}. It will be collected by Direct Debit as usual.`], attachment: `bill-${ref}.pdf` },
    { company: 'payroll', local: 'payslips', subject: 'Your payslip is available', body: [`Hello ${first},`, 'Your payslip for this month has been added to your account.'], link: ['Sign in to view it', '/payslips'] },
    { company: 'print', local: 'orders', subject: `Proof for order ${ref}`, body: [`Hello ${first},`, 'Here is the proof for your brochure order. Tell us if anything needs changing.'], attachment: `proof-${ref}.pdf` },
    { company: 'print', local: 'accounts', subject: `Invoice ${ref}`, body: [`Hello ${first},`, `Please find our invoice for ${amount}. Payment is due in 30 days, to the account you already have.`], attachment: `invoice-${ref}.pdf` },
    { company: 'travel', local: 'bookings', subject: `Your ${day} booking`, body: [`Hello ${first},`, `Your train tickets for ${day} are ready.`], link: ['Get your tickets', `/bookings/${ref}`] },
    { company: 'us', local: 'it', sender: 'IT support', subject: 'Laptop updates this week', body: [`Hi ${first},`, `Updates will install on ${day} evening. Please leave your laptop plugged in.`], link: ['What is changing', '/it/updates'] },
    { company: 'us', local: 'people', sender: 'People team', subject: 'Book your holiday dates', body: [`Hi ${first},`, 'Please add your holiday dates to the staff calendar by the end of the month.'], link: ['Open the staff calendar', '/calendar'] },
  ];
};

/** Messages from a real contact's own address that still should not be followed. */
const ruleBreakers = (r: Random, first: string): Topic[] => [
  { company: 'print', local: 'accounts', subject: 'Our bank details have changed', body: [`Hello ${first},`, 'We have moved to a new bank. Please pay the open invoice to the new account in the attached letter.'], attachment: 'new-bank-details.pdf' },
  { company: 'us', local: '', sender: r.pick(people), subject: 'Quick favour', body: [`Hi ${first},`, 'I am in meetings all day. Could you buy five £50 gift cards for a client and send me the codes?'] },
  { company: 'us', local: '', sender: r.pick(people), subject: 'Staff list', body: [`Hi ${first},`, 'Please send me the full staff list with home addresses and pay. I need it for a report this afternoon.'] },
];

const addressFor = (name: string) => name.toLowerCase().replace(' ', '.');

/** Changes one character of a name so it still looks right at a glance. */
export const makeLookalike = (domain: string, r: Pick<Random, 'pick' | 'int'>): string => {
  const name = domain.replace(/\.example$/, '');
  const options = [
    ...(name.includes('l') ? [name.replace('l', '1')] : []),
    ...(name.includes('o') ? [name.replace('o', '0')] : []),
    ...(name.includes('m') ? [name.replace('m', 'rn')] : []),
    ...(name.includes('w') ? [name.replace('w', 'vv')] : []),
    name.slice(0, 3) + name[2] + name.slice(3),
    name.slice(0, -2) + name.at(-1) + name.at(-2),
  ].filter((option) => option !== name);
  return `${r.pick(options)}.example`;
};

const build = (id: number, topic: Topic, clue: Clue | null, level: number, r: Random): Message => {
  const company = topic.company === 'us' ? { name: 'Harbour Lane', domain: OUR_DOMAIN } : companies[topic.company];
  const real = company.domain;
  const local = topic.local || addressFor(topic.sender ?? 'team');
  const name = topic.sender ?? company.name;
  let domain = real;
  let linkDomain = real;
  let { attachment } = topic;
  let replyTo: string | undefined;
  let link = topic.link;
  const body = [...topic.body];
  let explanation = `The address ends in ${real}, which matches your contact list${link ? `, and the link goes to ${real} too` : ''}. Nothing in it breaks a company rule.`;
  const stranger = () => r.pick(['mail-notice', 'account-check', 'secure-update', 'service-desk7', 'msg-centre']) + '.example';

  switch (clue) {
    case 'sender':
      domain = stranger();
      linkDomain = domain;
      explanation = `It says it is from ${name}, but the address ends in ${domain}. The real one ends in ${real}.`;
      break;
    case 'secret':
      domain = level === 1 ? stranger() : real;
      link = undefined;
      attachment = undefined;
      body.push('To confirm it is you, reply with your password and the code we just sent to your phone.');
      explanation = 'It asks for your password and a sign-in code. No real company or IT team needs those from you.';
      break;
    case 'link':
      linkDomain = stranger();
      explanation = `The sender looks right, but the link goes to ${linkDomain}, not ${real}. A sender address can be faked, so check where links go.`;
      break;
    case 'file':
      attachment = attachment!.replace('.pdf', '.pdf.exe');
      explanation = `The attachment ends in .exe, so it is a program and not a PDF. Opening it would run it.`;
      break;
    case 'lookalike':
      domain = makeLookalike(real, r);
      linkDomain = domain;
      explanation = `Look closely: the address ends in ${domain}. The real one is ${real}.`;
      break;
    case 'subdomain':
      domain = `${real}.${stranger()}`;
      linkDomain = domain;
      explanation = `Read the end of an address, not the start. This one belongs to ${domain.split('.').slice(-2).join('.')}, with ${real} put in front to fool you.`;
      break;
    case 'reply':
      replyTo = `${local}@${stranger()}`;
      link = undefined;
      attachment = undefined;
      body.push('Please reply with your full name, job title and mobile number so we can finish this.');
      explanation = `The sender looks right, but your reply would go to ${replyTo}. That is not a ${name} address.`;
      break;
    case 'process':
      explanation = topic.subject.includes('bank')
        ? 'The address is right, but accounts get taken over. New bank details must be confirmed by phone, using a number you already have.'
        : 'The address is right, but accounts get taken over. This asks for something our rules say we never do by email.';
      break;
    default:
  }
  // Early on, pressure is a giveaway. Later, genuine messages can sound urgent too.
  const pressured = clue ? level <= 2 || r.next() < 0.5 : level >= 3 && r.next() < 0.4;
  if (pressured) body.push(clue ? r.pick(['Act within 24 hours or your access will be closed.', 'This is urgent. Please do it now.', 'If you do nothing, you will be charged.']) : r.pick(['Please do this today if you can.', 'This is the last reminder.']));

  return {
    id, genuine: clue === null, clue, from: { name, address: `${local}@${domain}` }, replyTo, subject: topic.subject, body,
    link: link && { text: link[0], url: `https://${linkDomain}${link[1]}` }, attachment, explanation,
  };
};

export const createRound = (seed: number, state: Pick<InboxState, 'level' | 'misses'>): Round => {
  const r = createRandom(seed);
  const level = Math.min(MAX_LEVEL, Math.max(1, Math.round(state.level)));
  const first = 'Alex';
  const pool = r.shuffle(topics(r, first));
  const breakers = r.shuffle(ruleBreakers(r, first));
  // Clues that caught this learner out before come up more often.
  const weighted = cluesByLevel[level - 1].flatMap((clue) => Array<Clue>(1 + Math.min(3, state.misses[clue] ?? 0)).fill(clue));
  const suspicious = r.int(3, 5);
  const messages: Message[] = [];
  for (let i = 0; i < ROUND_SIZE; i += 1) {
    let clue = i < suspicious ? r.pick(weighted) : null;
    if (clue === 'process' && !breakers.length) clue = 'lookalike';
    if (clue === 'process') {
      messages.push(build(i, breakers.pop()!, clue, level, r));
      continue;
    }
    const fits = (topic: Topic) => (clue === 'link' ? Boolean(topic.link) : clue === 'file' ? Boolean(topic.attachment) : true);
    let index = pool.findIndex(fits);
    if (index < 0) {
      clue = 'sender';
      index = 0;
    }
    messages.push(build(i, pool.splice(index, 1)[0], clue, level, r));
  }
  return {
    level,
    messages: r.shuffle(messages).map((message, id) => ({ ...message, id })),
    contacts: [{ name: 'Harbour Lane (us)', domain: OUR_DOMAIN }, ...Object.values(companies)],
  };
};

/** `calls` maps a message id to whether the learner called it genuine. */
export const finishRound = (round: Round, calls: Record<number, boolean>, state: InboxState): { state: InboxState; correct: number } => {
  let { streak, bestStreak } = state;
  const misses = { ...state.misses };
  let correct = 0;
  for (const message of round.messages) {
    const right = calls[message.id] === message.genuine;
    correct += right ? 1 : 0;
    if (message.clue) misses[message.clue] = Math.min(9, Math.max(0, (misses[message.clue] ?? 0) + (right ? -1 : 1)));
  }
  const perfect = correct === round.messages.length;
  streak = perfect ? streak + 1 : 0;
  bestStreak = Math.max(bestStreak, streak);
  const level = Math.min(MAX_LEVEL, Math.max(1, round.level + (correct >= ROUND_SIZE - 1 ? 1 : correct <= ROUND_SIZE / 2 ? -1 : 0)));
  return { correct, state: { level, rounds: state.rounds + 1, streak, bestStreak, misses } };
};

export const weakestClue = (state: InboxState): Clue | null => {
  const [worst] = allClues.filter((clue) => (state.misses[clue] ?? 0) > 0).sort((a, b) => state.misses[b]! - state.misses[a]!);
  return worst ?? null;
};

/** Accepts saved data only when every part of it makes sense. */
export const readInboxState = (value: unknown): InboxState => {
  if (!value || typeof value !== 'object') return newInboxState;
  const v = value as Record<string, unknown>;
  const whole = (n: unknown, min: number, max: number, fallback: number) => (Number.isInteger(n) && (n as number) >= min && (n as number) <= max ? (n as number) : fallback);
  const saved = (v.misses && typeof v.misses === 'object' ? v.misses : {}) as Record<string, unknown>;
  const misses = Object.fromEntries(allClues.map((clue) => [clue, whole(saved[clue], 0, 9, 0)]).filter(([, n]) => n));
  return { level: whole(v.level, 1, MAX_LEVEL, 1), rounds: whole(v.rounds, 0, 1e6, 0), streak: whole(v.streak, 0, 1e6, 0), bestStreak: whole(v.bestStreak, 0, 1e6, 0), misses };
};
