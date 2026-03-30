'use client';

import { Target } from 'lucide-react';
import type { MonthlySummary, Parameters } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './GoalTracker.module.css';

interface GoalTrackerProps {
  monthlySummary: MonthlySummary[];
  params: Parameters;
}

interface GoalCard {
  label: string;
  actual: string;
  target: string;
  pct: number;
  gap: string;
  pace: string | null;
  isAchieved: boolean;
}

function CircularGauge({ pct, isAchieved }: { pct: number; isAchieved: boolean }) {
  const size = 96;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(100, Math.max(0, pct));
  const offset = circumference - (clampedPct / 100) * circumference;

  const color = isAchieved ? 'var(--success)' : pct >= 80 ? 'var(--success)' : pct >= 60 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div className={styles.gauge}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="var(--background)" strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className={styles.gaugePct} style={{ color }}>
        {Math.round(pct)}%
      </div>
    </div>
  );
}

export function GoalTracker({ monthlySummary, params }: GoalTrackerProps) {
  const targets = params.targets;
  const currentIdx = monthlySummary.findIndex(m => m.month === params.currentMonth);
  const current = monthlySummary[currentIdx];
  const monthsElapsed = currentIdx + 1;
  const monthsRemaining = 12 - monthsElapsed;

  // 1. 年間売上
  const cumulativeRevenue = monthlySummary.slice(0, currentIdx + 1).reduce((s, m) => s + m.revenue.total, 0);
  const revenueGap = targets.annualRevenue - cumulativeRevenue;
  const requiredMonthlyRevenue = monthsRemaining > 0 ? revenueGap / monthsRemaining : 0;

  // 2. 月間営業利益
  const profitGap = targets.monthlyProfit - current.operatingProfit;

  // 3. 期末残高
  const balanceGap = targets.yearEndBalance - current.monthEndBalance;
  const requiredMonthlyNet = monthsRemaining > 0 ? balanceGap / monthsRemaining : 0;

  // 4. 営業利益率
  const marginGap = targets.operatingMargin - current.operatingMargin;

  // 5. 人件費率
  const currentPersonnelRatio = current.expenses.personnel / current.revenue.total * 100;
  const personnelExcess = currentPersonnelRatio - targets.personnelRatio;

  const goals: GoalCard[] = [
    {
      label: '年間売上',
      actual: formatAmount(cumulativeRevenue),
      target: formatAmount(targets.annualRevenue),
      pct: (cumulativeRevenue / targets.annualRevenue) * 100,
      gap: revenueGap > 0 ? `あと${formatAmount(revenueGap)}` : '達成',
      pace: revenueGap > 0 && monthsRemaining > 0 ? `月${formatAmount(requiredMonthlyRevenue)}必要` : null,
      isAchieved: revenueGap <= 0,
    },
    {
      label: '月間利益',
      actual: formatAmount(current.operatingProfit),
      target: formatAmount(targets.monthlyProfit),
      pct: Math.max(0, (current.operatingProfit / targets.monthlyProfit) * 100),
      gap: profitGap > 0 ? `あと${formatAmount(profitGap)}` : '達成',
      pace: null,
      isAchieved: profitGap <= 0,
    },
    {
      label: '期末残高',
      actual: formatAmount(current.monthEndBalance),
      target: formatAmount(targets.yearEndBalance),
      pct: (current.monthEndBalance / targets.yearEndBalance) * 100,
      gap: balanceGap > 0 ? `あと${formatAmount(balanceGap)}` : '達成',
      pace: balanceGap > 0 && monthsRemaining > 0 ? `月${formatAmount(requiredMonthlyNet)}純増必要` : null,
      isAchieved: balanceGap <= 0,
    },
    {
      label: '利益率',
      actual: `${current.operatingMargin.toFixed(1)}%`,
      target: `${targets.operatingMargin}%`,
      pct: Math.max(0, (current.operatingMargin / targets.operatingMargin) * 100),
      gap: marginGap > 0 ? `あと${marginGap.toFixed(1)}pt` : '達成',
      pace: null,
      isAchieved: marginGap <= 0,
    },
    {
      label: '人件費率',
      actual: `${currentPersonnelRatio.toFixed(1)}%`,
      target: `${targets.personnelRatio}%以下`,
      pct: currentPersonnelRatio <= targets.personnelRatio ? 100 : Math.max(0, 100 - personnelExcess * 10),
      gap: personnelExcess > 0 ? `${personnelExcess.toFixed(1)}pt超過` : '達成',
      pace: personnelExcess > 0 ? `${formatAmount(Math.round(current.revenue.total * personnelExcess / 100))}削減必要` : null,
      isAchieved: personnelExcess <= 0,
    },
  ];

  // 重点課題
  const worstGoal = goals.filter(g => !g.isAchieved).sort((a, b) => a.pct - b.pct)[0];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Target className={styles.headerIcon} />
        <h3 className={styles.title}>経営目標の達成状況</h3>
        <span className={styles.period}>{monthsElapsed}/12か月経過</span>
      </div>

      <div className={styles.grid}>
        {goals.map((goal) => (
          <div key={goal.label} className={`${styles.card} ${goal.isAchieved ? styles.cardAchieved : ''}`}>
            <span className={styles.cardLabel}>{goal.label}</span>
            <CircularGauge pct={goal.pct} isAchieved={goal.isAchieved} />
            <div className={styles.cardValues}>
              <span className={styles.cardActual}>{goal.actual}</span>
              <span className={styles.cardTarget}>/ {goal.target}</span>
            </div>
            <span className={`${styles.cardGap} ${goal.isAchieved ? styles.achieved : styles.notAchieved}`}>
              {goal.gap}
            </span>
            {goal.pace && <span className={styles.cardPace}>{goal.pace}</span>}
          </div>
        ))}
      </div>

      {worstGoal && (
        <div className={styles.advice}>
          <span className={styles.adviceLabel}>重点課題</span>
          <span className={styles.adviceText}>
            {worstGoal.label}（達成率{Math.round(worstGoal.pct)}%）の改善が最優先です。{worstGoal.pace || ''}
          </span>
        </div>
      )}
    </div>
  );
}
