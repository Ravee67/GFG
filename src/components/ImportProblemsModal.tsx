import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileUp, Plus, X } from 'lucide-react';
import { buildGfgSearchUrl } from '../data/companiesData';
import { Company, Difficulty } from '../types';
import { ParsedImportEntry, parseImportEntries } from '../utils/storage';

interface ImportProblemsModalProps {
  isOpen: boolean;
  companies: Company[];
  activeCompanyId: string;
  onImport: (entries: ParsedImportEntry[]) => void;
  onClose: () => void;
}

const SAMPLE_CSV = `title,difficulty,topics,url
Peak Element,Medium,Arrays|Searching & Sorting,https://www.geeksforgeeks.org/problems/peak-element/1
Sliding Window Maximum,Hard,Sliding Window|Heap,`;

const SAMPLE_JSON = `[
  {
    "title": "Course Schedule",
    "difficulty": "Medium",
    "topics": ["Graphs", "Topological Sort"],
    "url": "https://www.geeksforgeeks.org/problems/course-schedule/1"
  }
]`;

export const ImportProblemsModal: React.FC<ImportProblemsModalProps> = ({
  isOpen,
  companies,
  activeCompanyId,
  onImport,
  onClose,
}) => {
  const [tab, setTab] = useState<'single' | 'bulk'>('single');
  const [targetCompany, setTargetCompany] = useState<string>('');
  const [newCompanyName, setNewCompanyName] = useState('');

  // Single problem state
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [topicsInput, setTopicsInput] = useState('Arrays');

  // Bulk import state
  const [bulkText, setBulkText] = useState('');
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const current = companies.find((c) => c.id === activeCompanyId);
      setTargetCompany(current?.name ?? companies[0]?.name ?? 'Amazon');
      setNewCompanyName('');
      setFormError('');
    }
  }, [isOpen, activeCompanyId, companies]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const resolvedCompanyName =
    targetCompany === '__new__' ? newCompanyName.trim() : targetCompany;

  const bulkPreview = useMemo(() => {
    if (!bulkText.trim()) return { entries: [], error: undefined };
    return parseImportEntries(bulkText, resolvedCompanyName || 'Custom');
  }, [bulkText, resolvedCompanyName]);

  if (!isOpen) return null;

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedCompanyName) {
      setFormError('Please enter a company name.');
      return;
    }
    if (!title.trim()) {
      setFormError('Please enter a problem title.');
      return;
    }
    const cleanTopics = topicsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onImport([
      {
        companyName: resolvedCompanyName,
        problem: {
          id: `custom-${Date.now()}`,
          title: title.trim(),
          url: url.trim().startsWith('http') ? url.trim() : buildGfgSearchUrl(title.trim()),
          difficulty,
          topics: cleanTopics.length > 0 ? cleanTopics : ['Arrays'],
          isCustom: true,
        },
      },
    ]);
    setTitle('');
    setUrl('');
    setFormError('');
    onClose();
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedCompanyName) {
      setFormError('Please enter a target company name.');
      return;
    }
    const result = parseImportEntries(bulkText, resolvedCompanyName);
    if (result.error || result.entries.length === 0) {
      setFormError(result.error ?? 'No valid problems found.');
      return;
    }
    onImport(result.entries);
    setBulkText('');
    setFormError('');
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBulkText(reader.result);
        setFormError('');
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
      aria-labelledby="import-problems-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-[#2C313A] dark:bg-[#1C1F24]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-[#2C313A]">
          <div>
            <h2
              id="import-problems-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Import / Add Problems
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Add custom GeeksforGeeks problems or create a new company list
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

        <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-2.5 dark:border-[#2C313A]">
          <button
            type="button"
            onClick={() => {
              setTab('single');
              setFormError('');
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'single'
                ? 'bg-[#2F8D46] text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#262B32]'
            }`}
          >
            Single Problem
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('bulk');
              setFormError('');
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'bulk'
                ? 'bg-[#2F8D46] text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#262B32]'
            }`}
          >
            Bulk CSV / JSON
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="import-company-select"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Target Company
              </label>
              <select
                id="import-company-select"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="__new__">+ Create New Company...</option>
              </select>
            </div>

            {targetCompany === '__new__' && (
              <div>
                <label
                  htmlFor="import-new-company"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  New Company Name
                </label>
                <input
                  id="import-new-company"
                  type="text"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="e.g. Atlassian"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100"
                />
              </div>
            )}
          </div>

          {tab === 'single' ? (
            <form onSubmit={handleSingleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="single-problem-title"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Problem Title
                </label>
                <input
                  id="single-problem-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Maximum Subarray Sum"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="single-problem-url"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  GeeksforGeeks Problem URL (optional)
                </label>
                <input
                  id="single-problem-url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.geeksforgeeks.org/problems/..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Difficulty
                  </label>
                  <div className="flex items-center gap-1.5">
                    {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setDifficulty(level)}
                        className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          difficulty === level
                            ? 'border-[#2F8D46] bg-[#2F8D46]/10 text-[#2F8D46] dark:border-[#3DB55B] dark:text-[#3DB55B]'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-[#2C313A] dark:text-slate-300 dark:hover:bg-[#262B32]'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="single-problem-topics"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Topics (comma-separated)
                  </label>
                  <input
                    id="single-problem-topics"
                    type="text"
                    value={topicsInput}
                    onChange={(e) => setTopicsInput(e.target.value)}
                    placeholder="Arrays, Dynamic Programming"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100"
                  />
                </div>
              </div>

              {formError && <p className="text-xs font-medium text-[#D93025]">{formError}</p>}

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-[#2C313A]">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2C313A] dark:text-slate-300 dark:hover:bg-[#262B32] whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2F8D46] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#257438] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Problem
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleBulkSubmit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2C313A] dark:text-slate-300 dark:hover:bg-[#262B32] whitespace-nowrap shrink-0"
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    Upload CSV / JSON
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.json,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setBulkText(SAMPLE_CSV)}
                    className="text-[#2F8D46] hover:underline dark:text-[#3DB55B]"
                  >
                    Load CSV example
                  </button>
                  <span className="text-slate-300 dark:text-slate-600">|</span>
                  <button
                    type="button"
                    onClick={() => setBulkText(SAMPLE_JSON)}
                    className="text-[#2F8D46] hover:underline dark:text-[#3DB55B]"
                  >
                    Load JSON example
                  </button>
                </div>
              </div>

              <textarea
                rows={7}
                value={bulkText}
                onChange={(e) => {
                  setBulkText(e.target.value);
                  setFormError('');
                }}
                placeholder={`Paste CSV (title,difficulty,topics,url,company) or JSON array...`}
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100"
              />

              {bulkText.trim() && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#2C313A] dark:bg-[#121417]">
                  {bulkPreview.error ? (
                    <span className="text-[#D93025]">{bulkPreview.error}</span>
                  ) : (
                    <span className="font-medium text-[#2F8D46] dark:text-[#3DB55B]">
                      Ready to import {bulkPreview.entries.length} problem
                      {bulkPreview.entries.length === 1 ? '' : 's'}.
                    </span>
                  )}
                </div>
              )}

              {formError && <p className="text-xs font-medium text-[#D93025]">{formError}</p>}

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-[#2C313A]">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#2C313A] dark:text-slate-300 dark:hover:bg-[#262B32] whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2F8D46] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#257438] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Import Problems
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
