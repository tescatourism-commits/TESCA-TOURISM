'use client';

import { useMemo, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import {
  applyAllFixes,
  applyWordFix,
  checkSpelling,
} from '@/lib/admin-spellcheck';

interface SpellCheckHintProps {
  value: string;
  onApply: (corrected: string) => void;
  className?: string;
}

export default function SpellCheckHint({
  value,
  onApply,
  className = '',
}: SpellCheckHintProps) {
  const [ignored, setIgnored] = useState<Set<string>>(() => new Set());

  const suggestions = useMemo(
    () => checkSpelling(value, ignored),
    [value, ignored]
  );

  if (suggestions.length === 0) return null;

  const ignoreWord = (word: string) => {
    setIgnored((prev) => {
      const next = new Set(prev);
      next.add(word.toLowerCase());
      return next;
    });
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`crossfade-in mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] ${className}`}
    >
      <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
        <Sparkles className="h-3 w-3 shrink-0 text-amber-600" aria-hidden="true" />
        Suggestion{suggestions.length > 1 ? 's' : ''}:
      </span>

      {suggestions.slice(0, 4).map((s) => (
        <span
          key={s.word.toLowerCase()}
          className="inline-flex items-center rounded-full border border-amber-300/80 bg-amber-50 pl-2 pr-1 py-0.5 text-amber-950 shadow-2xs"
        >
          <button
            type="button"
            onClick={() => onApply(applyWordFix(value, s.word, s.suggestion))}
            title={`Replace "${s.word}" with "${s.suggestion}"`}
            className="inline-flex items-center gap-1 font-semibold hover:text-teal-700 cursor-pointer transition"
          >
            <span className="line-through opacity-60">{s.word}</span>
            <span aria-hidden="true" className="text-amber-600">→</span>
            <span className="text-teal-800 font-bold">{s.suggestion}</span>
          </button>
          <button
            type="button"
            onClick={() => ignoreWord(s.word)}
            aria-label={`Ignore spelling suggestion for ${s.word}`}
            title="Ignore"
            className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full text-amber-700/70 hover:bg-amber-200/70 hover:text-amber-950 cursor-pointer"
          >
            <X className="h-2.5 w-2.5" aria-hidden="true" />
          </button>
        </span>
      ))}

      {suggestions.length > 1 && (
        <button
          type="button"
          onClick={() => onApply(applyAllFixes(value, suggestions))}
          className="rounded-full bg-teal-950 px-2.5 py-0.5 font-bold text-white hover:bg-teal-700 transition cursor-pointer"
        >
          Fix all ({suggestions.length})
        </button>
      )}
    </div>
  );
}
