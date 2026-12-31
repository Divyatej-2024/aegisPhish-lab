import { describe, expect, it } from 'vitest';
import { analyse, defang, ownerDomain, SAMPLE, verdict } from './analyse';

const titles = (text: string) => analyse(text).signs.map((s) => s.title);

describe('message checker', () => {
  it('finds the signs in the sample', () => {
    const found = titles(SAMPLE);
    for (const title of ['Replies go somewhere else', 'Failed the sender check (DMARC)', 'One address inside another', 'Asks for a password or code', 'Puts you under time pressure']) expect(found).toContain(title);
    expect(analyse(SAMPLE).signs[0].strength).toBe('strong');
  });

  it('leaves an ordinary message alone, including good security advice', () => {
    const text = 'From: Asha <asha@company.co.uk>\nReply-To: asha@mail.company.co.uk\n\nLunch on Friday? Menu: https://www.cafe.co.uk/menu\nReminder: we will never ask you to send your password by email.';
    expect(analyse(text).signs).toEqual([]);
    expect(verdict(analyse(text))).toBe('No warning signs found');
  });

  it('reads links from the right', () => {
    expect(titles('see https://bank.example@203.0.113.9/login')).toEqual(['A name before an @ in the link', 'A link to a number instead of a name']);
    expect(titles('https://www.bank.co.uk/help')).toEqual([]);
    expect(titles('https://bank.com.evil.net/')).toEqual(['One address inside another']);
    expect(ownerDomain('a.b.shop.co.uk')).toBe('shop.co.uk');
  });

  it('spots a display name that pretends to be an address', () => {
    expect(titles('From: "boss@company.com" <x@other.net>')).toEqual(['The name shows a different address']);
    expect(titles('From: boss@company.com')).toEqual([]);
  });

  it('spots risky files and money requests', () => {
    expect(titles('Open Handbook.pdf.exe')).toEqual(['A file that can run a program']);
    expect(titles('Please buy four gift cards and keep this between us')).toEqual(['Asks for gift cards', 'Asks for secrecy or to skip a check']);
    expect(titles('We have switched banks. Please use the new account details attached')).toContain('Announces new bank details');
  });

  it('makes links safe to share, and copes with odd or huge input', () => {
    expect(defang('https://a.example/x')).toBe('hxxps://a[.]example/x');
    expect(analyse('   ').empty).toBe(true);
    expect(() => analyse('http://[bad http://%%% https://')).not.toThrow();
    const start = performance.now();
    analyse('send '.repeat(40_000));
    expect(performance.now() - start).toBeLessThan(1500);
  });
});
