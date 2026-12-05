export type ShortcutActionId =
  | 'command-palette'
  | 'focus-keystone'
  | 'focus-waypoint'
  | 'close-unfocus'
  | 'switch-cipher'
  | 'randomize-salt'
  | 'shorter-sigil'
  | 'longer-sigil'
  | 'forge-copy'
  | 'toggle-keystone'
  | 'toggle-mask'
  | 'toggle-shortcuts';

export interface ShortcutItem {
  id: ShortcutActionId;
  label: string;
  keys: string[];
  terms: string;
  primaryKey?: boolean;
}

export interface ShortcutGroup {
  id: string;
  title: string;
  fullWidth?: boolean;
  items: ShortcutItem[];
}

export const SHORTCUT_GROUPS: readonly ShortcutGroup[] = [
  {
    id: 'navigation',
    title: 'Navigation & Focus',
    items: [
      {
        id: 'command-palette',
        label: 'Command Palette',
        keys: ['⌘K', '/'],
        terms: 'command palette search ⌘k / jump switch',
      },
      {
        id: 'focus-keystone',
        label: 'Focus Keystone',
        keys: ['K'],
        terms: 'focus master keystone passphrase password k',
      },
      {
        id: 'focus-waypoint',
        label: 'Focus Waypoint',
        keys: ['W'],
        terms: 'focus waypoint salt domain site w',
      },
      {
        id: 'close-unfocus',
        label: 'Close / Unfocus',
        keys: ['Esc'],
        terms: 'close modal blur clear esc escape dismiss',
      },
    ],
  },
  {
    id: 'cipher',
    title: 'Cipher & Rules',
    items: [
      {
        id: 'switch-cipher',
        label: 'Switch Cipher Mode',
        keys: ['1–4'],
        terms: 'switch cipher algorithm northstar bastion aegis monolith 1 2 3 4',
      },
      {
        id: 'randomize-salt',
        label: 'Randomize Salt',
        keys: ['R'],
        terms: 'randomize salt waypoint rotate r',
      },
      {
        id: 'shorter-sigil',
        label: 'Shorter Sigil (-4)',
        keys: ['['],
        terms: 'decrease length shorter sigil minus [',
      },
      {
        id: 'longer-sigil',
        label: 'Longer Sigil (+4)',
        keys: [']'],
        terms: 'increase length longer sigil plus ]',
      },
    ],
  },
  {
    id: 'vault',
    title: 'Vault & Visibility',
    fullWidth: true,
    items: [
      {
        id: 'forge-copy',
        label: 'Forge & Copy Sigil',
        keys: ['Enter'],
        terms: 'forge copy sigil clipboard enter generate',
        primaryKey: true,
      },
      {
        id: 'toggle-keystone',
        label: 'Reveal / Hide Keystone',
        keys: ['H'],
        terms: 'reveal hide keystone passphrase visibility h',
      },
      {
        id: 'toggle-mask',
        label: 'Mask / Unmask Output',
        keys: ['M'],
        terms: 'mask unmask output sigil visibility m',
      },
      {
        id: 'toggle-shortcuts',
        label: 'Toggle Shortcuts Help',
        keys: ['?'],
        terms: 'help shortcuts modal keyboard ?',
      },
    ],
  },
] as const;
