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

  const allAmounts = [...inflows.map(i => i.amount), ...outflows.map(o => o.amount)];
  const maxAmount = Math.max(...allAmounts);
  const maxBarWidth = 48;

  function getBarWidth(amount: number): number {
    return Math.max(6, (amount / maxAmount) * maxBarWidth);
  }

  function renderColumn(items: FlowItem[], total: number, align: 'left' | 'right') {
    return items.map((item) => {
      const barWidth = getBarWidth(item.amount);
      const pct = ((item.amount / total) * 100).toFixed(1);
      return (
        <div key={item.label} className={styles.flowItem}>
          {align === 'left' && (
            <div className={styles.flowBar} style={{ background: item.color, width: `${barWidth}px`, borderRadius: '3px 0 0 3px' }} />
          )}
          <div className={`${styles.flowLabel} ${styles[align]}`}>
            <span className={styles.flowName}>{item.label}</span>
            <span className={styles.flowAmount}>{formatAmount(item.amount)}</span>
            <span className={styles.flowPct}>{pct}%</span>
          </div>
          {align === 'right' && (
            <div className={styles.flowBar} style={{ background: item.color, width: `${barWidth}px`, borderRadius: '0 3px 3px 0' }} />
          )}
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
          <svg width="48" height="32" viewBox="0 0 48 32" className={styles.arrowSvg}>
            <defs>
              <marker id="arrowRight" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6" fill="var(--primary)" />
              </marker>
            </defs>
            <line x1="4" y1="16" x2="38" y2="16" stroke="var(--primary)" strokeWidth="2" markerEnd="url(#arrowRight)" />
          </svg>
          <div className={styles.balanceBox}>
            <span className={styles.balanceLabel}>月末残高</span>
            <span className={`${styles.balanceValue} ${styles[current.status]}`}>
              {formatAmount(current.monthEndBalance)}
            </span>
            <span className={styles.netLabel}>
              純増減: {current.net >= 0 ? '+' : ''}{formatAmount(current.net)}
            </span>
          </div>
          <svg width="48" height="32" viewBox="0 0 48 32" className={styles.arrowSvg}>
            <defs>
              <marker id="arrowRight2" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6" fill="var(--danger)" />
              </marker>
            </defs>
            <line x1="4" y1="16" x2="38" y2="16" stroke="var(--danger)" strokeWidth="2" markerEnd="url(#arrowRight2)" />
          </svg>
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
