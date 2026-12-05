'use client';

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { CIPHER_MODES, type WaypointRecipe } from '@/lib/sigil-crypto';

interface WaypointsViewProps {
  waypoints: WaypointRecipe[];
  onLoad: (recipe: WaypointRecipe) => void;
  onRotate: (id: string) => void;
  onDelete: (id: string) => void;
  onResetDefaults: () => void;
  onGoToForge: () => void;
}

const CATEGORIES = ['All', 'Work', 'Finance', 'Personal', 'Infrastructure'] as const;

export function WaypointsView({
  waypoints,
  onLoad,
  onRotate,
  onDelete,
  onResetDefaults,
  onGoToForge,
}: WaypointsViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return waypoints.filter((wp) => {
      const catOk = category === 'All' || wp.category === category;
      const textOk =
        !q ||
        `${wp.label} ${wp.waypoint} ${wp.salt} ${wp.mode}`
          .toLowerCase()
          .includes(q);
      return catOk && textOk;
    });
  }, [waypoints, query, category]);

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      notice:
        'Sigilcraft zero-knowledge waypoint recipes. Contains no master passphrases or derived sigils.',
      waypoints,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sigilcraft-waypoints-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <h1 className="font-display text-[36px] md:text-[44px] leading-[1.08] tracking-[-0.4px] font-normal text-light-on-surface dark:text-dark-on-surface">
            Saved Waypoints
          </h1>
          <p className="text-[15px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Reusable cipher recipes stored locally in your browser. Only domains, salts, and revision counters are saved — never your keystone.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] text-[13px] font-medium bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            Restore samples
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={waypoints.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] text-[13px] font-semibold bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
            Export JSON
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by domain, label, or cipher..."
            className="w-full pl-9 pr-3 py-2 rounded-[6px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-[14px] text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-[4px] text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      {filtered.length > 0 ? (
        <div className="rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-3 px-4">Label &amp; Waypoint</th>
                <th className="py-3 px-4">Salt</th>
                <th className="py-3 px-4">Cipher</th>
                <th className="py-3 px-4 text-right">Length</th>
                <th className="py-3 px-4 text-right">Rev</th>
                <th className="py-3 px-4 text-right">Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-[14px]">
              {filtered.map((wp) => {
                const modeName =
                  CIPHER_MODES.find((m) => m.id === wp.mode)?.name ?? wp.mode;
                return (
                  <tr
                    key={wp.id}
                    className="hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/70 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {wp.label}
                      </div>
                      <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
                        {wp.waypoint} · {wp.category}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {wp.salt || '—'}
                    </td>
                    <td className="py-3 px-4 text-[13px] text-light-on-surface dark:text-dark-on-surface">
                      {modeName}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[13px] tabular-nums text-light-on-surface dark:text-dark-on-surface">
                      {wp.length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[13px] tabular-nums text-light-on-surface dark:text-dark-on-surface">
                      #{wp.counter}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {wp.updatedAt}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoad(wp)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] text-[12px] font-semibold bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>Load</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRotate(wp.id)}
                          title="Increment revision counter (+1)"
                          aria-label={`Rotate ${wp.label}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(wp.id)}
                          title="Delete waypoint recipe"
                          aria-label={`Delete ${wp.label}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-12 text-center flex flex-col items-center gap-3">
          <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            {waypoints.length === 0
              ? 'No saved waypoints yet'
              : 'No waypoints match your filter'}
          </p>
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            {waypoints.length === 0
              ? 'Save any domain recipe from the Cipher Forge to reload its salt, length, and cipher mode in one keystroke.'
              : 'Clear your search query or select All categories to inspect saved recipes.'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (waypoints.length === 0) onGoToForge();
              else {
                setQuery('');
                setCategory('All');
              }
            }}
            className="mt-1 px-4 py-2 rounded-[6px] text-[13px] font-semibold bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary cursor-pointer"
          >
            {waypoints.length === 0 ? 'Open Cipher Forge' : 'Reset filters'}
          </button>
        </div>
      )}
    </div>
  );
}
