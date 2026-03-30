'use client';

import { Target, TrendingUp, TrendingDown } from 'lucide-react';
import type { MonthlySummary, Parameters } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './GoalTracker.module.css';

interface GoalTrackerProps {
  monthlySummary: MonthlySummary[];
  params: Parameters;
}

interface GoalItem {
  label: string;
  actual: string;
  target: string;
  progressPct: number;
  gap: string;
  pace: string | null;
  isAchieved: boolean;
  isInverse?: boolean; // 人件費率のように低いほうが良い場合
}

export function GoalTracker({ monthlySummary, params }: GoalTrackerProps) {
  const targets = params.targets;
  const currentIdx = monthlySummary.findIndex(m => m.month === params.currentMonth);
  const current = monthlySummary[currentIdx];

  // 会計年度の月数計算（9月始まり）
  const monthsElapsed = currentIdx + 1;
  const monthsRemaining = 12 - monthsElapsed;

  // 1. 年間売上
  const cumulativeRevenue = monthlySummary.slice(0, currentIdx + 1).reduce((s, m) => s + m.revenue.total, 0);
  const revenueGap = targets.annualRevenue - cumulativeRevenue;
  const requiredMonthlyRevenue = monthsRemaining > 0 ? revenueGap / monthsRemaining : 0;
  const revenuePct = Math.min(150, (cumulativeRevenue / targets.annualRevenue) * 100);

  // 2. 月間営業利益
  const profitPct = Math.min(150, (current.operatingProfit / targets.monthlyProfit) * 100);
  const profitGap = targets.monthlyProfit - current.operatingProfit;

  // 3. 期末残高
  const balancePct = Math.min(150, (current.monthEndBalance / targets.yearEndBalance) * 100);
  const balanceGap = targets.yearEndBalance - current.monthEndBalance;
  const requiredMonthlyNet = monthsRemaining > 0 ? balanceGap / monthsRemaining : 0;

  // 4. 営業利益率
  const marginPct = Math.min(150, (current.operatingMargin / targets.operatingMargin) * 100);
  const marginGap = targets.operatingMargin - current.operatingMargin;

  // 5. 人件費率（低いほうが良い）
  const currentPersonnelRatio = current.expenses.personnel / current.revenue.total * 100;
  const personnelExcess = currentPersonnelRatio - targets.personnelRatio;
  // 達成 = 実績 <= 目標
  const personnelPct = currentPersonnelRatio <= targets.personnelRatio
    ? 100
    : Math.max(0, 100 - (personnelExcess / targets.personnelRatio) * 100);

  const goals: GoalItem[] = [
    {
      label: '年間売上',
      actual: formatAmount(cumulativeRevenue),
      target: formatAmount(targets.annualRevenue),
      progressPct: revenuePct,
      gap: revenueGap > 0 ? `あと${formatAmount(revenueGap)}` : '達成',
      pace: revenueGap > 0 && monthsRemaining > 0 ? `残り${monthsRemaining}か月で月平均${formatAmount(requiredMonthlyRevenue)}が必要` : null,
      isAchieved: revenueGap <= 0,
    },
    {
      label: '月間営業利益',
      actual: formatAmount(current.operatingProfit),
      target: formatAmount(targets.monthlyProfit),
      progressPct: Math.max(0, profitPct),
      gap: profitGap > 0 ? `あと${formatAmount(profitGap)}` : '達成',
      pace: profitGap > 0 ? `売上増加またはコスト${formatAmount(profitGap)}削減が必要` : null,
      isAchieved: profitGap <= 0,
    },
    {
      label: '期末残高',
      actual: formatAmount(current.monthEndBalance),
      target: formatAmount(targets.yearEndBalance),
      progressPct: balancePct,
      gap: balanceGap > 0 ? `あと${formatAmount(balanceGap)}` : '達成',
      pace: balanceGap > 0 && monthsRemaining > 0 ? `月${formatAmount(requiredMonthlyNet)}の純増が必要` : null,
      isAchieved: balanceGap <= 0,
    },
    {
      label: '営業利益率',
      actual: `${current.operatingMargin.toFixed(1)}%`,
      target: `${targets.operatingMargin}%`,
      progressPct: Math.max(0, marginPct),
      gap: marginGap > 0 ? `あと${marginGap.toFixed(1)}pt` : '達成',
      pace: null,
      isAchieved: marginGap <= 0,
    },
    {
      label: '人件費率',
      actual: `${currentPersonnelRatio.toFixed(1)}%`,
      target: `${targets.personnelRatio}%以下`,
      progressPct: personnelPct,
      gap: personnelExcess > 0 ? `${personnelExcess.toFixed(1)}pt超過` : '達成',
      pace: personnelExcess > 0 ? `人件費${formatAmount(Math.round(current.revenue.total * personnelExcess / 100))}の削減が必要` : null,
      isAchieved: personnelExcess <= 0,
      isInverse: true,
    },
  ];

  // 最も乖離が大きい目標のアドバイス
  const worstGoal = goals
    .filter(g => !g.isAchieved)
    .sort((a, b) => a.progressPct - b.progressPct)[0];

  function getBarColor(pct: number, isAchieved: boolean): string {
    if (isAchieved) return 'var(--success)';
    if (pct >= 80) return 'var(--success)';
    if (pct >= 60) return 'var(--warning)';
    return 'var(--danger)';
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Target className={styles.headerIcon} />
        <h3 className={styles.title}>経営目標の達成状況</h3>
        <span className={styles.period}>会計年度 {monthsElapsed}/12か月経過</span>
      </div>

      <div className={styles.goals}>
        {goals.map((goal) => (
          <div key={goal.label} className={styles.goalItem}>
            <div className={styles.goalHeader}>
              <span className={styles.goalLabel}>{goal.label}</span>
              <span className={styles.goalValues}>
                <span className={styles.goalActual}>{goal.actual}</span>
                <span className={styles.goalSeparator}>/</span>
                <span className={styles.goalTarget}>{goal.target}</span>
              </span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressBar}
                style={{
                  width: `${Math.min(100, goal.progressPct)}%`,
                  background: getBarColor(goal.progressPct, goal.isAchieved),
                }}
              />
              {/* 100%ラインマーカー */}
              <div className={styles.targetLine} />
            </div>
            <div className={styles.goalFooter}>
              <span className={`${styles.goalGap} ${goal.isAchieved ? styles.achieved : styles.notAchieved}`}>
                {goal.isAchieved ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {goal.gap}
              </span>
              {goal.pace && <span className={styles.goalPace}>{goal.pace}</span>}
            </div>
          </div>
        ))}
      </div>

      {worstGoal && (
        <div className={styles.advice}>
          <span className={styles.adviceLabel}>重点課題:</span>
          <span className={styles.adviceText}>
            {worstGoal.label}の達成率が{Math.round(worstGoal.progressPct)}%と最も低い状況です。{worstGoal.pace || '改善策の検討が必要です。'}
          </span>
        </div>
      )}
    </div>
  );
}
