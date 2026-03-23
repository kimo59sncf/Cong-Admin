import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { parseISO, differenceInDays, format, startOfDay } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Helper to convert individual selected dates into contiguous date ranges for the API
export function groupDatesIntoRanges(dateStrings: string[]) {
  if (dateStrings.length === 0) return [];
  
  // Sort chronologically
  const sorted = dateStrings
    .map(d => startOfDay(parseISO(d)))
    .sort((a, b) => a.getTime() - b.getTime());

  const ranges = [];
  let currentStart = sorted[0];
  let currentEnd = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    if (differenceInDays(sorted[i], currentEnd) === 1) {
      // Contiguous day
      currentEnd = sorted[i];
    } else {
      // Gap found, push previous range and start new one
      ranges.push({ start: currentStart, end: currentEnd });
      currentStart = sorted[i];
      currentEnd = sorted[i];
    }
  }
  // Push the final range
  ranges.push({ start: currentStart, end: currentEnd });

  return ranges.map(r => ({
    startDate: format(r.start, 'yyyy-MM-dd'),
    endDate: format(r.end, 'yyyy-MM-dd')
  }));
}
