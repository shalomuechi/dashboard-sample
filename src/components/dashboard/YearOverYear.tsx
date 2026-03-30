'use client';

import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './YearOverYear.module.css';

interface YearOverYearProps {
  current: MonthlySummary;
}

export function YearOverYear({ current }: YearOverYearProps) {
  // 前年データ（デモ用固定係数）
  const prevRevenue = Math.round(current.revenue.total * 0.92);
  const prevExpenses = Math.round(current.expenses.total * 0.94);
  const prevProfit = prevRevenue - prevExpenses;

  const data = [
    {
      name: '売上',
      今年: current.revenue.total,
      前年: prevRevenue,
      change: ((current.revenue.total - prevRevenue) / prevRevenue * 100).toFixed(1),
    },
    {
      name: '経費',
      今年: current.expenses.total,
      前年: prevExpenses,
      change: ((current.expenses.total - prevExpenses) / prevExpenses * 100).toFixed(1),
    },
    {
      name: '営業利益',
      今年: current.operatingProfit,
      前年: prevProfit,
      change: prevProfit !== 0 ? ((current.operatingProfit - prevProfit) / Math.abs(prevProfit) * 100).toFixed(1) : '—',
    },
  ];

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>前年同月比較</h3>
      <div className={styles.items}>
        {data.map((item) => {
          const changeNum = parseFloat(item.change as string);
          const isPositive = !isNaN(changeNum) && changeNum >= 0;
          // 経費は増えると悪い
          const isGood = item.name === '経費' ? !isPositive : isPositive;
          return (
            <div key={item.name} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemName}>{item.name}</span>
                <span className={`${styles.changeRate} ${isGood ? styles.good : styles.bad}`}>
                  {isPositive ? '+' : ''}{item.change}%
                </span>
              </div>
              <div className={styles.bars}>
                <div className={styles.barRow}>
                  <span className={styles.barLabel}>今年</span>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{
                      width: `${(item.今年 / Math.max(item.今年, item.前年)) * 100}%`,
                      background: 'var(--primary)',
                    }} />
                  </div>
                  <span className={styles.barValue}>{formatAmount(item.今年)}</span>
                </div>
                <div className={styles.barRow}>
                  <span className={styles.barLabel}>前年</span>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{
                      width: `${(item.前年 / Math.max(item.今年, item.前年)) * 100}%`,
                      background: 'var(--secondary)',
                      opacity: 0.4,
                    }} />
                  </div>
                  <span className={styles.barValue}>{formatAmount(item.前年)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
