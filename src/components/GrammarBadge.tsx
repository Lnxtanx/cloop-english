import React from "react";
import { getFluencyBadgeColor } from "@/lib/utils";

interface GrammarBadgeProps {
  level: string;
}

export const GrammarBadge: React.FC<GrammarBadgeProps> = ({ level }) => {
  const colorClass = getFluencyBadgeColor(level);
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClass}`}>
      {level}
    </span>
  );
};
