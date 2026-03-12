import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEpisodeName(index: number | undefined | null): string {
  if (!index) return "";
  if (index < 1000) return `E${index.toString().padStart(2, "0")}`;
  const season = Math.floor(index / 1000);
  const ep = index % 1000;
  return `S${season.toString().padStart(2, "0")}E${ep.toString().padStart(2, "0")}`;
}
