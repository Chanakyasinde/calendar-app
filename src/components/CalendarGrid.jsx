import { AnimatePresence, motion } from 'framer-motion';
import DayCell from './DayCell';
import { getCalendarDays, WEEKDAYS, dateToKey } from '../utils/dateUtils';

const ease = [0.25, 0.1, 0.25, 1];

/**
 * CalendarGrid — 7-column grid with fluid month transitions.
 * Directional slide + subtle blur during swap. Weekdays fade in on mount.
 */
export default function CalendarGrid({
  currentDate,
  startDate,
  endDate,
  onDateClick,
  hasNotes,
  getNoteCount,
  direction,
}) {
  const days = getCalendarDays(currentDate);
  const slideX = direction === 'next' ? 60 : direction === 'prev' ? -60 : 0;

  return (
    <div className="calendar-grid" role="grid" aria-label="Calendar">
      <div className="calendar-grid__weekdays" role="row">
        {WEEKDAYS.map((day, i) => (
          <motion.div
            key={day}
            className="calendar-grid__weekday"
            role="columnheader"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease, delay: i * 0.03 }}
          >
            {day}
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${currentDate.getFullYear()}-${currentDate.getMonth()}`}
          className="calendar-grid__days"
          role="rowgroup"
          initial={{ opacity: 0, x: slideX, filter: 'blur(3px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, x: -slideX, filter: 'blur(3px)' }}
          transition={{ duration: 0.28, ease }}
        >
          {days.map((day) => (
            <DayCell
              key={dateToKey(day)}
              day={day}
              currentDate={currentDate}
              startDate={startDate}
              endDate={endDate}
              hasNote={hasNotes(day)}
              noteCount={getNoteCount(day)}
              onClick={onDateClick}
            />
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
