# Phase Context

**User Request/Prompt:**

Build a web application for a "DSA Code Reordering Game." The game presents a scrambled LeetCode solution divided into logical components (loops, function calls, and statements) that the user must drag and drop into the correct sequence.

**Core Features:**
- **Problem Interface:** Display a LeetCode problem title, description, and difficulty level.
- **Scrambled Code Blocks:**
  - Parse a provided JavaScript or Python solution into individual blocks.
  - Each block should be categorized visually (e.g., Loops in blue, Statements in gray, Returns in green).
  - The blocks should be shuffled and placed in a "Source" column.
- **Workspace:** A "Drop Zone" where users arrange the code blocks. Support vertical reordering.
- **Validation Logic:**
  - A "Run Code" button that compares the user's current sequence against the original correct sequence.
- **Scoring:** Calculate the accuracy percentage using the formula:
  $$\text{Score} = \left( \frac{\text{Correct Positions}}{\text{Total Blocks}} \right) \times 100$$
- **Feedback:** Highlight blocks in green if they are in the correct slot and red if incorrect after submission.

**Tech Stack:**
- HTML5/CSS3 (Tailwind CSS for modern styling).
- JavaScript (Vanilla or React).
- Library: Use SortableJS or dnd-kit for smooth drag-and-drop mechanics.

**Initial Dataset:**
Please seed the app with one example: "Two Sum" (Easy).

**Solution Blocks:**
1. function twoSum(nums, target) {
2.   const map = new Map();
3.   for (let i = 0; i < nums.length; i++) {
4.     const complement = target - nums[i];
5.     if (map.has(complement)) {
6.       return [map.get(complement), i];
7.     }
8.     map.set(nums[i], i);
9.   }
10. }

**UI/UX Requirements:**
- Dark mode aesthetic (VS Code style).
- Responsive layout (Code blocks on the left/top, Workspace on the right/bottom).
- A "Victory" modal showing the final percentage and a "Try Again" button.

**Pro-Tips for Implementation:**
- **Indentation Matters:** When you build this, remember that in languages like Python, indentation is functional. For the game to be fair, you might want to "hard-code" the indentation into the blocks or provide visual "tab" indicators so the user knows the nesting level.
- **The "Logic" vs. "String" Check:** Don't just check if the text matches. Assign each block a unique ID (block-1, block-2) based on its original index. It makes the validation logic much easier:
  If workspace.currentOrder === [1, 2, 3, 4, 5], the user gets 100%.
