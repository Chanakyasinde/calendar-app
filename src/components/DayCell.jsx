import { memo, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { isToday, isSameMonth, getSelectionState } from '../utils/dateUtils';

const ease = [0.25, 0.1, 0.25, 1];

/**
 * DayCell — Apple Calendar inspired day cell.
 * Physical press-down on click. Smooth scale on select circle.
 * Note dot fades in. Range bands just appear (no animation needed).
 */
const DayCell = memo(function DayCell({
  day,
  currentDate,
  startDate,
  endDate,
  hasNote,
  noteCount,
  onClick,
}) {
  const isCurrentMonth = isSameMonth(day, currentDate);
  const today = isToday(day);
  const selectionState = getSelectionState(day, startDate, endDate);
  const isEndpoint = selectionState === 'start' || selectionState === 'end';
  const [pressed, setPressed] = useState(false);
  const pressTimer = useRef(null);

  const handlePointerDown = useCallback(() => {
    setPressed(true);
  }, []);

  const handlePointerUp = useCallback(() => {
    // small delay so the press state is visible
    pressTimer.current = setTimeout(() => setPressed(false), 100);
  }, []);

  const handleClick = useCallback(() => {
    onClick(day);
  }, [onClick, day]);

  const classNames = [
    'day-cell',
    !isCurrentMonth && 'day-cell--outside',
    today && 'day-cell--today',
    selectionState === 'start' && 'day-cell--start',
    selectionState === 'end' && 'day-cell--end',
    selectionState === 'in-range' && 'day-cell--in-range',
    hasNote && 'day-cell--has-note',
    pressed && 'day-cell--pressed',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={classNames}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => setPressed(false)}
      aria-label={`${day.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })}${today ? ', today' : ''}${hasNote ? `, ${noteCount} note${noteCount > 1 ? 's' : ''}` : ''}`}
      aria-pressed={selectionState !== 'none'}
      role="gridcell"
      tabIndex={isCurrentMonth ? 0 : -1}
    >
      {/* Range connector background */}
      <AnimatePresence>
        {selectionState === 'in-range' && (
          <motion.span
            className="day-cell__range-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          />
        )}
        {selectionState === 'start' && endDate && (
          <motion.span
            className="day-cell__range-bg day-cell__range-bg--right"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          />
        )}
        {selectionState === 'end' && (
          <motion.span
            className="day-cell__range-bg day-cell__range-bg--left"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          />
        )}
      </AnimatePresence>

      {/* Circular selection indicator */}
      <AnimatePresence>
        {isEndpoint && (
          <motion.span
            className="day-cell__circle"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.2, ease }}
          />
        )}
      </AnimatePresence>

      {/* Today indicator */}
      <AnimatePresence>
        {today && !isEndpoint && (
          <motion.span
            className="day-cell__today-circle"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.25, ease }}
          />
        )}
      </AnimatePresence>

      <span className="day-cell__number">{day.getDate()}</span>

      {/* Note dot with subtle entrance */}
      <AnimatePresence>
        {hasNote && (
          <motion.span
            className="day-cell__dot"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease }}
          />
        )}
      </AnimatePresence>
    </button>
  );
});

export default DayCell;
