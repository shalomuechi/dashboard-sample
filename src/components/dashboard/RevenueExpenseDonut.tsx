'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './RevenueExpenseDonut.module.css';

interface Props {
  current: MonthlySummary;
}

const REVENUE_COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff', '#f97316', '#fb923c'];
const EXPENSE_COLORS = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#06b6d4', '#8b5cf6', '#64748b'];

interface ChartItem {
  name: string;
  value: number;
  [key: string]: string | number;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  if (!active || !payload || !payload.length) return null;
  const { name, value } = payload[0];
  return (
    <div className={styles.tooltip}>
      <span>{name}</span>
      <strong>{formatAmount(value)}</strong>
    </div>
  );
}

function DonutChart({ title, data, colors, total }: { title: string; data: ChartItem[]; colors: string[]; total: number }) {
  return (
    <div className={styles.chartCard}>
      <div className={styles.title}>{title}</div>
      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              dataKey="value"
              nameKey="name"
              stroke="none"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={colors[i % colors.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className={styles.centerLabel}>{formatAmount(total)}</div>
      </div>
      <div className={styles.legend}>
        {data.map((item, i) => (
          <div key={item.name} className={styles.legendItem}>
            <span className={styles.legendDot} style={{ background: colors[i % colors.length] }} />
            <span className={styles.legendName}>{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RevenueExpenseDonut({ current }: Props) {
  const revenueData: ChartItem[] = current.revenue.byService.map(s => ({
    name: s.service,
    value: s.amount,
  }));

  const expenseEntries: [string, number][] = [
    ['人件費', current.expenses.personnel],
    ['委託費', current.expenses.outsourcing],
    ['家賃', current.expenses.rent],
    ['水道光熱', current.expenses.utilities],
    ['設備投資', current.expenses.capex],
    ['借入返済', current.expenses.loanRepayment],
    ['その他', current.expenses.other],
  ];
  const expenseData: ChartItem[] = expenseEntries
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  return (
    <div className={styles.grid}>
      <DonutChart
        title="売上構成"
        data={revenueData}
        colors={REVENUE_COLORS}
        total={current.revenue.total}
      />
      <DonutChart
        title="経費構成"
        data={expenseData}
        colors={EXPENSE_COLORS}
        total={current.expenses.total}
      />
    </div>
  );
}
