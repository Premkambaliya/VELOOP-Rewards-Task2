import { ArrowRight, CheckCircle2, Ticket, Trophy, UserCheck } from 'lucide-react';
import { USER_STATES } from '../../utils/prizeHelpers';
import styles from './HowToParticipate.module.css';

const ICON_MAP = {
  userCheck: UserCheck,
  checkCircle: CheckCircle2,
  ticket: Ticket,
  trophy: Trophy,
};

export default function HowToParticipate({ steps, userStatus, userState, onActionClick }) {
  const entries = Number(userStatus?.entriesCount || 0);
  const goal = Number(userStatus?.targetEntriesGoal || 40);
  const progressPct = Math.min(100, Math.round((entries / goal) * 100));
  const isVisitor = userState === USER_STATES.VISITOR || !userStatus?.isLoggedIn;
  const isEmptyParticipation = isVisitor || entries === 0;

  return (
    <section
      id="how-to-participate"
      className={styles.section}
      aria-labelledby="how-to-participate-heading"
    >
      <div className="container">
        <div className="row align-items-end mb-4 g-3">
          <div className="col-lg-7">
            <span className={styles.kicker}>Simple, Transparent Flow</span>
            <h2 id="how-to-participate-heading" className={styles.heading}>
              How to Participate?
            </h2>
            <p className={styles.lead}>
              Every giveaway follows a clear four-step process with transparent entry costs and
              verified winner announcements.
            </p>
          </div>
          <div className="col-lg-5">
            {/* Entry System Card (handles No Active Participation empty state) */}
            <div className={styles.entryCard}>
              <div className={styles.entryTop}>
                <div>
                  <span className={styles.entryLabel}>
                    {isEmptyParticipation ? 'No Active Participation' : 'Your Entries'}
                  </span>
                  <div className={`${styles.entryCount} tabular-nums`}>
                    {isEmptyParticipation ? (
                      <span>0 Entries</span>
                    ) : (
                      <>
                        <strong>{entries}</strong> Entries
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.entryCta}
                  onClick={onActionClick}
                >
                  <span>{isVisitor ? 'Login to Participate' : 'Earn More Entries'}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
              <div
                className={styles.progressTrack}
                role="progressbar"
                aria-valuenow={entries}
                aria-valuemin={0}
                aria-valuemax={goal}
                aria-label="Entry progress"
              >
                <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
              </div>
              <p className={styles.entryHint}>
                {isEmptyParticipation
                  ? 'Join the giveaway to start earning entries.'
                  : 'Complete eligible tasks to earn more entries before the countdown ends.'}
              </p>
            </div>
          </div>
        </div>

        {/* Visual Step-by-Step Timeline */}
        <div className="row g-3 g-lg-4">
          {steps.map((item, idx) => {
            const Icon = ICON_MAP[item.iconKey] || Ticket;
            return (
              <div key={item.step} className="col-12 col-sm-6 col-lg-3">
                <article className={styles.stepCard}>
                  <div className={styles.stepHeader}>
                    <span className={styles.stepNumber}>{item.step}</span>
                    <div className={styles.stepIcon} aria-hidden="true">
                      <Icon size={18} />
                    </div>
                  </div>
                  <h3 className={styles.stepTitle}>{item.title}</h3>
                  <p className={styles.stepDesc}>{item.description}</p>
                  {idx < steps.length - 1 && (
                    <span className={styles.connectorArrow} aria-hidden="true">
                      <ArrowRight size={15} />
                    </span>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
