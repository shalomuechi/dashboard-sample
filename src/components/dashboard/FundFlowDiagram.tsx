'use client';

import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './FundFlowDiagram.module.css';

interface FundFlowDiagramProps {
  current: MonthlySummary;
}

interface FlowItem {
  label: string;
  amount: number;
  color: string;
}

export function FundFlowDiagram({ current }: FundFlowDiagramProps) {
  const inflows: FlowItem[] = current.revenue.byService
    .filter(s => s.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .map((s, i) => ({
      label: s.service,
      amount: s.amount,
      color: ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff', '#f97316', '#fb923c'][i] || '#94a3b8',
    }));

  const outflows: FlowItem[] = [
    { label: '人件費', amount: current.expenses.personnel, color: '#ef4444' },
    { label: '委託費', amount: current.expenses.outsourcing, color: '#f97316' },
    { label: '家賃・地代', amount: current.expenses.rent, color: '#f59e0b' },
    { label: '借入返済', amount: current.expenses.loanRepayment, color: '#8b5cf6' },
    { label: '水道光熱', amount: current.expenses.utilities, color: '#84cc16' },
    { label: 'その他', amount: current.expenses.other, color: '#64748b' },
  ].filter(item => item.amount > 0)
   .sort((a, b) => b.amount - a.amount);

  if (current.expenses.capex > 0) {
    outflows.push({ label: '設備投資', amount: current.expenses.capex, color: '#06b6d4' });
    outflows.sort((a, b) => b.amount - a.amount);
  }

  const maxTotal = Math.max(current.revenue.total, current.expenses.total);
  const barMaxHeight = 280;

  function renderColumn(items: FlowItem[], total: number, align: 'left' | 'right') {
    return items.map((item) => {
      const height = Math.max(16, (item.amount / maxTotal) * barMaxHeight);
      const pct = ((item.amount / total) * 100).toFixed(1);
      return (
        <div key={item.label} className={styles.flowItem} style={{ height: `${height}px` }}>
          <div
            className={styles.flowBar}
            style={{
              background: item.color,
              height: '100%',
              borderRadius: align === 'left' ? '3px 0 0 3px' : '0 3px 3px 0',
            }}
          />
          <div className={`${styles.flowLabel} ${styles[align]}`}>
            <span className={styles.flowName}>{item.label}</span>
            <span className={styles.flowAmount}>{formatAmount(item.amount)}</span>
            <span className={styles.flowPct}>{pct}%</span>
          </div>
        </div>
      );
    });
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>資金フロー（当月）</h3>
      <div className={styles.flow}>
        <div className={styles.column}>
          <div className={styles.columnHeader}>
            <span className={styles.columnTitle}>入金元</span>
            <span className={styles.columnTotal}>{formatAmount(current.revenue.total)}</span>
          </div>
          <div className={styles.bars}>{renderColumn(inflows, current.revenue.total, 'left')}</div>
        </div>

        <div className={styles.center}>
          <div className={styles.arrow}>&rarr;</div>
          <div className={styles.balanceBox}>
            <span className={styles.balanceLabel}>残高</span>
            <span className={`${styles.balanceValue} ${styles[current.status]}`}>
              {formatAmount(current.monthEndBalance)}
            </span>
            <span className={styles.netLabel}>
              純増減: {current.net >= 0 ? '+' : ''}{formatAmount(current.net)}
            </span>
          </div>
          <div className={styles.arrow}>&rarr;</div>
        </div>

        <div className={styles.column}>
          <div className={styles.columnHeader}>
            <span className={styles.columnTitle}>支出先</span>
            <span className={styles.columnTotal}>{formatAmount(current.expenses.total)}</span>
          </div>
          <div className={styles.bars}>{renderColumn(outflows, current.expenses.total, 'right')}</div>
        </div>
      </div>
    </div>
  );
}
