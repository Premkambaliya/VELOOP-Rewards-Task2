import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import { formatEntryCost } from '../../utils/prizeHelpers';
import styles from './EntryConfirmModal.module.css';

export default function EntryConfirmModal({
  isOpen,
  prize,
  userBalance,
  onConfirm,
  onClose,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setSubmitting(false);
      setSuccessData(null);
      setErrorMsg('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!prize) return null;

  const currentBalance = Number(userBalance || 0);
  const entryFee = Number(prize.entryFee || 0);
  const balanceAfter = Math.max(0, currentBalance - entryFee);

  const handleConfirmClick = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg('');

    const result = await onConfirm(prize);
    setSubmitting(false);

    if (result?.ok) {
      setSuccessData(result);
    } else {
      setErrorMsg(result?.message || 'Unable to complete participation. Please try again.');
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
            aria-labelledby="confirm-modal-title"
            className={styles.modalCard}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            {!successData ? (
              <>
                <div className={styles.modalHeader}>
                  <h2 id="confirm-modal-title" className={styles.modalTitle}>
                    Confirm Participation
                  </h2>
                  <button
                    type="button"
                    className={styles.closeBtn}
                    onClick={onClose}
                    disabled={submitting}
                    aria-label="Close confirmation modal"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className={styles.prizeBanner}>
                  <img src={prize.image} alt={prize.name} className={styles.prizeThumb} />
                  <div>
                    <span className={styles.prizeOverline}>{prize.position}</span>
                    <strong className={styles.prizeName}>{prize.name}</strong>
                  </div>
                </div>

                <div className={styles.ledgerBox}>
                  <div className={styles.ledgerRow}>
                    <span>Entry Fee</span>
                    <strong className="tabular-nums">
                      {formatEntryCost(entryFee, prize.currency)}
                    </strong>
                  </div>
                  <div className={styles.ledgerRow}>
                    <span>Your Balance</span>
                    <strong className="tabular-nums">
                      {formatEntryCost(currentBalance, prize.currency)}
                    </strong>
                  </div>
                  <div className={`${styles.ledgerRow} ${styles.ledgerTotal}`}>
                    <span>Balance After Joining</span>
                    <strong className="tabular-nums text-emerald">
                      {formatEntryCost(balanceAfter, prize.currency)}
                    </strong>
                  </div>
                </div>

                <p className={styles.legalNotice}>
                  <ShieldCheck size={15} aria-hidden="true" />
                  <span>
                    By continuing, you confirm that you have reviewed the giveaway rules and terms.
                  </span>
                </p>

                {errorMsg && (
                  <div className={styles.errorBox} role="alert">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className={styles.actionRow}>
                  <button
                    type="button"
                    className={styles.cancelBtn}
                    onClick={onClose}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className={styles.confirmBtn}
                    onClick={handleConfirmClick}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className={styles.spinIcon} aria-hidden="true" />
                        <span>Joining Giveaway...</span>
                      </>
                    ) : (
                      <span>Confirm &amp; Join</span>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <motion.div
                className={styles.successState}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className={styles.successIconWrap}>
                  <CheckCircle2 size={38} aria-hidden="true" />
                </div>
                <h2 id="confirm-modal-title" className={styles.successTitle}>
                  You&apos;re In!
                </h2>
                <p className={styles.successText}>
                  Your participation for the <strong>{prize.name}</strong> giveaway has been
                  successfully recorded.
                </p>

                <div className={styles.successSummary}>
                  <div>
                    <span>Entry Fee</span>
                    <strong className="tabular-nums">
                      {formatEntryCost(successData.deductedAmount, successData.currency)}
                    </strong>
                  </div>
                  <div>
                    <span>Updated Balance</span>
                    <strong className="tabular-nums">
                      {formatEntryCost(successData.balanceAfter, successData.currency)}
                    </strong>
                  </div>
                </div>

                <p className={styles.goodLuck}>Good luck! Winners are announced after countdown ends.</p>

                <button type="button" className={styles.confirmBtn} onClick={onClose}>
                  View Giveaway
                </button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
