import { useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from '../utils/dateUtils';
import { useCalendar } from '../hooks/useCalendar';
import HeroImage from './HeroImage';
import Header from './Header';
import CalendarGrid from './CalendarGrid';
import NotesPanel from './NotesPanel';

const ease = [0.25, 0.1, 0.25, 1];

/**
 * Calendar — Root component with polished micro-interactions.
 * Selection bar slides up from below. Card has entrance animation.
 */
export default function Calendar({ darkMode, onToggleDarkMode }) {
  const {
    currentDate,
    startDate,
    endDate,
    clickCount,
    notesPanelOpen,
    setNotesPanelOpen,
    prevMonth,
    nextMonth,
    goToToday,
    handleDateClick,
    addNote,
    deleteNote,
    getSelectedNotes,
    hasNotes,
    getNoteCount,
  } = useCalendar();

  const [direction, setDirection] = useState(null);

  const handlePrev = useCallback(() => {
    setDirection('prev');
    prevMonth();
  }, [prevMonth]);

  const handleNext = useCallback(() => {
    setDirection('next');
    nextMonth();
  }, [nextMonth]);

  const handleToday = useCallback(() => {
    setDirection(null);
    goToToday();
  }, [goToToday]);

  const monthLabel = format(currentDate, 'MMMM');
  const yearLabel = format(currentDate, 'yyyy');
  const selectedNotes = useMemo(() => getSelectedNotes(), [getSelectedNotes]);

  const selectionLabel = useMemo(() => {
    if (!startDate) return null;
    const s = format(startDate, 'MMM d');
    return endDate ? `${s} – ${format(endDate, 'MMM d')}` : s;
  }, [startDate, endDate]);

  const dayCount = useMemo(() => {
    if (!startDate || !endDate) return null;
    const diff = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    return `${diff} day${diff !== 1 ? 's' : ''}`;
  }, [startDate, endDate]);

  return (
    <div className="calendar-wrapper">
      <motion.div
        className="calendar-card"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease }}
      >
        <HeroImage monthLabel={monthLabel} yearLabel={yearLabel} />

        <div className="calendar-body">
          <Header
            monthLabel={monthLabel}
            yearLabel={yearLabel}
            onPrev={handlePrev}
            onNext={handleNext}
            onToday={handleToday}
            darkMode={darkMode}
            onToggleDarkMode={onToggleDarkMode}
          />

          <CalendarGrid
            currentDate={currentDate}
            startDate={startDate}
            endDate={endDate}
            onDateClick={handleDateClick}
            hasNotes={hasNotes}
            getNoteCount={getNoteCount}
            direction={direction}
          />

          {/* Selection bar with slide-up animation */}
          <AnimatePresence>
            {clickCount > 0 && (
              <motion.div
                className="selection-bar"
                initial={{ opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.97 }}
                transition={{ duration: 0.25, ease }}
              >
                <div className="selection-bar__info">
                  <span className="selection-bar__label">{selectionLabel}</span>
                  {dayCount && (
                    <span className="selection-bar__days">{dayCount}</span>
                  )}
                  {selectedNotes.length > 0 && (
                    <span className="selection-bar__count">
                      {selectedNotes.length} note{selectedNotes.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <motion.button
                  className="selection-bar__btn"
                  onClick={() => setNotesPanelOpen(true)}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.1 }}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ marginRight: 5 }}>
                    <path d="M11.5 1.5l3 3-8 8H3.5v-3l8-8z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Add note
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <NotesPanel
        isOpen={notesPanelOpen}
        onClose={() => setNotesPanelOpen(false)}
        startDate={startDate}
        endDate={endDate}
        selectedNotes={selectedNotes}
        onAddNote={addNote}
        onDeleteNote={deleteNote}
        clickCount={clickCount}
      />
    </div>
  );
}
