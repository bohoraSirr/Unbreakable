'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Command, Moon, Sun } from 'lucide-react';
import {
  CIPHER_MODES,
  STARTER_WAYPOINTS,
  deriveSigil,
  generateRandomSalt,
  type CipherModeId,
  type DerivationResult,
  type WaypointRecipe,
} from '@/lib/sigil-crypto';
import type { ShortcutActionId } from '@/lib/shortcuts';
import { Keycap } from '@/components/Keycap';
import { KeyboardShortcutsModal } from '@/components/KeyboardShortcutsModal';
import { CommandPalette } from '@/components/CommandPalette';
import { ForgeView } from '@/components/ForgeView';
import { WaypointsView } from '@/components/WaypointsView';
import { VerifyView } from '@/components/VerifyView';

type ActiveTab = 'forge' | 'waypoints' | 'verify';

const STORAGE_WAYPOINTS_KEY = 'sigilcraft:waypoints:v1';
const STORAGE_THEME_KEY = 'sigilcraft:theme:v1';
const CLIPBOARD_CLEAR_SECONDS = 30;

function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  return (el as HTMLElement).isContentEditable;
}

export function SigilcraftApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('forge');
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Forge state (keystone stays strictly in React memory — never persisted)
  const [keystone, setKeystone] = useState('');
  const [waypoint, setWaypoint] = useState('github.com');
  const [salt, setSalt] = useState('eng-ops');
  const [mode, setMode] = useState<CipherModeId>('northstar');
  const [length, setLength] = useState(20);
  const [counter, setCounter] = useState(1);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [activeRecipeLabel, setActiveRecipeLabel] = useState<string | null>(
    null
  );

  // Visibility state
  const [showKeystone, setShowKeystone] = useState(false);
  const [maskOutput, setMaskOutput] = useState(false);

  // Derived output
  const [result, setResult] = useState<DerivationResult | null>(null);
  const [isDeriving, setIsDeriving] = useState(false);

  // Clipboard & toast feedback
  const [copied, setCopied] = useState(false);
  const [clipboardSecondsLeft, setClipboardSecondsLeft] = useState<
    number | null
  >(null);
  const [toast, setToast] = useState<string | null>(null);

  // Waypoints (localStorage persisted, zero passwords)
  const [waypoints, setWaypoints] =
    useState<WaypointRecipe[]>(STARTER_WAYPOINTS);
  const [hydrated, setHydrated] = useState(false);

  const keystoneInputRef = useRef<HTMLInputElement>(null);
  const waypointInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Hydrate waypoints and theme preference
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const savedWp = window.localStorage.getItem(STORAGE_WAYPOINTS_KEY);
        if (savedWp) {
          const parsed = JSON.parse(savedWp);
          if (Array.isArray(parsed)) setWaypoints(parsed);
        }
        const savedTheme = window.localStorage.getItem(STORAGE_THEME_KEY);
        if (savedTheme === 'dark') {
          setIsDark(true);
          document.documentElement.classList.add('dark');
        } else {
          setIsDark(false);
          document.documentElement.classList.remove('dark');
        }
      } catch {
        // Ignore storage access errors in restricted frames
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Persist waypoints on change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_WAYPOINTS_KEY,
        JSON.stringify(waypoints)
      );
    } catch {
      // Ignore quota errors
    }
  }, [waypoints, hydrated]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        window.localStorage.setItem(
          STORAGE_THEME_KEY,
          next ? 'dark' : 'light'
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const hasValidInputs = keystone.length > 0 && waypoint.trim().length > 0;
  const activeResult = hasValidInputs ? result : null;

  // Live deterministic Web Crypto derivation
  useEffect(() => {
    if (!hasValidInputs) return;

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      setIsDeriving(true);
      try {
        const derived = await deriveSigil({
          keystone,
          waypoint,
          salt,
          mode,
          length,
          counter,
          includeSymbols,
        });
        if (!cancelled) {
          setResult(derived);
          setIsDeriving(false);
        }
      } catch {
        if (!cancelled) {
          setIsDeriving(false);
        }
      }
    }, 90);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hasValidInputs, keystone, waypoint, salt, mode, length, counter, includeSymbols]);

  // Clipboard auto-clear countdown
  useEffect(() => {
    if (clipboardSecondsLeft === null) return;
    const id = window.setTimeout(() => {
      if (clipboardSecondsLeft <= 1) {
        setClipboardSecondsLeft(null);
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }
        showToast('Clipboard cleared');
      } else {
        setClipboardSecondsLeft(clipboardSecondsLeft - 1);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [clipboardSecondsLeft, showToast]);

  const handleModeChange = useCallback(
    (nextMode: CipherModeId) => {
      const spec =
        CIPHER_MODES.find((m) => m.id === nextMode) ?? CIPHER_MODES[0];
      setMode(nextMode);
      setLength((prev) =>
        Math.max(spec.minLength, Math.min(spec.maxLength, prev))
      );
      showToast(`Cipher switched to ${spec.name}`);
    },
    [showToast]
  );

  const handleRandomizeSalt = useCallback(() => {
    const fresh = generateRandomSalt();
    setSalt(fresh);
    setActiveRecipeLabel(null);
    showToast(`Salt randomized (${fresh})`);
  }, [showToast]);

  const handleCopySigil = useCallback(async () => {
    if (!activeResult) {
      showToast('Enter a Keystone and Waypoint first');
      return;
    }
    try {
      await navigator.clipboard.writeText(activeResult.sigil);
      setCopied(true);
      setClipboardSecondsLeft(CLIPBOARD_CLEAR_SECONDS);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
      showToast(`Sigil copied (#${activeResult.checksum})`);
    } catch {
      showToast('Select the sigil text to copy manually');
    }
  }, [activeResult, showToast]);

  const focusKeystone = useCallback(() => {
    setActiveTab('forge');
    window.setTimeout(() => keystoneInputRef.current?.focus(), 20);
  }, []);

  const focusWaypoint = useCallback(() => {
    setActiveTab('forge');
    window.setTimeout(() => waypointInputRef.current?.focus(), 20);
  }, []);

  const handleLoadWaypoint = useCallback(
    (wp: WaypointRecipe) => {
      setWaypoint(wp.waypoint);
      setSalt(wp.salt);
      setMode(wp.mode);
      setLength(wp.length);
      setCounter(wp.counter);
      setActiveRecipeLabel(wp.label);
      setActiveTab('forge');
      showToast(`Loaded recipe: ${wp.label}`);
      if (!keystone) {
        window.setTimeout(() => keystoneInputRef.current?.focus(), 40);
      }
    },
    [keystone, showToast]
  );

  const handleSaveWaypoint = useCallback(
    (
      label: string,
      category: 'Work' | 'Finance' | 'Personal' | 'Infrastructure'
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      const newEntry: WaypointRecipe = {
        id: `wp-${Date.now()}`,
        label,
        waypoint: waypoint.trim().toLowerCase(),
        salt: salt.trim(),
        mode,
        length,
        counter,
        updatedAt: today,
        category,
      };
      setWaypoints((prev) => [newEntry, ...prev]);
      setActiveRecipeLabel(label);
      showToast(`Saved waypoint: ${label}`);
    },
    [waypoint, salt, mode, length, counter, showToast]
  );

  const handleRotateWaypoint = useCallback(
    (id: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setWaypoints((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, counter: w.counter + 1, updatedAt: today } : w
        )
      );
      showToast('Revision incremented (+1)');
    },
    [showToast]
  );

  const handleDeleteWaypoint = useCallback(
    (id: string) => {
      setWaypoints((prev) => prev.filter((w) => w.id !== id));
      showToast('Waypoint removed');
    },
    [showToast]
  );

  const handleResetForge = useCallback(() => {
    setKeystone('');
    setWaypoint('');
    setSalt('');
    setCounter(1);
    setActiveRecipeLabel(null);
    setResult(null);
    showToast('Forge inputs cleared');
  }, [showToast]);

  const handleLoadSample = useCallback(() => {
    setKeystone('cedar-northstar-archive-2026');
    setWaypoint('github.com');
    setSalt('eng-ops');
    setMode('northstar');
    setLength(20);
    setCounter(1);
    setActiveRecipeLabel('Sample Demo');
    showToast('Sample recipe loaded');
  }, [showToast]);

  const adjustLength = useCallback(
    (delta: number) => {
      const spec = CIPHER_MODES.find((m) => m.id === mode) ?? CIPHER_MODES[0];
      setLength((prev) => {
        const next = Math.max(
          spec.minLength,
          Math.min(spec.maxLength, prev + delta)
        );
        if (next !== prev) {
          showToast(
            mode === 'aegis'
              ? `Span set to ${Math.max(3, Math.min(8, Math.round(next / 6)))} words`
              : `Length set to ${next} chars`
          );
        }
        return next;
      });
    },
    [mode, showToast]
  );

  const triggerShortcutAction = useCallback(
    (action: ShortcutActionId) => {
      switch (action) {
        case 'command-palette':
          setPaletteOpen(true);
          break;
        case 'focus-keystone':
          focusKeystone();
          break;
        case 'focus-waypoint':
          focusWaypoint();
          break;
        case 'close-unfocus':
          setShortcutsOpen(false);
          setPaletteOpen(false);
          (document.activeElement as HTMLElement | null)?.blur?.();
          break;
        case 'switch-cipher': {
          const idx = CIPHER_MODES.findIndex((m) => m.id === mode);
          const next = CIPHER_MODES[(idx + 1) % CIPHER_MODES.length];
          handleModeChange(next.id);
          break;
        }
        case 'randomize-salt':
          handleRandomizeSalt();
          break;
        case 'shorter-sigil':
          adjustLength(-4);
          break;
        case 'longer-sigil':
          adjustLength(4);
          break;
        case 'forge-copy':
          handleCopySigil();
          break;
        case 'toggle-keystone':
          setShowKeystone((v) => !v);
          break;
        case 'toggle-mask':
          setMaskOutput((v) => !v);
          break;
        case 'toggle-shortcuts':
          setShortcutsOpen((v) => !v);
          break;
      }
    },
    [
      focusKeystone,
      focusWaypoint,
      mode,
      handleModeChange,
      handleRandomizeSalt,
      adjustLength,
      handleCopySigil,
    ]
  );

  // Global keyboard shortcuts matching the Stitch modal 1:1
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K always opens Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShortcutsOpen(false);
        setPaletteOpen((v) => !v);
        return;
      }

      // If a modal is open, let the modal handle its own Esc / / keys
      if (shortcutsOpen || paletteOpen) {
        if (e.key === '?' && !isEditableElement(document.activeElement)) {
          e.preventDefault();
          setShortcutsOpen((v) => !v);
        }
        return;
      }

      const typing = isEditableElement(document.activeElement);

      if (e.key === 'Escape') {
        if (typing) {
          (document.activeElement as HTMLElement | null)?.blur?.();
        }
        return;
      }

      // Allow Enter in keystone/waypoint inputs on Forge view to copy forged sigil
      if (
        e.key === 'Enter' &&
        activeTab === 'forge' &&
        (document.activeElement === keystoneInputRef.current ||
          document.activeElement === waypointInputRef.current)
      ) {
        if (activeResult) {
          e.preventDefault();
          handleCopySigil();
        }
        return;
      }

      // Single-key shortcuts pause automatically while typing in an input field
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;
      if (key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (key === '/') {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (key === 'k' || key === 'K') {
        e.preventDefault();
        focusKeystone();
      } else if (key === 'w' || key === 'W') {
        e.preventDefault();
        focusWaypoint();
      } else if (key === '1') {
        e.preventDefault();
        handleModeChange('northstar');
      } else if (key === '2') {
        e.preventDefault();
        handleModeChange('bastion');
      } else if (key === '3') {
        e.preventDefault();
        handleModeChange('aegis');
      } else if (key === '4') {
        e.preventDefault();
        handleModeChange('monolith');
      } else if (key === 'r' || key === 'R') {
        e.preventDefault();
        handleRandomizeSalt();
      } else if (key === '[') {
        e.preventDefault();
        adjustLength(-4);
      } else if (key === ']') {
        e.preventDefault();
        adjustLength(4);
      } else if (key === 'h' || key === 'H') {
        e.preventDefault();
        setShowKeystone((v) => !v);
      } else if (key === 'm' || key === 'M') {
        e.preventDefault();
        setMaskOutput((v) => !v);
      } else if (key === 'Enter' && activeTab === 'forge') {
        e.preventDefault();
        handleCopySigil();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    shortcutsOpen,
    paletteOpen,
    activeTab,
    activeResult,
    focusKeystone,
    focusWaypoint,
    handleModeChange,
    handleRandomizeSalt,
    adjustLength,
    handleCopySigil,
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface transition-colors duration-[160ms]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('forge')}
            className="font-display text-[28px] leading-none tracking-[-0.25px] text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sigilcraft
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 sm:gap-7 text-[14px] font-medium overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('forge')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'forge'
                  ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary font-semibold'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Forge
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('waypoints')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'waypoints'
                  ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary font-semibold'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Waypoints
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('verify')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'verify'
                  ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary font-semibold'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Verify
            </button>
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="py-1 border-b-2 border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Shortcuts
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[6px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-90 text-[13px] font-semibold transition-colors duration-[120ms] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Command className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Command</span>
              <Keycap variant="on-primary">⌘K</Keycap>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.14, ease: [0.2, 0, 0, 1] }}
          >
            {activeTab === 'forge' && (
              <ForgeView
                keystone={keystone}
                onKeystoneChange={setKeystone}
                waypoint={waypoint}
                onWaypointChange={(val) => {
                  setWaypoint(val);
                  setActiveRecipeLabel(null);
                }}
                salt={salt}
                onSaltChange={(val) => {
                  setSalt(val);
                  setActiveRecipeLabel(null);
                }}
                mode={mode}
                onModeChange={handleModeChange}
                length={length}
                onLengthChange={setLength}
                counter={counter}
                onCounterChange={setCounter}
                includeSymbols={includeSymbols}
                onIncludeSymbolsChange={setIncludeSymbols}
                showKeystone={showKeystone}
                onToggleKeystone={() => setShowKeystone((v) => !v)}
                maskOutput={maskOutput}
                onToggleMask={() => setMaskOutput((v) => !v)}
                result={activeResult}
                isDeriving={hasValidInputs && isDeriving}
                copied={copied}
                clipboardSecondsLeft={clipboardSecondsLeft}
                onCopySigil={handleCopySigil}
                onRandomizeSalt={handleRandomizeSalt}
                onSaveWaypoint={handleSaveWaypoint}
                onResetForge={handleResetForge}
                onLoadSample={handleLoadSample}
                onOpenShortcuts={() => setShortcutsOpen(true)}
                keystoneInputRef={keystoneInputRef}
                waypointInputRef={waypointInputRef}
                activeRecipeLabel={activeRecipeLabel}
              />
            )}

            {activeTab === 'waypoints' && (
              <WaypointsView
                waypoints={waypoints}
                onLoad={handleLoadWaypoint}
                onRotate={handleRotateWaypoint}
                onDelete={handleDeleteWaypoint}
                onResetDefaults={() => {
                  setWaypoints(STARTER_WAYPOINTS);
                  showToast('Sample waypoints restored');
                }}
                onGoToForge={() => setActiveTab('forge')}
              />
            )}

            {activeTab === 'verify' && (
              <VerifyView
                waypoint={waypoint}
                salt={salt}
                mode={mode}
                length={length}
                counter={counter}
                result={activeResult}
                onGoToForge={() => setActiveTab('forge')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>
            Sigilcraft · Local-only PBKDF2 key derivation · Keystones are never saved.
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface hover:underline cursor-pointer"
            >
              Keyboard Shortcuts
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
              ) : (
                <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
              <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Live Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.14 }}
            className="fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-[6px] bg-light-inverse-surface text-light-inverse-on-surface dark:bg-dark-inverse-surface dark:text-dark-inverse-on-surface text-[13px] font-medium border border-light-outline-variant/20"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Faithful Stitch Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        onTriggerAction={triggerShortcutAction}
      />

      {/* Command Palette (Cmd+K / /) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        waypoints={waypoints}
        activeMode={mode}
        isDark={isDark}
        onSelectMode={handleModeChange}
        onLoadWaypoint={handleLoadWaypoint}
        onCopySigil={handleCopySigil}
        onRandomizeSalt={handleRandomizeSalt}
        onToggleKeystone={() => setShowKeystone((v) => !v)}
        onToggleMask={() => setMaskOutput((v) => !v)}
        onToggleTheme={toggleTheme}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onFocusKeystone={focusKeystone}
        onFocusWaypoint={focusWaypoint}
        onNavigate={setActiveTab}
      />
    </div>
  );
}
