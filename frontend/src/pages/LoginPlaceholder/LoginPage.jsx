import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useGiveaway } from '../../context/GiveawayContext';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const { loginDemoUser } = useGiveaway();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('Alex (VE10025)');
  const [mode, setMode] = useState('login');

  const returnTo = location.state?.from || '/';

  const handleSubmit = (e) => {
    e.preventDefault();
    loginDemoUser(name);
    navigate(returnTo, { replace: true });
  };

  return (
    <div className={styles.page}>
      <nav className={styles.navBar}>
        <div className="container">
          <Link to={returnTo} className={styles.backLink}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Giveaway</span>
          </Link>
        </div>
      </nav>

      <main className="container py-5">
        <div className={styles.authCard}>
          <div className={styles.brandBadge}>
            <span className={styles.brandMark}>VR</span>
            <strong>VELOOP Rewards</strong>
          </div>

          <h1 className={styles.title}>
            {mode === 'login' ? 'Sign In to Participate' : 'Create VELOOP Account'}
          </h1>
          <p className={styles.subtitle}>
            Authenticated participation protects giveaways against duplicate and unauthorized entries.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="demo-account-name" className={styles.label}>
                Account Name / Demo User ID
              </label>
              <input
                id="demo-account-name"
                type="text"
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="demo-password" className={styles.label}>
                Password (Demo Mode)
              </label>
              <input
                id="demo-password"
                type="password"
                className={styles.input}
                defaultValue="veloop-demo"
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn}>
              <Lock size={16} aria-hidden="true" />
              <span>{mode === 'login' ? 'Login & Continue' : 'Create Account & Continue'}</span>
            </button>
          </form>

          <div className={styles.switchRow}>
            <button
              type="button"
              className={styles.switchBtn}
              onClick={() => setMode((m) => (m === 'login' ? 'register' : 'login'))}
            >
              {mode === 'login'
                ? 'Need an account? Switch to Create Account'
                : 'Already have an account? Switch to Login'}
            </button>
          </div>

          <p className={styles.demoNote}>
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Demo login signs you in as user VE10025 and returns you to your selected prize.</span>
          </p>
        </div>
      </main>
    </div>
  );
}
