import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { normalizeProblemTitle } from '../data/companiesData';
import { Company } from '../types';

interface CompanySidebarProps {
  companies: Company[];
  activeCompanyId: string;
  solvedSet: Set<string>;
  isMobileOpen: boolean;
  onSelectCompany: (companyId: string) => void;
  onCloseMobile: () => void;
  onOpenImport: () => void;
}

export const CompanySidebar: React.FC<CompanySidebarProps> = ({
  companies,
  activeCompanyId,
  solvedSet,
  isMobileOpen,
  onSelectCompany,
  onCloseMobile,
  onOpenImport,
}) => {
  const [companyQuery, setCompanyQuery] = useState('');

  const filteredCompanies = useMemo(() => {
    const q = companyQuery.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter((c) => c.name.toLowerCase().includes(q));
  }, [companies, companyQuery]);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#1C1F24]">
      <div className="border-b border-slate-200 p-3.5 dark:border-[#2C313A]">
        <div className="mb-2 flex items-center justify-between lg:hidden">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Companies ({companies.length})
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#262B32] dark:hover:text-slate-200"
            aria-label="Close company sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={companyQuery}
            onChange={(e) => setCompanyQuery(e.target.value)}
            placeholder="Search companies..."
            aria-label="Search companies"
            className="w-full rounded-lg border border-slate-200 bg-[#F4F6F8] py-2 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2F8D46] focus:bg-white focus:outline-none dark:border-[#2C313A] dark:bg-[#121417] dark:text-slate-100 dark:focus:border-[#3DB55B]"
          />
          {companyQuery && (
            <button
              type="button"
              onClick={() => setCompanyQuery('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear company search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2" aria-label="Company Problem Lists">
        {filteredCompanies.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No companies match &ldquo;{companyQuery}&rdquo;
          </div>
        ) : (
          <ul className="space-y-0.5">
            {filteredCompanies.map((company) => {
              const total = company.problems.length;
              const solved = company.problems.reduce(
                (acc, p) => (solvedSet.has(normalizeProblemTitle(p.title)) ? acc + 1 : acc),
                0
              );
              const isActive = company.id === activeCompanyId;
              const isComplete = total > 0 && solved === total;

              return (
                <li key={company.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCompany(company.id);
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      isActive
                        ? 'bg-[#2F8D46]/10 font-semibold text-[#2F8D46] dark:bg-[#2F8D46]/20 dark:text-[#46C263]'
                        : 'font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#252930]'
                    }`}
                  >
                    <span className="truncate">{company.name}</span>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                        isComplete
                          ? 'bg-[#2F8D46] text-white'
                          : isActive
                            ? 'bg-[#2F8D46]/15 text-[#2F8D46] dark:bg-[#2F8D46]/30 dark:text-[#46C263]'
                            : 'bg-slate-100 text-slate-600 dark:bg-[#121417] dark:text-slate-400'
                      }`}
                    >
                      {solved}/{total}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-[#2C313A]">
        <button
          type="button"
          onClick={() => {
            onOpenImport();
            onCloseMobile();
          }}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#2F8D46]/40 bg-[#2F8D46]/5 px-3 py-2.5 text-xs font-semibold text-[#2F8D46] transition-colors hover:bg-[#2F8D46] hover:text-white dark:border-[#3DB55B]/40 dark:bg-[#2F8D46]/10 dark:text-[#46C263] dark:hover:bg-[#2F8D46] dark:hover:text-white whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Import / Add Problems
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-[268px] shrink-0 border-r border-slate-200 lg:block dark:border-[#2C313A]">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)]">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 shadow-xl dark:border-[#2C313A]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
