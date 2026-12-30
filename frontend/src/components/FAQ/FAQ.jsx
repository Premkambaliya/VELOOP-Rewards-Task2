import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './FAQ.module.css';

export default function FAQ({ items }) {
  const [openId, setOpenId] = useState(items?.[0]?.id || null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="giveaway-faq" className={styles.section} aria-labelledby="faq-heading">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <span className={styles.kicker}>
              <HelpCircle size={13} aria-hidden="true" />
              Common Questions
            </span>
            <h2 id="faq-heading" className={styles.heading}>
              Frequently Asked Questions
            </h2>
            <p className={styles.lead}>
              Everything you need to know about participating, winner selection, and claiming rewards
              on VELOOP Rewards.
            </p>
          </div>

          <div className="col-lg-8">
            <div className={styles.accordionList}>
              {items.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id} className={styles.item}>
                    <button
                      type="button"
                      className={styles.trigger}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        size={18}
                        className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className={styles.panelWrap}
                        >
                          <p className={styles.answer}>{item.answer}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
