import { motion, AnimatePresence } from 'framer-motion';

const ease = [0.25, 0.1, 0.25, 1];
const transition = { duration: 0.2, ease };

/**
 * Header — Notion-style navigation bar with physical micro-interactions.
 * Nav buttons have press-down states. Theme icon cross-fades with scale.
 */
export default function Header({
  monthLabel,
  yearLabel,
  onPrev,
  onNext,
  onToday,
  darkMode,
  onToggleDarkMode,
}) {
  return (
    <header className="calendar-header">
      <div className="calendar-header__left">
        {/* Grouped navigation pill */}
        <div className="calendar-header__nav-group">
          <motion.button
            className="calendar-header__nav-btn"
            onClick={onPrev}
            aria-label="Previous month"
            whileTap={{ scale: 0.88 }}
            transition={{ duration: 0.1 }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.button>
          <div className="calendar-header__nav-divider" />
          <motion.button
            className="calendar-header__nav-btn"
            onClick={onNext}
            aria-label="Next month"
            whileTap={{ scale: 0.88 }}
            transition={{ duration: 0.1 }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 12l4-4-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.button>
        </div>

        {/* Month/Year label with blur transition */}
        <div className="calendar-header__title">
          <AnimatePresence mode="wait">
            <motion.span
              key={monthLabel + yearLabel}
              className="calendar-header__label"
              initial={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              transition={{ duration: 0.25, ease }}
            >
              {monthLabel}{' '}
              <span className="calendar-header__year">{yearLabel}</span>
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="calendar-header__right">
        <motion.button
          className="calendar-header__text-btn"
          onClick={onToday}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.1 }}
        >
          Today
        </motion.button>

        <motion.button
          className="calendar-header__icon-btn"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Light mode' : 'Dark mode'}
          whileTap={{ scale: 0.88 }}
          transition={{ duration: 0.1 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {darkMode ? (
              <motion.svg
                key="sun"
                width="16" height="16" viewBox="0 0 24 24" fill="none"
                initial={{ opacity: 0, scale: 0.8, rotate: -30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8, rotate: 30 }}
                transition={{ duration: 0.2, ease }}
              >
                <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </motion.svg>
            ) : (
              <motion.svg
                key="moon"
                width="16" height="16" viewBox="0 0 24 24" fill="none"
                initial={{ opacity: 0, scale: 0.8, rotate: 30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8, rotate: -30 }}
                transition={{ duration: 0.2, ease }}
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </header>
  );
}
