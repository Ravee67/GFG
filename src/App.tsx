import { useEffect, useMemo, useState } from 'react';
import { DatabaseBackup, Menu, Moon, Sun } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { CompanyHeader } from './components/CompanyHeader';
import { CompanySidebar } from './components/CompanySidebar';
import { ImportProblemsModal } from './components/ImportProblemsModal';
import { NotesModal } from './components/NotesModal';
import { ProblemTable } from './components/ProblemTable';
import { INITIAL_COMPANIES, normalizeProblemTitle } from './data/companiesData';
import {
  Difficulty,
  DifficultyFilter,
  Problem,
  ProblemNote,
  SortDirection,
  SortField,
  StatusFilter,
  UserProgressData,
} from './types';
import {
  EMPTY_PROGRESS,
  loadProgress,
  loadSelectedCompanyId,
  loadTheme,
  mergeCompanies,
  ParsedImportEntry,
  saveProgress,
  saveSelectedCompanyId,
  saveTheme,
  slugifyCompanyId,
} from './utils/storage';

const DIFFICULTY_ORDER: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [progress, setProgress] = useState<UserProgressData>(() => loadProgress());
  const [activeCompanyId, setActiveCompanyId] = useState<string>(
    () => loadSelectedCompanyId() ?? INITIAL_COMPANIES[0].id
  );

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('All');
  const [topicFilter, setTopicFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortField, setSortField] = useState<SortField>('default');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Modals & Mobile Sidebar
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [noteTargetProblem, setNoteTargetProblem] = useState<Problem | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist user progress in localStorage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Persist active company selection
  useEffect(() => {
    saveSelectedCompanyId(activeCompanyId);
  }, [activeCompanyId]);

  const companies = useMemo(
    () =>
      mergeCompanies(
        INITIAL_COMPANIES,
        progress.customCompanies,
        progress.customProblemsByCompany
      ),
    [progress.customCompanies, progress.customProblemsByCompany]
  );

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) ?? companies[0],
    [companies, activeCompanyId]
  );

  const solvedSet = useMemo(() => new Set(progress.solvedTitles), [progress.solvedTitles]);
  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedTitles),
    [progress.bookmarkedTitles]
  );

  // Unique problems across all companies for top header counter
  const totalUniqueProblems = useMemo(() => {
    const unique = new Set<string>();
    for (const c of companies) {
      for (const p of c.problems) {
        unique.add(normalizeProblemTitle(p.title));
      }
    }
    return unique.size;
  }, [companies]);

  // Available topics for the currently selected company
  const availableTopics = useMemo(() => {
    const topicSet = new Set<string>();
    for (const p of activeCompany.problems) {
      for (const t of p.topics) {
        topicSet.add(t);
      }
    }
    return Array.from(topicSet).sort((a, b) => a.localeCompare(b));
  }, [activeCompany]);

  // Reset topic filter if switching to a company that doesn't have the selected topic
  useEffect(() => {
    if (topicFilter !== 'All' && !availableTopics.includes(topicFilter)) {
      setTopicFilter('All');
    }
  }, [availableTopics, topicFilter]);

  const filteredAndSortedProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = activeCompany.problems.filter((p) => {
      const key = normalizeProblemTitle(p.title);
      if (q && !p.title.toLowerCase().includes(q)) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'All' && !p.topics.includes(topicFilter)) return false;
      if (statusFilter === 'Solved' && !solvedSet.has(key)) return false;
      if (statusFilter === 'Unsolved' && solvedSet.has(key)) return false;
      if (statusFilter === 'Bookmarked' && !bookmarkedSet.has(key)) return false;
      return true;
    });

    if (sortField === 'default') return filtered;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortField === 'difficulty') {
        cmp = DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty];
      } else if (sortField === 'status') {
        const aSolved = solvedSet.has(normalizeProblemTitle(a.title)) ? 1 : 0;
        const bSolved = solvedSet.has(normalizeProblemTitle(b.title)) ? 1 : 0;
        cmp = aSolved - bSolved;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [
    activeCompany.problems,
    searchQuery,
    difficultyFilter,
    topicFilter,
    statusFilter,
    solvedSet,
    bookmarkedSet,
    sortField,
    sortDirection,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    difficultyFilter !== 'All' ||
    topicFilter !== 'All' ||
    statusFilter !== 'All';

  const handleClearFilters = () => {
    setSearchQuery('');
    setDifficultyFilter('All');
    setTopicFilter('All');
    setStatusFilter('All');
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortField('default');
        setSortDirection('asc');
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleToggleSolved = (title: string) => {
    const key = normalizeProblemTitle(title);
    setProgress((prev) => {
      const exists = prev.solvedTitles.includes(key);
      return {
        ...prev,
        solvedTitles: exists
          ? prev.solvedTitles.filter((t) => t !== key)
          : [...prev.solvedTitles, key],
      };
    });
  };

  const handleToggleBookmark = (title: string) => {
    const key = normalizeProblemTitle(title);
    setProgress((prev) => {
      const exists = prev.bookmarkedTitles.includes(key);
      return {
        ...prev,
        bookmarkedTitles: exists
          ? prev.bookmarkedTitles.filter((t) => t !== key)
          : [...prev.bookmarkedTitles, key],
      };
    });
  };

  const handleSaveNote = (title: string, note: ProblemNote | null) => {
    const key = normalizeProblemTitle(title);
    setProgress((prev) => {
      const nextNotes = { ...prev.notesByTitle };
      if (note === null) {
        delete nextNotes[key];
      } else {
        nextNotes[key] = note;
      }
      return {
        ...prev,
        notesByTitle: nextNotes,
      };
    });
  };

  const handleImportProblems = (entries: ParsedImportEntry[]) => {
    let lastTargetCompanyId = activeCompanyId;

    setProgress((prev) => {
      const nextCustomCompanies = [...prev.customCompanies];
      const nextCustomProblemsByCompany = { ...prev.customProblemsByCompany };

      const allCurrentCompanies = mergeCompanies(
        INITIAL_COMPANIES,
        nextCustomCompanies,
        nextCustomProblemsByCompany
      );

      for (const entry of entries) {
        const normalizedTargetName = entry.companyName.trim().toLowerCase();
        let target = allCurrentCompanies.find(
          (c) => c.name.trim().toLowerCase() === normalizedTargetName
        );

        if (!target) {
          const newId = slugifyCompanyId(entry.companyName) || `company-${Date.now()}`;
          const newCompany = {
            id: newId,
            name: entry.companyName.trim(),
            problems: [],
            isCustom: true,
          };
          nextCustomCompanies.push(newCompany);
          allCurrentCompanies.push(newCompany);
          target = newCompany;
        }

        lastTargetCompanyId = target.id;
        const existingList = nextCustomProblemsByCompany[target.id] ?? [];
        const existingTitles = new Set([
          ...target.problems.map((p) => normalizeProblemTitle(p.title)),
          ...existingList.map((p) => normalizeProblemTitle(p.title)),
        ]);

        const candidateKey = normalizeProblemTitle(entry.problem.title);
        if (!existingTitles.has(candidateKey)) {
          nextCustomProblemsByCompany[target.id] = [...existingList, entry.problem];
        }
      }

      return {
        ...prev,
        customCompanies: nextCustomCompanies,
        customProblemsByCompany: nextCustomProblemsByCompany,
      };
    });

    if (lastTargetCompanyId) {
      setActiveCompanyId(lastTargetCompanyId);
    }
  };

  const handleRestoreBackup = (incoming: UserProgressData, mode: 'merge' | 'replace') => {
    if (mode === 'replace') {
      setProgress(incoming);
      return;
    }

    setProgress((prev) => {
      const mergedSolved = Array.from(new Set([...prev.solvedTitles, ...incoming.solvedTitles]));
      const mergedBookmarks = Array.from(
        new Set([...prev.bookmarkedTitles, ...incoming.bookmarkedTitles])
      );
      const mergedNotes = { ...prev.notesByTitle, ...incoming.notesByTitle };

      const existingCompanyIds = new Set(prev.customCompanies.map((c) => c.id));
      const mergedCustomCompanies = [
        ...prev.customCompanies,
        ...incoming.customCompanies.filter((c) => !existingCompanyIds.has(c.id)),
      ];

      const mergedProblemsByCompany: Record<string, Problem[]> = {
        ...prev.customProblemsByCompany,
      };
      for (const [cId, list] of Object.entries(incoming.customProblemsByCompany)) {
        const current = mergedProblemsByCompany[cId] ?? [];
        const currentTitles = new Set(current.map((p) => normalizeProblemTitle(p.title)));
        const uniqueIncoming = list.filter(
          (p) => !currentTitles.has(normalizeProblemTitle(p.title))
        );
        mergedProblemsByCompany[cId] = [...current, ...uniqueIncoming];
      }

      return {
        solvedTitles: mergedSolved,
        bookmarkedTitles: mergedBookmarks,
        notesByTitle: mergedNotes,
        customCompanies: mergedCustomCompanies,
        customProblemsByCompany: mergedProblemsByCompany,
      };
    });
  };

  const handleResetAll = () => {
    setProgress(EMPTY_PROGRESS);
    setActiveCompanyId(INITIAL_COMPANIES[0].id);
  };

  const activeNoteProblemKey = noteTargetProblem
    ? normalizeProblemTitle(noteTargetProblem.title)
    : '';

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900 dark:bg-[#121417] dark:text-slate-100">
      {/* Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:px-6 dark:border-[#2C313A] dark:bg-[#1C1F24]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-[#262B32]"
            aria-label="Open company sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="6" fill="#2F8D46" />
              <path
                d="M11.5 9.5L7 14L11.5 18.5M16.5 9.5L21 14L16.5 18.5"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              GfG Company Practice
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F4F6F8] px-3 py-1.5 text-xs font-medium text-slate-600 sm:flex dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-300">
            <span>Global Solved:</span>
            <span className="font-mono font-semibold text-[#2F8D46] tabular-nums dark:text-[#3DB55B]">
              {progress.solvedTitles.length} / {totalUniqueProblems}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsBackupOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-200 dark:hover:bg-[#262B32] whitespace-nowrap shrink-0"
          >
            <DatabaseBackup className="h-3.5 w-3.5 text-[#2F8D46] dark:text-[#3DB55B]" />
            <span>Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-200 dark:hover:bg-[#262B32] shrink-0"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex min-h-[calc(100vh-3.5rem)]">
        <CompanySidebar
          companies={companies}
          activeCompanyId={activeCompany.id}
          solvedSet={solvedSet}
          isMobileOpen={isMobileSidebarOpen}
          onSelectCompany={setActiveCompanyId}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenImport={() => setIsImportOpen(true)}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl space-y-5">
            <CompanyHeader
              company={activeCompany}
              solvedSet={solvedSet}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              difficultyFilter={difficultyFilter}
              onDifficultyChange={setDifficultyFilter}
              topicFilter={topicFilter}
              onTopicChange={setTopicFilter}
              availableTopics={availableTopics}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              filteredCount={filteredAndSortedProblems.length}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
            />

            <ProblemTable
              problems={filteredAndSortedProblems}
              totalCompanyProblems={activeCompany.problems.length}
              solvedSet={solvedSet}
              bookmarkedSet={bookmarkedSet}
              notesByTitle={progress.notesByTitle}
              sortField={sortField}
              sortDirection={sortDirection}
              onSort={handleSort}
              onToggleSolved={handleToggleSolved}
              onToggleBookmark={handleToggleBookmark}
              onOpenNote={(problem) => setNoteTargetProblem(problem)}
              onClearFilters={handleClearFilters}
              onOpenImport={() => setIsImportOpen(true)}
            />
          </div>
        </main>
      </div>

      {/* Modals */}
      <NotesModal
        problem={noteTargetProblem}
        existingNote={activeNoteProblemKey ? progress.notesByTitle[activeNoteProblemKey] : undefined}
        onSave={handleSaveNote}
        onClose={() => setNoteTargetProblem(null)}
      />

      <ImportProblemsModal
        isOpen={isImportOpen}
        companies={companies}
        activeCompanyId={activeCompany.id}
        onImport={handleImportProblems}
        onClose={() => setIsImportOpen(false)}
      />

      <BackupModal
        isOpen={isBackupOpen}
        progress={progress}
        onRestore={handleRestoreBackup}
        onResetAll={handleResetAll}
        onClose={() => setIsBackupOpen(false)}
      />
    </div>
  );
}
