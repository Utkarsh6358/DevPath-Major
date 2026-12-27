---
wave: 1
depends_on: []
files_modified:
  - "frontend/src/api.ts"
  - "frontend/src/parser.ts"
  - "frontend/index.html"
  - "frontend/src/style.css"
  - "frontend/src/main.ts"
  - "frontend/src/confetti.ts"
  - "frontend/.env"
  - "frontend/.env.local.example"
autonomous: true
---

# Phase 5 Plan: DSA Code Scramble Web App

## Tasks

### 1. Update Env and API Service Layer

<read_first>
- frontend/src/api.ts
- frontend/.env
</read_first>

<action>
Create `.env` and `.env.local.example` files in the `frontend/` directory.
In `frontend/.env`, set:
`VITE_API_BASE=https://alfa-leetcode-api.onrender.com`
In `frontend/.env.local.example`, set:
`VITE_API_BASE=http://localhost:3000`

Modify `frontend/src/api.ts` to use this environment variable `import.meta.env.VITE_API_BASE` as `API_BASE` instead of the hardcoded URL.
Add a fallback in `LeetCodeService.fetchSolution(slug)`: if `data.question?.solution?.content` is empty, check if `details.codeSnippets` (from `fetchProblem`) contains a Java snippet, and use that snippet. Add a simple retry loop (max 1 retry) for 429 status codes.
</action>

<acceptance_criteria>
- `frontend/src/api.ts` contains `import.meta.env.VITE_API_BASE`
- `frontend/.env` contains `VITE_API_BASE=https://alfa-leetcode-api.onrender.com`
- API correctly retries on 429 errors or handles them gracefully without crashing.
</acceptance_criteria>

### 2. Enhance the Scrambler Parser Service

<read_first>
- frontend/src/parser.ts
</read_first>

<action>
Modify `CodeParser.parseToBlocks` in `frontend/src/parser.ts` to improve block typing and indexing.
Update the regex/string matching rules for evaluating `line.trim()` to classify block types:
- `loop`: `for (`, `while (`, `do {`
- `function`: `public `, `private `, `class `, `static `
- `conditional`: `if (`, `else if (`, `else {`, `switch (`
- `return`: `return `, `throw `
- `statement`: (fallback) assignments, calls, declarations.
Add a `blockIndex` property (number) to each generated `CodeBlock` starting from 0 to preserve original ordering. Adjust the `CodeBlock` interface to include this.
</action>

<acceptance_criteria>
- `frontend/src/parser.ts` contains `blockIndex: number` in the `CodeBlock` interface.
- Logic includes checks for `switch`, `do {`, `else if` for `conditional`.
- Generating blocks retains precise indentation mappings.
</acceptance_criteria>

### 3. Build the UI Structure and Styles

<read_first>
- frontend/index.html
- frontend/src/style.css
</read_first>

<action>
Modify `frontend/index.html`:
- Rename the activity bar header text to `<span class="text-sm font-semibold text-white">DevPath DSA Scramble</span>`.
- Update the bottom terminal/footer layout to include a visible output area if needed, or refine existing layout structural classes to guarantee it operates efficiently under 1024px width. Give it unique IDs per element, especially ensuring `#source-list`, `#workspace-list`, `#run-btn`, `#accuracy-text` remain intact.

Modify `frontend/src/style.css`:
- Implement VS Code premium coloring. Use custom properties: `--color-brand: #58a6ff;`, `--color-surface: #0d1117;`, `--color-header: #161b22;`, `--color-sidebar: #1e1e2e;`.
- Set background to `--color-surface` globally.
- Enhance `.code-block`: add `backdrop-filter: blur(5px)`.
- Re-configure `.code-block` colored borders: `.type-loop` (blue), `.type-function` (purple), `.type-conditional` (yellow), `.type-return` (green), `.type-statement` (gray).
- Add micro-transitions on `.code-block:hover { transform: scale(1.02); box-shadow: ... }`.
</action>

<acceptance_criteria>
- `frontend/src/style.css` contains `--color-surface: #0d1117;` and `--color-brand: #58a6ff;`.
- `frontend/index.html` contains matching layout structure and styling references.
- `cat frontend/src/style.css | grep backdrop-filter` matches.
</acceptance_criteria>

### 4. Implement Game Logic and Sortable Mechanics

<read_first>
- frontend/src/main.ts
- frontend/src/style.css
</read_first>

<action>
Modify `frontend/src/main.ts` to manage the block dragging and scoring.
In `Game` class:
- Utilize `blockIndex` or `id` (based on parsing) to check the target vs correct position. 
- Implement scoring: `score = (correctly_placed_blocks / total_blocks) * 100`. Only count blocks currently inside `workspaceList`. 
- Apply green/red feedback safely based on whether they correctly align to the exact logical array setup.
- Attach specific drag listeners to Sortable instances.
- Upon 100% score, dynamically import or call `confetti.ts` effect and reveal the `#modal-overlay`.
</action>

<acceptance_criteria>
- `frontend/src/main.ts` calculates accuracy dynamically based on total blocks vs correct sequence in the workspace.
- Drag-and-drop config initializes correctly connecting `#source-list` to `#workspace-list`.
- Victory condition strictly verifies 100% accuracy before revealing `#modal-overlay`.
</acceptance_criteria>

### 5. Add Confetti Animations

<read_first>
- frontend/src/confetti.ts (New file)
- frontend/src/main.ts
</read_first>

<action>
Create `frontend/src/confetti.ts` to expose `default function triggerConfetti()`.
This function creates 30 absolute positioned `div` elements appended to document body, randomly scattering downwards via CSS animation `@keyframes` injected inline.
Import and call `triggerConfetti()` inside `frontend/src/main.ts` when victory score reaches 100%.
</action>

<acceptance_criteria>
- `frontend/src/confetti.ts` exists and exposes a callable effect function.
- Function removes particle elements from DOM after a timeout (e.g., 3000ms).
- `frontend/src/main.ts` contains `import triggerConfetti from './confetti'`.
</acceptance_criteria>

## Verification

### Verification Criteria
- [ ] Launch `npm run dev` in `frontend` directory.
- [ ] Use a browser agent or manual testing to open `http://localhost:5173`.
- [ ] View problem prompt for "Two Sum".
- [ ] Execute drag and drop from Source to Workspace.
- [ ] Score validates against proper index array with Red/Green accuracy rendering.
- [ ] UI reflects Dark Mode and VSCode structure effectively without breaking responsiveness.

### Must-Haves
- `alfa-leetcode-api` fetch connection functions smoothly (or gracefully uses cache/fallback).
- Sorting functions don't lose the HTML reference blocks.
- CSS styling looks premium and exactly mimics the `.type-*` dynamic colors.
