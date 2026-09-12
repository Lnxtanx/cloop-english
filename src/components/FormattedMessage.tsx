import React, { useState } from "react";

interface FormattedMessageProps {
  content: string;
}

// Curated dictionary of B2/C1 advanced & business English words for hover tooltips
const TOUGH_WORDS: Record<string, string> = {
  leverage: "verb: Use something to maximum advantage.",
  concur: "verb: Be of the same opinion; agree.",
  bottleneck: "noun: A situation that causes a delay in a process.",
  paradigm: "noun: A typical pattern or model of something.",
  articulate: "verb/adj: Express an idea fluently and coherently.",
  ambiguity: "noun: The quality of being open to more than one interpretation.",
  consolidate: "verb: Combine a number of things into a single more effective whole.",
  delegate: "verb: Entrust a task or responsibility to another person.",
  discrepancy: "noun: An illogical or surprising lack of compatibility between two facts.",
  facilitate: "verb: Make an action or process easy or easier.",
  implement: "verb: Put a decision, plan, or agreement into effect.",
  incentive: "noun: A thing that motivates or encourages someone to do something.",
  mitigate: "verb: Make less severe, serious, or painful.",
  negotiate: "verb: Obtain or bring about by discussion.",
  optimize: "verb: Make the best or most effective use of a situation or resource.",
  prioritize: "verb: Designate or treat something as more important than other things.",
  proactive: "adj: Creating or controlling a situation rather than just responding to it.",
  scrutinize: "verb: Examine or inspect closely and thoroughly.",
  subsequent: "adj: Coming after something in time; following.",
  synergy: "noun: The interaction of elements that when combined produce a total effect greater than the sum.",
  tentative: "adj: Not certain or fixed; provisional.",
  benchmark: "noun: A standard or point of reference against which things may be compared.",
  contingency: "noun: A future event or circumstance which is possible but cannot be predicted with certainty.",
  feasibility: "noun: The state or degree of being easily or conveniently done.",
  imperative: "adj: Of vital importance; crucial.",
  prevalent: "adj: Widespread in a particular area or at a particular time.",
  redundant: "adj: Not or no longer needed or useful.",
  stagnant: "adj: Showing no activity, movement, or development.",
  subcurrence: "noun: Secondary flow or underlying occurrence.",
  unanimous: "adj: Fully in agreement.",
  viability: "noun: Ability to work successfully; sustainability."
};

function ToughWordTooltip({ word, cleanWord }: { word: string; cleanWord: string }) {
  const [show, setShow] = useState(false);
  const definition = TOUGH_WORDS[cleanWord.toLowerCase()];

  if (!definition) return <span>{word}</span>;

  return (
    <span
      className="relative inline-block border-b border-dotted border-[#34d399] cursor-help text-[#34d399] bg-[#16271e] px-1 rounded font-medium"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {word}
      {show && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 w-48 p-2 text-[11px] leading-snug font-normal text-white bg-[#14201a] border border-[#1e2f25] rounded-lg shadow-xl pointer-events-none transition-opacity duration-150">
          <strong className="block text-[#34d399] font-bold capitalize mb-0.5">{cleanWord}</strong>
          {definition}
          <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#14201a]" />
        </span>
      )}
    </span>
  );
}

export const FormattedMessage: React.FC<FormattedMessageProps> = ({ content }) => {
  if (!content) return null;

  const lines = content.split("\n");

  const parseToughWords = (text: string): React.ReactNode[] => {
    const tokens = text.split(/(\s+)/);
    return tokens.map((token, i) => {
      const cleanWord = token.replace(/[^a-zA-Z]/g, "");
      if (cleanWord && TOUGH_WORDS[cleanWord.toLowerCase()]) {
        return <ToughWordTooltip key={i} word={token} cleanWord={cleanWord} />;
      }
      return token;
    });
  };

  const parseInlineText = (str: string): React.ReactNode[] => {
    const codeParts = str.split(/(`.*?`)/g);
    return codeParts.map((part, i) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={i} className="px-1.5 py-0.5 bg-[#16271e] text-[#34d399] font-mono text-xs rounded border border-[#233d2f]">
            {part.slice(1, -1)}
          </code>
        );
      }
      return parseToughWords(part);
    });
  };

  const parseInline = (text: string): React.ReactNode[] => {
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
          <strong key={keyIdx++} className="font-bold text-white">
            {parseInlineText(boldText)}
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
          <em key={keyIdx++} className="italic text-slate-200">
            {parseInlineText(italicText)}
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

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-100">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={lineIdx} className="h-1.5" />;
        }

        if (trimmed === "---" || trimmed === "***") {
          return <hr key={lineIdx} className="my-3 border-[#1e2f25]" />;
        }

        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={lineIdx} className="font-bold text-base text-white mt-3 mb-1">
              {parseInline(trimmed.replace(/^###\s+/, ""))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={lineIdx} className="font-extrabold text-lg text-white mt-4 mb-1">
              {parseInline(trimmed.replace(/^##\s+/, ""))}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={lineIdx} className="font-black text-xl text-white mt-4 mb-1">
              {parseInline(trimmed.replace(/^#\s+/, ""))}
            </h2>
          );
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const bulletContent = trimmed.replace(/^[-*]\s+/, "");
          return (
            <div key={lineIdx} className="flex items-start gap-2 ml-2 my-0.5">
              <span className="text-[#34d399] font-bold mt-1">•</span>
              <div className="flex-1 text-slate-100">{parseInline(bulletContent)}</div>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          const [, num, numContent] = numMatch;
          return (
            <div key={lineIdx} className="flex items-start gap-2 ml-1 my-0.5">
              <span className="text-[#8ea096] font-bold text-xs mt-0.5">{num}.</span>
              <div className="flex-1 text-slate-100">{parseInline(numContent)}</div>
            </div>
          );
        }

        return <p key={lineIdx} className="text-slate-100">{parseInline(line)}</p>;
      })}
    </div>
  );
};

export default FormattedMessage;
