import Sortable from 'sortablejs';
import triggerConfetti from './confetti';
import { LeetCodeService, type ProblemDetails, type SheetProblem } from './leetcode';
import { CodeParser, type CodeBlock } from './parser';

export type DsaGameEventType = 'problem_loaded' | 'order_checked' | 'test_run' | 'problem_solved';

export interface DsaGameEvent {
  type: DsaGameEventType;
  slug: string;
  title: string;
  difficulty: string;
  accuracy: number;
  placedBlocks: number;
  totalBlocks: number;
  durationSeconds: number;
}

export interface DsaGameOptions {
  onAnalyticsEvent?: (event: DsaGameEvent) => void;
}

const FALLBACK_PROBLEMS: SheetProblem[] = [
  {
    id: '1',
    slug: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    topics: 'Array, Hash Table',
    solution: '',
  },
  {
    id: '206',
    slug: 'reverse-linked-list',
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    topics: 'Linked List',
    solution: '',
  },
  {
    id: '20',
    slug: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topics: 'Stack',
    solution: '',
  },
  {
    id: '21',
    slug: 'merge-two-sorted-lists',
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    topics: 'Linked List',
    solution: '',
  },
  {
    id: '121',
    slug: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    topics: 'Array',
    solution: '',
  },
];

export default class DsaGame {
  private root: HTMLElement;
  private options: DsaGameOptions;
  private disposed = false;

  private problemPanel!: HTMLElement;
  private codingList!: HTMLUListElement;
  private scrambleList!: HTMLUListElement;
  private codingEmptyState!: HTMLElement;
  private scoreDisplay!: HTMLElement;
  private percentageValue!: HTMLElement;
  private testFeedback!: HTMLElement;
  private searchInput!: HTMLInputElement;
  private searchResults!: HTMLElement;
  private searchBtn!: HTMLButtonElement;
  private dailyBtn!: HTMLButtonElement;
  private suggestionChips!: HTMLElement;
  private sheetStatus!: HTMLElement;
  private reloadSheetBtn!: HTMLButtonElement;
  private checkOrderBtn!: HTMLButtonElement;
  private runTestBtn!: HTMLButtonElement;
  private shuffleBtn!: HTMLButtonElement;
  private resetBtn!: HTMLButtonElement;
  private modalOverlay!: HTMLElement;
  private finalScore!: HTMLElement;
  private modalClose!: HTMLButtonElement;

  private problemList: SheetProblem[] = [];
  private currentBlocks: CodeBlock[] = [];
  private correctOrderIds: string[] = [];
  private currentSlug = '';
  private currentTitle = '';
  private currentDifficulty = 'Easy';
  private problemStartedAt = Date.now();
  private scrambleSortable: Sortable | null = null;
  private codingSortable: Sortable | null = null;
  private searchTimeout: number | null = null;
  private documentClickHandler: (event: MouseEvent) => void;

  constructor(root: HTMLElement, options: DsaGameOptions = {}) {
    this.root = root;
    this.options = options;
    this.documentClickHandler = (event) => {
      if (!this.searchInput || !this.searchResults) {
        return;
      }

      const target = event.target as Node;
      if (!this.searchInput.contains(target) && !this.searchResults.contains(target)) {
        this.searchResults.style.display = 'none';
      }
    };

    this.renderShell();
    this.cacheDom();
    void this.init();
  }

  destroy() {
    this.disposed = true;

    if (this.searchTimeout !== null) {
      window.clearTimeout(this.searchTimeout);
      this.searchTimeout = null;
    }

    document.removeEventListener('click', this.documentClickHandler);
    this.scrambleSortable?.destroy();
    this.codingSortable?.destroy();
  }

  private renderShell() {
    this.root.innerHTML = `
      <div class="game-container">
        <h1 class="game-header">
          <span class="header-icon"><i class="fas fa-code"></i></span>
          DSA BLOCKS
          <span class="api-badge"><i class="fas fa-robot"></i> Auto-generated blocks</span>
        </h1>

        <div class="search-section game-search-section">
          <div class="search-bar-row">
            <div class="search-wrapper">
              <input
                type="text"
                id="searchInput"
                placeholder="Search by problem name or question ID..."
                autocomplete="off"
              />
              <div class="search-results" id="searchResults"></div>
            </div>
            <button class="btn" id="searchBtn" type="button">
              <i class="fas fa-search"></i>
              Search
            </button>
            <button class="btn" id="dailyBtn" type="button">
              <i class="fas fa-calendar-day"></i>
              Daily
            </button>
          </div>

          <div class="suggestions-row">
            <div id="suggestionChips" class="suggestion-chip-row"></div>
            <div class="sheet-status" id="sheetStatus">
              <span class="spinner"></span>
              Loading sheet...
            </div>
            <button class="btn btn-small" id="reloadSheetBtn" type="button">
              <i class="fas fa-rotate"></i>
              Reload
            </button>
          </div>
        </div>

        <div class="two-columns game-layout">
          <div class="problem-card game-problem-card" id="problemPanel">
            <div class="loading-indicator">
              <span class="spinner"></span>
              Loading problem...
            </div>
          </div>

          <div class="puzzle-panel game-puzzle-panel">
            <div class="panel-header">
              <h2>
                <i class="fas fa-puzzle-piece"></i>
                Code blocks
              </h2>
              <div class="score-badge" id="scoreDisplay">0/0 placed | 0%</div>
            </div>

            <div class="coding-area">
              <div class="zone-label">
                <i class="fas fa-file-code"></i>
                Coding Area - drop blocks here in order
              </div>
              <ul class="block-list" id="codingList"></ul>
              <div class="empty-state" id="codingEmptyState">
                <i class="fas fa-arrow-up fa-2x"></i>
                <p>Drag code blocks here from the scramble box below</p>
              </div>
            </div>

            <div class="scramble-box">
              <div class="zone-label">
                <i class="fas fa-shuffle"></i>
                Scramble Box - scrambled blocks
              </div>
              <ul class="block-list" id="scrambleList"></ul>
            </div>

            <div class="action-bar">
              <button class="btn" id="checkOrderBtn" type="button">
                <i class="fas fa-check-double"></i>
                Check order
              </button>
              <button class="btn btn-success" id="runTestBtn" type="button">
                <i class="fas fa-play"></i>
                Run test
              </button>
              <button class="btn btn-warning" id="shuffleBtn" type="button">
                <i class="fas fa-shuffle"></i>
                Shuffle
              </button>
              <button class="btn" id="resetBtn" type="button">
                <i class="fas fa-rotate-left"></i>
                Reset
              </button>
            </div>

            <div class="result-area">
              <div>
                <span class="result-label">
                  <i class="fas fa-chart-line"></i>
                  Accuracy
                </span>
                <div class="percentage" id="percentageValue">0%</div>
              </div>
              <div class="test-feedback" id="testFeedback">
                <i class="far fa-circle"></i>
                Arrange and test
              </div>
            </div>

            <div class="footer-note">
              <i class="fas fa-arrows-up-down-left-right"></i>
              Drag to reorder | Blocks auto-split from the Java solution
            </div>
          </div>
        </div>

        <div class="modal-overlay" id="modalOverlay">
          <div class="modal-content">
            <div class="modal-emoji"><i class="fas fa-trophy"></i></div>
            <h2>Build Succeeded!</h2>
            <div class="modal-sub">REORDER_RESULT: PASS(1.0)</div>
            <div class="modal-score-box">
              <div class="label">Accuracy</div>
              <div class="score" id="finalScore">100%</div>
            </div>
            <button class="btn-next" id="modalClose" type="button">Next Problem</button>
          </div>
        </div>
      </div>
    `;
  }

  private cacheDom() {
    this.problemPanel = this.query('#problemPanel');
    this.codingList = this.query('#codingList');
    this.scrambleList = this.query('#scrambleList');
    this.codingEmptyState = this.query('#codingEmptyState');
    this.scoreDisplay = this.query('#scoreDisplay');
    this.percentageValue = this.query('#percentageValue');
    this.testFeedback = this.query('#testFeedback');
    this.searchInput = this.query('#searchInput');
    this.searchResults = this.query('#searchResults');
    this.searchBtn = this.query('#searchBtn');
    this.dailyBtn = this.query('#dailyBtn');
    this.suggestionChips = this.query('#suggestionChips');
    this.sheetStatus = this.query('#sheetStatus');
    this.reloadSheetBtn = this.query('#reloadSheetBtn');
    this.checkOrderBtn = this.query('#checkOrderBtn');
    this.runTestBtn = this.query('#runTestBtn');
    this.shuffleBtn = this.query('#shuffleBtn');
    this.resetBtn = this.query('#resetBtn');
    this.modalOverlay = this.query('#modalOverlay');
    this.finalScore = this.query('#finalScore');
    this.modalClose = this.query('#modalClose');
  }

  private query<T extends HTMLElement>(selector: string): T {
    const node = this.root.querySelector<T>(selector);
    if (!node) {
      throw new Error(`Missing DSA game element: ${selector}`);
    }

    return node;
  }

  private async init() {
    this.attachEvents();
    await this.fetchSheetData();

    if (this.disposed) {
      return;
    }

    const firstSlug = this.problemList.length ? this.problemList[0].slug : 'two-sum';
    void this.loadProblem(firstSlug);
  }

  private async fetchSheetData() {
    try {
      this.sheetStatus.innerHTML = '<span class="spinner"></span> Loading sheet...';
      this.problemList = await LeetCodeService.fetchSheetData();
      if (this.disposed) {
        return;
      }

      this.sheetStatus.innerHTML = `<i class="fas fa-check-circle status-icon success-icon"></i> Loaded ${this.problemList.length} problems`;
      this.renderSuggestionChips();
    } catch (error) {
      console.warn('Sheet fetch failed, using fallback list', error);
      this.problemList = [...FALLBACK_PROBLEMS];
      if (this.disposed) {
        return;
      }

      this.sheetStatus.innerHTML =
        '<i class="fas fa-exclamation-triangle status-icon warning-icon"></i> Using fallback list';
      this.renderSuggestionChips();
    }
  }

  private renderSuggestionChips() {
    this.suggestionChips.innerHTML = this.problemList
      .slice(0, 6)
      .map(
        (problem) => `
          <button class="suggestion-chip" type="button" data-slug="${problem.slug}">
            <span class="chip-id">#${problem.id}</span>
            <i class="fas fa-code"></i>
            ${this.escapeHtml(problem.title)}
            <span class="difficulty ${problem.difficulty.toLowerCase()}">${problem.difficulty}</span>
          </button>
        `,
      )
      .join('');

    this.suggestionChips.querySelectorAll<HTMLButtonElement>('.suggestion-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const slug = chip.dataset.slug;
        if (slug) {
          void this.loadProblem(slug);
        }
      });
    });
  }

  private performLocalSearch(query: string) {
    const normalizedQuery = query.toLowerCase().trim();
    const results = this.problemList
      .filter(
        (problem) =>
          problem.title.toLowerCase().includes(normalizedQuery) ||
          problem.slug.toLowerCase().includes(normalizedQuery) ||
          problem.id === normalizedQuery ||
          problem.id.startsWith(normalizedQuery),
      )
      .slice(0, 10);

    this.displaySearchResults(results);
  }

  private displaySearchResults(problems: SheetProblem[]) {
    if (problems.length === 0) {
      this.searchResults.innerHTML = '<div class="search-item search-item--empty">No problems found</div>';
    } else {
      this.searchResults.innerHTML = problems
        .map(
          (problem) => `
            <button class="search-item" type="button" data-slug="${problem.slug}">
              <span class="problem-id">#${problem.id}</span>
              <span>${this.escapeHtml(problem.title)}</span>
              <span class="difficulty ${problem.difficulty.toLowerCase()}">${problem.difficulty}</span>
            </button>
          `,
        )
        .join('');

      this.searchResults.querySelectorAll<HTMLButtonElement>('.search-item[data-slug]').forEach((element) => {
        element.addEventListener('click', () => {
          const slug = element.dataset.slug;
          this.searchResults.style.display = 'none';
          this.searchInput.value = '';
          if (slug) {
            void this.loadProblem(slug);
          }
        });
      });
    }

    this.searchResults.style.display = 'block';
  }

  private async loadProblem(slug: string) {
    this.currentSlug = slug;
    this.problemStartedAt = Date.now();
    this.problemPanel.innerHTML =
      '<div class="loading-indicator"><span class="spinner"></span> Loading problem and code snippet...</div>';

    const sheetEntry = this.problemList.find((problem) => problem.slug === slug);

    try {
      const data = await LeetCodeService.fetchProblem(slug);
      if (this.disposed) {
        return;
      }

      this.currentTitle = data.questionTitle || sheetEntry?.title || slug;
      this.currentDifficulty = data.difficulty || sheetEntry?.difficulty || 'Easy';
      this.renderProblemPanel(data);

      let javaCode = sheetEntry?.solution?.trim() || '';
      if (!javaCode) {
        try {
          const rawSolution = await LeetCodeService.fetchSolution(slug);
          if (this.disposed) {
            return;
          }

          javaCode = CodeParser.extractJava(rawSolution);
        } catch (error) {
          console.warn('Solution fetch failed, trying code snippets', error);
        }
      }

      if (!javaCode && data.codeSnippets) {
        const javaSnippet = data.codeSnippets.find((snippet) => snippet.langSlug === 'java');
        if (javaSnippet) {
          javaCode = javaSnippet.code;
        }
      }

      if (!javaCode) {
        javaCode = '// No Java code available for this problem\nreturn null;';
      }

      const blocks = CodeParser.parseToGroupedBlocks(javaCode);
      this.currentBlocks = blocks;
      this.correctOrderIds = blocks.map((block) => block.id);

      this.renderScrambleBox(this.shuffle([...blocks]));
      this.codingList.innerHTML = '';
      this.initSortable();
      this.updateEmptyState();
      this.updateUI(this.calcPercentage());
      this.testFeedback.innerHTML =
        '<i class="far fa-hand-pointer"></i> Drag blocks from scramble box into coding area';
      this.emitAnalyticsEvent('problem_loaded', 0);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('loadProblem error:', error);
      this.problemPanel.innerHTML = `
        <div class="problem-title">Error</div>
        <div class="problem-desc">Could not load problem: ${this.escapeHtml(message)}. Loading fallback...</div>
      `;

      if (slug !== 'two-sum') {
        void this.loadProblem('two-sum');
      }
    }
  }

  private renderProblemPanel(data: ProblemDetails) {
    const title = data.questionTitle || 'Problem';
    const questionId = data.questionId || '';
    const difficulty = data.difficulty || 'Easy';
    const diffClass = difficulty.toLowerCase();
    const content = data.question || data.content || '';

    let examples = '';
    if (content) {
      const holder = document.createElement('div');
      holder.innerHTML = content;
      holder.querySelectorAll('pre').forEach((pre, index) => {
        examples += `
          <div class="example-box">
            <strong>Example ${index + 1}</strong>
            <pre>${this.escapeHtml(pre.innerText)}</pre>
          </div>
        `;
      });
    }

    this.problemPanel.innerHTML = `
      <div class="problem-title">
        ${questionId ? `${questionId}. ` : ''}${this.escapeHtml(title)}
        <span class="difficulty ${diffClass}">${difficulty}</span>
      </div>
      <div class="problem-desc">${content}</div>
      ${examples || '<div class="example-box"><pre>See LeetCode for details.</pre></div>'}
      <div class="constraints">
        <i class="fas fa-link"></i>
        Blocks auto-generated from the Java solution snippet
      </div>
    `;
  }

  private renderScrambleBox(blocks: CodeBlock[]) {
    this.scrambleList.innerHTML = '';
    blocks.forEach((block) => {
      this.scrambleList.appendChild(this.createBlockElement(block));
    });
  }

  private createBlockElement(block: CodeBlock): HTMLLIElement {
    const element = document.createElement('li');
    element.className = `code-block type-${block.type}`;
    element.dataset.id = block.id;

    const firstLine = block.content.split('\n')[0] || block.content;
    let icon = 'fa-code';
    if (/for|while/.test(firstLine)) {
      icon = 'fa-rotate-right';
    } else if (/if|else|switch/.test(firstLine)) {
      icon = 'fa-code-branch';
    } else if (/return|throw/.test(firstLine)) {
      icon = 'fa-arrow-right-to-bracket';
    } else if (/public|private|class|static/.test(firstLine)) {
      icon = 'fa-cube';
    }

    element.innerHTML = `<i class="fas ${icon} block-icon"></i><pre>${this.escapeHtml(block.content)}</pre>`;
    return element;
  }

  private initSortable() {
    this.scrambleSortable?.destroy();
    this.codingSortable?.destroy();

    const groupConfig = {
      name: 'codeBlocks',
      pull: true as const,
      put: true as const,
    };

    this.scrambleSortable = new Sortable(this.scrambleList, {
      group: groupConfig,
      animation: 200,
      ghostClass: 'sortable-ghost',
      chosenClass: 'sortable-chosen',
      dragClass: 'sortable-drag',
      onEnd: () => {
        this.updateEmptyState();
        this.updateUI(this.calcPercentage());
      },
      onAdd: () => {
        this.updateEmptyState();
        this.updateUI(this.calcPercentage());
      },
    });

    this.codingSortable = new Sortable(this.codingList, {
      group: groupConfig,
      animation: 200,
      ghostClass: 'sortable-ghost',
      chosenClass: 'sortable-chosen',
      dragClass: 'sortable-drag',
      onEnd: () => {
        this.updateEmptyState();
        this.updateUI(this.calcPercentage());
      },
      onAdd: () => {
        this.updateEmptyState();
        this.updateUI(this.calcPercentage());
      },
    });
  }

  private updateEmptyState() {
    this.codingEmptyState.classList.toggle('hidden', this.codingList.children.length > 0);
  }

  private getCodingIds(): string[] {
    return [...this.codingList.querySelectorAll<HTMLElement>('.code-block')].map(
      (element) => element.dataset.id || '',
    );
  }

  private calcPercentage(): number {
    const ids = this.getCodingIds();
    if (ids.length === 0 || this.correctOrderIds.length === 0) {
      return 0;
    }

    let correct = 0;
    for (let index = 0; index < ids.length; index++) {
      if (ids[index] === this.correctOrderIds[index]) {
        correct++;
      }
    }

    return Math.round((correct / this.correctOrderIds.length) * 100);
  }

  private updateUI(percent: number) {
    this.percentageValue.textContent = `${percent}%`;
    const placed = this.codingList.children.length;
    const total = this.correctOrderIds.length;
    this.scoreDisplay.textContent = `${placed}/${total} placed | ${percent}%`;
  }

  private checkOrder() {
    const ids = this.getCodingIds();
    const blocks = [...this.codingList.querySelectorAll<HTMLElement>('.code-block')];

    blocks.forEach((block, index) => {
      block.classList.remove('correct', 'incorrect');
      if (ids[index] === this.correctOrderIds[index]) {
        block.classList.add('correct');
      } else {
        block.classList.add('incorrect');
      }
    });

    const percent = this.calcPercentage();
    this.updateUI(percent);
    this.emitAnalyticsEvent('order_checked', percent);

    const remaining = this.scrambleList.children.length;
    if (remaining > 0) {
      this.testFeedback.innerHTML = `<span class="fail"><i class="fas fa-exclamation-triangle"></i> ${remaining} block(s) still in the scramble box</span>`;
    } else if (percent === 100) {
      this.testFeedback.innerHTML =
        '<span class="pass"><i class="fas fa-check-circle"></i> Perfect order! Run test to confirm.</span>';
    } else {
      this.testFeedback.textContent = `Order ${percent}% correct`;
    }
  }

  private runTest() {
    if (this.scrambleList.children.length > 0) {
      this.testFeedback.innerHTML =
        '<span class="fail"><i class="fas fa-exclamation-triangle"></i> Move all blocks to the coding area first!</span>';
      return;
    }

    this.checkOrder();
    const percent = this.calcPercentage();
    this.emitAnalyticsEvent('test_run', percent);

    if (percent === 100) {
      this.testFeedback.innerHTML =
        '<span class="pass"><i class="fas fa-circle-check"></i> All blocks are in the correct order!</span>';
      triggerConfetti();
      this.emitAnalyticsEvent('problem_solved', percent);
      this.showModal(percent);
    } else {
      this.testFeedback.innerHTML = `<span class="fail"><i class="fas fa-circle-exclamation"></i> ${percent}% correct - keep arranging!</span>`;
    }
  }

  private showModal(score: number) {
    this.finalScore.textContent = `${score}%`;
    this.modalOverlay.classList.add('active');
  }

  private hideModal() {
    this.modalOverlay.classList.remove('active');
  }

  private shuffle<T>(items: T[]): T[] {
    for (let index = items.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
    }

    return items;
  }

  private emitAnalyticsEvent(type: DsaGameEventType, accuracy: number) {
    this.options.onAnalyticsEvent?.({
      type,
      slug: this.currentSlug,
      title: this.currentTitle || this.currentSlug || 'Problem',
      difficulty: this.currentDifficulty,
      accuracy,
      placedBlocks: this.codingList?.children.length ?? 0,
      totalBlocks: this.correctOrderIds.length,
      durationSeconds: Math.max(1, Math.round((Date.now() - this.problemStartedAt) / 1000)),
    });
  }

  private attachEvents() {
    this.searchInput.addEventListener('input', (event) => {
      if (this.searchTimeout !== null) {
        window.clearTimeout(this.searchTimeout);
      }

      const value = (event.target as HTMLInputElement).value;
      if (value.length < 1) {
        this.searchResults.style.display = 'none';
        return;
      }

      this.searchTimeout = window.setTimeout(() => this.performLocalSearch(value), 300);
    });

    this.searchInput.addEventListener('focus', () => {
      if (this.searchInput.value.length >= 1) {
        this.performLocalSearch(this.searchInput.value);
      }
    });

    document.addEventListener('click', this.documentClickHandler);

    this.searchBtn.addEventListener('click', () => {
      const query = this.searchInput.value.trim();
      if (query) {
        this.performLocalSearch(query);
      }
    });

    this.dailyBtn.addEventListener('click', async () => {
      this.problemPanel.innerHTML =
        '<div class="loading-indicator"><span class="spinner"></span> Loading daily challenge...</div>';

      try {
        const slug = await LeetCodeService.fetchDailySlug();
        if (!this.disposed) {
          void this.loadProblem(slug);
        }
      } catch (error) {
        console.warn('Daily problem fetch failed, falling back to Two Sum', error);
        if (!this.disposed) {
          void this.loadProblem('two-sum');
        }
      }
    });

    this.reloadSheetBtn.addEventListener('click', () => {
      LeetCodeService.clearCache();
      void this.fetchSheetData();
    });

    this.checkOrderBtn.addEventListener('click', () => this.checkOrder());
    this.runTestBtn.addEventListener('click', () => this.runTest());

    this.shuffleBtn.addEventListener('click', () => {
      const allBlockElements = [
        ...this.codingList.querySelectorAll<HTMLElement>('.code-block'),
        ...this.scrambleList.querySelectorAll<HTMLElement>('.code-block'),
      ];

      this.codingList.innerHTML = '';
      this.scrambleList.innerHTML = '';

      this.shuffle(allBlockElements).forEach((element) => {
        element.classList.remove('correct', 'incorrect');
        this.scrambleList.appendChild(element);
      });

      this.updateEmptyState();
      this.updateUI(this.calcPercentage());
      this.testFeedback.innerHTML = '<i class="fas fa-dice"></i> Shuffled - drag blocks to the coding area';
    });

    this.resetBtn.addEventListener('click', () => {
      this.renderScrambleBox(this.shuffle([...this.currentBlocks]));
      this.codingList.innerHTML = '';
      this.initSortable();
      this.updateEmptyState();
      this.updateUI(this.calcPercentage());
      this.testFeedback.innerHTML = '<i class="fas fa-rotate-left"></i> Reset - drag blocks to the coding area';
    });

    this.modalClose.addEventListener('click', () => {
      this.hideModal();

      const currentIndex = this.problemList.findIndex((problem) => problem.slug === this.currentSlug);
      const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % this.problemList.length : 0;
      const nextProblem = this.problemList[nextIndex];

      if (nextProblem) {
        void this.loadProblem(nextProblem.slug);
      }
    });
  }

  private escapeHtml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }
}

