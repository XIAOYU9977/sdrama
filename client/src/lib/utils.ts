import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEpisodeName(index: number | undefined | null): string {
  if (!index) return "";
  if (index < 1000) return `Episode ${index}`;
  const season = Math.floor(index / 1000);
  const ep = index % 1000;
  return `S${season}E${ep}`;
}
