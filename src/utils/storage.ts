import { buildGfgSearchUrl, normalizeProblemTitle } from '../data/companiesData';
import { Company, Difficulty, Problem, UserProgressData } from '../types';

const PROGRESS_KEY = 'gfg_practice_progress_v1';
const THEME_KEY = 'gfg_practice_theme_v1';
const SELECTED_COMPANY_KEY = 'gfg_practice_selected_company_v1';

export const EMPTY_PROGRESS: UserProgressData = {
  solvedTitles: [],
  bookmarkedTitles: [],
  notesByTitle: {},
  customCompanies: [],
  customProblemsByCompany: {},
};

export function loadProgress(): UserProgressData {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgressData>;
    return {
      solvedTitles: Array.isArray(parsed.solvedTitles) ? parsed.solvedTitles : [],
      bookmarkedTitles: Array.isArray(parsed.bookmarkedTitles) ? parsed.bookmarkedTitles : [],
      notesByTitle:
        parsed.notesByTitle && typeof parsed.notesByTitle === 'object' ? parsed.notesByTitle : {},
      customCompanies: Array.isArray(parsed.customCompanies) ? parsed.customCompanies : [],
      customProblemsByCompany:
        parsed.customProblemsByCompany && typeof parsed.customProblemsByCompany === 'object'
          ? parsed.customProblemsByCompany
          : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(data: UserProgressData): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadSelectedCompanyId(): string | null {
  try {
    return localStorage.getItem(SELECTED_COMPANY_KEY);
  } catch {
    return null;
  }
}

export function saveSelectedCompanyId(companyId: string): void {
  try {
    localStorage.setItem(SELECTED_COMPANY_KEY, companyId);
  } catch {
    // Ignore
  }
}

export function mergeCompanies(
  baseCompanies: Company[],
  customCompanies: Company[],
  customProblemsByCompany: Record<string, Problem[]>
): Company[] {
  const mergedBase = baseCompanies.map((company) => {
    const extra = customProblemsByCompany[company.id] ?? [];
    if (extra.length === 0) return company;
    const existingSet = new Set(company.problems.map((p) => normalizeProblemTitle(p.title)));
    const uniqueExtra = extra.filter((p) => !existingSet.has(normalizeProblemTitle(p.title)));
    return {
      ...company,
      problems: [...company.problems, ...uniqueExtra],
    };
  });

  const mergedCustom = customCompanies.map((company) => {
    const extra = customProblemsByCompany[company.id] ?? [];
    if (extra.length === 0) return company;
    const existingSet = new Set(company.problems.map((p) => normalizeProblemTitle(p.title)));
    const uniqueExtra = extra.filter((p) => !existingSet.has(normalizeProblemTitle(p.title)));
    return {
      ...company,
      problems: [...company.problems, ...uniqueExtra],
    };
  });

  return [...mergedBase, ...mergedCustom];
}

export function normalizeDifficulty(input?: string): Difficulty {
  const val = (input ?? '').trim().toLowerCase();
  if (val === 'hard') return 'Hard';
  if (val === 'medium' || val === 'med') return 'Medium';
  return 'Easy';
}

export function slugifyCompanyId(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export interface ParsedImportEntry {
  companyName: string;
  problem: Problem;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseTopics(raw?: string | string[]): string[] {
  if (Array.isArray(raw)) {
    const cleaned = raw.map((t) => String(t).trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : ['Arrays'];
  }
  if (!raw || !raw.trim()) return ['Arrays'];
  const parts = raw
    .split(/[;|/]/)
    .map((t) => t.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : ['Arrays'];
}

export function parseImportEntries(
  rawText: string,
  defaultCompanyName: string
): { entries: ParsedImportEntry[]; error?: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { entries: [], error: 'Paste JSON, CSV, or problem titles to import.' };
  }

  // Try JSON first if it starts with [ or {
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const entries: ParsedImportEntry[] = [];
      const ts = Date.now();

      const addItem = (item: Record<string, unknown>, fallbackCompany: string, idx: number) => {
        const title = String(item.title ?? item.name ?? item.problem ?? '').trim();
        if (!title) return;
        const companyName = String(item.company ?? fallbackCompany).trim() || defaultCompanyName;
        const difficulty = normalizeDifficulty(String(item.difficulty ?? 'Easy'));
        const topics = parseTopics(
          Array.isArray(item.topics)
            ? (item.topics as string[])
            : typeof item.topics === 'string'
              ? item.topics
              : typeof item.topic === 'string'
                ? item.topic
                : undefined
        );
        const rawUrl = String(item.url ?? item.link ?? '').trim();
        const url = rawUrl.startsWith('http') ? rawUrl : buildGfgSearchUrl(title);
        entries.push({
          companyName,
          problem: {
            id: `custom-${ts}-${idx}`,
            title,
            url,
            difficulty,
            topics,
            isCustom: true,
          },
        });
      };

      if (Array.isArray(parsed)) {
        parsed.forEach((item, idx) => {
          if (item && typeof item === 'object') {
            const obj = item as Record<string, unknown>;
            if (Array.isArray(obj.problems) && typeof obj.name === 'string') {
              obj.problems.forEach((p, pIdx) => {
                if (p && typeof p === 'object') {
                  addItem(p as Record<string, unknown>, obj.name as string, idx * 1000 + pIdx);
                }
              });
            } else {
              addItem(obj, defaultCompanyName, idx);
            }
          } else if (typeof item === 'string' && item.trim()) {
            const title = item.trim();
            entries.push({
              companyName: defaultCompanyName,
              problem: {
                id: `custom-${ts}-${idx}`,
                title,
                url: buildGfgSearchUrl(title),
                difficulty: 'Easy',
                topics: ['Arrays'],
                isCustom: true,
              },
            });
          }
        });
      } else if (parsed && typeof parsed === 'object') {
        const obj = parsed as Record<string, unknown>;
        if (Array.isArray(obj.problems)) {
          const cName =
            typeof obj.company === 'string'
              ? obj.company
              : typeof obj.name === 'string'
                ? obj.name
                : defaultCompanyName;
          obj.problems.forEach((p, idx) => {
            if (p && typeof p === 'object') {
              addItem(p as Record<string, unknown>, cName, idx);
            }
          });
        } else {
          addItem(obj, defaultCompanyName, 0);
        }
      }

      if (entries.length === 0) {
        return { entries: [], error: 'JSON parsed, but no valid problem titles were found.' };
      }
      return { entries };
    } catch {
      return { entries: [], error: 'Invalid JSON syntax. Please check brackets and quotes.' };
    }
  }

  // Parse CSV or line-by-line format
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { entries: [], error: 'No lines found to import.' };
  }

  const firstCols = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.includes('title') ||
    firstCols.includes('problem') ||
    firstCols.includes('difficulty') ||
    firstCols.includes('topics');

  const headerMap: Record<string, number> = {};
  if (hasHeader) {
    firstCols.forEach((col, i) => {
      headerMap[col] = i;
    });
  }

  const startIdx = hasHeader ? 1 : 0;
  const entries: ParsedImportEntry[] = [];
  const ts = Date.now();

  for (let i = startIdx; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length === 0 || !cols[0]) continue;

    let title = '';
    let difficultyRaw = 'Easy';
    let topicsRaw = 'Arrays';
    let urlRaw = '';
    let companyName = defaultCompanyName;

    if (hasHeader) {
      const titleIdx = headerMap['title'] ?? headerMap['problem'] ?? headerMap['name'] ?? 0;
      title = cols[titleIdx] ?? '';
      if (headerMap['difficulty'] !== undefined) difficultyRaw = cols[headerMap['difficulty']] ?? '';
      if (headerMap['topics'] !== undefined) topicsRaw = cols[headerMap['topics']] ?? '';
      else if (headerMap['topic'] !== undefined) topicsRaw = cols[headerMap['topic']] ?? '';
      if (headerMap['url'] !== undefined) urlRaw = cols[headerMap['url']] ?? '';
      else if (headerMap['link'] !== undefined) urlRaw = cols[headerMap['link']] ?? '';
      if (headerMap['company'] !== undefined && cols[headerMap['company']]) {
        companyName = cols[headerMap['company']];
      }
    } else {
      // Positional: title, difficulty, topics, url, company
      title = cols[0] ?? '';
      difficultyRaw = cols[1] ?? 'Easy';
      topicsRaw = cols[2] ?? 'Arrays';
      urlRaw = cols[3] ?? '';
      if (cols[4]) companyName = cols[4];
    }

    title = title.trim();
    if (!title) continue;

    entries.push({
      companyName: companyName.trim() || defaultCompanyName,
      problem: {
        id: `custom-${ts}-${i}`,
        title,
        url: urlRaw.startsWith('http') ? urlRaw : buildGfgSearchUrl(title),
        difficulty: normalizeDifficulty(difficultyRaw),
        topics: parseTopics(topicsRaw),
        isCustom: true,
      },
    });
  }

  if (entries.length === 0) {
    return { entries: [], error: 'No valid problems found in the input.' };
  }

  return { entries };
}

export function validateBackupPayload(raw: unknown): UserProgressData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.solvedTitles) && !Array.isArray(obj.bookmarkedTitles) && typeof obj.notesByTitle !== 'object') {
    return null;
  }
  return {
    solvedTitles: Array.isArray(obj.solvedTitles)
      ? obj.solvedTitles.filter((x): x is string => typeof x === 'string')
      : [],
    bookmarkedTitles: Array.isArray(obj.bookmarkedTitles)
      ? obj.bookmarkedTitles.filter((x): x is string => typeof x === 'string')
      : [],
    notesByTitle:
      obj.notesByTitle && typeof obj.notesByTitle === 'object'
        ? (obj.notesByTitle as UserProgressData['notesByTitle'])
        : {},
    customCompanies: Array.isArray(obj.customCompanies) ? (obj.customCompanies as Company[]) : [],
    customProblemsByCompany:
      obj.customProblemsByCompany && typeof obj.customProblemsByCompany === 'object'
        ? (obj.customProblemsByCompany as Record<string, Problem[]>)
        : {},
  };
}
