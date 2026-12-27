import './style.css'
import Sortable from 'sortablejs'
import { LeetCodeService, type SheetProblem } from './api'
import type { CodeBlock } from './parser'
import { CodeParser } from './parser'
import triggerConfetti from './confetti'

class Game {
  // DOM refs
  private problemPanel: HTMLElement;
  private codingList: HTMLUListElement;
  private scrambleList: HTMLUListElement;
  private codingEmptyState: HTMLElement;
  private scoreDisplay: HTMLElement;
  private percentageValue: HTMLElement;
  private testFeedback: HTMLElement;
  private searchInput: HTMLInputElement;
  private searchResults: HTMLElement;
  private searchBtn: HTMLButtonElement;
  private dailyBtn: HTMLButtonElement;
  private suggestionChips: HTMLElement;
  private sheetStatus: HTMLElement;
  private reloadSheetBtn: HTMLButtonElement;
  private checkOrderBtn: HTMLButtonElement;
  private runTestBtn: HTMLButtonElement;
  private shuffleBtn: HTMLButtonElement;
  private resetBtn: HTMLButtonElement;
  private modalOverlay: HTMLElement;
  private finalScore: HTMLElement;
  private modalClose: HTMLButtonElement;

  // State
  private problemList: SheetProblem[] = [];
  private currentBlocks: CodeBlock[] = [];
  private correctOrderIds: string[] = [];
  private scrambleSortable: Sortable | null = null;
  private codingSortable: Sortable | null = null;
  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.problemPanel = document.getElementById('problemPanel')!;
    this.codingList = document.getElementById('codingList') as HTMLUListElement;
    this.scrambleList = document.getElementById('scrambleList') as HTMLUListElement;
    this.codingEmptyState = document.getElementById('codingEmptyState')!;
    this.scoreDisplay = document.getElementById('scoreDisplay')!;
    this.percentageValue = document.getElementById('percentageValue')!;
    this.testFeedback = document.getElementById('testFeedback')!;
    this.searchInput = document.getElementById('searchInput') as HTMLInputElement;
    this.searchResults = document.getElementById('searchResults')!;
    this.searchBtn = document.getElementById('searchBtn') as HTMLButtonElement;
    this.dailyBtn = document.getElementById('dailyBtn') as HTMLButtonElement;
    this.suggestionChips = document.getElementById('suggestionChips')!;
    this.sheetStatus = document.getElementById('sheetStatus')!;
    this.reloadSheetBtn = document.getElementById('reloadSheetBtn') as HTMLButtonElement;
    this.checkOrderBtn = document.getElementById('checkOrderBtn') as HTMLButtonElement;
    this.runTestBtn = document.getElementById('runTestBtn') as HTMLButtonElement;
    this.shuffleBtn = document.getElementById('shuffleBtn') as HTMLButtonElement;
    this.resetBtn = document.getElementById('resetBtn') as HTMLButtonElement;
    this.modalOverlay = document.getElementById('modalOverlay')!;
    this.finalScore = document.getElementById('finalScore')!;
    this.modalClose = document.getElementById('modalClose') as HTMLButtonElement;

    this.init();
  }

  private async init() {
    this.attachEvents();
    await this.fetchSheetData();
    const firstSlug = this.problemList.length ? this.problemList[0].slug : 'two-sum';
    this.loadProblem(firstSlug);
  }

  // ───── Sheet Data ─────

  private async fetchSheetData() {
    try {
      this.sheetStatus.innerHTML = '<span class="spinner"></span> Loading sheet...';
      this.problemList = await LeetCodeService.fetchSheetData();
      this.sheetStatus.innerHTML = `<i class="fas fa-check-circle" style="color:#6ee7b7;"></i> Loaded ${this.problemList.length} problems`;
      this.renderSuggestionChips();
    } catch (err) {
      console.warn('Sheet fetch failed, using fallback', err);
      this.sheetStatus.innerHTML = '<i class="fas fa-exclamation-triangle" style="color:#fbbf24;"></i> Using fallback list';
      this.problemList = [
        { id: '1', slug: 'two-sum', title: 'Two Sum', difficulty: 'Easy', topics: 'Array, Hash Table', solution: '' },
        { id: '206', slug: 'reverse-linked-list', title: 'Reverse Linked List', difficulty: 'Easy', topics: 'Linked List', solution: '' },
        { id: '20', slug: 'valid-parentheses', title: 'Valid Parentheses', difficulty: 'Easy', topics: 'Stack', solution: '' },
        { id: '21', slug: 'merge-two-sorted-lists', title: 'Merge Two Sorted Lists', difficulty: 'Easy', topics: 'Linked List', solution: '' },
        { id: '121', slug: 'best-time-to-buy-and-sell-stock', title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', topics: 'Array', solution: '' },
      ];
      this.renderSuggestionChips();
    }
  }

  private renderSuggestionChips() {
    this.suggestionChips.innerHTML = this.problemList.slice(0, 6).map(p => `
      <div class="suggestion-chip" data-slug="${p.slug}">
        <span class="chip-id">#${p.id}</span>
        <i class="fas fa-code"></i> ${p.title}
        <span class="difficulty ${p.difficulty.toLowerCase()}">${p.difficulty}</span>
      </div>
    `).join('');

    this.suggestionChips.querySelectorAll('.suggestion-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const slug = (chip as HTMLElement).dataset.slug;
        if (slug) this.loadProblem(slug);
      });
    });
  }

  // ───── Search (by name AND ID) ─────

  private performLocalSearch(query: string) {
    const q = query.toLowerCase().trim();
    const results = this.problemList
      .filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.id === q ||
        p.id.startsWith(q)
      )
      .slice(0, 10);
    this.displaySearchResults(results);
  }

  private displaySearchResults(problems: SheetProblem[]) {
    if (!problems.length) {
      this.searchResults.innerHTML = '<div class="search-item">No problems found</div>';
    } else {
      this.searchResults.innerHTML = problems.map(p => `
        <div class="search-item" data-slug="${p.slug}">
          <span class="problem-id">#${p.id}</span>
          <span>${p.title}</span>
          <span class="difficulty ${p.difficulty.toLowerCase()}">${p.difficulty}</span>
        </div>
      `).join('');

      this.searchResults.querySelectorAll('.search-item[data-slug]').forEach(el => {
        el.addEventListener('click', () => {
          const slug = (el as HTMLElement).dataset.slug;
          this.searchResults.style.display = 'none';
          this.searchInput.value = '';
          if (slug) this.loadProblem(slug);
        });
      });
    }
    this.searchResults.style.display = 'block';
  }

  // ───── Problem Loading ─────

  private async loadProblem(slug: string) {
    this.problemPanel.innerHTML = '<div class="loading-indicator"><span class="spinner"></span> Loading problem & code snippet...</div>';

    // Find sheet entry for this slug
    const sheetEntry = this.problemList.find(p => p.slug === slug);

    try {
      const data = await LeetCodeService.fetchProblem(slug);
      this.renderProblemPanel(data);

      let javaCode = '';

      // Priority 1: Use solution from Google Sheet
      if (sheetEntry?.solution) {
        javaCode = sheetEntry.solution.trim();
      }

      // Priority 2: Try API solution
      if (!javaCode) {
        try {
          const rawSolution = await LeetCodeService.fetchSolution(slug);
          javaCode = CodeParser.extractJava(rawSolution);
        } catch {
          console.warn('Solution fetch failed, trying code snippets');
        }
      }

      // Priority 3: Fallback to code snippets
      if (!javaCode && data.codeSnippets) {
        const javaSnippet = data.codeSnippets.find(s => s.langSlug === 'java');
        if (javaSnippet) javaCode = javaSnippet.code;
      }

      if (!javaCode) {
        javaCode = '// No Java code available for this problem\nreturn null;';
      }

      // Use smart grouped blocks
      const blocks = CodeParser.parseToGroupedBlocks(javaCode);
      this.currentBlocks = blocks;
      this.correctOrderIds = blocks.map(b => b.id);

      // Render shuffled blocks into scramble box, clear coding area
      this.renderScrambleBox(this.shuffle([...this.currentBlocks]));
      this.codingList.innerHTML = '';
      this.updateEmptyState();
      this.updateUI(this.calcPercentage());
      this.testFeedback.innerHTML = '<i class="far fa-hand-pointer"></i> Drag blocks from scramble box into coding area';

      this.initSortable();
    } catch (err: any) {
      console.error('loadProblem error:', err);
      this.problemPanel.innerHTML = `
        <div class="problem-title">Error</div>
        <div class="problem-desc">Could not load problem: ${err.message}. Loading fallback...</div>
      `;
      if (slug !== 'two-sum') this.loadProblem('two-sum');
    }
  }

  private renderProblemPanel(data: any) {
    const title = data.questionTitle || data.title || 'Problem';
    const questionId = data.questionId || '';
    const difficulty = data.difficulty || 'Easy';
    const diffClass = difficulty.toLowerCase();
    const content = data.question || data.content || '';

    let examples = '';
    if (content) {
      const div = document.createElement('div');
      div.innerHTML = content;
      div.querySelectorAll('pre').forEach((pre, i) => {
        examples += `<div class="example-box"><strong>Example ${i + 1}</strong><pre>${pre.innerText}</pre></div>`;
      });
    }

    this.problemPanel.innerHTML = `
      <div class="problem-title">
        ${questionId ? questionId + '. ' : ''}${title}
        <span class="difficulty ${diffClass}">${difficulty}</span>
      </div>
      <div class="problem-desc">${content}</div>
      ${examples || '<div class="example-box"><pre>See LeetCode for details.</pre></div>'}
      <div class="constraints"><i class="fas fa-link"></i> Blocks auto‑generated from Java snippet</div>
    `;
  }

  // ───── Block Rendering ─────

  private renderScrambleBox(blocks: CodeBlock[]) {
    this.scrambleList.innerHTML = '';
    blocks.forEach(b => {
      this.scrambleList.appendChild(this.createBlockElement(b));
    });
  }

  private createBlockElement(b: CodeBlock): HTMLLIElement {
    const li = document.createElement('li');
    li.className = `code-block type-${b.type}`;
    li.dataset.id = b.id;

    // Determine icon from first line of content
    const firstLine = b.content.split('\n')[0] || b.content;
    let icon = 'fa-code';
    if (/for|while/.test(firstLine)) icon = 'fa-rotate-right';
    else if (/if|else|switch/.test(firstLine)) icon = 'fa-code-branch';
    else if (/return|throw/.test(firstLine)) icon = 'fa-arrow-right-to-bracket';
    else if (/public|private|class|static/.test(firstLine)) icon = 'fa-cube';

    li.innerHTML = `<i class="fas ${icon} block-icon"></i><pre>${this.escapeHtml(b.content)}</pre>`;
    return li;
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ───── Dual Sortable ─────

  private initSortable() {
    if (this.scrambleSortable) this.scrambleSortable.destroy();
    if (this.codingSortable) this.codingSortable.destroy();

    const groupConfig = {
      name: 'codeBlocks',
      pull: true as const,
      put: true as const,
    };

    // Scramble box (source)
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

    // Coding area (target)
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
    const hasBlocks = this.codingList.children.length > 0;
    this.codingEmptyState.classList.toggle('hidden', hasBlocks);
  }

  // ───── Scoring (only blocks in coding area count) ─────

  private getCodingIds(): string[] {
    return [...this.codingList.querySelectorAll('.code-block')].map(el => (el as HTMLElement).dataset.id || '');
  }

  private calcPercentage(): number {
    const ids = this.getCodingIds();
    if (ids.length === 0) return 0;

    let correct = 0;
    for (let i = 0; i < ids.length; i++) {
      if (ids[i] === this.correctOrderIds[i]) correct++;
    }
    // Score based on total expected blocks, not just placed ones
    return Math.round((correct / this.correctOrderIds.length) * 100);
  }

  private updateUI(percent: number) {
    this.percentageValue.textContent = percent + '%';
    const placed = this.codingList.children.length;
    const total = this.correctOrderIds.length;
    this.scoreDisplay.textContent = `${placed}/${total} placed · ${percent}%`;
  }

  // ───── Validation ─────

  private checkOrder() {
    const ids = this.getCodingIds();
    const blocks = [...this.codingList.querySelectorAll('.code-block')] as HTMLElement[];

    blocks.forEach((el, i) => {
      el.classList.remove('correct', 'incorrect');
      if (ids[i] === this.correctOrderIds[i]) {
        el.classList.add('correct');
      } else {
        el.classList.add('incorrect');
      }
    });

    const pct = this.calcPercentage();
    this.updateUI(pct);

    const remaining = this.scrambleList.children.length;
    if (remaining > 0) {
      this.testFeedback.innerHTML = `<span class="fail"><i class="fas fa-exclamation-triangle"></i> ${remaining} block(s) still in scramble box</span>`;
    } else if (pct === 100) {
      this.testFeedback.innerHTML = '<span class="pass"><i class="fas fa-check-circle"></i> Perfect order! Run test to confirm.</span>';
    } else {
      this.testFeedback.innerHTML = `Order ${pct}% correct`;
    }
  }

  private runTest() {
    // Must move all blocks first
    if (this.scrambleList.children.length > 0) {
      this.testFeedback.innerHTML = '<span class="fail"><i class="fas fa-exclamation-triangle"></i> Move all blocks to coding area first!</span>';
      return;
    }

    this.checkOrder();
    const pct = this.calcPercentage();

    if (pct === 100) {
      this.testFeedback.innerHTML = '<span class="pass"><i class="fas fa-circle-check"></i> ✅ All blocks in correct order!</span>';
      triggerConfetti();
      this.showModal(pct);
    } else {
      this.testFeedback.innerHTML = `<span class="fail"><i class="fas fa-circle-exclamation"></i> ${pct}% correct — keep arranging!</span>`;
    }
  }

  // ───── Modal ─────

  private showModal(score: number) {
    this.finalScore.textContent = `${score}%`;
    this.modalOverlay.classList.add('active');
  }

  private hideModal() {
    this.modalOverlay.classList.remove('active');
  }

  // ───── Utilities ─────

  private shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ───── Events ─────

  private attachEvents() {
    // Search input — matches on name AND ID
    this.searchInput.addEventListener('input', (e) => {
      if (this.searchTimeout) clearTimeout(this.searchTimeout);
      const val = (e.target as HTMLInputElement).value;
      if (val.length < 1) { this.searchResults.style.display = 'none'; return; }
      this.searchTimeout = setTimeout(() => this.performLocalSearch(val), 300);
    });

    this.searchInput.addEventListener('focus', () => {
      if (this.searchInput.value.length >= 1) this.performLocalSearch(this.searchInput.value);
    });

    // Close search dropdown on outside click
    document.addEventListener('click', (e) => {
      if (!this.searchInput.contains(e.target as Node) && !this.searchResults.contains(e.target as Node)) {
        this.searchResults.style.display = 'none';
      }
    });

    // Search button
    this.searchBtn.addEventListener('click', () => {
      const q = this.searchInput.value.trim();
      if (q) this.performLocalSearch(q);
    });

    // Daily button
    this.dailyBtn.addEventListener('click', async () => {
      this.problemPanel.innerHTML = '<div class="loading-indicator"><span class="spinner"></span> Loading daily challenge...</div>';
      try {
        const slug = await LeetCodeService.fetchDailySlug();
        this.loadProblem(slug);
      } catch {
        this.loadProblem('two-sum');
      }
    });

    // Reload sheet
    this.reloadSheetBtn.addEventListener('click', () => {
      LeetCodeService.clearCache();
      this.fetchSheetData();
    });

    // Action buttons
    this.checkOrderBtn.addEventListener('click', () => this.checkOrder());
    this.runTestBtn.addEventListener('click', () => this.runTest());

    this.shuffleBtn.addEventListener('click', () => {
      // Move all blocks back to scramble box and re-shuffle
      const allBlockEls = [
        ...this.codingList.querySelectorAll('.code-block'),
        ...this.scrambleList.querySelectorAll('.code-block'),
      ] as HTMLElement[];

      // Clear both lists
      this.codingList.innerHTML = '';
      this.scrambleList.innerHTML = '';

      // Shuffle block elements
      const shuffled = this.shuffle([...allBlockEls]);
      shuffled.forEach(el => {
        el.classList.remove('correct', 'incorrect');
        this.scrambleList.appendChild(el);
      });

      this.updateEmptyState();
      this.updateUI(this.calcPercentage());
      this.testFeedback.innerHTML = '<i class="fas fa-dice"></i> Shuffled · drag blocks to coding area';
    });

    this.resetBtn.addEventListener('click', () => {
      // Move all blocks back to scramble box and re-shuffle
      this.renderScrambleBox(this.shuffle([...this.currentBlocks]));
      this.codingList.innerHTML = '';
      this.initSortable();
      this.updateEmptyState();
      this.updateUI(this.calcPercentage());
      this.testFeedback.innerHTML = '<i class="fas fa-rotate-left"></i> Reset · drag blocks to coding area';
    });

    // Modal close → load next problem
    this.modalClose.addEventListener('click', () => {
      this.hideModal();
      // Load next problem from list
      const currentIdx = this.problemList.findIndex(p => {
        const currentTitle = this.problemPanel.querySelector('.problem-title')?.textContent || '';
        return currentTitle.includes(p.title);
      });
      const nextIdx = (currentIdx + 1) % this.problemList.length;
      if (this.problemList[nextIdx]) {
        this.loadProblem(this.problemList[nextIdx].slug);
      }
    });
  }
}

window.addEventListener('load', () => {
  new Game();
});
