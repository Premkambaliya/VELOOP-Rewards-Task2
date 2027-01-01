import { ArrowUp, Coins, HelpCircle, Lock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer({ variant = 'home' }) {
  const isDetails = variant === 'details';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={styles.footer} aria-label="VELOOP Rewards Footer">
      <div className={styles.topGlow} aria-hidden="true" />
      <div className="container">
        <div className="row g-4 pb-4">
          {/* Column 1: VELOOP Branding & Trust Note */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className={styles.brandRow}>
              <span className={styles.brandMark} aria-hidden="true">
                VR
              </span>
              <div>
                <strong className={styles.brandName}>VELOOP Rewards</strong>
                <span className={styles.brandTag}>Transparent Community Giveaways</span>
              </div>
            </div>
            <p className={styles.brandDesc}>
              Upfront entry costs, database-verified participation, privacy-masked winner announcements,
              and type-driven prize claims built with zero-trust integrity.
            </p>
            <div className={styles.trustPill}>
              <ShieldCheck size={14} className={styles.emeraldIcon} aria-hidden="true" />
              <span>Privacy-Protected Winners • Server-Verified Rules</span>
            </div>
          </div>

          {/* Column 2: Giveaway Navigation */}
          <div className="col-6 col-md-3 col-lg-2">
            <h3 className={styles.colTitle}>Giveaways</h3>
            <ul className={styles.linkList}>
              <li>
                <Link to="/">Giveaway Home</Link>
              </li>
              <li>
                {isDetails ? (
                  <Link to="/#featured-giveaways">Featured Rewards</Link>
                ) : (
                  <a href="#featured-giveaways">Featured Rewards</a>
                )}
              </li>
              <li>
                {isDetails ? (
                  <Link to="/#how-to-participate">How It Works</Link>
                ) : (
                  <a href="#how-to-participate">How It Works</a>
                )}
              </li>
              <li>
                {isDetails ? (
                  <Link to="/#winners-section">Winners &amp; History</Link>
                ) : (
                  <a href="#winners-section">Winners &amp; History</a>
                )}
              </li>
            </ul>
          </div>

          {/* Column 3: Rules, Terms & Privacy (PDF Section 101) */}
          <div className="col-6 col-md-3 col-lg-3">
            <h3 className={styles.colTitle}>Rules &amp; Transparency</h3>
            <ul className={styles.linkList}>
              <li>
                {isDetails ? (
                  <a href="#terms-conditions">Rules &amp; Terms</a>
                ) : (
                  <a href="#giveaway-rules">Giveaway Rules</a>
                )}
              </li>
              <li>
                {isDetails ? (
                  <a href="#important-info-heading">Privacy &amp; Restrictions</a>
                ) : (
                  <a href="#giveaway-faq">FAQ &amp; Eligibility</a>
                )}
              </li>
              <li>
                <Link to="/login">Account Sign In</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Currencies & Support */}
          <div className="col-12 col-md-12 col-lg-3">
            <h3 className={styles.colTitle}>Currencies &amp; Support</h3>
            <div className={styles.currencyRow} aria-label="Supported virtual currencies">
              <span className={styles.currencyChip}>
                <Coins size={12} aria-hidden="true" /> VEs
              </span>
              <span className={styles.currencyChip}>
                <Coins size={12} aria-hidden="true" /> SVEs
              </span>
              <span className={styles.currencyChip}>
                <Coins size={12} aria-hidden="true" /> Tokens
              </span>
            </div>
            <p className={styles.supportCopy}>
              <HelpCircle size={14} aria-hidden="true" />
              <span>Have questions? Contact VELOOP Rewards support.</span>
            </p>
            <button type="button" className={styles.backTopBtn} onClick={scrollToTop}>
              <span>Back to Top</span>
              <ArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Bottom Legal & Security Strip (cleared from bottom-right Demo States pill) */}
        <div className={styles.bottomBar}>
          <span className={styles.copyright}>
            © {new Date().getFullYear()} VELOOP Rewards. All rights reserved.
          </span>
          <span className={styles.securityNote}>
            <Lock size={13} aria-hidden="true" />
            One participation per user per giveaway event • Privacy-masked winner IDs
          </span>
        </div>
      </div>
    </footer>
  );
}
