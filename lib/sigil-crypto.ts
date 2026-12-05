export type CipherModeId = 'northstar' | 'bastion' | 'aegis' | 'monolith';

export interface CipherModeSpec {
  id: CipherModeId;
  key: '1' | '2' | '3' | '4';
  name: string;
  tagline: string;
  algorithm: 'PBKDF2-SHA256' | 'PBKDF2-SHA512';
  iterations: number;
  defaultLength: number;
  minLength: number;
  maxLength: number;
  charsetLabel: string;
  poolSize: number;
  description: string;
}

export const CIPHER_MODES: readonly CipherModeSpec[] = [
  {
    id: 'northstar',
    key: '1',
    name: 'Northstar',
    tagline: 'Balanced alphanumeric & safe symbols',
    algorithm: 'PBKDF2-SHA256',
    iterations: 120_000,
    defaultLength: 20,
    minLength: 8,
    maxLength: 64,
    charsetLabel: 'A–Z, a–z, 0–9, !@#$%^&*-_=+',
    poolSize: 74,
    description:
      'Designed for broad web compatibility. Excludes ambiguous quotes and backslashes while guaranteeing all four character classes.',
  },
  {
    id: 'bastion',
    key: '2',
    name: 'Bastion',
    tagline: 'Hardened vault full printable ASCII',
    algorithm: 'PBKDF2-SHA512',
    iterations: 150_000,
    defaultLength: 28,
    minLength: 12,
    maxLength: 64,
    charsetLabel: '92 printable ASCII glyphs',
    poolSize: 92,
    description:
      'Maximum density per character for root accounts, SSH passphrases, and master vaults using SHA-512 key stretching.',
  },
  {
    id: 'aegis',
    key: '3',
    name: 'Aegis',
    tagline: 'Hyphenated memorable word-blocks',
    algorithm: 'PBKDF2-SHA256',
    iterations: 120_000,
    defaultLength: 24,
    minLength: 12,
    maxLength: 48,
    charsetLabel: '256 curated words + 2-digit markers',
    poolSize: 256,
    description:
      'Human-transcribable passphrases composed of distinct archival nouns and adjectives paired with deterministic numeric pairs.',
  },
  {
    id: 'monolith',
    key: '4',
    name: 'Monolith',
    tagline: 'Grouped unambiguous Crockford Base32',
    algorithm: 'PBKDF2-SHA512',
    iterations: 120_000,
    defaultLength: 24,
    minLength: 8,
    maxLength: 64,
    charsetLabel: '0–9, A–Z (omits I, L, O, U)',
    poolSize: 32,
    description:
      'Zero visual confusion on paper or hardware tokens. Formatted in clean 4-character hyphenated blocks for error-free entry.',
  },
] as const;

export interface WaypointRecipe {
  id: string;
  label: string;
  waypoint: string;
  salt: string;
  mode: CipherModeId;
  length: number;
  counter: number;
  updatedAt: string;
  category: 'Work' | 'Finance' | 'Personal' | 'Infrastructure';
}

export const STARTER_WAYPOINTS: WaypointRecipe[] = [
  {
    id: 'wp-github',
    label: 'GitHub Primary',
    waypoint: 'github.com',
    salt: 'eng-ops',
    mode: 'bastion',
    length: 28,
    counter: 2,
    updatedAt: '2026-11-28',
    category: 'Work',
  },
  {
    id: 'wp-proton',
    label: 'Proton Mail',
    waypoint: 'proton.me',
    salt: 'correspondence',
    mode: 'northstar',
    length: 24,
    counter: 1,
    updatedAt: '2026-11-19',
    category: 'Personal',
  },
  {
    id: 'wp-aws',
    label: 'AWS Root Console',
    waypoint: 'console.aws.amazon.com',
    salt: 'prod-ledger',
    mode: 'bastion',
    length: 36,
    counter: 3,
    updatedAt: '2026-10-30',
    category: 'Infrastructure',
  },
  {
    id: 'wp-hardware',
    label: 'Cold Storage Recovery',
    waypoint: 'vault.local',
    salt: 'ledger-seed',
    mode: 'monolith',
    length: 24,
    counter: 1,
    updatedAt: '2026-10-12',
    category: 'Finance',
  },
  {
    id: 'wp-workstation',
    label: 'Disk Encryption',
    waypoint: 'macbook.studio',
    salt: 'filevault',
    mode: 'aegis',
    length: 28,
    counter: 1,
    updatedAt: '2026-09-24',
    category: 'Personal',
  },
];

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const SAFE_SYMBOLS = '!@#$%^&*-_=+';
const FULL_SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?/~`+';
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

// 256 crisp, unambiguous, memorable words for Aegis passphrase mode
const AEGIS_WORDS = [
  'amber', 'anchor', 'anise', 'anvil', 'apex', 'arbor', 'arch', 'arrow',
  'aspen', 'atlas', 'atoll', 'aurora', 'badge', 'balsa', 'barge', 'basalt',
  'basin', 'beacon', 'beech', 'belfry', 'beryl', 'birch', 'bison', 'blade',
  'bloom', 'bluff', 'bough', 'bramble', 'brass', 'breeze', 'briar', 'bridge',
  'brine', 'brook', 'cairn', 'calyx', 'camel', 'canal', 'candle', 'canon',
  'canyon', 'caper', 'carob', 'cedar', 'cello', 'chalk', 'chasm', 'chest',
  'chime', 'cider', 'cinder', 'citron', 'clasp', 'cliff', 'cloak', 'clover',
  'cobalt', 'comet', 'compass', 'copper', 'coral', 'cornet', 'covey', 'crane',
  'crater', 'crest', 'croft', 'crown', 'crypt', 'cubic', 'cypress', 'dagger',
  'delta', 'depot', 'derby', 'dinghy', 'diorite', 'dolmen', 'dowel', 'drift',
  'dune', 'dusk', 'easel', 'ebony', 'eddy', 'elder', 'ember', 'enamel',
  'epoch', 'ermine', 'estuary', 'fable', 'facet', 'falcon', 'fallow', 'fennel',
  'ferry', 'fiddle', 'field', 'finch', 'fjord', 'flagon', 'flint', 'flora',
  'flute', 'folio', 'forge', 'fossil', 'fount', 'fresco', 'frond', 'frost',
  'gable', 'gale', 'galley', 'garnet', 'gavel', 'geyser', 'ginkgo', 'glade',
  'gleam', 'glyph', 'granite', 'gravel', 'grove', 'harbor', 'harp', 'haven',
  'hazel', 'hearth', 'heath', 'helix', 'heron', 'hollow', 'horn', 'ibex',
  'indigo', 'ingot', 'inlet', 'iris', 'iron', 'island', 'ivory', 'jasper',
  'jetty', 'juniper', 'kayak', 'keel', 'kelp', 'kernel', 'kestrel', 'kiln',
  'knoll', 'larch', 'lark', 'latch', 'lathe', 'laurel', 'ledge', 'lemon',
  'lens', 'lichen', 'linden', 'linen', 'lintel', 'locket', 'lofty', 'loom',
  'lotus', 'lumen', 'lute', 'lynx', 'magpie', 'mallet', 'mantle', 'maple',
  'marble', 'marsh', 'mason', 'meadow', 'merlin', 'mesa', 'mica', 'mill',
  'mortar', 'moss', 'myrrh', 'nacre', 'nebula', 'nectar', 'needle', 'nickel',
  'north', 'nutmeg', 'oak', 'oar', 'ochre', 'olive', 'onyx', 'opal',
  'orbit', 'orchid', 'osprey', 'otter', 'palace', 'parcel', 'parlor', 'pebble',
  'pelican', 'peony', 'perch', 'pewter', 'pillar', 'pine', 'pinion', 'piper',
  'plinth', 'plover', 'plum', 'poplar', 'portal', 'prism', 'pulley', 'quartz',
  'quill', 'quince', 'radish', 'rafter', 'raven', 'reed', 'reef', 'relic',
  'ridge', 'ripple', 'rivet', 'robin', 'rowan', 'rudder', 'russet', 'sable',
  'saddle', 'saffron', 'sage', 'schooner', 'scroll', 'shale', 'shallot', 'sheaf',
  'shingle', 'sienna', 'signal', 'silver', 'slate', 'solstice', 'sorrel', 'spruce',
];

export interface DerivationInput {
  keystone: string;
  waypoint: string;
  salt: string;
  mode: CipherModeId;
  length: number;
  counter: number;
  includeSymbols?: boolean;
}

export interface DerivationResult {
  sigil: string;
  entropyBits: number;
  strengthLabel: 'Moderate' | 'Strong' | 'Very Strong' | 'Vault Grade';
  counts: {
    upper: number;
    lower: number;
    digit: number;
    symbol: number;
  };
  checksum: string;
  keystoneTag: string;
  wordCount?: number;
}

function getStrengthLabel(
  bits: number
): 'Moderate' | 'Strong' | 'Very Strong' | 'Vault Grade' {
  if (bits >= 128) return 'Vault Grade';
  if (bits >= 96) return 'Very Strong';
  if (bits >= 64) return 'Strong';
  return 'Moderate';
}

function countClasses(str: string) {
  let upper = 0;
  let lower = 0;
  let digit = 0;
  let symbol = 0;
  for (const ch of str) {
    if (ch >= 'A' && ch <= 'Z') upper++;
    else if (ch >= 'a' && ch <= 'z') lower++;
    else if (ch >= '0' && ch <= '9') digit++;
    else symbol++;
  }
  return { upper, lower, digit, symbol };
}

/**
 * Deterministic fallback byte generator only used when Web Crypto subtle API
 * is unavailable (e.g. non-secure context).
 */
function fallbackHashBytes(seed: string, byteLength: number): Uint8Array {
  const out = new Uint8Array(byteLength);
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  for (let i = 0; i < byteLength; i++) {
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    out[i] = ((h1 + h2 + i * 31) >>> 0) & 0xff;
  }
  return out;
}

async function deriveBytes(
  password: string,
  saltText: string,
  hash: 'SHA-256' | 'SHA-512',
  iterations: number,
  byteLength: number
): Promise<Uint8Array> {
  if (
    typeof window !== 'undefined' &&
    window.crypto &&
    window.crypto.subtle
  ) {
    const encoder = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const bits = await window.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: encoder.encode(saltText),
        iterations,
        hash,
      },
      keyMaterial,
      byteLength * 8
    );
    return new Uint8Array(bits);
  }
  return fallbackHashBytes(`${hash}:${iterations}:${password}:${saltText}`, byteLength);
}

/**
 * Generates a 4-char deterministic verification tag for the Keystone alone,
 * so the user can tell immediately whether they typed their master passphrase right.
 */
export async function deriveKeystoneTag(keystone: string): Promise<string> {
  if (!keystone) return '----';
  const bytes = await deriveBytes(
    keystone,
    'sigilcraft:keystone-tag:v1',
    'SHA-256',
    10_000,
    4
  );
  let tag = '';
  for (let i = 0; i < 4; i++) {
    tag += CROCKFORD[bytes[i] % CROCKFORD.length];
  }
  return tag;
}

function enforceRequiredClasses(
  chars: string[],
  bytes: Uint8Array,
  pools: string[]
): string[] {
  const result = [...chars];
  const len = result.length;
  const usedIndices = new Set<number>();

  pools.forEach((pool, pIdx) => {
    if (len <= pIdx) return;
    const hasMatch = result.some((c) => pool.includes(c));
    if (!hasMatch) {
      let pos = bytes[(bytes.length - 1 - pIdx * 2 + bytes.length) % bytes.length] % len;
      while (usedIndices.has(pos) && usedIndices.size < len) {
        pos = (pos + 1) % len;
      }
      usedIndices.add(pos);
      const charByte =
        bytes[(bytes.length - 2 - pIdx * 2 + bytes.length) % bytes.length];
      result[pos] = pool[charByte % pool.length];
    }
  });

  return result;
}

export async function deriveSigil(
  input: DerivationInput
): Promise<DerivationResult> {
  const spec =
    CIPHER_MODES.find((m) => m.id === input.mode) ?? CIPHER_MODES[0];
  const normalizedWaypoint = input.waypoint.trim().toLowerCase();
  const normalizedSalt = input.salt.trim();
  const clampedLength = Math.max(
    spec.minLength,
    Math.min(spec.maxLength, input.length)
  );
  const includeSymbols = input.includeSymbols ?? true;

  const fullSalt = `sigilcraft:v1|mode=${spec.id}|wp=${normalizedWaypoint}|salt=${normalizedSalt}|len=${clampedLength}|c=${input.counter}|sym=${includeSymbols ? 1 : 0}`;
  const hashAlgo = spec.algorithm === 'PBKDF2-SHA512' ? 'SHA-512' : 'SHA-256';

  const [bytes, keystoneTag] = await Promise.all([
    deriveBytes(input.keystone, fullSalt, hashAlgo, spec.iterations, 96),
    deriveKeystoneTag(input.keystone),
  ]);

  let sigil = '';
  let entropyBits = 0;
  let wordCount: number | undefined;

  if (spec.id === 'northstar') {
    const alphabet = includeSymbols
      ? UPPER + LOWER + DIGITS + SAFE_SYMBOLS
      : UPPER + LOWER + DIGITS;
    let chars: string[] = [];
    for (let i = 0; i < clampedLength; i++) {
      chars.push(alphabet[bytes[i] % alphabet.length]);
    }
    const requiredPools = includeSymbols
      ? [UPPER, LOWER, DIGITS, SAFE_SYMBOLS]
      : [UPPER, LOWER, DIGITS];
    chars = enforceRequiredClasses(chars, bytes, requiredPools);
    sigil = chars.join('');
    entropyBits = Math.round(clampedLength * Math.log2(alphabet.length));
  } else if (spec.id === 'bastion') {
    const alphabet = includeSymbols
      ? UPPER + LOWER + DIGITS + FULL_SYMBOLS
      : UPPER + LOWER + DIGITS;
    let chars: string[] = [];
    for (let i = 0; i < clampedLength; i++) {
      chars.push(alphabet[bytes[i] % alphabet.length]);
    }
    const requiredPools = includeSymbols
      ? [UPPER, LOWER, DIGITS, FULL_SYMBOLS]
      : [UPPER, LOWER, DIGITS];
    chars = enforceRequiredClasses(chars, bytes, requiredPools);
    sigil = chars.join('');
    entropyBits = Math.round(clampedLength * Math.log2(alphabet.length));
  } else if (spec.id === 'aegis') {
    // Map length slider (12..48) to 3..8 word blocks deterministically
    const blocks = Math.max(3, Math.min(8, Math.round(clampedLength / 6)));
    wordCount = blocks;
    const parts: string[] = [];
    for (let i = 0; i < blocks; i++) {
      const wIdx = bytes[i * 2] % AEGIS_WORDS.length;
      let word = AEGIS_WORDS[wIdx];
      // Capitalize deterministically for one or more words when symbols/mixed case enabled
      if (i === bytes[90] % blocks) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      parts.push(word);
      if (i === bytes[91] % blocks || (blocks >= 5 && i === (bytes[91] + 2) % blocks)) {
        const num = String(bytes[i * 2 + 1] % 100).padStart(2, '0');
        parts.push(num);
      }
    }
    const separator = includeSymbols ? '-' : ' ';
    sigil = parts.join(separator);
    const numPairs = blocks >= 5 ? 2 : 1;
    entropyBits = Math.round(
      blocks * Math.log2(AEGIS_WORDS.length) + numPairs * Math.log2(100)
    );
  } else {
    // Monolith: Crockford Base32 grouped in 4-char blocks
    const raw: string[] = [];
    for (let i = 0; i < clampedLength; i++) {
      raw.push(CROCKFORD[bytes[i] % CROCKFORD.length]);
    }
    const groups: string[] = [];
    for (let i = 0; i < raw.length; i += 4) {
      groups.push(raw.slice(i, i + 4).join(''));
    }
    sigil = groups.join('-');
    entropyBits = Math.round(clampedLength * Math.log2(CROCKFORD.length));
  }

  // Deterministic 4-char sigil checksum using tail bytes
  const checksum =
    CROCKFORD[bytes[92] % CROCKFORD.length] +
    CROCKFORD[bytes[93] % CROCKFORD.length] +
    CROCKFORD[bytes[94] % CROCKFORD.length] +
    CROCKFORD[bytes[95] % CROCKFORD.length];

  return {
    sigil,
    entropyBits,
    strengthLabel: getStrengthLabel(entropyBits),
    counts: countClasses(sigil),
    checksum,
    keystoneTag,
    wordCount,
  };
}

export function generateRandomSalt(): string {
  const prefixes = ['v', 'r', 's', 'k', 'n'];
  const bytes = new Uint8Array(4);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const prefix = prefixes[bytes[0] % prefixes.length];
  const hex = Array.from(bytes.slice(1))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}-${hex}`;
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
