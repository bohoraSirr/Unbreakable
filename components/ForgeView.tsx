'use client';

import { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Eye,
  EyeOff,
  Keyboard,
  KeyRound,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import {
  CIPHER_MODES,
  type CipherModeId,
  type DerivationResult,
} from '@/lib/sigil-crypto';
import { Keycap } from '@/components/Keycap';

interface ForgeViewProps {
  keystone: string;
  onKeystoneChange: (value: string) => void;
  waypoint: string;
  onWaypointChange: (value: string) => void;
  salt: string;
  onSaltChange: (value: string) => void;
  mode: CipherModeId;
  onModeChange: (mode: CipherModeId) => void;
  length: number;
  onLengthChange: (length: number) => void;
  counter: number;
  onCounterChange: (counter: number) => void;
  includeSymbols: boolean;
  onIncludeSymbolsChange: (val: boolean) => void;
  showKeystone: boolean;
  onToggleKeystone: () => void;
  maskOutput: boolean;
  onToggleMask: () => void;
  result: DerivationResult | null;
  isDeriving: boolean;
  copied: boolean;
  clipboardSecondsLeft: number | null;
  onCopySigil: () => void;
  onRandomizeSalt: () => void;
  onSaveWaypoint: (label: string, category: 'Work' | 'Finance' | 'Personal' | 'Infrastructure') => void;
  onResetForge: () => void;
  onLoadSample: () => void;
  onOpenShortcuts: () => void;
  keystoneInputRef: React.RefObject<HTMLInputElement | null>;
  waypointInputRef: React.RefObject<HTMLInputElement | null>;
  activeRecipeLabel: string | null;
}

const QUICK_DOMAINS = ['github.com', 'proton.me', 'stripe.com', 'vault.local'];

function renderColoredSigil(sigil: string) {
  return Array.from(sigil).map((ch, idx) => {
    if (ch >= '0' && ch <= '9') {
      return (
        <span
          key={idx}
          className="text-light-primary dark:text-dark-primary font-semibold"
        >
          {ch}
        </span>
      );
    }
    if ((ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z')) {
      return (
        <span
          key={idx}
          className="text-light-on-surface dark:text-dark-on-surface"
        >
          {ch}
        </span>
      );
    }
    return (
      <span
        key={idx}
        className="text-light-secondary dark:text-dark-secondary font-semibold"
      >
        {ch}
      </span>
    );
  });
}

export function ForgeView({
  keystone,
  onKeystoneChange,
  waypoint,
  onWaypointChange,
  salt,
  onSaltChange,
  mode,
  onModeChange,
  length,
  onLengthChange,
  counter,
  onCounterChange,
  includeSymbols,
  onIncludeSymbolsChange,
  showKeystone,
  onToggleKeystone,
  maskOutput,
  onToggleMask,
  result,
  isDeriving,
  copied,
  clipboardSecondsLeft,
  onCopySigil,
  onRandomizeSalt,
  onSaveWaypoint,
  onResetForge,
  onLoadSample,
  onOpenShortcuts,
  keystoneInputRef,
  waypointInputRef,
  activeRecipeLabel,
}: ForgeViewProps) {
  const [colorize, setColorize] = useState(true);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveLabel, setSaveLabel] = useState('');
  const [saveCategory, setSaveCategory] = useState<
    'Work' | 'Finance' | 'Personal' | 'Infrastructure'
  >('Personal');

  const activeSpec =
    CIPHER_MODES.find((m) => m.id === mode) ?? CIPHER_MODES[0];

  const hasInputs = keystone.length > 0 && waypoint.trim().length > 0;
  const strengthSegments = result
    ? result.entropyBits >= 128
      ? 4
      : result.entropyBits >= 96
        ? 3
        : result.entropyBits >= 64
          ? 2
          : 1
    : 0;

  const handleOpenSave = () => {
    if (!waypoint.trim()) return;
    setSaveLabel(activeRecipeLabel || waypoint.trim());
    setSaveOpen(true);
  };

  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = saveLabel.trim() || waypoint.trim();
    if (!cleaned) return;
    onSaveWaypoint(cleaned, saveCategory);
    setSaveOpen(false);
    setSaveLabel('');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Compact Editorial Hero Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h1 className="font-display text-[36px] md:text-[48px] leading-[1.06] tracking-[-0.5px] font-normal text-light-on-surface dark:text-dark-on-surface text-balance">
            Deterministic Cipher Forge
          </h1>
          <p className="font-body text-[15px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Derive reproducible, high-entropy passphrases locally in your browser. Nothing is stored or transmitted.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!hasInputs && (
            <button
              type="button"
              onClick={onLoadSample}
              className="px-3.5 py-2 rounded-[6px] text-[13px] font-medium bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors duration-[120ms] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load sample
            </button>
          )}
          {hasInputs && (
            <button
              type="button"
              onClick={onResetForge}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] text-[13px] font-medium bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors duration-[120ms] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onOpenShortcuts}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-[6px] text-[13px] font-medium bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-[120ms] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Keyboard className="w-4 h-4 text-light-primary dark:text-dark-primary" strokeWidth={1.75} />
            <span>Shortcuts</span>
            <Keycap>?</Keycap>
          </button>
        </div>
      </section>

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Inputs & Cipher Configuration */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Keystone & Waypoint Panel */}
          <section className="rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
              <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Inputs &amp; Salt
              </h2>
              <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {activeRecipeLabel ? `Recipe: ${activeRecipeLabel}` : 'Manual recipe'}
              </span>
            </div>

            {/* Keystone (Master Passphrase) */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="input-keystone"
                  className="inline-flex items-center gap-2 text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  <span>Keystone</span>
                  <Keycap>K</Keycap>
                </label>
                <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {keystone
                    ? `Verify tag ${result?.keystoneTag ?? '····'}`
                    : 'Never leaves memory'}
                </span>
              </div>
              <div className="relative flex items-center">
                <KeyRound
                  className="w-4 h-4 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  ref={keystoneInputRef}
                  id="input-keystone"
                  type={showKeystone ? 'text' : 'password'}
                  autoComplete="off"
                  spellCheck={false}
                  value={keystone}
                  onChange={(e) => onKeystoneChange(e.target.value)}
                  placeholder="Enter your master passphrase..."
                  className="w-full pl-10 pr-24 py-2.5 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-[14px] border border-light-outline-variant dark:border-dark-outline-variant placeholder:font-body placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary transition-colors duration-[120ms]"
                />
                <button
                  type="button"
                  onClick={onToggleKeystone}
                  aria-label={showKeystone ? 'Hide keystone' : 'Reveal keystone'}
                  className="absolute right-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-[4px] text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
                >
                  {showKeystone ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <Keycap>H</Keycap>
                </button>
              </div>
            </div>

            {/* Waypoint (Domain / Service) */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="input-waypoint"
                  className="inline-flex items-center gap-2 text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  <span>Waypoint</span>
                  <Keycap>W</Keycap>
                </label>
                <div className="flex items-center gap-2 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant overflow-x-auto">
                  {QUICK_DOMAINS.map((domain, i) => (
                    <span key={domain} className="inline-flex items-center gap-2 shrink-0">
                      {i > 0 && <span aria-hidden="true">·</span>}
                      <button
                        type="button"
                        onClick={() => onWaypointChange(domain)}
                        className="hover:text-light-primary dark:hover:text-dark-primary hover:underline cursor-pointer"
                      >
                        {domain}
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <input
                ref={waypointInputRef}
                id="input-waypoint"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={waypoint}
                onChange={(e) => onWaypointChange(e.target.value)}
                placeholder="e.g. github.com, proton.me, bank-vault"
                className="w-full px-3.5 py-2.5 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-[14px] border border-light-outline-variant dark:border-dark-outline-variant placeholder:font-body placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary transition-colors duration-[120ms]"
              />
            </div>

            {/* Salt & Rotation Counter Row */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-8 flex flex-col gap-1.5">
                <label
                  htmlFor="input-salt"
                  className="text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Salt modifier (optional)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="input-salt"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={salt}
                    onChange={(e) => onSaltChange(e.target.value)}
                    placeholder="e.g. work-2026 or random hex"
                    className="w-full px-3 py-2 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-[13px] border border-light-outline-variant dark:border-dark-outline-variant placeholder:font-body placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary transition-colors duration-[120ms]"
                  />
                  <button
                    type="button"
                    onClick={onRandomizeSalt}
                    title="Randomize salt (R)"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" strokeWidth={1.75} />
                    <Keycap>R</Keycap>
                  </button>
                </div>
              </div>

              <div className="sm:col-span-4 flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Revision
                </span>
                <div className="flex items-center justify-between rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-1">
                  <button
                    type="button"
                    onClick={() => onCounterChange(Math.max(1, counter - 1))}
                    disabled={counter <= 1}
                    aria-label="Decrease revision counter"
                    className="inline-flex items-center justify-center w-8 h-7 rounded-[4px] text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[13px] font-medium tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    #{counter}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCounterChange(Math.min(99, counter + 1))}
                    aria-label="Increase revision counter"
                    className="inline-flex items-center justify-center w-8 h-7 rounded-[4px] text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Cipher Modes & Rules Panel */}
          <section className="rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Cipher &amp; Rules
                </h2>
                <Keycap>1–4</Keycap>
              </div>
              <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {activeSpec.algorithm}
              </span>
            </div>

            {/* 4 Cipher Mode Cards */}
            <div
              role="radiogroup"
              aria-label="Cipher mode"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {CIPHER_MODES.map((spec) => {
                const selected = spec.id === mode;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onModeChange(spec.id)}
                    className={`flex flex-col gap-1.5 p-3.5 rounded-[6px] border text-left transition-colors duration-[120ms] cursor-pointer ${
                      selected
                        ? 'bg-light-surface-container dark:bg-dark-surface-container-high border-light-primary dark:border-dark-primary ring-1 ring-light-primary dark:ring-dark-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[14px] font-semibold ${
                          selected
                            ? 'text-light-primary dark:text-dark-primary'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {spec.name}
                      </span>
                      <Keycap variant={selected ? 'primary' : 'default'}>
                        {spec.key}
                      </Keycap>
                    </div>
                    <p className="text-[12px] leading-[17px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {spec.tagline}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Length & Symbol Rule */}
            <div className="flex flex-col gap-3 pt-1">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="sigil-length-slider"
                  className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface"
                >
                  {mode === 'aegis' ? 'Target phrase span' : 'Sigil length'}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onLengthChange(Math.max(activeSpec.minLength, length - 4))
                    }
                    disabled={length <= activeSpec.minLength}
                    aria-label="Decrease length by 4"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-[4px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-mono text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-40 cursor-pointer"
                  >
                    <span>-4</span>
                    <Keycap>[</Keycap>
                  </button>
                  <span className="min-w-[68px] text-center font-mono text-[14px] font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {mode === 'aegis'
                      ? `${Math.max(3, Math.min(8, Math.round(length / 6)))} words`
                      : `${length} chars`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onLengthChange(Math.min(activeSpec.maxLength, length + 4))
                    }
                    disabled={length >= activeSpec.maxLength}
                    aria-label="Increase length by 4"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-[4px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-mono text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-40 cursor-pointer"
                  >
                    <span>+4</span>
                    <Keycap>]</Keycap>
                  </button>
                </div>
              </div>

              <input
                id="sigil-length-slider"
                type="range"
                min={activeSpec.minLength}
                max={activeSpec.maxLength}
                step={mode === 'monolith' ? 4 : 1}
                value={length}
                onChange={(e) => onLengthChange(Number(e.target.value))}
                className="sigil-slider w-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {mode !== 'monolith' ? (
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-light-on-surface dark:text-dark-on-surface">
                    <input
                      type="checkbox"
                      checked={includeSymbols}
                      onChange={(e) => onIncludeSymbolsChange(e.target.checked)}
                      className="w-4 h-4 rounded-[4px] border-light-outline-variant dark:border-dark-outline-variant accent-light-primary dark:accent-dark-primary cursor-pointer"
                    />
                    <span>
                      {mode === 'aegis'
                        ? 'Use hyphen separators'
                        : 'Include special symbols'}
                    </span>
                  </label>
                ) : (
                  <span className="text-[12px]">
                    Omits ambiguous glyphs (I, L, O, U)
                  </span>
                )}

                <span className="font-mono text-[12px] tabular-nums">
                  {activeSpec.minLength}–{activeSpec.maxLength} range
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Dominant Focal Anchor — Forged Output */}
        <aside className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-6">
          <section className="rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
              <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Forged Sigil
              </h2>
              <div className="flex items-center gap-2">
                {result && !maskOutput && (
                  <button
                    type="button"
                    onClick={() => setColorize((c) => !c)}
                    className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                  >
                    {colorize ? 'Monochrome' : 'Colorize'}
                  </button>
                )}
                {result && !maskOutput && (
                  <span
                    aria-hidden="true"
                    className="text-light-outline-variant dark:text-dark-outline-variant"
                  >
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={onToggleMask}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                >
                  {maskOutput ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  <span>{maskOutput ? 'Unmask' : 'Mask'}</span>
                  <Keycap>M</Keycap>
                </button>
              </div>
            </div>

            {/* Output Specimen Box */}
            <div className="min-h-[120px] rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-center">
              {result ? (
                <p
                  aria-live="polite"
                  className={`font-mono text-[19px] sm:text-[21px] leading-[30px] tracking-[0.4px] font-medium break-all text-center select-all transition-opacity duration-[120ms] ${
                    isDeriving ? 'opacity-50' : 'opacity-100'
                  }`}
                >
                  {maskOutput
                    ? '•'.repeat(Math.min(result.sigil.length, 32))
                    : colorize
                      ? renderColoredSigil(result.sigil)
                      : result.sigil}
                </p>
              ) : (
                <div className="text-center flex flex-col items-center gap-1.5 py-2">
                  <p className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface">
                    Enter a Keystone and Waypoint
                  </p>
                  <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-[260px]">
                    Your unique deterministic sigil is computed live using {activeSpec.algorithm}.
                  </p>
                </div>
              )}
            </div>

            {/* Primary CTA + Save Action */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={!result}
                onClick={onCopySigil}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-[120ms] whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 shrink-0" strokeWidth={2.2} />
                ) : (
                  <Copy className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                )}
                <span className="text-[14px] font-semibold">
                  {copied ? 'Copied to Clipboard' : 'Forge & Copy Sigil'}
                </span>
                {!copied && <Keycap variant="on-primary">Enter</Keycap>}
              </button>

              <button
                type="button"
                disabled={!waypoint.trim()}
                onClick={handleOpenSave}
                title="Save waypoint recipe (never saves keystone)"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-[120ms] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookmarkPlus className="w-4 h-4 text-light-primary dark:text-dark-primary" strokeWidth={1.75} />
                <span className="text-[13px] font-medium">Save</span>
              </button>
            </div>

            {clipboardSecondsLeft !== null && (
              <p className="text-[12px] font-mono tabular-nums text-success dark:text-[#86EFAC] text-center">
                Clipboard active · auto-cleared in {clipboardSecondsLeft}s
              </p>
            )}

            {/* Inline Save Waypoint Form */}
            {saveOpen && (
              <form
                onSubmit={handleConfirmSave}
                className="rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Save waypoint recipe
                  </span>
                  <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Keystone excluded
                  </span>
                </div>
                <input
                  type="text"
                  value={saveLabel}
                  onChange={(e) => setSaveLabel(e.target.value)}
                  placeholder="Label (e.g. GitHub Primary)"
                  className="w-full px-3 py-1.5 rounded-[6px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-[13px] text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                />
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={saveCategory}
                    onChange={(e) =>
                      setSaveCategory(
                        e.target.value as
                          | 'Work'
                          | 'Finance'
                          | 'Personal'
                          | 'Infrastructure'
                      )
                    }
                    className="px-2.5 py-1.5 rounded-[6px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-[13px] text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none"
                  >
                    <option value="Personal">Personal</option>
                    <option value="Work">Work</option>
                    <option value="Finance">Finance</option>
                    <option value="Infrastructure">Infrastructure</option>
                  </select>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSaveOpen(false)}
                      className="px-2.5 py-1.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-[6px] text-[12px] font-semibold bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary cursor-pointer"
                    >
                      Save Recipe
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Entropy & Derivation Metadata — Clean Hairline Rows */}
            <dl className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-light-outline-variant dark:border-dark-outline-variant text-[13px]">
              <div className="py-2.5 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Entropy
                  </dt>
                  <dd className="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface font-medium">
                    {result
                      ? `${result.entropyBits} bits · ${result.strengthLabel}`
                      : '—'}
                  </dd>
                </div>
                <div
                  className="grid grid-cols-4 gap-1.5"
                  aria-label="Strength meter"
                >
                  {[1, 2, 3, 4].map((seg) => (
                    <div
                      key={seg}
                      className={`h-1.5 rounded-[2px] transition-colors duration-[160ms] ${
                        seg <= strengthSegments
                          ? strengthSegments >= 3
                            ? 'bg-success dark:bg-[#4ADE80]'
                            : strengthSegments === 2
                              ? 'bg-light-primary dark:bg-dark-primary'
                              : 'bg-warning dark:bg-[#FBBF24]'
                          : 'bg-light-surface-container-highest dark:bg-dark-surface-container-highest'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Composition
                </dt>
                <dd className="font-mono text-[12px] tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {result
                    ? `${result.counts.upper}U · ${result.counts.lower}L · ${result.counts.digit}D · ${result.counts.symbol}S`
                    : '0U · 0L · 0D · 0S'}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Checksum
                </dt>
                <dd className="font-mono text-[12px] tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {result ? `#${result.checksum}` : '—'}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Key stretching
                </dt>
                <dd className="font-mono text-[12px] tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {activeSpec.iterations.toLocaleString()} rounds
                </dd>
              </div>
            </dl>
          </section>

          {/* Compact Keyboard Summary Footer Card */}
          <div className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-1">
                <Keycap>⌘K</Keycap>
                <span>Palette</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Keycap>K</Keycap>
                <span>Keystone</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Keycap>W</Keycap>
                <span>Waypoint</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Keycap>1–4</Keycap>
                <span>Cipher</span>
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenShortcuts}
              className="text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              All shortcuts
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
