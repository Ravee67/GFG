import React, { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { UserProgressData } from '../types';
import { validateBackupPayload } from '../utils/storage';

interface BackupModalProps {
  isOpen: boolean;
  progress: UserProgressData;
  onRestore: (data: UserProgressData, mode: 'merge' | 'replace') => void;
  onResetAll: () => void;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  progress,
  onRestore,
  onResetAll,
  onClose,
}) => {
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setFeedback(null);
      setConfirmReset(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const customProblemCount =
    progress.customCompanies.reduce((acc, c) => acc + c.problems.length, 0) +
    Object.values(progress.customProblemsByCompany).reduce((acc, list) => acc + list.length, 0);

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      ...progress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `gfg-practice-backup-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedback({ type: 'success', text: 'Backup downloaded as JSON.' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        const validated = validateBackupPayload(parsed);
        if (!validated) {
          setFeedback({
            type: 'error',
            text: 'Invalid backup file structure. Expected a GfG Practice JSON backup.',
          });
          return;
        }
        onRestore(validated, restoreMode);
        setFeedback({
          type: 'success',
          text:
            restoreMode === 'merge'
              ? 'Backup merged with your current progress.'
              : 'Progress replaced from backup file.',
        });
      } catch {
        setFeedback({ type: 'error', text: 'Could not parse JSON file.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl dark:border-[#2C313A] dark:bg-[#1C1F24]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-[#2C313A]">
          <div>
            <h2
              id="backup-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Export / Import Backup
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Back up solved problems, bookmarks, notes, and custom lists
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#262B32] dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-4 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-center dark:border-[#2C313A] dark:bg-[#121417]">
            <div>
              <div className="font-mono text-base font-semibold tabular-nums text-[#2F8D46] dark:text-[#3DB55B]">
                {progress.solvedTitles.length}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Solved</div>
            </div>
            <div>
              <div className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {progress.bookmarkedTitles.length}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Starred</div>
            </div>
            <div>
              <div className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {Object.keys(progress.notesByTitle).length}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Notes</div>
            </div>
            <div>
              <div className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {customProblemCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Custom</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Export Progress
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2F8D46] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#257438]"
            >
              <Download className="h-4 w-4" />
              Download JSON Backup
            </button>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-[#2C313A]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Restore from Backup
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-[#121417]">
                <button
                  type="button"
                  onClick={() => setRestoreMode('merge')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    restoreMode === 'merge'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#262B32] dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Merge
                </button>
                <button
                  type="button"
                  onClick={() => setRestoreMode('replace')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    restoreMode === 'replace'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#262B32] dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Replace
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-200 dark:hover:bg-[#262B32]"
            >
              <Upload className="h-4 w-4" />
              Select JSON Backup File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-lg px-3 py-2 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'bg-[#2F8D46]/10 text-[#2F8D46] dark:text-[#3DB55B]'
                  : 'bg-[#D93025]/10 text-[#D93025]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-[#2C313A]">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D93025] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear All Local Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#D93025]">Reset everything?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                    setFeedback({ type: 'success', text: 'All local progress cleared.' });
                  }}
                  className="rounded-md bg-[#D93025] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#b8251b]"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-md px-2 py-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2C313A] dark:text-slate-300 dark:hover:bg-[#262B32]"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
