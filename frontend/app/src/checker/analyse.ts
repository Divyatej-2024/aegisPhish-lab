// Looks for warning signs in a message someone pastes in. It runs in the
// browser, and never opens, sends or stores anything.

export type Sign = { strength: 'strong' | 'weak'; title: string; why: string; found: string };
export type Report = { signs: Sign[]; links: string[]; empty: boolean };

const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'short.example']);
const PROGRAMS = /\b[\w.-]+\.(?:exe|scr|js|vbs|bat|cmd|msi|iso|lnk|hta|docm|xlsm)\b/i;

/** Splits "a.b.co.uk" down to "b.co.uk", so subdomains of one owner match. */
export const ownerDomain = (host: string) => {
  const parts = host.toLowerCase().split('.');
  const size = parts.length > 2 && /^(?:co|com|org|net|gov|ac|edu)$/.test(parts[parts.length - 2]) && parts[parts.length - 1].length === 2 ? 3 : 2;
  return parts.slice(-size).join('.');
};
/** Makes an address safe to share, so nobody can click it by accident. */
export const defang = (url: string) => url.replace(/^http/i, 'hxxp').replace(/\./g, '[.]');

const header = (text: string, name: string) => new RegExp(`^${name}:[ \\t]*(.*(?:\\r?\\n[ \\t]+.*)*)`, 'im').exec(text)?.[1] ?? '';
const domainOf = (value: string) => /@([a-z0-9.-]+\.[a-z]{2,})/i.exec(value)?.[1].toLowerCase() ?? '';

const linkSigns = (raw: string): Sign[] => {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return [];
  }
  const host = url.hostname.toLowerCase();
  const found = defang(raw);
  const signs: Sign[] = [];
  const add = (strength: Sign['strength'], title: string, why: string) => signs.push({ strength, title, why, found });
  if (url.username) add('strong', 'A name before an @ in the link', 'Everything before the @ is ignored. The real site is what comes after it.');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[')) add('strong', 'A link to a number instead of a name', 'Real services use a name you can recognise.');
  if (host.includes('xn--')) add('strong', 'Letters from another alphabet in the address', 'Some look exactly like ordinary letters. It is normal for sites in other languages, but not for a company you know by a plain name.');
  if (/\.(?:com|org|net|gov|co|example)\./.test(host.slice(0, -ownerDomain(host).length))) add('strong', 'One address inside another', `Read from the right. This link belongs to ${defang(ownerDomain(host))}, whatever comes before it.`);
  if (SHORTENERS.has(host)) add('weak', 'A shortened link', 'You cannot see where it goes. Many honest messages use them too.');
  if (url.protocol === 'http:') add('weak', 'A link without HTTPS', 'Unusual now, especially for signing in. Having HTTPS does not make a site honest either.');
  return signs;
};

const PHRASES: [Sign['strength'], RegExp, string, string][] = [
  ['strong', /\b(?:reply with|send|share|tell|give|confirm|read)\b[^.\n]{0,40}\b(?:password|passcode|pin|(?:6|six)[- ]digit|(?:security|verification|one[- ]time|mfa|2fa|login|sign[- ]in) code)\b/i, 'Asks for a password or code', 'No honest company needs you to send these.'],
  ['strong', /\bgift ?cards?\b[^.\n]{0,60}\b(?:codes?|buy|purchase|scratch|send)|\b(?:buy|purchase|send)\b[^.\n]{0,40}\bgift ?cards?\b/i, 'Asks for gift cards', 'Gift cards cannot be traced or refunded, which is why criminals ask for them.'],
  ['strong', /\b(?:skip|bypass|without|ignore)\b[^.\n]{0,30}\b(?:approval|procedure|process|authorisation|authorization)\b|\bkeep (?:this|it) (?:secret|confidential|between us|quiet)\b|\bbetween us\b/i, 'Asks for secrecy or to skip a check', 'Checks exist to catch this. Someone who wants them skipped is worth a phone call.'],
  ['strong', /\b(?:new|changed|updated|different|switched)\b[^.\n]{0,25}\b(?:bank|account details|sort code|iban|payment details)/i, 'Announces new bank details', 'Confirm by phone, using a number you already had.'],
  ['weak', /\b(?:within \d+ ?(?:hours?|minutes?|hrs?|mins?)|immediately|urgent(?:ly)?|asap|before (?:the )?end of (?:the )?day|final (?:notice|warning)|act now)\b/i, 'Puts you under time pressure', 'Hurry stops people checking. Real deadlines exist too, so check through your own route.'],
  ['weak', /\b(?:suspended|locked|lockout|deactivated|terminated|restricted|legal action|arrest)\b/i, 'Threatens a loss', 'Fear works like hurry. Open the service yourself to see if it is true.'],
  ['weak', /\b(?:you(?:'ve| have)? won|prize|lottery|inheritance|unclaimed)\b/i, 'Promises something for nothing', 'You cannot win a competition you did not enter.'],
];

export const analyse = (text: string): Report => {
  const signs: Sign[] = [];
  const from = header(text, 'From');
  const fromDomain = domainOf(from);
  const replyDomain = domainOf(header(text, 'Reply-To'));
  if (fromDomain && replyDomain && ownerDomain(fromDomain) !== ownerDomain(replyDomain)) signs.push({ strength: 'strong', title: 'Replies go somewhere else', why: 'Your answer would not reach the address shown. Newsletters sometimes do this, but a person rarely does.', found: `${fromDomain} → ${replyDomain}` });
  const shown = /^\s*"?[^"<]*?@([a-z0-9.-]+\.[a-z]{2,})[^<]*"?\s*</i.exec(from)?.[1].toLowerCase();
  if (shown && fromDomain && domainOf(from.slice(from.lastIndexOf('<'))) !== shown) signs.push({ strength: 'strong', title: 'The name shows a different address', why: 'The display name is free text. Only the part in the angle brackets is the address.', found: from.trim() });

  // Only this header is trusted, and only as far as the mail server that added it.
  const auth = header(text, 'Authentication-Results');
  if (/\bdmarc=fail/i.test(auth)) signs.push({ strength: 'strong', title: 'Failed the sender check (DMARC)', why: 'The mail server could not confirm that the message came from the domain it claims.', found: 'dmarc=fail' });
  else {
    for (const check of ['spf', 'dkim']) if (new RegExp(`\\b${check}=fail`, 'i').test(auth)) signs.push({ strength: 'weak', title: `Failed one sender check (${check.toUpperCase()})`, why: 'Forwarding can cause this in honest mail.', found: `${check}=fail` });
  }

  const links = [...new Set([...text.matchAll(/https?:\/\/[^\s<>"')\]]+/gi)].map((m) => m[0].replace(/[.,;!?]+$/, '')))];
  for (const link of links) signs.push(...linkSigns(link));
  const plain = links.reduce((rest, link) => rest.split(link).join(' '), text);
  const file = PROGRAMS.exec(plain)?.[0];
  if (file) signs.push({ strength: 'strong', title: 'A file that can run a program', why: 'Files of this kind can change your computer when opened.', found: file });
  for (const [strength, pattern, title, why] of PHRASES) {
    // "We will never ask you to send your password" is good advice, not a request.
    const match = [...plain.matchAll(new RegExp(pattern, 'gi'))].find((m) => !/\b(?:never|not|don['’]t|won['’]t)\b[^.,;:\n]*$/i.test(plain.slice(0, m.index)));
    if (match) signs.push({ strength, title, why, found: match[0].trim() });
  }
  const unique = signs.filter((s, i) => signs.findIndex((o) => o.title === s.title && o.found === s.found) === i);
  return { signs: unique.sort((a, b) => Number(a.strength === 'weak') - Number(b.strength === 'weak')), links: links.map(defang), empty: !text.trim() };
};

export const verdict = ({ signs }: Report) => {
  const strong = signs.filter((s) => s.strength === 'strong').length;
  if (strong) return `${strong} strong warning ${strong === 1 ? 'sign' : 'signs'}`;
  if (signs.length) return `${signs.length} weak warning ${signs.length === 1 ? 'sign' : 'signs'}`;
  return 'No warning signs found';
};

export const SAMPLE = `From: "Payroll" <payroll@company-payroll.example>
Reply-To: helpdesk@support-mail.example
Subject: Action required: reset your payroll password
Authentication-Results: mx.company.example; spf=pass; dkim=none; dmarc=fail

We detected suspicious sign-ins on your payroll profile. Reset your password within 2 hours to avoid lockout:
http://company-payroll.example.verify-user.example/reset

If the link does not work, reply with your password and the 6-digit code from your phone.`;
