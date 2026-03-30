'use client';

import { Scale } from 'lucide-react';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './BreakevenAnalysis.module.css';

interface BreakevenAnalysisProps {
  current: MonthlySummary;
}

export function BreakevenAnalysis({ current }: BreakevenAnalysisProps) {
  const FIXED_COST_RATIO = 0.6; // 経費の60%が固定費（デモ仮定）

  const services = current.revenue.byService.map((rs, i) => {
    const expense = current.expenses.byService[i]?.amount || 0;
    const fixedCost = expense * FIXED_COST_RATIO;
    const variableCost = expense - fixedCost;
    const variableCostRatio = rs.amount > 0 ? variableCost / rs.amount : 0;
    const breakevenRevenue = variableCostRatio < 1 ? Math.round(fixedCost / (1 - variableCostRatio)) : Infinity;
    const surplus = rs.amount - breakevenRevenue; // 正なら黒字余裕、負なら不足
    const margin = rs.amount > 0 ? ((rs.amount - expense) / rs.amount) * 100 : 0;

    return {
      service: rs.service,
      revenue: rs.amount,
      breakeven: breakevenRevenue,
      surplus,
      margin,
      isAbove: surplus >= 0,
    };
  }).sort((a, b) => b.surplus - a.surplus);

  const maxRevenue = Math.max(...services.map(s => Math.max(s.revenue, s.breakeven === Infinity ? 0 : s.breakeven)));

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Scale className={styles.headerIcon} />
        <h3 className={styles.title}>損益分岐点分析</h3>
        <span className={styles.note}>固定費比率60%で試算</span>
      </div>
      <div className={styles.list}>
        {services.map((item) => {
          const revenueWidth = maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;
          const breakevenWidth = maxRevenue > 0 && item.breakeven !== Infinity ? (item.breakeven / maxRevenue) * 100 : 0;
          return (
            <div key={item.service} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.serviceName}>{item.service}</span>
                <span className={`${styles.surplusValue} ${item.isAbove ? styles.positive : styles.negative}`}>
                  {item.isAbove ? `+${formatAmount(item.surplus)} 余裕` : `${formatAmount(Math.abs(item.surplus))} 不足`}
                </span>
              </div>
              <div className={styles.barArea}>
                <div className={styles.barTrack}>
                  <div className={`${styles.revenueBar} ${item.isAbove ? styles.barGreen : styles.barRed}`}
                    style={{ width: `${revenueWidth}%` }} />
                  {item.breakeven !== Infinity && (
                    <div className={styles.breakevenMarker} style={{ left: `${breakevenWidth}%` }}>
                      <div className={styles.breakevenLine} />
                      <span className={styles.breakevenLabel}>BEP</span>
                    </div>
                  )}
                </div>
              </div>
              <div className={styles.itemFooter}>
                <span>売上 {formatAmount(item.revenue)}</span>
                <span>損益分岐 {item.breakeven === Infinity ? '—' : formatAmount(item.breakeven)}</span>
                <span>利益率 {item.margin.toFixed(1)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
