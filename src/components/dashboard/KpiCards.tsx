import type { MonthlySummary, Status } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './KpiCards.module.css';

interface KpiCardsProps {
  current: MonthlySummary;
  previous: MonthlySummary | undefined;
  status: Status;
}

interface CardDef {
  label: string;
  value: string;
  change: string | null;
  statusClass?: string;
}

function amountChange(curr: number, prev: number): string {
  const diff = curr - prev;
  const pct = prev !== 0 ? ((diff / Math.abs(prev)) * 100) : 0;
  const sign = diff >= 0 ? '+' : '';
  return `${sign}${formatAmount(diff)} (${sign}${pct.toFixed(1)}%)`;
}

function pointChange(curr: number, prev: number): string {
  const diff = curr - prev;
  const sign = diff >= 0 ? '+' : '';
  return `${sign}${diff.toFixed(1)}pt`;
}

export function KpiCards({ current, previous, status }: KpiCardsProps) {
  const personnelRatio = current.revenue.total !== 0
    ? (current.expenses.personnel / current.revenue.total) * 100
    : 0;
  const prevPersonnelRatio = previous && previous.revenue.total !== 0
    ? (previous.expenses.personnel / previous.revenue.total) * 100
    : undefined;

  const cards: CardDef[] = [
    {
      label: '月末残高',
      value: formatAmount(current.monthEndBalance),
      change: previous ? amountChange(current.monthEndBalance, previous.monthEndBalance) : null,
      statusClass: styles[status],
    },
    {
      label: '月間売上',
      value: formatAmount(current.revenue.total),
      change: previous ? amountChange(current.revenue.total, previous.revenue.total) : null,
    },
    {
      label: '月間経費',
      value: formatAmount(current.expenses.total),
      change: previous ? amountChange(current.expenses.total, previous.expenses.total) : null,
    },
    {
      label: '営業利益',
      value: formatAmount(current.operatingProfit),
      change: previous ? amountChange(current.operatingProfit, previous.operatingProfit) : null,
    },
    {
      label: '人件費率',
      value: `${personnelRatio.toFixed(1)}%`,
      change: prevPersonnelRatio !== undefined ? pointChange(personnelRatio, prevPersonnelRatio) : null,
    },
    {
      label: '営業利益率',
      value: `${current.operatingMargin.toFixed(1)}%`,
      change: previous ? pointChange(current.operatingMargin, previous.operatingMargin) : null,
    },
  ];

  return (
    <div className={styles.grid}>
      {cards.map((card) => (
        <div
          key={card.label}
          className={`${styles.card} ${card.statusClass ?? ''}`}
        >
          <div className={styles.label}>{card.label}</div>
          <div className={styles.value}>{card.value}</div>
          {card.change && (
            <div className={styles.change}>前月比 {card.change}</div>
          )}
        </div>
      ))}
    </div>
  );
}
