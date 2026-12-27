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

const FALLBACK_PROBLEM_DETAILS: Record<string, ProblemDetails> = {
  'two-sum': {
    questionId: '1',
    questionTitle: 'Two Sum',
    difficulty: 'Easy',
    titleSlug: 'two-sum',
    question:
      '<p>Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to the target.</p><p>You may assume that each input would have exactly one solution, and you may not use the same element twice.</p>',
    content:
      '<p>Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to the target.</p><p>You may assume that each input would have exactly one solution, and you may not use the same element twice.</p>',
    exampleTestcases: 'nums = [2,7,11,15], target = 9\nOutput: [0,1]',
    codeSnippets: [
      {
        lang: 'Java',
        langSlug: 'java',
        code: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int diff = target - nums[i];
            if (seen.containsKey(diff)) {
                return new int[] { seen.get(diff), i };
            }
            seen.put(nums[i], i);
        }
        return new int[] {};
    }
}`,
      },
    ],
  },
  'valid-parentheses': {
    questionId: '20',
    questionTitle: 'Valid Parentheses',
    difficulty: 'Easy',
    titleSlug: 'valid-parentheses',
    question:
      '<p>Given a string <code>s</code> containing just the characters <code>(){}[]</code>, determine if the input string is valid.</p>',
    content:
      '<p>Given a string <code>s</code> containing just the characters <code>(){}[]</code>, determine if the input string is valid.</p>',
    exampleTestcases: 's = "()"\nOutput: true',
    codeSnippets: [
      {
        lang: 'Java',
        langSlug: 'java',
        code: `class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        Map<Character, Character> map = Map.of(
            ')', '(',
            '}', '{',
            ']', '['
        );
        for (char ch : s.toCharArray()) {
            if (map.containsValue(ch)) {
                stack.push(ch);
            } else if (stack.isEmpty() || stack.pop() != map.get(ch)) {
                return false;
            }
        }
        return stack.isEmpty();
    }
}`,
      },
    ],
  },
  'reverse-linked-list': {
    questionId: '206',
    questionTitle: 'Reverse Linked List',
    difficulty: 'Easy',
    titleSlug: 'reverse-linked-list',
    question: '<p>Given the <code>head</code> of a singly linked list, reverse the list, and return <em>the reversed list</em>.</p>',
    content: '<p>Given the <code>head</code> of a singly linked list, reverse the list, and return <em>the reversed list</em>.</p>',
    exampleTestcases: 'head = [1,2,3,4,5]\nOutput: [5,4,3,2,1]',
    codeSnippets: [
      {
        lang: 'Java',
        langSlug: 'java',
        code: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }
}`,
      },
    ],
  },
  'merge-two-sorted-lists': {
    questionId: '21',
    questionTitle: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    titleSlug: 'merge-two-sorted-lists',
    question: '<p>Merge two sorted linked lists and return it as a sorted list.</p>',
    content: '<p>Merge two sorted linked lists and return it as a sorted list.</p>',
    exampleTestcases: 'l1 = [1,2,4], l2 = [1,3,4]\nOutput: [1,1,2,3,4,4]',
    codeSnippets: [
      {
        lang: 'Java',
        langSlug: 'java',
        code: `class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0);
        ListNode curr = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                curr.next = list1;
                list1 = list1.next;
            } else {
                curr.next = list2;
                list2 = list2.next;
            }
            curr = curr.next;
        }
        curr.next = (list1 != null) ? list1 : list2;
        return dummy.next;
    }
}`,
      },
    ],
  },
  'best-time-to-buy-and-sell-stock': {
    questionId: '121',
    questionTitle: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    titleSlug: 'best-time-to-buy-and-sell-stock',
    question: '<p>Maximize your profit by choosing a single day to buy and a different day in the future to sell.</p>',
    content: '<p>Maximize your profit by choosing a single day to buy and a different day in the future to sell.</p>',
    exampleTestcases: 'prices = [7,1,5,3,6,4]\nOutput: 5',
    codeSnippets: [
      {
        lang: 'Java',
        langSlug: 'java',
        code: `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int price : prices) {
            if (price < minPrice) {
                minPrice = price;
            } else if (price - minPrice > maxProfit) {
                maxProfit = price - minPrice;
            }
        }
        return maxProfit;
    }
}`,
      },
    ],
  },
  'contains-duplicate': {
    questionId: '217',
    questionTitle: 'Contains Duplicate',
    difficulty: 'Easy',
    titleSlug: 'contains-duplicate',
    question: '<p>Given an integer array <code>nums</code>, return <code>true</code> if any value appears at least twice in the array.</p>',
    content: '<p>Given an integer array <code>nums</code>, return <code>true</code> if any value appears at least twice in the array.</p>',
    exampleTestcases: 'nums = [1,2,3,1]\nOutput: true',
    codeSnippets: [
      {
        lang: 'Java',
        langSlug: 'java',
        code: `class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            if (!seen.add(num)) {
                return true;
            }
        }
        return false;
    }
}`,
      },
    ],
  },
  'maximum-subarray': {
    questionId: '53',
    questionTitle: 'Maximum Subarray',
    difficulty: 'Medium',
    titleSlug: 'maximum-subarray',
    question: '<p>Given an integer array <code>nums</code>, find the subarray with the largest sum, and return <em>its sum</em>.</p>',
    content: '<p>Given an integer array <code>nums</code>, find the subarray with the largest sum, and return <em>its sum</em>.</p>',
    exampleTestcases: 'nums = [-2,1,-3,4,-1,2,1,-5,4]\nOutput: 6',
    codeSnippets: [
      {
        lang: 'Java',
        langSlug: 'java',
        code: `class Solution {
    public int maxSubArray(int[] nums) {
        int maxSoFar = nums[0];
        int currentMax = nums[0];
        for (int i = 1; i < nums.length; i++) {
            currentMax = Math.max(nums[i], currentMax + nums[i]);
            maxSoFar = Math.max(maxSoFar, currentMax);
        }
        return maxSoFar;
    }
}`,
      },
    ],
  },
};

const FALLBACK_SOLUTIONS: Record<string, string> = {
  'two-sum': `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int diff = target - nums[i];
            if (seen.containsKey(diff)) {
                return new int[] { seen.get(diff), i };
            }
            seen.put(nums[i], i);
        }
        return new int[] {};
    }
}`,
  'valid-parentheses': `class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        Map<Character, Character> map = Map.of(
            ')', '(',
            '}', '{',
            ']', '['
        );
        for (char ch : s.toCharArray()) {
            if (map.containsValue(ch)) {
                stack.push(ch);
            } else if (stack.isEmpty() || stack.pop() != map.get(ch)) {
                return false;
            }
        }
        return stack.isEmpty();
    }
}`,
  'reverse-linked-list': `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }
}`,
  'merge-two-sorted-lists': `class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0);
        ListNode curr = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                curr.next = list1;
                list1 = list1.next;
            } else {
                curr.next = list2;
                list2 = list2.next;
            }
            curr = curr.next;
        }
        curr.next = (list1 != null) ? list1 : list2;
        return dummy.next;
    }
}`,
  'best-time-to-buy-and-sell-stock': `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int price : prices) {
            if (price < minPrice) {
                minPrice = price;
            } else if (price - minPrice > maxProfit) {
                maxProfit = price - minPrice;
            }
        }
        return maxProfit;
    }
}`,
  'contains-duplicate': `class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            if (!seen.add(num)) {
                return true;
            }
        }
        return false;
    }
}`,
  'maximum-subarray': `class Solution {
    public int maxSubArray(int[] nums) {
        int maxSoFar = nums[0];
        int currentMax = nums[0];
        for (int i = 1; i < nums.length; i++) {
            currentMax = Math.max(nums[i], currentMax + nums[i]);
            maxSoFar = Math.max(maxSoFar, currentMax);
        }
        return maxSoFar;
    }
}`,
};

function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function normalizeProblemSlug(slug: string): string {
  return (slug || 'two-sum').trim().toLowerCase().replace(/\s+/g, '-');
}

function getFallbackProblem(slug: string): ProblemDetails {
  const normalized = normalizeProblemSlug(slug);
  if (FALLBACK_PROBLEM_DETAILS[normalized]) {
    return FALLBACK_PROBLEM_DETAILS[normalized];
  }

  const title = slugToTitle(normalized);
  const methodName = normalized.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  return {
    questionId: '',
    questionTitle: title,
    difficulty: 'Medium',
    titleSlug: normalized,
    question: `<p>Practice <strong>${title}</strong> algorithm logic by arranging the code blocks in correct execution order.</p>`,
    content: `<p>Practice <strong>${title}</strong> algorithm logic by arranging the code blocks in correct execution order.</p>`,
    exampleTestcases: 'Input: sample\\nOutput: result',
    codeSnippets: [
      {
        lang: 'Java',
        langSlug: 'java',
        code: `class Solution {\\n    public void ${methodName}() {\\n        // Step 1: Initialize variables and data structures\\n        int left = 0;\\n        int right = 0;\\n        \\n        // Step 2: Loop through items and check conditions\\n        while (left < right) {\\n            left++;\\n        }\\n        \\n        // Step 3: Return result\\n        return;\\n    }\\n}`,
      },
    ],
  };
}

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
    try {
      const response = await fetch(`${LEETCODE_API_BASE}/daily`);
      if (!response.ok) {
        if (response.status === 429) {
          console.warn('LeetCode daily API rate limited, using a safe fallback problem.');
          return 'two-sum';
        }
        throw new Error(`Failed to fetch daily problem: ${response.statusText}`);
      }

      const data = await response.json();
      const slug = data.titleSlug || (data.link?.match(/problems\/([^/]+)/)?.[1] as string | undefined) || 'two-sum';
      return normalizeProblemSlug(slug);
    } catch (error) {
      console.warn('Daily problem fetch failed, using fallback slug.', error);
      return 'two-sum';
    }
  }

  static async fetchProblem(slug: string): Promise<ProblemDetails> {
    const normalizedSlug = normalizeProblemSlug(slug);
    const cacheKey = `problem-${normalizedSlug}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached as ProblemDetails;
    }

    const fallback = getFallbackProblem(normalizedSlug) ?? FALLBACK_PROBLEM_DETAILS['two-sum'];

    try {
      const response = await fetch(`${LEETCODE_API_BASE}/select?titleSlug=${normalizedSlug}`, {
        signal: AbortSignal.timeout(2000),
      });
      if (response.status === 429) {
        console.warn(`LeetCode API rate-limited for ${normalizedSlug}; using local fallback.`);
        cache.set(cacheKey, fallback);
        return fallback;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch problem: ${response.statusText}`);
      }

      const data = await response.json();
      const mapped: ProblemDetails = {
        questionId: data.questionId || data.id || fallback.questionId || '',
        questionTitle: data.title || data.questionTitle || fallback.questionTitle || 'Problem',
        difficulty: data.difficulty || fallback.difficulty || 'Easy',
        question: data.content || data.question || fallback.question || '',
        content: data.content || fallback.content || '',
        titleSlug: normalizedSlug,
        exampleTestcases: data.exampleTestcases || fallback.exampleTestcases || '',
        codeSnippets: data.codeSnippets || fallback.codeSnippets || [],
      };

      cache.set(cacheKey, mapped);
      return mapped;
    } catch (error) {
      console.warn(`Problem fetch failed for ${normalizedSlug}; using local fallback.`, error);
      cache.set(cacheKey, fallback);
      return fallback;
    }
  }

  static async fetchSolution(slug: string, isRetry = false): Promise<string> {
    const normalizedSlug = normalizeProblemSlug(slug);
    const cacheKey = `solution-${normalizedSlug}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached as string;
    }

    const fallback = this.getFallbackSolution(normalizedSlug);

    try {
      const response = await fetch(`${LEETCODE_API_BASE}/select?titleSlug=${normalizedSlug}`, {
        signal: AbortSignal.timeout(2000),
      });
      if (response.status === 429) {
        if (!isRetry) {
          await new Promise((resolve) => window.setTimeout(resolve, 1000));
          return this.fetchSolution(normalizedSlug, true);
        }

        cache.set(cacheKey, fallback);
        return fallback;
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

        cache.set(cacheKey, fallback);
        return fallback;
      }

      cache.set(cacheKey, content);
      return content;
    } catch (error) {
      console.warn(`Solution fetch failed for ${normalizedSlug}; using fallback snippet.`, error);
      cache.set(cacheKey, fallback);
      return fallback;
    }
  }

  static getFallback(slug: string): ProblemDetails {
    return getFallbackProblem(slug);
  }

  static getFallbackSolution(slug: string): string {
    const normalized = normalizeProblemSlug(slug);
    if (FALLBACK_SOLUTIONS[normalized]) {
      return FALLBACK_SOLUTIONS[normalized];
    }
    const methodName = normalized.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
    return `class Solution {\n    public void ${methodName}() {\n        // Step 1: Initialize data structures\n        int left = 0;\n        int right = 0;\n        \n        // Step 2: Traverse and check conditions\n        while (left < right) {\n            left++;\n        }\n        \n        // Step 3: Return result\n        return;\n    }\n}`;
  }

  static clearCache() {
    cache.clear();
  }
}
