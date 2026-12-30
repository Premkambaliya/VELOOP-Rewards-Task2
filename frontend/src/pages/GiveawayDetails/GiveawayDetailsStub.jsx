import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Coins, ShieldCheck, Trophy } from 'lucide-react';
import { useGiveaway } from '../../context/GiveawayContext';
import { formatEntryCost } from '../../utils/prizeHelpers';
import styles from './GiveawayDetailsStub.module.css';

export default function GiveawayDetailsStub() {
  const { slug } = useParams();
  const { payload } = useGiveaway();

  const prizes = payload?.currentGiveaway?.prizes || [];
  const prize = prizes.find((p) => p.slug === slug);

  return (
    <div className={styles.page}>
      <nav className={styles.navBar} aria-label="Giveaway Details Navigation">
        <div className="container d-flex align-items-center justify-content-between">
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span className="d-none d-sm-inline">Giveaway Home</span>
            <span className="d-inline d-sm-none">Giveaway</span>
          </Link>
          <span className={styles.brandTag}>VELOOP Rewards</span>
        </div>
      </nav>

      <main className="container py-5">
        {!prize ? (
          <div className={styles.card}>
            <h1 className={styles.title}>Giveaway Not Found</h1>
            <p className={styles.subtitle}>
              We could not find a prize matching <code>{slug}</code>.
            </p>
            <Link to="/" className={styles.backCta}>
              Return to Giveaway Home
            </Link>
          </div>
        ) : (
          <div className={styles.card}>
            <div className="row align-items-center g-4">
              <div className="col-md-5 text-center">
                <div className={styles.imgBox}>
                  <img src={prize.image} alt={prize.name} className={styles.img} />
                </div>
              </div>
              <div className="col-md-7">
                <span className={styles.badge}>{prize.position}</span>
                <h1 className={styles.title}>Win {prize.name}</h1>
                <p className={styles.subtitle}>{prize.shortDescription}</p>

                <div className={styles.metaRow}>
                  <span className={styles.metaItem}>
                    <Coins size={15} aria-hidden="true" />
                    Entry Fee: <strong>{formatEntryCost(prize.entryFee, prize.currency)}</strong>
                  </span>
                  <span className={styles.metaItem}>
                    <Trophy size={15} aria-hidden="true" />
                    Winners: <strong>{prize.winnerCount}</strong>
                  </span>
                </div>

                <div className={styles.phaseNote}>
                  <ShieldCheck size={17} aria-hidden="true" />
                  <span>
                    Route connected in Phase 2. Full balance verification, Entry Fee Confirmation
                    Modal, and Terms &amp; Conditions will be completed in Phase 3.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
