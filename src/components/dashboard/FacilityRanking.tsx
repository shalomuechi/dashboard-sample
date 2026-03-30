'use client';

import { Trophy } from 'lucide-react';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './FacilityRanking.module.css';

interface FacilityRankingProps {
  current: MonthlySummary;
}

export function FacilityRanking({ current }: FacilityRankingProps) {
  const rankings = current.revenue.byService.map((rs, i) => {
    const expense = current.expenses.byService[i]?.amount || 0;
    const profit = rs.amount - expense;
    const margin = rs.amount > 0 ? (profit / rs.amount) * 100 : 0;
    return { service: rs.service, revenue: rs.amount, expense, profit, margin };
  }).sort((a, b) => b.profit - a.profit);

  const maxAbsProfit = Math.max(...rankings.map(r => Math.abs(r.profit)));

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Trophy className={styles.headerIcon} />
        <h3 className={styles.title}>事業別収益ランキング</h3>
      </div>
      <div className={styles.list}>
        {rankings.map((item, i) => {
          const barWidth = maxAbsProfit > 0 ? (Math.abs(item.profit) / maxAbsProfit) * 100 : 0;
          const isProfit = item.profit >= 0;
          return (
            <div key={item.service} className={styles.item}>
              <span className={styles.rank}>{i + 1}</span>
              <div className={styles.info}>
                <div className={styles.nameRow}>
                  <span className={styles.name}>{item.service}</span>
                  <span className={`${styles.profitValue} ${isProfit ? styles.positive : styles.negative}`}>
                    {formatAmount(item.profit)}
                  </span>
                </div>
                <div className={styles.barArea}>
                  {isProfit ? (
                    <div className={styles.barTrack}>
                      <div className={styles.barPositive} style={{ width: `${barWidth}%` }} />
                    </div>
                  ) : (
                    <div className={styles.barTrack}>
                      <div className={styles.barNegative} style={{ width: `${barWidth}%` }} />
                    </div>
                  )}
                </div>
                <div className={styles.subInfo}>
                  <span>売上 {formatAmount(item.revenue)}</span>
                  <span>経費 {formatAmount(item.expense)}</span>
                  <span>利益率 {item.margin.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
