import { Timer } from 'lucide-react';
import styles from './RunwayDisplay.module.css';

interface RunwayDisplayProps {
  runwayMonths: number;
}

export function RunwayDisplay({ runwayMonths }: RunwayDisplayProps) {
  const isImmediate = runwayMonths === 0;
  const isInfinite = runwayMonths < 0;

  let message: string;
  let className: string;

  if (isImmediate) {
    message = '既に危険水準を下回っています';
    className = styles.danger;
  } else if (isInfinite) {
    message = '現状ペースでは危険水準に達しません';
    className = styles.safe;
  } else {
    message = `危険水準まで: あと ${runwayMonths} か月`;
    className = runwayMonths <= 3 ? styles.danger : runwayMonths <= 6 ? styles.caution : styles.safe;
  }

  return (
    <div className={`${styles.container} ${className}`}>
      <Timer className={styles.icon} />
      <span className={styles.label}>ランウェイ</span>
      <span className={styles.value}>{message}</span>
    </div>
  );
}
