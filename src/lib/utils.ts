import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function getFluencyBadgeColor(level: string): string {
  switch (level.toLowerCase()) {
    case 'beginner':
    case 'a1':
    case 'a2':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    case 'intermediate':
    case 'b1':
    case 'b2':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    case 'advanced':
    case 'c1':
    case 'c2':
      return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
  }
}
