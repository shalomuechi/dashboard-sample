'use client';

import { Shield, AlertTriangle } from 'lucide-react';
import { formatAmount } from '@/lib/simulation';
import styles from './RunwayDisplay.module.css';

interface RunwayDisplayProps {
  runwayMonths: number;
  currentBalance: number;
  dangerThreshold: number;
  cautionThreshold: number;
}

export function RunwayDisplay({ runwayMonths, currentBalance, dangerThreshold, cautionThreshold }: RunwayDisplayProps) {
  const isImmediate = runwayMonths === 0;
  const isInfinite = runwayMonths < 0;

  // ゲージの範囲: 0 〜 dangerThreshold * 2 (= 安全圏の上限の目安)
  const gaugeMax = dangerThreshold * 2;
  const balancePct = Math.min(100, Math.max(0, (currentBalance / gaugeMax) * 100));
  const dangerPct = (dangerThreshold / gaugeMax) * 100;
  const cautionPct = (cautionThreshold / gaugeMax) * 100;

  const status = currentBalance < dangerThreshold ? 'danger'
    : currentBalance < cautionThreshold ? 'caution'
    : 'safe';

  const distanceToDanger = currentBalance - dangerThreshold;
  const distanceToSafe = cautionThreshold - currentBalance;

  let message: string;
  if (isImmediate) {
    message = `危険水準を${formatAmount(Math.abs(distanceToDanger))}下回っています`;
  } else if (status === 'caution') {
    message = `安全圏まであと${formatAmount(distanceToSafe)}`;
  } else if (isInfinite) {
    message = `危険水準から${formatAmount(distanceToDanger)}の余裕`;
  } else {
    message = `現状ペースだと${runwayMonths}か月で危険水準に到達`;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        {status === 'safe' ? <Shield className={styles.iconSafe} /> : <AlertTriangle className={styles.iconDanger} />}
        <h3 className={styles.title}>資金安全度</h3>
        <span className={`${styles.statusBadge} ${styles[status]}`}>
          {status === 'safe' ? '安全' : status === 'caution' ? '注意' : '危険'}
        </span>
      </div>

      {/* ゲージ */}
      <div className={styles.gauge}>
        <div className={styles.gaugeTrack}>
          {/* 危険ゾーン (0〜danger) */}
          <div className={styles.gaugeDanger} style={{ width: `${dangerPct}%` }} />
          {/* 注意ゾーン (danger〜caution) */}
          <div className={styles.gaugeCaution} style={{ left: `${dangerPct}%`, width: `${cautionPct - dangerPct}%` }} />
          {/* 安全ゾーン (caution〜100%) */}
          <div className={styles.gaugeSafe} style={{ left: `${cautionPct}%`, width: `${100 - cautionPct}%` }} />

          {/* 現在位置マーカー */}
          <div className={`${styles.marker} ${styles[status]}`} style={{ left: `${balancePct}%` }}>
            <div className={styles.markerDot} />
            <div className={styles.markerLabel}>{formatAmount(currentBalance)}</div>
          </div>
        </div>

        {/* ラベル */}
        <div className={styles.gaugeLabels}>
          <span className={styles.gaugeLabel} style={{ left: `${dangerPct}%` }}>
            危険水準 {formatAmount(dangerThreshold)}
          </span>
          <span className={styles.gaugeLabel} style={{ left: `${cautionPct}%` }}>
            安全ライン
          </span>
        </div>
      </div>

      {/* メッセージ */}
      <div className={`${styles.message} ${styles[status]}`}>
        {message}
      </div>

      {/* ランウェイ */}
      {runwayMonths > 0 && (
        <div className={styles.runway}>
          <span className={styles.runwayLabel}>ランウェイ</span>
          <div className={styles.runwayBar}>
            {Array.from({ length: Math.min(Math.ceil(runwayMonths), 12) }, (_, i) => (
              <div key={i} className={`${styles.runwayBlock} ${i < Math.floor(runwayMonths) ? styles.runwayFilled : styles.runwayPartial}`} />
            ))}
          </div>
          <span className={styles.runwayValue}>{runwayMonths}か月</span>
        </div>
      )}
    </div>
  );
}
