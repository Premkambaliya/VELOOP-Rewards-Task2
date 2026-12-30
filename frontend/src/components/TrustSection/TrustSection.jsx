import { Award, Eye, Lock, Scale } from 'lucide-react';
import styles from './TrustSection.module.css';

const ICON_MAP = {
  eye: Eye,
  lock: Lock,
  scale: Scale,
  award: Award,
};

export default function TrustSection({ pillars }) {
  return (
    <section className={styles.section} aria-labelledby="trust-section-heading">
      <div className="container">
        <div className={styles.containerCard}>
          <div className="mb-4">
            <span className={styles.kicker}>Built on Integrity</span>
            <h2 id="trust-section-heading" className={styles.heading}>
              Why Users Trust VELOOP Giveaways
            </h2>
          </div>

          <div className="row g-3 g-lg-4">
            {pillars.map((pillar) => {
              const Icon = ICON_MAP[pillar.iconKey] || Eye;
              return (
                <div key={pillar.id} className="col-12 col-sm-6 col-lg-3">
                  <div className={styles.pillarCard}>
                    <div className={styles.iconWrap} aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <h3 className={styles.pillarTitle}>{pillar.title}</h3>
                    <p className={styles.pillarDesc}>{pillar.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
