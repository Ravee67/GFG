import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ExternalLink,
  NotebookPen,
  Plus,
  RotateCcw,
  Star,
} from 'lucide-react';
import { normalizeProblemTitle } from '../data/companiesData';
import {
  Difficulty,
  Problem,
  ProblemNote,
  SortDirection,
  SortField,
} from '../types';

interface ProblemTableProps {
  problems: Problem[];
  totalCompanyProblems: number;
  solvedSet: Set<string>;
  bookmarkedSet: Set<string>;
  notesByTitle: Record<string, ProblemNote>;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  onToggleSolved: (title: string) => void;
  onToggleBookmark: (title: string) => void;
  onOpenNote: (problem: Problem) => void;
  onClearFilters: () => void;
  onOpenImport: () => void;
}

function getDifficultyBadgeClasses(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'Easy':
      return 'bg-[#2F8D46]/10 text-[#2F8D46] border-[#2F8D46]/25 dark:bg-[#2F8D46]/20 dark:text-[#46C263] dark:border-[#2F8D46]/35';
    case 'Medium':
      return 'bg-[#E67E22]/10 text-[#C86712] border-[#E67E22]/25 dark:bg-[#E67E22]/20 dark:text-[#F39C12] dark:border-[#E67E22]/35';
    case 'Hard':
      return 'bg-[#D93025]/10 text-[#D93025] border-[#D93025]/25 dark:bg-[#D93025]/20 dark:text-[#F25C54] dark:border-[#D93025]/35';
  }
}

export const ProblemTable: React.FC<ProblemTableProps> = ({
  problems,
  totalCompanyProblems,
  solvedSet,
  bookmarkedSet,
  notesByTitle,
  sortField,
  sortDirection,
  onSort,
  onToggleSolved,
  onToggleBookmark,
  onOpenNote,
  onClearFilters,
  onOpenImport,
}) => {
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#2F8D46] dark:text-[#3DB55B]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#2F8D46] dark:text-[#3DB55B]" />
    );
  };

  if (totalCompanyProblems === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-[#2C313A] dark:bg-[#1C1F24]">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          No problems in this company list yet
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Add coding problems individually or import a CSV/JSON sheet.
        </p>
        <button
          type="button"
          onClick={onOpenImport}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2F8D46] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#257438]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Problems
        </button>
      </div>
    );
  }

  if (problems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-[#2C313A] dark:bg-[#1C1F24]">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          No matching problems found
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Try adjusting your search query, difficulty, topic, or status filter.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2C313A] dark:text-slate-300 dark:hover:bg-[#262B32]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-[#2C313A] dark:bg-[#1C1F24]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600 dark:border-[#2C313A] dark:bg-[#171A1E] dark:text-slate-400">
              <th className="w-20 px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSort('status')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                >
                  Status
                  {renderSortIcon('status')}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSort('title')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                >
                  Problem
                  {renderSortIcon('title')}
                </button>
              </th>
              <th className="w-28 px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSort('difficulty')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                >
                  Difficulty
                  {renderSortIcon('difficulty')}
                </button>
              </th>
              <th className="px-4 py-3 whitespace-nowrap">Topics</th>
              <th className="w-28 px-4 py-3 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200/80 dark:divide-[#2C313A]">
            {problems.map((problem) => {
              const key = normalizeProblemTitle(problem.title);
              const isSolved = solvedSet.has(key);
              const isBookmarked = bookmarkedSet.has(key);
              const hasNote = Boolean(notesByTitle[key]);

              return (
                <tr
                  key={problem.id}
                  className={`group transition-colors ${
                    isSolved
                      ? 'bg-[#2F8D46]/[0.03] hover:bg-[#2F8D46]/[0.06] dark:bg-[#2F8D46]/[0.06] dark:hover:bg-[#2F8D46]/[0.1]'
                      : 'hover:bg-slate-50 dark:hover:bg-[#23272E]'
                  }`}
                >
                  {/* Status Checkbox */}
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSolved}
                      aria-label={`Mark ${problem.title} as ${isSolved ? 'unsolved' : 'solved'}`}
                      onClick={() => onToggleSolved(problem.title)}
                      className={`flex h-5 w-5 items-center justify-center rounded border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F8D46] ${
                        isSolved
                          ? 'border-[#2F8D46] bg-[#2F8D46] text-white'
                          : 'border-slate-300 bg-white hover:border-[#2F8D46] dark:border-slate-600 dark:bg-[#121417] dark:hover:border-[#3DB55B]'
                      }`}
                    >
                      {isSolved && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                    </button>
                  </td>

                  {/* Problem Title */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <a
                        href={problem.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-[#2F8D46] dark:hover:text-[#46C263] ${
                          isSolved
                            ? 'text-slate-600 dark:text-slate-300'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        <span>{problem.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-colors group-hover:text-[#2F8D46] dark:group-hover:text-[#46C263]" />
                      </a>
                      {problem.isCustom && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-[#262B32] dark:text-slate-400">
                          Custom
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Difficulty Badge */}
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${getDifficultyBadgeClasses(
                        problem.difficulty
                      )}`}
                    >
                      {problem.difficulty}
                    </span>
                  </td>

                  {/* Topic Tags */}
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {problem.topics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 whitespace-nowrap dark:bg-[#121417] dark:text-slate-300"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(problem.title)}
                        aria-label={`${isBookmarked ? 'Remove bookmark for' : 'Bookmark'} ${problem.title}`}
                        title={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                        className={`rounded-lg p-1.5 transition-colors ${
                          isBookmarked
                            ? 'text-[#E67E22] hover:bg-[#E67E22]/10'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#262B32] dark:hover:text-slate-200'
                        }`}
                      >
                        <Star
                          className="h-4 w-4"
                          fill={isBookmarked ? 'currentColor' : 'none'}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenNote(problem)}
                        aria-label={`${hasNote ? 'Edit' : 'Add'} note for ${problem.title}`}
                        title={hasNote ? 'View / edit personal note' : 'Add personal note'}
                        className={`rounded-lg p-1.5 transition-colors ${
                          hasNote
                            ? 'bg-[#2F8D46]/10 text-[#2F8D46] hover:bg-[#2F8D46]/20 dark:bg-[#2F8D46]/20 dark:text-[#46C263]'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#262B32] dark:hover:text-slate-200'
                        }`}
                      >
                        <NotebookPen className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
