import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { format } from '../utils/dateUtils';

const ease = [0.25, 0.1, 0.25, 1];
const panelTransition = { duration: 0.35, ease: [0.32, 0.72, 0, 1] };

/**
 * NotesPanel — Notion-style slide panel with polished transitions.
 * Backdrop blurs in with slight delay. Panel uses iOS-style spring-like ease.
 * Note cards stagger in. Save button has press feedback.
 */
export default function NotesPanel({
  isOpen,
  onClose,
  startDate,
  endDate,
  selectedNotes,
  onAddNote,
  onDeleteNote,
  clickCount,
}) {
  const [noteText, setNoteText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 300);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (noteText.trim()) {
      onAddNote(noteText.trim());
      setNoteText('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e);
    }
  };

  const getLabel = () => {
    if (!startDate) return '';
    const s = format(startDate, 'MMM d, yyyy');
    if (endDate) return `${s} – ${format(endDate, 'MMM d, yyyy')}`;
    return s;
  };

  const hasSelection = clickCount > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop with delayed blur */}
          <motion.div
            className="panel-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease }}
            onClick={onClose}
          />

          {/* Panel with iOS-style ease */}
          <motion.aside
            className="panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={panelTransition}
            role="dialog"
            aria-label="Notes"
            aria-modal="true"
          >
            {/* Header */}
            <motion.div
              className="panel__header"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.15, ease }}
            >
              <div>
                <h2 className="panel__title">Notes</h2>
                {hasSelection && (
                  <p className="panel__subtitle">{getLabel()}</p>
                )}
              </div>
              <motion.button
                className="panel__close"
                onClick={onClose}
                aria-label="Close"
                whileTap={{ scale: 0.85 }}
                whileHover={{ backgroundColor: 'var(--bg-hover)' }}
                transition={{ duration: 0.15 }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </motion.button>
            </motion.div>

            {/* Composer with staggered entrance */}
            {hasSelection ? (
              <motion.form
                className="panel__composer"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2, ease }}
              >
                <textarea
                  ref={textareaRef}
                  className="panel__input"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Write a note…"
                  rows={3}
                />
                <div className="panel__composer-footer">
                  <span className="panel__shortcut">
                    <kbd>⌘</kbd><kbd>↵</kbd> to save
                  </span>
                  <motion.button
                    type="submit"
                    className="panel__save-btn"
                    disabled={!noteText.trim()}
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.1 }}
                  >
                    Save note
                  </motion.button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                className="panel__empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <p>Select a date to add notes</p>
              </motion.div>
            )}

            {/* Notes list with staggered cards */}
            <div className="panel__notes">
              <AnimatePresence mode="popLayout">
                {selectedNotes.length > 0 ? (
                  selectedNotes.map((note, index) => (
                    <motion.div
                      key={note.id}
                      className="note"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{
                        opacity: 0,
                        x: 40,
                        transition: { duration: 0.2, ease },
                      }}
                      transition={{
                        duration: 0.25,
                        delay: index * 0.04,
                        ease,
                      }}
                      layout
                    >
                      <div className="note__body">
                        <p className="note__text">{note.text}</p>
                        <span className="note__meta">
                          {format(new Date(note.createdAt), 'MMM d, h:mm a')}
                          {note.isRange && <span className="note__tag">Range</span>}
                        </span>
                      </div>
                      <motion.button
                        className="note__delete"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label="Delete note"
                        whileTap={{ scale: 0.85 }}
                        transition={{ duration: 0.1 }}
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                          <path d="M4.5 5.5h7M5.5 5.5V5a1.5 1.5 0 013 0v.5m2 0l-.5 6.5a1 1 0 01-1 .9H6.5a1 1 0 01-1-.9L5 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </motion.button>
                    </motion.div>
                  ))
                ) : hasSelection ? (
                  <motion.div
                    className="panel__empty-notes"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.25, ease }}
                  >
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" style={{ marginBottom: 12 }}>
                      <rect x="8" y="6" width="24" height="28" rx="4" stroke="currentColor" strokeWidth="1.2" opacity="0.2" />
                      <path d="M14 16h12M14 22h8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.2" />
                    </svg>
                    <p>No notes yet</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
