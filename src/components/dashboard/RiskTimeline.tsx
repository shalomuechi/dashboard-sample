'use client';

import { AlertTriangle, TrendingUp, Flag, Lightbulb } from 'lucide-react';
import type { MonthlySummary, Parameters, SimulationResult } from '@/lib/types';
import { formatAmount, getStatus } from '@/lib/simulation';
import styles from './RiskTimeline.module.css';

interface RiskTimelineProps {
  monthlySummary: MonthlySummary[];
  simResult: SimulationResult;
  params: Parameters;
  onMonthClick: (month: string) => void;
}

interface TimelineMonth {
  month: string;
  label: string;
  balance: number;
  status: 'safe' | 'caution' | 'danger';
  isCurrent: boolean;
  isForecast: boolean;
  events: string[];
  action: string | null;
}

function generateActions(m: MonthlySummary, prev: MonthlySummary | null, monthlySummary: MonthlySummary[], idx: number): string | null {
  // 赤字サービスがあれば改善提案
  const lossServices = m.revenue.byService
    .map((rs, i) => ({ name: rs.service, profit: rs.amount - (m.expenses.byService[i]?.amount || 0) }))
    .filter(s => s.profit < 0);
  if (lossServices.length > 0) {
    return `${lossServices[0].name}のコスト見直しを優先`;
  }

  // 残高がdangerなら資金繰り対策
  if (m.status === 'danger') {
    return '資金繰り対策を最優先で実施';
  }

  // 残高がcautionからsafeに復帰する月なら投資検討
  if (prev && prev.status !== 'safe' && m.status === 'safe') {
    return '設備投資の再検討が可能に';
  }

  // 人件費率が高い
  if (m.expenses.personnel / m.revenue.total > 0.60) {
    return '人員配置の最適化を検討';
  }

  return null;
}

export function RiskTimeline({ monthlySummary, simResult, params, onMonthClick }: RiskTimelineProps) {
  const currentIdx = monthlySummary.findIndex(m => m.month === params.currentMonth);
  const maxBalance = Math.max(...monthlySummary.map(m => m.monthEndBalance), ...simResult.forecastBalances);

  // 実績月
  const actualMonths: TimelineMonth[] = monthlySummary.slice(currentIdx).map((m, i) => {
    const prev = i > 0 ? monthlySummary[currentIdx + i - 1] : (currentIdx > 0 ? monthlySummary[currentIdx - 1] : null);
    const events: string[] = [];

    if (m.expenses.capex > 30000000) events.push(`設備投資 ${formatAmount(m.expenses.capex)}`);
    if (prev && m.revenue.total > prev.revenue.total * 1.05) events.push('売上増加');
    if (prev && m.status !== prev.status) {
      if (m.status === 'safe') events.push('安全圏復帰');
      if (m.status === 'danger') events.push('危険水準突入');
    }

    return {
      month: m.month,
      label: m.month.slice(5) + '月',
      balance: m.monthEndBalance,
      status: m.status,
      isCurrent: m.month === params.currentMonth,
      isForecast: false,
      events,
      action: generateActions(m, prev, monthlySummary, currentIdx + i),
    };
  });

  // 予測月
  const lastActual = monthlySummary[monthlySummary.length - 1];
  const forecastMonths: TimelineMonth[] = simResult.forecastBalances.map((balance, i) => {
    const d = new Date(params.currentMonth + '-01');
    d.setMonth(d.getMonth() + i + 1);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const status = simResult.statuses[i] || getStatus(balance, params);

    // 予測月がmonthlySummaryに含まれていたらスキップ
    if (monthlySummary.find(m => m.month === monthStr)) return null;

    const prevBalance = i === 0 ? monthlySummary[monthlySummary.length - 1]?.monthEndBalance : simResult.forecastBalances[i - 1];
    const prevStatus = i === 0 ? lastActual?.status : (simResult.statuses[i - 1] || 'safe');
    const events: string[] = [];
    if (status !== prevStatus) {
      if (status === 'safe') events.push('安全圏復帰見込み');
      if (status === 'danger') events.push('危険水準突入見込み');
    }

    let action: string | null = null;
    if (status === 'safe' && prevStatus !== 'safe') {
      action = '投資計画の再開を検討';
    }

    return {
      month: monthStr,
      label: monthStr.slice(5) + '月',
      balance,
      status,
      isCurrent: false,
      isForecast: true,
      events,
      action,
    };
  }).filter((m): m is TimelineMonth => m !== null);

  const allMonths = [...actualMonths, ...forecastMonths];

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>経営ロードマップ</h3>
      <div className={styles.timelineWrapper}>
        {/* 基準ライン（全月に共通で横断） */}
        <div className={styles.referenceLines} style={{ height: '100px' }}>
          <div className={styles.dangerRef} style={{ bottom: `${(params.dangerThreshold / maxBalance) * 100}%` }}>
            <span className={styles.refLabel}>危険水準</span>
          </div>
          <div className={styles.cautionRef} style={{ bottom: `${(params.dangerThreshold * (1 + params.cautionBandPercent / 100) / maxBalance) * 100}%` }}>
            <span className={styles.refLabel}>安全ライン</span>
          </div>
        </div>
        <div className={styles.timeline}>
        {allMonths.map((m) => {
          const barHeight = maxBalance > 0 ? Math.max(8, (m.balance / maxBalance) * 100) : 8;
          return (
            <div
              key={m.month}
              className={`${styles.month} ${m.isCurrent ? styles.current : ''} ${m.isForecast ? styles.forecast : ''}`}
              onClick={() => !m.isForecast && onMonthClick(m.month)}
            >
              <div className={styles.barWrapper}>
                <div
                  className={`${styles.bar} ${styles[m.status]}`}
                  style={{ height: `${barHeight}%` }}
                />
              </div>
              <div className={styles.labels}>
                <div className={styles.monthLabel}>{m.label}</div>
                <div className={styles.balanceLabel}>{formatAmount(m.balance)}</div>
                {m.events.length > 0 && (
                  <div className={styles.events}>
                    {m.events.map((e, i) => (
                      <span key={i} className={`${styles.event} ${styles[m.status]}`}>{e}</span>
                    ))}
                  </div>
                )}
                {m.action && (
                  <div className={styles.action}>
                    <Lightbulb className={styles.actionIcon} />
                    <span>{m.action}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
