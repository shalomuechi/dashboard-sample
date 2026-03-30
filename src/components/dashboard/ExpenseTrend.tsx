'use client';

import {
  ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './ExpenseTrend.module.css';

interface ExpenseTrendProps {
  monthlySummary: MonthlySummary[];
  onMonthClick: (month: string) => void;
  highlightedMonth?: string | null;
  onMonthHover?: (month: string | null) => void;
}

const EXPENSE_ITEMS = [
  { key: '人件費', color: '#ef4444' },
  { key: '委託費', color: '#f97316' },
  { key: '家賃・地代', color: '#f59e0b' },
  { key: '水道光熱', color: '#84cc16' },
  { key: '設備投資', color: '#06b6d4' },
  { key: '借入返済', color: '#8b5cf6' },
  { key: 'その他', color: '#64748b' },
] as const;

interface TooltipPayload {
  active?: boolean;
  label?: string;
  payload?: { name: string; value: number; color: string; payload: { fullMonth: string } }[];
}

function CustomTooltip({ active, payload }: TooltipPayload) {
  if (!active || !payload?.length) return null;
  const { fullMonth } = payload[0].payload;
  const visible = payload.filter((entry) => entry.value > 0);
  if (!visible.length) return null;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipMonth}>{fullMonth}</div>
      {visible.map((entry) => (
        <div key={entry.name} className={styles.tooltipItem} style={{ color: entry.color }}>
          {entry.name}: {formatAmount(entry.value)}
        </div>
      ))}
    </div>
  );
}

export default function ExpenseTrend({ monthlySummary, onMonthClick, highlightedMonth, onMonthHover }: ExpenseTrendProps) {
  const data = monthlySummary.map((m) => {
    const mm = m.month.slice(5);
    return {
      month: `${mm}月`,
      fullMonth: m.month,
      人件費: m.expenses.personnel,
      委託費: m.expenses.outsourcing,
      '家賃・地代': m.expenses.rent,
      水道光熱: m.expenses.utilities,
      設備投資: m.expenses.capex,
      借入返済: m.expenses.loanRepayment,
      その他: m.expenses.other,
      予算: m.budget.expenses,
      人件費率: Math.round((m.expenses.personnel / m.revenue.total) * 1000) / 10,
    };
  });

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>経費推移</h3>
      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={200}>
          <ComposedChart
            data={data}
            onClick={(e) => {
              const payload = (e as { activePayload?: { payload: { fullMonth: string } }[] })?.activePayload?.[0]?.payload;
              if (payload) onMonthClick(payload.fullMonth);
            }}
            onMouseMove={(state: any) => {
              if (state?.activePayload?.[0]?.payload?.fullMonth) {
                onMonthHover?.(state.activePayload[0].payload.fullMonth);
              }
            }}
            onMouseLeave={() => onMonthHover?.(null)}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="left" tickFormatter={formatAmount} tick={{ fontSize: 12 }} width={70} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: 'var(--secondary)' }} tickFormatter={(v: number) => `${v}%`} width={40} domain={[40, 70]} />
            <Tooltip content={<CustomTooltip />} wrapperStyle={{ zIndex: 10 }} />
            <Legend />
            {EXPENSE_ITEMS.map((item) => (
              <Bar key={item.key} yAxisId="left" dataKey={item.key} stackId="expenses" fill={item.color}>
                {data.map((entry, i) => (
                  <Cell key={i} opacity={!highlightedMonth || entry.fullMonth === highlightedMonth ? 1 : 0.3} />
                ))}
              </Bar>
            ))}
            <Line yAxisId="left" type="monotone" dataKey="予算" stroke="#94a3b8" strokeDasharray="6 3" strokeWidth={1.5} dot={false} />
            <Line yAxisId="right" type="monotone" dataKey="人件費率" stroke="#ef4444" strokeWidth={2} strokeDasharray="4 2" dot={{ r: 3, fill: '#ef4444' }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
