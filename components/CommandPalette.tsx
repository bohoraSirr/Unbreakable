'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Copy,
  Eye,
  Keyboard,
  KeyRound,
  Moon,
  Search,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  CIPHER_MODES,
  type CipherModeId,
  type WaypointRecipe,
} from '@/lib/sigil-crypto';
import { Keycap } from '@/components/Keycap';

export interface CommandEntry {
  id: string;
  section: 'Actions' | 'Cipher Modes' | 'Saved Waypoints' | 'Navigation';
  label: string;
  detail?: string;
  shortcut?: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  waypoints: WaypointRecipe[];
  activeMode: CipherModeId;
  isDark: boolean;
  onSelectMode: (mode: CipherModeId) => void;
  onLoadWaypoint: (wp: WaypointRecipe) => void;
  onCopySigil: () => void;
  onRandomizeSalt: () => void;
  onToggleKeystone: () => void;
  onToggleMask: () => void;
  onToggleTheme: () => void;
  onOpenShortcuts: () => void;
  onFocusKeystone: () => void;
  onFocusWaypoint: () => void;
  onNavigate: (tab: 'forge' | 'waypoints' | 'verify') => void;
}

export function CommandPalette({
  open,
  onClose,
  waypoints,
  activeMode,
  isDark,
  onSelectMode,
  onLoadWaypoint,
  onCopySigil,
  onRandomizeSalt,
  onToggleKeystone,
  onToggleMask,
  onToggleTheme,
  onOpenShortcuts,
  onFocusKeystone,
  onFocusWaypoint,
  onNavigate,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo<CommandEntry[]>(() => {
    const actions: CommandEntry[] = [
      {
        id: 'copy-sigil',
        section: 'Actions',
        label: 'Forge & Copy Sigil',
        detail: 'Copy derived output to clipboard',
        shortcut: 'Enter',
        icon: <Copy className="w-4 h-4" strokeWidth={1.75} />,
        run: onCopySigil,
      },
      {
        id: 'focus-keystone',
        section: 'Actions',
        label: 'Focus Keystone Input',
        detail: 'Master passphrase field',
        shortcut: 'K',
        icon: <KeyRound className="w-4 h-4" strokeWidth={1.75} />,
        run: onFocusKeystone,
      },
      {
        id: 'focus-waypoint',
        section: 'Actions',
        label: 'Focus Waypoint Input',
        detail: 'Domain or service identifier',
        shortcut: 'W',
        icon: <Bookmark className="w-4 h-4" strokeWidth={1.75} />,
        run: onFocusWaypoint,
      },
      {
        id: 'randomize-salt',
        section: 'Actions',
        label: 'Randomize Salt',
        detail: 'Generate a fresh hex salt modifier',
        shortcut: 'R',
        icon: <Shuffle className="w-4 h-4" strokeWidth={1.75} />,
        run: onRandomizeSalt,
      },
      {
        id: 'toggle-keystone',
        section: 'Actions',
        label: 'Reveal / Hide Keystone',
        detail: 'Toggle master passphrase visibility',
        shortcut: 'H',
        icon: <Eye className="w-4 h-4" strokeWidth={1.75} />,
        run: onToggleKeystone,
      },
      {
        id: 'toggle-mask',
        section: 'Actions',
        label: 'Mask / Unmask Output',
        detail: 'Toggle derived sigil visibility',
        shortcut: 'M',
        icon: <Eye className="w-4 h-4" strokeWidth={1.75} />,
        run: onToggleMask,
      },
      {
        id: 'toggle-theme',
        section: 'Actions',
        label: isDark ? 'Switch to Light Surface' : 'Switch to Dark Surface',
        detail: 'Toggle Sigilcraft color scheme',
        icon: isDark ? (
          <Sun className="w-4 h-4" strokeWidth={1.75} />
        ) : (
          <Moon className="w-4 h-4" strokeWidth={1.75} />
        ),
        run: onToggleTheme,
      },
      {
        id: 'open-shortcuts',
        section: 'Actions',
        label: 'Open Keyboard Shortcuts',
        detail: 'View complete hotkey reference',
        shortcut: '?',
        icon: <Keyboard className="w-4 h-4" strokeWidth={1.75} />,
        run: onOpenShortcuts,
      },
    ];

    const modes: CommandEntry[] = CIPHER_MODES.map((m) => ({
      id: `mode-${m.id}`,
      section: 'Cipher Modes',
      label: `Cipher: ${m.name}`,
      detail: `${m.tagline}${activeMode === m.id ? ' · Active' : ''}`,
      shortcut: m.key,
      icon: <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />,
      run: () => onSelectMode(m.id),
    }));

    const nav: CommandEntry[] = [
      {
        id: 'nav-forge',
        section: 'Navigation',
        label: 'Go to Cipher Forge',
        detail: 'Primary derivation studio',
        icon: <KeyRound className="w-4 h-4" strokeWidth={1.75} />,
        run: () => onNavigate('forge'),
      },
      {
        id: 'nav-waypoints',
        section: 'Navigation',
        label: 'Go to Saved Waypoints',
        detail: `${waypoints.length} stored recipes (zero passwords)`,
        icon: <Bookmark className="w-4 h-4" strokeWidth={1.75} />,
        run: () => onNavigate('waypoints'),
      },
      {
        id: 'nav-verify',
        section: 'Navigation',
        label: 'Go to Verify & Specs',
        detail: 'Check deterministic reproducibility',
        icon: <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />,
        run: () => onNavigate('verify'),
      },
    ];

    const wpEntries: CommandEntry[] = waypoints.map((wp) => ({
      id: `wp-${wp.id}`,
      section: 'Saved Waypoints',
      label: wp.label,
      detail: `${wp.waypoint} · ${wp.mode} · ${wp.length} chars`,
      icon: <Bookmark className="w-4 h-4" strokeWidth={1.75} />,
      run: () => onLoadWaypoint(wp),
    }));

    return [...actions, ...modes, ...wpEntries, ...nav];
  }, [
    waypoints,
    activeMode,
    isDark,
    onCopySigil,
    onFocusKeystone,
    onFocusWaypoint,
    onRandomizeSalt,
    onToggleKeystone,
    onToggleMask,
    onToggleTheme,
    onOpenShortcuts,
    onSelectMode,
    onNavigate,
    onLoadWaypoint,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) =>
      `${e.label} ${e.detail ?? ''} ${e.section}`.toLowerCase().includes(q)
    );
  }, [entries, query]);

  const handleClose = () => {
    setQuery('');
    setSelectedIndex(0);
    onClose();
  };

  const clampedIndex =
    filtered.length === 0 ? 0 : Math.min(selectedIndex, filtered.length - 1);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setQuery('');
        setSelectedIndex(0);
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length === 0 ? 0 : (prev + 1) % filtered.length
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length === 0
            ? 0
            : (prev - 1 + filtered.length) % filtered.length
        );
      } else if (e.key === 'Enter' && filtered[clampedIndex]) {
        e.preventDefault();
        e.stopPropagation();
        const entry = filtered[clampedIndex];
        setQuery('');
        setSelectedIndex(0);
        onClose();
        entry.run();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, filtered, clampedIndex, onClose]);

  const sections = useMemo(() => {
    const order: CommandEntry['section'][] = [
      'Actions',
      'Cipher Modes',
      'Saved Waypoints',
      'Navigation',
    ];
    return order
      .map((sec) => ({
        title: sec,
        items: filtered.filter((item) => item.section === sec),
      }))
      .filter((s) => s.items.length > 0);
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-light-surface-dim/80 dark:bg-dark-surface-container-lowest/80 backdrop-blur-[2px]"
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex flex-col"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <Search
                className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                strokeWidth={1.75}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Type a command, cipher mode, or waypoint..."
                className="w-full bg-transparent text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close command palette"
                className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[380px] overflow-y-auto p-2 flex flex-col gap-3">
              {sections.length > 0 ? (
                sections.map((section) => (
                  <div key={section.title} className="flex flex-col gap-0.5">
                    <div className="px-2.5 py-1 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {section.title}
                    </div>
                    {section.items.map((item) => {
                      const flatIndex = filtered.indexOf(item);
                      const isActive = flatIndex === clampedIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(flatIndex)}
                          onClick={() => {
                            handleClose();
                            item.run();
                          }}
                          className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-[6px] text-left transition-colors duration-[100ms] cursor-pointer ${
                            isActive
                              ? 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                              : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-light-primary dark:text-dark-primary shrink-0">
                              {item.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="text-[14px] font-medium leading-[18px] truncate">
                                {item.label}
                              </div>
                              {item.detail && (
                                <div className="text-[12px] leading-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                                  {item.detail}
                                </div>
                              )}
                            </div>
                          </div>
                          {item.shortcut && (
                            <Keycap
                              variant={
                                item.shortcut === 'Enter' ? 'primary' : 'default'
                              }
                            >
                              {item.shortcut}
                            </Keycap>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No commands match &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>

            {/* Footer hint */}
            <footer className="flex items-center justify-between px-4 py-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Keycap>↑</Keycap>
                  <Keycap>↓</Keycap>
                  <span>Navigate</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Keycap>Enter</Keycap>
                  <span>Run</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <Keycap>Esc</Keycap>
                <span>Close</span>
              </span>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
