import React, { useEffect, useState } from 'react';
import { ExternalLink, Trash2, X } from 'lucide-react';
import { Problem, ProblemNote } from '../types';

interface NotesModalProps {
  problem: Problem | null;
  existingNote?: ProblemNote;
  onSave: (problemTitle: string, note: ProblemNote | null) => void;
  onClose: () => void;
}

export const NotesModal: React.FC<NotesModalProps> = ({
  problem,
  existingNote,
  onSave,
  onClose,
}) => {
  const [approach, setApproach] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('');
  const [spaceComplexity, setSpaceComplexity] = useState('');

  useEffect(() => {
    if (problem) {
      setApproach(existingNote?.approach ?? '');
      setTimeComplexity(existingNote?.timeComplexity ?? '');
      setSpaceComplexity(existingNote?.spaceComplexity ?? '');
    }
  }, [problem, existingNote]);

  useEffect(() => {
    if (!problem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [problem, onClose]);

  if (!problem) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasContent =
      approach.trim() !== '' || timeComplexity.trim() !== '' || spaceComplexity.trim() !== '';
    if (!hasContent) {
      onSave(problem.title, null);
    } else {
      onSave(problem.title, {
        approach: approach.trim(),
        timeComplexity: timeComplexity.trim(),
        spaceComplexity: spaceComplexity.trim(),
        updatedAt: new Date().toISOString(),
      });
    }
    onClose();
  };

  const handleDelete = () => {
    onSave(problem.title, null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notes-modal-title"
    >
      <div
        className="w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl dark:border-[#2C313A] dark:bg-[#1C1F24]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-[#2C313A]">
          <div className="min-w-0">
            <h2
              id="notes-modal-title"
              className="truncate text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {problem.title}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{problem.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{problem.topics.join(', ')}</span>
              <span aria-hidden="true">·</span>
              <a
                href={problem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#2F8D46] hover:underline dark:text-[#3DB55B]"
              >
                Open Problem
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#262B32] dark:hover:text-slate-200"
            aria-label="Close notes modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="note-time-complexity"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Time Complexity
              </label>
              <input
                id="note-time-complexity"
                type="text"
                value={timeComplexity}
                onChange={(e) => setTimeComplexity(e.target.value)}
                placeholder="e.g. O(N log N)"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100 dark:focus:border-[#3DB55B]"
              />
            </div>
            <div>
              <label
                htmlFor="note-space-complexity"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Space Complexity
              </label>
              <input
                id="note-space-complexity"
                type="text"
                value={spaceComplexity}
                onChange={(e) => setSpaceComplexity(e.target.value)}
                placeholder="e.g. O(1)"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100 dark:focus:border-[#3DB55B]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="note-approach"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Approach & Edge Cases
            </label>
            <textarea
              id="note-approach"
              rows={6}
              value={approach}
              onChange={(e) => setApproach(e.target.value)}
              placeholder="Write your intuition, optimal algorithm steps, or tricky edge cases..."
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100 dark:focus:border-[#3DB55B]"
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Notes are synced globally by problem title across all companies.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-[#2C313A]">
            {existingNote ? (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#D93025] transition-colors hover:bg-[#D93025]/10 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Note
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2C313A] dark:text-slate-300 dark:hover:bg-[#262B32] whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2F8D46] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#257438] whitespace-nowrap shrink-0"
              >
                Save Note
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
