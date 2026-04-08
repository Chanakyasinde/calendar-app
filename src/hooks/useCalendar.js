import { useState, useCallback, useEffect } from 'react';
import {
  addMonths,
  subMonths,
  isBefore,
  isSameDay,
  dateToKey,
  getDateKeysInRange,
} from '../utils/dateUtils';

const NOTES_STORAGE_KEY = 'calendar-notes';

/**
 * Load notes from localStorage
 */
function loadNotes() {
  try {
    const stored = localStorage.getItem(NOTES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

/**
 * Save notes to localStorage
 */
function saveNotes(notes) {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch (e) {
    console.error('Failed to save notes:', e);
  }
}

/**
 * Core calendar hook — manages month navigation,
 * date range selection, and notes state.
 */
export function useCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [clickCount, setClickCount] = useState(0);
  const [notes, setNotes] = useState(loadNotes);
  const [notesPanelOpen, setNotesPanelOpen] = useState(false);

  // Persist notes to localStorage whenever they change
  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  // Navigate to previous month
  const prevMonth = useCallback(() => {
    setCurrentDate((prev) => subMonths(prev, 1));
  }, []);

  // Navigate to next month
  const nextMonth = useCallback(() => {
    setCurrentDate((prev) => addMonths(prev, 1));
  }, []);

  // Go to today
  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
    setStartDate(null);
    setEndDate(null);
    setClickCount(0);
  }, []);

  /**
   * Handle date click with 3-click cycle:
   * 1st click → set start date
   * 2nd click → set end date (swap if before start)
   * 3rd click → reset
   */
  const handleDateClick = useCallback(
    (day) => {
      const nextClick = clickCount + 1;

      if (nextClick === 1) {
        setStartDate(day);
        setEndDate(null);
        setClickCount(1);
      } else if (nextClick === 2) {
        // Ensure start is always before end
        if (isBefore(day, startDate)) {
          setEndDate(startDate);
          setStartDate(day);
        } else if (isSameDay(day, startDate)) {
          // Same date clicked — treat as single date selection
          setEndDate(null);
          setClickCount(1);
          return;
        } else {
          setEndDate(day);
        }
        setClickCount(2);
      } else {
        // Reset
        setStartDate(null);
        setEndDate(null);
        setClickCount(0);
      }
    },
    [clickCount, startDate]
  );

  /**
   * Add a note to the current selection (single date or range)
   */
  const addNote = useCallback(
    (text) => {
      if (!startDate || !text.trim()) return;

      const dateKeys = getDateKeysInRange(startDate, endDate);
      const timestamp = Date.now();

      // Use a single shared ID so getSelectedNotes can deduplicate
      const noteId = `note-${timestamp}`;

      setNotes((prev) => {
        const updated = { ...prev };
        dateKeys.forEach((key) => {
          if (!updated[key]) updated[key] = [];
          updated[key].push({
            id: noteId,
            text: text.trim(),
            createdAt: timestamp,
            isRange: dateKeys.length > 1,
            rangeStart: dateToKey(startDate),
            rangeEnd: endDate ? dateToKey(endDate) : null,
          });
        });
        return updated;
      });
    },
    [startDate, endDate]
  );

  /**
   * Delete a note by its id from all date keys
   */
  const deleteNote = useCallback((noteId) => {
    setNotes((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((key) => {
        updated[key] = updated[key].filter((n) => n.id !== noteId);
        if (updated[key].length === 0) delete updated[key];
      });
      return updated;
    });
  }, []);

  /**
   * Get notes for the current selection
   */
  const getSelectedNotes = useCallback(() => {
    if (!startDate) return [];

    const dateKeys = getDateKeysInRange(startDate, endDate);
    const seen = new Set();
    const result = [];

    dateKeys.forEach((key) => {
      if (notes[key]) {
        notes[key].forEach((note) => {
          if (!seen.has(note.id)) {
            seen.add(note.id);
            result.push(note);
          }
        });
      }
    });

    return result.sort((a, b) => b.createdAt - a.createdAt);
  }, [startDate, endDate, notes]);

  /**
   * Check if a date has notes
   */
  const hasNotes = useCallback(
    (date) => {
      const key = dateToKey(date);
      return notes[key] && notes[key].length > 0;
    },
    [notes]
  );

  /**
   * Get note count for a date
   */
  const getNoteCount = useCallback(
    (date) => {
      const key = dateToKey(date);
      return notes[key] ? notes[key].length : 0;
    },
    [notes]
  );

  return {
    currentDate,
    startDate,
    endDate,
    clickCount,
    notes,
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
  };
}
