export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Problem {
  id: string;
  title: string;
  url: string;
  difficulty: Difficulty;
  topics: string[];
  isCustom?: boolean;
}

export interface Company {
  id: string;
  name: string;
  problems: Problem[];
  isCustom?: boolean;
}

export interface ProblemNote {
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  updatedAt: string;
}

export interface UserProgressData {
  /** Normalized problem titles marked as solved */
  solvedTitles: string[];
  /** Normalized problem titles bookmarked */
  bookmarkedTitles: string[];
  /** Personal notes keyed by normalized problem title */
  notesByTitle: Record<string, ProblemNote>;
  /** Custom problems added per company id (or new custom companies) */
  customCompanies: Company[];
  /** Custom problems appended to built-in companies, keyed by company id */
  customProblemsByCompany: Record<string, Problem[]>;
}

export type SortField = 'status' | 'title' | 'difficulty' | 'default';
export type SortDirection = 'asc' | 'desc';
export type StatusFilter = 'All' | 'Solved' | 'Unsolved' | 'Bookmarked';
export type DifficultyFilter = 'All' | Difficulty;
