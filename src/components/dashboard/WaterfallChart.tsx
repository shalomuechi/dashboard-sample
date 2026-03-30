'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './WaterfallChart.module.css';

interface Props {
  current: MonthlySummary;
}

interface WaterfallItem {
  name: string;
  base: number;
  value: number;
  displayValue: number;
  color: string;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: WaterfallItem }> }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <span>{item.name}</span>
      <strong>{formatAmount(item.displayValue)}</strong>
    </div>
  );
}

export function WaterfallChart({ current }: Props) {
  const allExpenseItems: [string, number][] = [
    ['人件費', current.expenses.personnel],
    ['委託費', current.expenses.outsourcing],
    ['家賃', current.expenses.rent],
    ['水道光熱', current.expenses.utilities],
    ['設備投資', current.expenses.capex],
    ['借入返済', current.expenses.loanRepayment],
    ['その他', current.expenses.other],
  ];
  const expenseItems = allExpenseItems
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a);

  const data: WaterfallItem[] = [];

  // 売上
  data.push({
    name: '売上',
    base: 0,
    value: current.revenue.total,
    displayValue: current.revenue.total,
    color: '#10b981',
  });

  // 経費（上から順に引いていく）
  let remaining = current.revenue.total;
  for (const [name, amount] of expenseItems) {
    const val = amount as number;
    remaining -= val;
    data.push({
      name: name as string,
      base: remaining,
      value: val,
      displayValue: val,
      color: '#ef4444',
    });
  }

  // 営業利益
  const profit = current.operatingProfit;
  data.push({
    name: '営業利益',
    base: 0,
    value: Math.abs(profit),
    displayValue: profit,
    color: profit >= 0 ? '#6366f1' : '#ef4444',
  });

  return (
    <div className={styles.card}>
      <div className={styles.title}>売上 → 経費 → 利益（ウォーターフォール）</div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 10, right: 20, bottom: 5, left: 20 }}>
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis
            tickFormatter={(v: number) => formatAmount(v)}
            tick={{ fontSize: 11 }}
            width={80}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="base" stackId="waterfall" fill="transparent" isAnimationActive={false} />
          <Bar dataKey="value" stackId="waterfall" isAnimationActive={false}>
            {data.map((item, i) => (
              <Cell key={i} fill={item.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
