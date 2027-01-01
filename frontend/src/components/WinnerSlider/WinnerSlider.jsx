import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './WinnerSlider.module.css';

export default function WinnerSlider({ messages = [], isLiveBackend = false }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!messages.length || paused) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [messages.length, paused]);

  if (!messages.length) return null;

  const current = messages[index];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + messages.length) % messages.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % messages.length);
  };

  return (
    <section
      className={styles.section}
      aria-label="Recent Giveaway Winner Announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="container">
        <div className={styles.sliderBar}>
          <div className={styles.leftTag}>
            <Award size={15} aria-hidden="true" />
            <span>Winner Highlights</span>
          </div>

          <div className={styles.messageViewport} aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                className={styles.messageSlide}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
              >
                <span className={styles.maskedId}>{current.maskedUserId}</span>
                <span>
                  won <strong>{current.prizeName}</strong>
                </span>
                <span className={styles.eventMeta}>• {current.giveawayTitle}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className={styles.controls}>
            <span className={styles.demoTag}>{isLiveBackend ? 'Verified Feed' : 'Demo Feed'}</span>
            <button
              type="button"
              className={styles.navBtn}
              onClick={handlePrev}
              aria-label="Previous winner highlight"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className={styles.navBtn}
              onClick={handleNext}
              aria-label="Next winner highlight"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
