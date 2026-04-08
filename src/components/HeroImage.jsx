import { motion, AnimatePresence } from 'framer-motion';

const ease = [0.25, 0.1, 0.25, 1];

/**
 * HeroImage — Cinematic hero with smooth parallax-style zoom on hover.
 * Month text transitions with blur dissolve.
 */
export default function HeroImage({ monthLabel, yearLabel }) {
  return (
    <motion.div
      className="hero-image"
      whileHover="hover"
      initial="rest"
      animate="rest"
    >
      <motion.img
        src="/hero.png"
        alt="Calendar hero"
        className="hero-image__img"
        loading="eager"
        variants={{
          rest: { scale: 1 },
          hover: { scale: 1.04 },
        }}
        transition={{ duration: 0.6, ease }}
      />
      <div className="hero-image__overlay" />
      <div className="hero-image__content">
        <AnimatePresence mode="wait">
          <motion.h1
            className="hero-image__month"
            key={monthLabel}
            initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
            transition={{ duration: 0.35, ease }}
          >
            {monthLabel}
          </motion.h1>
        </AnimatePresence>
        <AnimatePresence mode="wait">
          <motion.p
            className="hero-image__year"
            key={yearLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, delay: 0.06 }}
          >
            {yearLabel}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
