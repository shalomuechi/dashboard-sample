'use client';

import { AlertTriangle, AlertCircle, ShieldCheck, ChevronDown } from 'lucide-react';
import type { Status } from '@/lib/types';
import { formatOku } from '@/lib/simulation';
import styles from './ConclusionCard.module.css';

interface ConclusionCardProps {
  status: Status;
  mainCause: string;
  balance: number;
  dangerThreshold: number;
  onViewCause: () => void;
}

const statusConfig = {
  safe: { label: '安全', icon: ShieldCheck, className: 'safe' },
  caution: { label: '注意', icon: AlertCircle, className: 'caution' },
  danger: { label: '危険', icon: AlertTriangle, className: 'danger' },
} as const;

export function ConclusionCard({ status, mainCause, balance, dangerThreshold, onViewCause }: ConclusionCardProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const gap = balance - dangerThreshold;

  return (
    <div className={`${styles.card} ${styles[config.className]}`}>
      <div className={styles.statusRow}>
        <Icon className={styles.statusIcon} />
        <span className={styles.statusLabel}>今月の結論: {config.label}</span>
      </div>
      <p className={styles.cause}>{mainCause}</p>
      {status === 'danger' && (
        <p className={styles.warning}>危険水準を下回っています。大口出金を確認してください</p>
      )}
      {status === 'caution' && (
        <p className={styles.warning}>危険水準に近づいています（あと{formatOku(gap)}）</p>
      )}
      <button className={styles.ctaBtn} onClick={onViewCause}>
        原因を見る <ChevronDown size={16} />
      </button>
    </div>
  );
}
