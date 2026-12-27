import Link from "next/link";
import type { ReactNode } from "react";

export type MarkdownHeading = {
  id: string;
  level: 2 | 3;
  text: string;
};

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

export function extractMarkdownHeadings(content: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  let idx = 0;
  for (const rawLine of content.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trimEnd();
    if (/^###\s+/.test(line)) {
      headings.push({
        id: `sec-${idx++}`,
        level: 3,
        text: stripInlineMarkdown(line.replace(/^###\s+/, "")),
      });
    } else if (/^##\s+/.test(line)) {
      headings.push({
        id: `sec-${idx++}`,
        level: 2,
        text: stripInlineMarkdown(line.replace(/^##\s+/, "")),
      });
    }
  }
  return headings;
}

/**
 * رندر امن Markdown سبک (بدون HTML خام و بدون وابستگی خارجی).
 * پشتیبانی: ## عنوان، ### عنوان، - لیست، 1. لیست، **پررنگ**، [لینک](url)، > نقل‌قول، | جدول |
 */
function inline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))|(`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const token = match[0];
    const key = `${keyPrefix}-${i++}`;
    if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{inline(token.slice(2, -2), key)}</strong>);
    } else if (token.startsWith("[")) {
      const linkMatch = /\[([^\]]+)\]\(([^)]+)\)/.exec(token);
      if (linkMatch) {
        const href = linkMatch[2];
        const safe = href.startsWith("/") || href.startsWith("https://");
        if (safe) {
          nodes.push(
            href.startsWith("/") ? (
              <Link key={key} href={href}>
                {linkMatch[1]}
              </Link>
            ) : (
              <a key={key} href={href} target="_blank" rel="noopener noreferrer">
                {linkMatch[1]}
              </a>
            ),
          );
        } else {
          nodes.push(linkMatch[1]);
        }
      }
    } else {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export function Prose({ content, className = "" }: { content: string; className?: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let headingIdx = 0;
  let list: { ordered: boolean; items: string[] } | null = null;
  let table: string[][] | null = null;

  const flushList = () => {
    if (!list) return;
    const items = list.items.map((item, idx) => <li key={idx}>{inline(item, `li-${blocks.length}-${idx}`)}</li>);
    blocks.push(list.ordered ? <ol key={`ol-${blocks.length}`}>{items}</ol> : <ul key={`ul-${blocks.length}`}>{items}</ul>);
    list = null;
  };

  const flushTable = () => {
    if (!table || table.length === 0) return;
    const [head, ...rows] = table;
    blocks.push(
      <div key={`table-${blocks.length}`} className="w-full max-w-full sm:overflow-x-auto">
        <table className="max-sm:table-fixed max-sm:text-xs">
          <thead>
            <tr>
              {head.map((cell, idx) => (
                <th key={idx} scope="col" className="max-sm:px-1.5 max-sm:[overflow-wrap:anywhere]">{inline(cell, `th-${idx}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="max-sm:px-1.5 max-sm:[overflow-wrap:anywhere]">{inline(cell, `td-${rIdx}-${cIdx}`)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>,
    );
    table = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      flushList();
      flushTable();
      continue;
    }
    if (/^\|.*\|$/.test(line.trim())) {
      flushList();
      const cells = line.trim().slice(1, -1).split("|").map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
      table = table ?? [];
      table.push(cells);
      continue;
    }
    flushTable();
    if (/^###\s+/.test(line)) {
      flushList();
      const id = `sec-${headingIdx++}`;
      blocks.push(
        <h3 id={id} key={`h3-${blocks.length}`} className="scroll-mt-24">
          {inline(line.replace(/^###\s+/, ""), `h3-${blocks.length}`)}
        </h3>,
      );
    } else if (/^##\s+/.test(line)) {
      flushList();
      const id = `sec-${headingIdx++}`;
      blocks.push(
        <h2 id={id} key={`h2-${blocks.length}`} className="scroll-mt-24">
          {inline(line.replace(/^##\s+/, ""), `h2-${blocks.length}`)}
        </h2>,
      );
    } else if (/^>\s+/.test(line)) {
      flushList();
      blocks.push(
        <blockquote key={`bq-${blocks.length}`}>{inline(line.replace(/^>\s+/, ""), `bq-${blocks.length}`)}</blockquote>,
      );
    } else if (/^[-*]\s+/.test(line)) {
      if (list && list.ordered) flushList();
      list = list ?? { ordered: false, items: [] };
      list.items.push(line.replace(/^[-*]\s+/, ""));
    } else if (/^\d+[.)]\s+/.test(line)) {
      if (list && !list.ordered) flushList();
      list = list ?? { ordered: true, items: [] };
      list.items.push(line.replace(/^\d+[.)]\s+/, ""));
    } else if (/^---+$/.test(line)) {
      flushList();
      blocks.push(<hr key={`hr-${blocks.length}`} />);
    } else {
      flushList();
      blocks.push(<p key={`p-${blocks.length}`}>{inline(line, `p-${blocks.length}`)}</p>);
    }
  }
  flushList();
  flushTable();

  return <div className={`prose-fa ${className}`}>{blocks}</div>;
}
