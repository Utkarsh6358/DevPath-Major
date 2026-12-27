// API base URL with fallback to environment variables
const API_BASE = import.meta.env.VITE_API_BASE || 'https://alfa-leetcode-api.onrender.com';
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRODNSL2sl7UCvtQMOx4W_34n-dxOmCRDEsMUK_2qz22qGJbZF5kFoZH6x3_6bwP8faWQctfX3-zw3E/pub?output=csv';

export interface SheetProblem {
  id: string;        // Question number (e.g. "1")
  slug: string;
  title: string;
  difficulty: string;
  topics: string;
  solution: string;  // Java solution from sheet (may be empty)
}

export interface ProblemDetails {
  questionId?: string;
  questionTitle: string;
  difficulty: string;
  question: string; // HTML content
  titleSlug: string;
  content?: string; // raw HTML description
  exampleTestcases?: string;
  codeSnippets?: Array<{ lang: string; langSlug: string; code: string }>;
}

export interface SolutionResponse {
  solution?: {
    content: string; // Markdown/HTML article
  }
}

const cache = new Map<string, any>();

/**
 * Parse RFC 4180-compliant CSV text into an array of string arrays.
 * Handles quoted fields with embedded newlines, commas, and escaped quotes.
 */
function parseCSVRecords(csvText: string): string[][] {
  const records: string[][] = [];
  let i = 0;
  const len = csvText.length;

  while (i < len) {
    const fields: string[] = [];

    // Parse one record (may span multiple lines if fields are quoted)
    while (i < len) {
      if (csvText[i] === '"') {
        // Quoted field
        i++; // skip opening quote
        let value = '';
        while (i < len) {
          if (csvText[i] === '"') {
            if (i + 1 < len && csvText[i + 1] === '"') {
              // Escaped quote
              value += '"';
              i += 2;
            } else {
              // Closing quote
              i++; // skip closing quote
              break;
            }
          } else {
            value += csvText[i];
            i++;
          }
        }
        fields.push(value);
      } else {
        // Unquoted field
        let value = '';
        while (i < len && csvText[i] !== ',' && csvText[i] !== '\n' && csvText[i] !== '\r') {
          value += csvText[i];
          i++;
        }
        fields.push(value);
      }

      // After field: comma → next field, newline → end record
      if (i < len && csvText[i] === ',') {
        i++; // skip comma, continue to next field
      } else {
        // End of record
        // Skip \r\n or \n
        if (i < len && csvText[i] === '\r') i++;
        if (i < len && csvText[i] === '\n') i++;
        break;
      }
    }

    records.push(fields);
  }

  return records;
}

export class LeetCodeService {

  /**
   * Fetch problem list from Google Sheets CSV.
   * Columns: 0=ID, 1=Problem Name, 5=Topics, 6=Difficulty, 15=Java Solution
   */
  static async fetchSheetData(): Promise<SheetProblem[]> {
    if (cache.has('sheet-data')) return cache.get('sheet-data');

    const res = await fetch(SHEET_CSV_URL);
    if (!res.ok) throw new Error(`Sheet fetch failed: HTTP ${res.status}`);
    const csvText = await res.text();

    const records = parseCSVRecords(csvText);
    const problems: SheetProblem[] = [];

    // Skip first 2 header/meta rows, data starts at row with numeric ID in col 0
    for (const fields of records) {
      if (fields.length < 7) continue;

      const idField = fields[0]?.trim();
      if (!/^\d+$/.test(idField)) continue; // skip non-data rows

      const title = fields[1]?.trim() || '';
      const topics = fields[5]?.trim() || '';
      const difficulty = fields[6]?.trim() || '';
      const solution = fields.length > 15 ? (fields[15]?.trim() || '') : '';

      if (!title) continue;
      if (difficulty !== 'Easy' && difficulty !== 'Medium' && difficulty !== 'Hard') continue;

      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

      problems.push({
        id: idField,
        title,
        slug,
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

  /**
   * Fetch daily LeetCode challenge slug.
   */
  static async fetchDailySlug(): Promise<string> {
    const res = await fetch(`${API_BASE}/daily`);
    if (!res.ok) throw new Error('Failed to fetch daily problem');
    const data = await res.json();
    return data.titleSlug || (data.link?.match(/problems\/([^/]+)/)?.[1]) || 'two-sum';
  }

  static async fetchProblem(slug: string): Promise<ProblemDetails> {
    if (cache.has(`problem-${slug}`)) return cache.get(`problem-${slug}`);

    const response = await fetch(`${API_BASE}/select?titleSlug=${slug}`);
    if (response.status === 429) throw new Error("API Rate Limit Reached. Please wait a minute and try again.");
    if (!response.ok) throw new Error(`Failed to fetch problem: ${response.statusText}`);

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

    cache.set(`problem-${slug}`, mapped);
    return mapped;
  }

  static async fetchSolution(slug: string, isRetry = false): Promise<string> {
    if (cache.has(`solution-${slug}`)) return cache.get(`solution-${slug}`);

    try {
      const response = await fetch(`${API_BASE}/select?titleSlug=${slug}`);
      if (response.status === 429) {
        if (!isRetry) {
          console.warn('429 Rate Limit Hit. Waiting 2s before retry...');
          await new Promise(resolve => setTimeout(resolve, 2000));
          return this.fetchSolution(slug, true);
        }
        throw new Error("API Rate Limit Reached. Please wait a minute.");
      }
      if (!response.ok) throw new Error(`Failed to fetch solution: ${response.statusText}`);

      const data = await response.json();
      const content = data.solution?.content || '';

      if (!content) {
        // Check codeSnippets fallback
        if (data.codeSnippets) {
          const javaSnippet = data.codeSnippets.find((s: any) => s.langSlug === 'java');
          if (javaSnippet) {
            cache.set(`solution-${slug}`, javaSnippet.code);
            return javaSnippet.code;
          }
        }
        throw new Error('Solution content empty, trigger codeSnippet fallback in main.ts');
      }

      cache.set(`solution-${slug}`, content);
      return content;
    } catch (e: any) {
      throw e;
    }
  }

  /**
   * Clear all cached data (for reload).
   */
  static clearCache() {
    cache.clear();
  }
}
