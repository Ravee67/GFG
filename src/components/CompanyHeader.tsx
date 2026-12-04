import React from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { normalizeProblemTitle } from '../data/companiesData';
import {
  Company,
  DifficultyFilter,
  StatusFilter,
} from '../types';

interface CompanyHeaderProps {
  company: Company;
  solvedSet: Set<string>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  difficultyFilter: DifficultyFilter;
  onDifficultyChange: (d: DifficultyFilter) => void;
  topicFilter: string;
  onTopicChange: (topic: string) => void;
  availableTopics: string[];
  statusFilter: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  filteredCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const DIFFICULTIES: DifficultyFilter[] = ['All', 'Easy', 'Medium', 'Hard'];
const STATUSES: StatusFilter[] = ['All', 'Solved', 'Unsolved', 'Bookmarked'];

export const CompanyHeader: React.FC<CompanyHeaderProps> = ({
  company,
  solvedSet,
  searchQuery,
  onSearchChange,
  difficultyFilter,
  onDifficultyChange,
  topicFilter,
  onTopicChange,
  availableTopics,
  statusFilter,
  onStatusChange,
  filteredCount,
  hasActiveFilters,
  onClearFilters,
}) => {
  const total = company.problems.length;
  let solvedTotal = 0;
  let easyTotal = 0;
  let easySolved = 0;
  let medTotal = 0;
  let medSolved = 0;
  let hardTotal = 0;
  let hardSolved = 0;

  for (const p of company.problems) {
    const isSolved = solvedSet.has(normalizeProblemTitle(p.title));
    if (isSolved) solvedTotal++;
    if (p.difficulty === 'Easy') {
      easyTotal++;
      if (isSolved) easySolved++;
    } else if (p.difficulty === 'Medium') {
      medTotal++;
      if (isSolved) medSolved++;
    } else {
      hardTotal++;
      if (isSolved) hardSolved++;
    }
  }

  const pct = total > 0 ? Math.round((solvedTotal / total) * 100) : 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2C313A] dark:bg-[#1C1F24]">
      {/* Company Summary & Progress */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
              {company.name}
            </h1>
            <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {total} {total === 1 ? 'problem' : 'problems'}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="font-medium text-[#2F8D46] tabular-nums dark:text-[#3DB55B]">
              Easy: {easySolved}/{easyTotal}
            </span>
            <span className="font-medium text-[#E67E22] tabular-nums">
              Medium: {medSolved}/{medTotal}
            </span>
            <span className="font-medium text-[#D93025] tabular-nums">
              Hard: {hardSolved}/{hardTotal}
            </span>
          </div>
        </div>

        <div className="w-full sm:w-72">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
              {solvedTotal} / {total} Solved
            </span>
            <span className="font-mono font-semibold text-[#2F8D46] tabular-nums dark:text-[#3DB55B]">
              {pct}%
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#121417]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${company.name} completion progress`}
          >
            <div
              className="h-full rounded-full bg-[#2F8D46] transition-all duration-300 ease-out dark:bg-[#0F9D58]"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-[#2C313A]">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 xl:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search problem title..."
              aria-label="Filter problems by title"
              className="w-full rounded-lg border border-slate-200 bg-[#F4F6F8] py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100 dark:focus:border-[#3DB55B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear problem search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Difficulty Pills */}
            <div
              className="inline-flex items-center rounded-lg border border-slate-200 bg-[#F4F6F8] p-0.5 dark:border-[#2C313A] dark:bg-[#121417]"
              role="group"
              aria-label="Filter by difficulty"
            >
              {DIFFICULTIES.map((diff) => {
                const active = difficultyFilter === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => onDifficultyChange(diff)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#2F8D46] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>

            {/* Topic Dropdown */}
            <select
              value={topicFilter}
              onChange={(e) => onTopicChange(e.target.value)}
              aria-label="Filter by topic"
              className="rounded-lg border border-slate-200 bg-[#F4F6F8] px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-200"
            >
              <option value="All">All Topics</option>
              {availableTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
              aria-label="Filter by status"
              className="rounded-lg border border-slate-200 bg-[#F4F6F8] px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-200"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Status' : st}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#262B32] dark:hover:text-slate-100 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            Showing {filteredCount} of {total} problems
          </div>
        )}
      </div>
    </section>
  );
};
