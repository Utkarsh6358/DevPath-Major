export interface CodeBlock {
  id: string;
  content: string;
  indent: number;
  type: string;
  blockIndex: number;
}

export class CodeParser {
  /**
   * Extracts Java code from Markdown/HTML content.
   * Looks for ```java ... ``` or similar tags.
   */
  static extractJava(content: string): string {
    // Try Markdown blocks first
    const mdMatch = content.match(/```java\s*([\s\S]*?)```/i);
    if (mdMatch) return mdMatch[1].trim();

    // Try HTML tags
    const htmlMatch = content.match(/<pre[^>]*><code[^>]*class="[^"]*language-java[^"]*"[^>]*>([\s\S]*?)<\/code><\/pre>/i);
    if (htmlMatch) {
      // Basic unescape
      return htmlMatch[1]
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .trim();
    }

    // Fallback to any pre/code block if java isn't explicitly found
    const genericMatch = content.match(/<pre>([\s\S]*?)<\/pre>/i) || content.match(/<code>([\s\S]*?)<\/code>/i);
    if (genericMatch) return genericMatch[1].trim();

    // If content is already raw code (contains class, public, or brackets)
    if (content && (content.includes('class ') || content.includes('public ') || content.includes('{') || content.includes(';'))) {
      return content.trim();
    }

    return content.trim();
  }

  /**
   * Classifies a line of code into a type category.
   */
  private static classifyLine(trimmed: string): string {
    if (/^(public\s|private\s|class\s|static\s)/.test(trimmed) || trimmed.includes('(') && trimmed.includes('{') && !trimmed.startsWith('if') && !trimmed.startsWith('for') && !trimmed.startsWith('while')) return 'function';
    if (/^(for\s*\(|while\s*\(|do\s*\{)/.test(trimmed) || trimmed === '}') return 'loop';
    if (/^(if\s*\(|else\s*if\s*\(|else\s*\{|switch\s*\()/.test(trimmed)) return 'conditional';
    if (/^(return\b|throw\b)/.test(trimmed)) return 'return';
    if (trimmed === '}') return 'loop';
    return 'statement';
  }

  /**
   * Parses raw solution string into individual line blocks (original behavior).
   */
  static parseToBlocks(rawCode: string): CodeBlock[] {
    const lines = rawCode.split('\n');
    const blocks: CodeBlock[] = [];
    
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return; // Skip empty lines

      const leadingSpaces = line.match(/^(\s*)/)?.[0].length || 0;
      const indentLevel = Math.floor(leadingSpaces / 4);

      const type = this.classifyLine(trimmed);
      
      blocks.push({
        id: `block-${index}`,
        content: line,
        indent: indentLevel,
        type: type,
        blockIndex: index
      });
    });

    return blocks;
  }

  /**
   * Smart grouped block parser.
   * Groups lines based on total code length:
   *   < 10 lines  → 1 line per block
   *   10–19 lines → 2 lines per block
   *   20–29 lines → 3 lines per block
   *   30+ lines   → 4 lines per block
   */
  static parseToGroupedBlocks(rawCode: string): CodeBlock[] {
    const cleaned = this.extractJava(rawCode || '').replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n');
    const lines = cleaned.split('\n');
    
    // Filter non-empty lines but preserve original indices for indentation
    const nonEmptyLines: { line: string; originalIndex: number }[] = [];
    lines.forEach((line, i) => {
      if (line.trim()) nonEmptyLines.push({ line, originalIndex: i });
    });

    const count = nonEmptyLines.length;
    if (count === 0) return [];

    // Determine group size
    let groupSize: number;
    if (count < 10) {
      groupSize = 1;
    } else if (count < 20) {
      groupSize = 2;
    } else if (count < 30) {
      groupSize = 3;
    } else {
      groupSize = 4;
    }

    const blocks: CodeBlock[] = [];
    let blockIdx = 0;

    for (let i = 0; i < nonEmptyLines.length; i += groupSize) {
      const groupLines = nonEmptyLines.slice(i, i + groupSize);
      const content = groupLines.map(l => l.line).join('\n');
      
      // Use first line for classification and indent
      const firstLine = groupLines[0].line;
      const trimmed = firstLine.trim();
      const leadingSpaces = firstLine.match(/^(\s*)/)?.[0].length || 0;
      const indentLevel = Math.floor(leadingSpaces / 4);
      const type = this.classifyLine(trimmed);

      blocks.push({
        id: `block-${blockIdx}`,
        content,
        indent: indentLevel,
        type,
        blockIndex: blockIdx,
      });

      blockIdx++;
    }

    return blocks;
  }
}
