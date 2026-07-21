const LEETCODE_API_BASE =
  (import.meta.env.VITE_LEETCODE_API_BASE as string | undefined)?.trim() ||
  (import.meta.env.VITE_API_BASE as string | undefined)?.trim() ||
  'https://alfa-leetcode-api.onrender.com';

const SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vRODNSL2sl7UCvtQMOx4W_34n-dxOmCRDEsMUK_2qz22qGJbZF5kFoZH6x3_6bwP8faWQctfX3-zw3E/pub?output=csv';

export interface SheetProblem {
  id: string;
  slug: string;
  title: string;
  difficulty: string;
  topics: string;
  solution: string;
}

export interface ProblemDetails {
  questionId?: string;
  questionTitle: string;
  difficulty: string;
  question: string;
  titleSlug: string;
  content?: string;
  exampleTestcases?: string;
  codeSnippets?: Array<{ lang: string; langSlug: string; code: string }>;
}

const cache = new Map<string, unknown>();

function parseCSVRecords(csvText: string): string[][] {
  const records: string[][] = [];
  let index = 0;

  while (index < csvText.length) {
    const fields: string[] = [];

    while (index < csvText.length) {
      if (csvText[index] === '"') {
        index++;
        let value = '';

        while (index < csvText.length) {
          if (csvText[index] === '"') {
            if (csvText[index + 1] === '"') {
              value += '"';
              index += 2;
            } else {
              index++;
              break;
            }
          } else {
            value += csvText[index];
            index++;
          }
        }

        fields.push(value);
      } else {
        let value = '';

        while (
          index < csvText.length &&
          csvText[index] !== ',' &&
          csvText[index] !== '\n' &&
          csvText[index] !== '\r'
        ) {
          value += csvText[index];
          index++;
        }

        fields.push(value);
      }

      if (csvText[index] === ',') {
        index++;
      } else {
        if (csvText[index] === '\r') {
          index++;
        }

        if (csvText[index] === '\n') {
          index++;
        }

        break;
      }
    }

    records.push(fields);
  }

  return records;
}

export class LeetCodeService {
  static async fetchSheetData(): Promise<SheetProblem[]> {
    const cached = cache.get('sheet-data');
    if (cached) {
      return cached as SheetProblem[];
    }

    const response = await fetch(SHEET_CSV_URL);
    if (!response.ok) {
      throw new Error(`Sheet fetch failed: HTTP ${response.status}`);
    }

    const csvText = await response.text();
    const records = parseCSVRecords(csvText);
    const problems: SheetProblem[] = [];

    for (const fields of records) {
      if (fields.length < 7) {
        continue;
      }

      const idField = fields[0]?.trim();
      if (!/^\d+$/.test(idField)) {
        continue;
      }

      const title = fields[1]?.trim() || '';
      const topics = fields[5]?.trim() || '';
      const difficulty = fields[6]?.trim() || '';
      const solution = fields.length > 15 ? (fields[15]?.trim() || '') : '';

      if (!title) {
        continue;
      }

      if (difficulty !== 'Easy' && difficulty !== 'Medium' && difficulty !== 'Hard') {
        continue;
      }

      problems.push({
        id: idField,
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        difficulty,
        topics,
        solution,
      });
    }

    if (problems.length === 0) {
      throw new Error('No problems parsed from CSV.');
    }

    cache.set('sheet-data', problems);
    return problems;
  }

  static async fetchDailySlug(): Promise<string> {
    const response = await fetch(`${LEETCODE_API_BASE}/daily`);
    if (!response.ok) {
      throw new Error('Failed to fetch daily problem');
    }

    const data = await response.json();
    return data.titleSlug || (data.link?.match(/problems\/([^/]+)/)?.[1] as string | undefined) || 'two-sum';
  }

  static async fetchProblem(slug: string): Promise<ProblemDetails> {
    const cacheKey = `problem-${slug}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached as ProblemDetails;
    }

    const response = await fetch(`${LEETCODE_API_BASE}/select?titleSlug=${slug}`);
    if (response.status === 429) {
      throw new Error('API rate limit reached. Please wait a minute and try again.');
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch problem: ${response.statusText}`);
    }

    const data = await response.json();
    const mapped: ProblemDetails = {
      questionId: data.questionId || data.id || '',
      questionTitle: data.title || data.questionTitle || 'Problem',
      difficulty: data.difficulty || 'Easy',
      question: data.content || data.question || '',
      content: data.content || '',
      titleSlug: slug,
      exampleTestcases: data.exampleTestcases || '',
      codeSnippets: data.codeSnippets || [],
    };

    cache.set(cacheKey, mapped);
    return mapped;
  }

  static async fetchSolution(slug: string, isRetry = false): Promise<string> {
    const cacheKey = `solution-${slug}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached as string;
    }

    const response = await fetch(`${LEETCODE_API_BASE}/select?titleSlug=${slug}`);
    if (response.status === 429) {
      if (!isRetry) {
        await new Promise((resolve) => window.setTimeout(resolve, 2000));
        return this.fetchSolution(slug, true);
      }

      throw new Error('API rate limit reached. Please wait a minute.');
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch solution: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.solution?.content || '';

    if (!content) {
      const javaSnippet = data.codeSnippets?.find(
        (snippet: { langSlug?: string; code?: string }) => snippet.langSlug === 'java',
      );

      if (javaSnippet?.code) {
        cache.set(cacheKey, javaSnippet.code);
        return javaSnippet.code;
      }

      throw new Error('Solution content was empty.');
    }

    cache.set(cacheKey, content);
    return content;
  }

  static clearCache() {
    cache.clear();
  }
}
