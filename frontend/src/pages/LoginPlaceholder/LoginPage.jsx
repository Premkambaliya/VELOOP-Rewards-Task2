import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { useGiveaway } from '../../context/GiveawayContext';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const { dataSourceMode, loginDemoUser, registerUser } = useGiveaway();
  const navigate = useNavigate();
  const location = useLocation();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('login');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const returnTo = location.state?.from || '/';

  const fillDemoCredentials = () => {
    setDisplayName('Alex (Demo)');
    setEmail('alex@veloop.demo');
    setPassword('Demo@1234');
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerUser({ displayName, email, password });
      } else {
        await loginDemoUser(displayName || email, { email, password });
      }
      navigate(returnTo, { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to authenticate. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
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
            {mode === 'register' && (
              <div className="mb-3">
                <label htmlFor="auth-display-name" className={styles.label}>
                  Full Name
                </label>
                <input
                  id="auth-display-name"
                  type="text"
                  className={styles.input}
                  placeholder="Enter your name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="auth-email" className={styles.label}>
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className={styles.input}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="auth-password" className={styles.label}>
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className={styles.input}
                placeholder="Minimum 6 characters"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {errorMsg && (
              <div className={styles.errorAlert} role="alert">
                {errorMsg}
              </div>
            )}

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {mode === 'login' ? (
                <Lock size={16} aria-hidden="true" />
              ) : (
                <UserPlus size={16} aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Login & Continue'
                    : 'Create Account & Continue'}
              </span>
            </button>
          </form>

          {mode === 'login' && (
            <button
              type="button"
              className={styles.demoFillBtn}
              onClick={fillDemoCredentials}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>Fill Seeded Demo User (alex@veloop.demo)</span>
            </button>
          )}

          <div className={styles.switchRow}>
            <button
              type="button"
              className={styles.switchBtn}
              onClick={() => {
                setErrorMsg('');
                setMode((m) => (m === 'login' ? 'register' : 'login'));
              }}
            >
              {mode === 'login'
                ? 'Need an account? Switch to Create Account'
                : 'Already have an account? Switch to Login'}
            </button>
          </div>

          <p className={styles.demoNote}>
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              {dataSourceMode === 'backend'
                ? 'Connected to live Express + MongoDB Auth API (/api/auth/login & /api/auth/register).'
                : 'Demo mode signs you in locally and returns you to your selected prize.'}
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}
