import React from "react";

interface FormattedMessageProps {
  content: string;
}

export const FormattedMessage: React.FC<FormattedMessageProps> = ({ content }) => {
  if (!content) return null;

  // Split lines to process headings, lists, dividers, and paragraphs
  const lines = content.split("\n");

  const parseInline = (text: string): React.ReactNode[] => {
    // Regex for bold **text**, italic *text*, code `text`
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let keyIdx = 0;

    while (remaining.length > 0) {
      // Match bold **text**
      const boldMatch = remaining.match(/^(.*?)\*\*(.*?)\*\*(.*)$/);
      if (boldMatch) {
        const [, before, boldText, after] = boldMatch;
        if (before) parts.push(<span key={keyIdx++}>{parseInlineText(before)}</span>);
        parts.push(
          <strong key={keyIdx++} className="font-bold text-gray-900">
            {boldText}
          </strong>
        );
        remaining = after;
        continue;
      }

      // Match italic *text*
      const italicMatch = remaining.match(/^(.*?)\*(.*?)\*(.*)$/);
      if (italicMatch) {
        const [, before, italicText, after] = italicMatch;
        if (before) parts.push(<span key={keyIdx++}>{parseInlineText(before)}</span>);
        parts.push(
          <em key={keyIdx++} className="italic text-gray-800">
            {italicText}
          </em>
        );
        remaining = after;
        continue;
      }

      parts.push(<span key={keyIdx++}>{parseInlineText(remaining)}</span>);
      break;
    }

    return parts;
  };

  const parseInlineText = (str: string) => {
    // Simple inline code backticks `code`
    const codeParts = str.split(/(`.*?`)/g);
    return codeParts.map((part, i) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={i} className="px-1.5 py-0.5 bg-gray-100 text-purple-700 font-mono text-xs rounded border border-gray-200">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div className="space-y-2 text-sm leading-relaxed text-gray-900">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={lineIdx} className="h-1.5" />;
        }

        // Horizontal divider ---
        if (trimmed === "---" || trimmed === "***") {
          return <hr key={lineIdx} className="my-3 border-gray-200" />;
        }

        // Headings ###
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={lineIdx} className="font-bold text-base text-gray-900 mt-3 mb-1">
              {parseInline(trimmed.replace(/^###\s+/, ""))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={lineIdx} className="font-extrabold text-lg text-gray-900 mt-4 mb-1">
              {parseInline(trimmed.replace(/^##\s+/, ""))}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={lineIdx} className="font-black text-xl text-gray-900 mt-4 mb-1">
              {parseInline(trimmed.replace(/^#\s+/, ""))}
            </h2>
          );
        }

        // Bullet points - or *
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const bulletContent = trimmed.replace(/^[-*]\s+/, "");
          return (
            <div key={lineIdx} className="flex items-start gap-2 ml-2 my-0.5">
              <span className="text-purple-600 font-bold mt-1">•</span>
              <div className="flex-1">{parseInline(bulletContent)}</div>
            </div>
          );
        }

        // Numbered list 1. 2.
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          const [, num, numContent] = numMatch;
          return (
            <div key={lineIdx} className="flex items-start gap-2 ml-1 my-0.5">
              <span className="text-gray-500 font-bold text-xs mt-0.5">{num}.</span>
              <div className="flex-1">{parseInline(numContent)}</div>
            </div>
          );
        }

        // Regular paragraph
        return <p key={lineIdx}>{parseInline(line)}</p>;
      })}
    </div>
  );
};

export default FormattedMessage;
