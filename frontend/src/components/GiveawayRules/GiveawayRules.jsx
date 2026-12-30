import { FileCheck2, ShieldAlert } from 'lucide-react';
import styles from './GiveawayRules.module.css';

export default function GiveawayRules({ rules }) {
  return (
    <section id="giveaway-rules" className={styles.section} aria-labelledby="rules-heading">
      <div className="container">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
          <div>
            <span className={styles.kicker}>Participation Policy</span>
            <h2 id="rules-heading" className={styles.heading}>
              Giveaway Rules &amp; Guidelines
            </h2>
            <p className={styles.lead}>
              Clear guidelines ensure fair eligibility, verified winner selection, and transparent
              prize fulfillment for all participants.
            </p>
          </div>
          <span className={styles.policyNote}>
            <ShieldAlert size={15} aria-hidden="true" />
            Anti-abuse protections enforced server-side
          </span>
        </div>

        <div className="row g-3">
          {rules.map((rule, idx) => (
            <div key={rule.id} className="col-12 col-md-6 col-lg-4">
              <article className={styles.ruleCard}>
                <div className={styles.ruleHeader}>
                  <span className={styles.ruleIndex}>{String(idx + 1).padStart(2, '0')}</span>
                  <FileCheck2 size={16} className={styles.ruleIcon} aria-hidden="true" />
                </div>
                <h3 className={styles.ruleTitle}>{rule.title}</h3>
                <p className={styles.ruleDetail}>{rule.detail}</p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
