const toText = (bytes: number[]) => {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes));
  } catch {
    return null;
  }
};

/** Each returns null when the text is not in that format. */
export const decoders = {
  Base64: (text: string) => {
    try {
      return toText([...atob(text.replace(/\s/g, ''))].map((c) => c.charCodeAt(0)));
    } catch {
      return null;
    }
  },
  Hex: (text: string) => {
    const hex = text.replace(/\s|0x/gi, '');
    return /^(?:[0-9a-f]{2})+$/i.test(hex) ? toText(hex.match(/../g)!.map((pair) => parseInt(pair, 16))) : null;
  },
  'Web address (%7B)': (text: string) => {
    try {
      return decodeURIComponent(text);
    } catch {
      return null;
    }
  },
  'Shifted letters': (text: string, shift: number) => text.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base - shift + 26) % 26) + base);
  }),
} satisfies Record<string, (text: string, shift: number) => string | null>;
export type DecoderName = keyof typeof decoders;
