import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  addMonths,
  subMonths,
  isToday,
  isBefore,
  isAfter,
  parseISO,
} from 'date-fns';

/**
 * Generate all calendar days for a given month,
 * including leading/trailing days for grid alignment.
 * Week starts on Monday.
 */
export function getCalendarDays(date) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
}

/**
 * Weekday labels starting from Monday
 */
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Format a date to a storage-friendly key (YYYY-MM-DD)
 */
export function dateToKey(date) {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Determine the selection state of a given day
 * relative to a start/end selection range.
 *
 * Returns: 'start' | 'end' | 'in-range' | 'none'
 */
export function getSelectionState(day, startDate, endDate) {
  if (!startDate) return 'none';

  if (isSameDay(day, startDate)) return 'start';

  if (endDate && isSameDay(day, endDate)) return 'end';

  if (
    endDate &&
    isAfter(day, startDate) &&
    isBefore(day, endDate)
  ) {
    return 'in-range';
  }

  return 'none';
}

/**
 * Get all date keys within a range (inclusive)
 */
export function getDateKeysInRange(startDate, endDate) {
  if (!startDate) return [];
  if (!endDate) return [dateToKey(startDate)];

  const start = isBefore(startDate, endDate) ? startDate : endDate;
  const end = isAfter(endDate, startDate) ? endDate : startDate;

  return eachDayOfInterval({ start, end }).map(dateToKey);
}

export {
  format,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  isBefore,
  isAfter,
  parseISO,
};
