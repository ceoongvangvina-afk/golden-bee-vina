import { SITE_CONFIG } from '@/domain/config/site.config';
import styles from './WebGLFallbackHero.module.css';

export function WebGLFallbackHero() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div className={styles.medallion}>
        <img
          src={SITE_CONFIG.logoSvgPath}
          alt=""
          className={styles.logo}
          width={280}
          height={280}
        />
      </div>
    </div>
  );
}
