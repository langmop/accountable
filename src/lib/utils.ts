import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Get the current calendar date string (YYYY-MM-DD)
 * This changes at midnight (12 AM / 00:00)
 */
export function getCurrentDate(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

/**
 * Check if current time is past the deadline (12 PM / noon)
 * within the current calendar day
 */
export function isPastDeadline(now: Date = new Date()): boolean {
  const hour = now.getHours()
  return hour >= 12 // Past 12:00 PM (noon)
}

/**
 * Get time remaining until deadline in minutes
 */
export function getMinutesUntilDeadline(now: Date = new Date()): number {
  const hour = now.getHours()
  const minute = now.getMinutes()
  const currentMinutes = hour * 60 + minute
  const deadlineMinutes = 12 * 60 // 12 PM = 720 minutes
  return deadlineMinutes - currentMinutes
}
