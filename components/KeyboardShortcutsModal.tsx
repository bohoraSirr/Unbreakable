'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Keyboard, Search, X } from 'lucide-react';
import { SHORTCUT_GROUPS, type ShortcutActionId } from '@/lib/shortcuts';
import { Keycap } from '@/components/Keycap';

interface KeyboardShortcutsModalProps {
  open: boolean;
  onClose: () => void;
  onTriggerAction?: (action: ShortcutActionId) => void;
}

export function KeyboardShortcutsModal({
  open,
  onClose,
  onTriggerAction,
}: KeyboardShortcutsModalProps) {
  const [query, setQuery] = useState('');
  const filterRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== filterRef.current) {
        e.preventDefault();
        e.stopPropagation();
        filterRef.current?.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement === filterRef.current && query.trim() !== '') {
          setQuery('');
          filterRef.current?.blur();
        } else {
          setQuery('');
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [open, onClose, query]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SHORTCUT_GROUPS;
    return SHORTCUT_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const haystack = `${item.label} ${item.keys.join(' ')} ${item.terms} ${group.title}`.toLowerCase();
        return haystack.includes(q);
      }),
    })).filter((group) => group.items.length > 0);
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-light-surface-dim/85 dark:bg-dark-surface-container-lowest/80 backdrop-blur-[2px] overflow-y-auto"
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcuts-modal-title"
            initial={{ opacity: 0, scale: 0.98, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 4 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 md:p-8 flex flex-col gap-6 my-auto"
          >
            {/* Modal Header — faithful to Stitch spec */}
            <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Keyboard
                    className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h1
                    id="shortcuts-modal-title"
                    className="font-display text-[32px] leading-[36px] tracking-[-0.25px] font-normal text-light-on-surface dark:text-dark-on-surface"
                  >
                    Keyboard Shortcuts
                  </h1>
                </div>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Operate the entire Sigilcraft cipher forge without leaving your keyboard.
                </p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close keyboard shortcuts modal"
                className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-[120ms] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </header>

            {/* Quick Filter Input */}
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                ref={filterRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter shortcuts (e.g. cipher, salt, copy)..."
                aria-label="Filter keyboard shortcuts"
                className="w-full pl-10 pr-16 py-2 rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-[14px] leading-[20px] border border-light-outline-variant dark:border-dark-outline-variant placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary transition-colors duration-[120ms]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    filterRef.current?.focus();
                  }}
                  className="absolute right-2.5 px-1.5 py-0.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                >
                  Clear
                </button>
              ) : (
                <span className="absolute right-2.5 pointer-events-none">
                  <Keycap>/</Keycap>
                </span>
              )}
            </div>

            {/* Categorized Shortcut Groups */}
            {filteredGroups.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredGroups.map((group) => (
                  <article
                    key={group.id}
                    className={`rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-4 ${
                      group.fullWidth ? 'md:col-span-2' : ''
                    }`}
                  >
                    <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant dark:border-dark-outline-variant pb-1.5">
                      {group.title}
                    </h2>
                    <ul
                      className={
                        group.fullWidth
                          ? 'grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-x-6 md:gap-y-2.5'
                          : 'flex flex-col gap-2'
                      }
                    >
                      {group.items.map((item) => {
                        const isInteractive = Boolean(onTriggerAction);
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              disabled={!isInteractive}
                              onClick={() => {
                                if (!onTriggerAction) return;
                                handleClose();
                                onTriggerAction(item.id);
                              }}
                              className="w-full flex items-center justify-between gap-2 rounded-[4px] px-1.5 py-1 -mx-1.5 text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-[120ms] cursor-pointer"
                            >
                              <span className="font-body text-[14px] leading-[20px] text-light-on-surface dark:text-dark-on-surface truncate">
                                {item.label}
                              </span>
                              <span className="flex items-center gap-1 shrink-0">
                                {item.keys.map((k) => (
                                  <Keycap
                                    key={k}
                                    variant={item.primaryKey ? 'primary' : 'default'}
                                  >
                                    {k}
                                  </Keycap>
                                ))}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-[6px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-2">
                <p className="font-body text-[14px] text-light-on-surface dark:text-dark-on-surface font-medium">
                  No shortcuts match &ldquo;{query}&rdquo;
                </p>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Try searching for cipher, salt, keystone, copy, or mask.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    filterRef.current?.focus();
                  }}
                  className="mt-2 px-3 py-1.5 rounded-[6px] text-[12px] font-medium border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
                >
                  Reset filter
                </button>
              </div>
            )}

            {/* Modal Footer — faithful to Stitch spec */}
            <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-body text-[12px] leading-[16px] tracking-[0.2px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-center sm:text-left">
                Single-key shortcuts pause automatically while typing in an input field.
              </span>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-[6px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-[120ms] shrink-0 whitespace-nowrap cursor-pointer"
              >
                <span className="font-body text-[14px] leading-[20px] font-semibold">
                  Done
                </span>
                <Keycap variant="on-primary">Esc</Keycap>
              </button>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
