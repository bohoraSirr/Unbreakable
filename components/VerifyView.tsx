'use client';

import { useState } from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  CIPHER_MODES,
  timingSafeEqual,
  type CipherModeId,
  type DerivationResult,
} from '@/lib/sigil-crypto';

interface VerifyViewProps {
  waypoint: string;
  salt: string;
  mode: CipherModeId;
  length: number;
  counter: number;
  result: DerivationResult | null;
  onGoToForge: () => void;
}

export function VerifyView({
  waypoint,
  salt,
  mode,
  length,
  counter,
  result,
  onGoToForge,
}: VerifyViewProps) {
  const [candidate, setCandidate] = useState('');

  const activeSpec =
    CIPHER_MODES.find((m) => m.id === mode) ?? CIPHER_MODES[0];

  const trimmedCandidate = candidate.trim();
  const hasComparison = Boolean(result && trimmedCandidate.length > 0);
  const isMatch =
    hasComparison && result
      ? timingSafeEqual(result.sigil, trimmedCandidate)
      : false;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h1 className="font-display text-[36px] md:text-[44px] leading-[1.08] tracking-[-0.4px] font-normal text-light-on-surface dark:text-dark-on-surface">
            Verify &amp; Specifications
          </h1>
          <p className="text-[15px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Confirm that a pasted sigil matches your active recipe using constant-time comparison, and review exact key-stretching parameters.
          </p>
        </div>
      </section>

      {/* Reproducibility Verifier */}
      <section className="rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Constant-Time Sigil Verifier
          </h2>
          <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {waypoint
              ? `${waypoint} · ${activeSpec.name} · ${length} · #${counter}${salt ? ` · ${salt}` : ''}`
              : 'No active recipe loaded'}
          </span>
        </div>

        {result ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="verify-candidate"
                className="text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Paste a sigil to verify against your current Keystone and recipe
              </label>
              <input
                id="verify-candidate"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={candidate}
                onChange={(e) => setCandidate(e.target.value)}
                placeholder="Paste sigil here..."
                className="w-full px-3.5 py-2.5 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-[14px] border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>

            {hasComparison ? (
              <div
                role="status"
                className={`rounded-[6px] p-3.5 border flex items-center gap-3 text-[14px] font-medium ${
                  isMatch
                    ? 'bg-success-container text-on-success-container border-success/30 dark:bg-[#14532D]/40 dark:text-[#BBF7D0] dark:border-[#4ADE80]/30'
                    : 'bg-light-error-container text-light-on-error-container border-light-error/30 dark:bg-dark-error-container/40 dark:text-dark-on-error-container dark:border-dark-error/30'
                }`}
              >
                {isMatch ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={2} />
                ) : (
                  <ShieldAlert className="w-5 h-5 shrink-0" strokeWidth={2} />
                )}
                <span>
                  {isMatch
                    ? `Exact deterministic match confirmed (checksum #${result.checksum}).`
                    : 'Mismatch — check your Keystone, Waypoint domain, salt modifier, or revision counter.'}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>
                  Expected checksum: <strong className="font-mono text-light-on-surface dark:text-dark-on-surface">#{result.checksum}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setCandidate(result.sigil)}
                  className="text-light-primary dark:text-dark-primary font-semibold hover:underline cursor-pointer"
                >
                  Test with current sigil
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Enter a Keystone and Waypoint in the Cipher Forge first to verify an existing sigil.
            </p>
            <button
              type="button"
              onClick={onGoToForge}
              className="px-4 py-2 rounded-[6px] text-[13px] font-semibold bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary whitespace-nowrap shrink-0 cursor-pointer"
            >
              Return to Forge
            </button>
          </div>
        )}
      </section>

      {/* Cipher Mode Specification Table */}
      <section className="rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <div className="p-5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="w-4 h-4 text-light-primary dark:text-dark-primary"
              strokeWidth={1.75}
            />
            <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Cipher Mode Reference
            </h2>
          </div>
          <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Web Crypto Subtle API · Zero network I/O
          </span>
        </div>

        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-3 px-4">Mode</th>
              <th className="py-3 px-4">Key Derivation</th>
              <th className="py-3 px-4 text-right">Rounds</th>
              <th className="py-3 px-4">Alphabet / Pool</th>
              <th className="py-3 px-4 text-right">Bits / Unit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-[13px]">
            {CIPHER_MODES.map((spec) => (
              <tr key={spec.id}>
                <td className="py-3.5 px-4 align-top">
                  <div className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {spec.name}
                  </div>
                  <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs mt-0.5">
                    {spec.description}
                  </div>
                </td>
                <td className="py-3.5 px-4 font-mono align-top text-light-on-surface dark:text-dark-on-surface">
                  {spec.algorithm}
                </td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-right align-top text-light-on-surface dark:text-dark-on-surface">
                  {spec.iterations.toLocaleString()}
                </td>
                <td className="py-3.5 px-4 font-mono text-[12px] align-top text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {spec.charsetLabel}
                </td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-right align-top text-light-on-surface dark:text-dark-on-surface">
                  {Math.log2(spec.poolSize).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
