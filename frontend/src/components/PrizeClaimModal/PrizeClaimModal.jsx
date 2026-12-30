import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, Mail, MapPin, ShieldCheck, X } from 'lucide-react';
import { PRIZE_TYPES, PRIZE_TYPE_CONFIG } from '../../utils/prizeHelpers';
import styles from './PrizeClaimModal.module.css';

const INITIAL_PHYSICAL = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
};

const INITIAL_DIGITAL = {
  email: '',
};

export default function PrizeClaimModal({ isOpen, winner, onSubmitClaim, onClose }) {
  const [physicalForm, setPhysicalForm] = useState(INITIAL_PHYSICAL);
  const [digitalForm, setDigitalForm] = useState(INITIAL_DIGITAL);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setSubmitting(false);
      setErrorMsg('');
      setSubmittedInfo(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!winner) return null;

  const isPhysical = winner.prizeType === PRIZE_TYPES.PHYSICAL;
  const typeMeta = PRIZE_TYPE_CONFIG[winner.prizeType] || PRIZE_TYPE_CONFIG.PHYSICAL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');

    if (isPhysical) {
      if (
        !physicalForm.fullName.trim() ||
        !/^\d{10}$/.test(physicalForm.phone.replace(/\D/g, '').slice(-10)) ||
        !physicalForm.address.trim() ||
        !physicalForm.city.trim() ||
        !physicalForm.state.trim() ||
        !/^\d{6}$/.test(physicalForm.pinCode.trim())
      ) {
        setErrorMsg('Please complete all shipping fields with a valid 10-digit phone and 6-digit PIN.');
        return;
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(digitalForm.email.trim())) {
      setErrorMsg('Please enter a valid email address to receive your gift card.');
      return;
    }

    setSubmitting(true);
    const res = await onSubmitClaim(winner, isPhysical ? physicalForm : digitalForm);
    setSubmitting(false);

    if (res?.ok) {
      setSubmittedInfo(res);
    } else {
      setErrorMsg(res?.message || 'Unable to submit claim right now.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!submitting) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="claim-modal-title"
            className={styles.modalCard}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
          >
            {!submittedInfo ? (
              <>
                <div className={styles.header}>
                  <div>
                    <span className={styles.kicker}>
                      {isPhysical ? <MapPin size={13} /> : <Mail size={13} />}
                      {typeMeta.claimMethod}
                    </span>
                    <h2 id="claim-modal-title" className={styles.title}>
                      {isPhysical ? 'Claim Your Prize' : 'Claim Gift Card'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    className={styles.closeBtn}
                    onClick={onClose}
                    disabled={submitting}
                    aria-label="Close prize claim modal"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className={styles.prizeStrip}>
                  <span>You won</span>
                  <strong>{winner.prizeName}</strong>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                  {isPhysical ? (
                    <div className="row g-3">
                      <div className="col-12">
                        <label htmlFor="claim-full-name" className={styles.label}>
                          Full Name
                        </label>
                        <input
                          id="claim-full-name"
                          type="text"
                          className={styles.input}
                          placeholder="Enter recipient full name"
                          value={physicalForm.fullName}
                          onChange={(e) =>
                            setPhysicalForm((p) => ({ ...p, fullName: e.target.value }))
                          }
                          required
                        />
                      </div>
                      <div className="col-12">
                        <label htmlFor="claim-phone" className={styles.label}>
                          Phone Number
                        </label>
                        <input
                          id="claim-phone"
                          type="tel"
                          className={styles.input}
                          placeholder="10-digit mobile number"
                          value={physicalForm.phone}
                          onChange={(e) =>
                            setPhysicalForm((p) => ({ ...p, phone: e.target.value }))
                          }
                          required
                        />
                      </div>
                      <div className="col-12">
                        <label htmlFor="claim-address" className={styles.label}>
                          Complete Address
                        </label>
                        <textarea
                          id="claim-address"
                          rows={2}
                          className={styles.input}
                          placeholder="House/Flat No., Street, Landmark"
                          value={physicalForm.address}
                          onChange={(e) =>
                            setPhysicalForm((p) => ({ ...p, address: e.target.value }))
                          }
                          required
                        />
                      </div>
                      <div className="col-12 col-sm-4">
                        <label htmlFor="claim-city" className={styles.label}>
                          City
                        </label>
                        <input
                          id="claim-city"
                          type="text"
                          className={styles.input}
                          value={physicalForm.city}
                          onChange={(e) => setPhysicalForm((p) => ({ ...p, city: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="col-6 col-sm-4">
                        <label htmlFor="claim-state" className={styles.label}>
                          State
                        </label>
                        <input
                          id="claim-state"
                          type="text"
                          className={styles.input}
                          value={physicalForm.state}
                          onChange={(e) =>
                            setPhysicalForm((p) => ({ ...p, state: e.target.value }))
                          }
                          required
                        />
                      </div>
                      <div className="col-6 col-sm-4">
                        <label htmlFor="claim-pin" className={styles.label}>
                          PIN Code
                        </label>
                        <input
                          id="claim-pin"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          className={styles.input}
                          placeholder="6 digits"
                          value={physicalForm.pinCode}
                          onChange={(e) =>
                            setPhysicalForm((p) => ({ ...p, pinCode: e.target.value }))
                          }
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mb-3">
                      <label htmlFor="claim-giftcard-email" className={styles.label}>
                        Email Address
                      </label>
                      <input
                        id="claim-giftcard-email"
                        type="email"
                        className={styles.input}
                        placeholder="Enter email where you want to receive your gift card"
                        value={digitalForm.email}
                        onChange={(e) => setDigitalForm({ email: e.target.value })}
                        required
                      />
                      <span className={styles.fieldHint}>
                        No physical delivery address is needed for gift card rewards.
                      </span>
                    </div>
                  )}

                  {errorMsg && (
                    <div className={styles.errorBox} role="alert">
                      {errorMsg}
                    </div>
                  )}

                  <p className={styles.privacyNote}>
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>
                      Claim details are encrypted and never displayed on public winner lists.
                    </span>
                  </p>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.cancelBtn}
                      onClick={onClose}
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button type="submit" className={styles.submitBtn} disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 size={16} className={styles.spin} aria-hidden="true" />
                          <span>Submitting claim...</span>
                        </>
                      ) : (
                        <span>Submit Claim</span>
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className={styles.successWrap}>
                <div className={styles.successIcon}>
                  <CheckCircle2 size={36} aria-hidden="true" />
                </div>
                <h2 id="claim-modal-title" className={styles.successTitle}>
                  Claim Submitted ✓
                </h2>
                <p className={styles.successText}>
                  Our team will process your <strong>{submittedInfo.prizeName}</strong> claim.
                  Updates will appear in your verification tracker.
                </p>
                <button type="button" className={styles.submitBtn} onClick={onClose}>
                  Done
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
