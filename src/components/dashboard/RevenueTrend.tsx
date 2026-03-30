'use client';

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './RevenueTrend.module.css';

interface RevenueTrendProps {
  monthlySummary: MonthlySummary[];
  onMonthClick: (month: string) => void;
}

interface TooltipPayload {
  active?: boolean;
  label?: string;
  payload?: { name: string; value: number; color: string; payload: { fullMonth: string } }[];
}

function CustomTooltip({ active, payload }: TooltipPayload) {
  if (!active || !payload?.length) return null;
  const { fullMonth } = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipMonth}>{fullMonth}</div>
      {payload.map((entry) => (
        <div key={entry.name} className={styles.tooltipItem} style={{ color: entry.color }}>
          {entry.name}: {formatAmount(entry.value)}
        </div>
      ))}
    </div>
  );
}

export default function RevenueTrend({ monthlySummary, onMonthClick }: RevenueTrendProps) {
  const data = monthlySummary.map((m) => {
    const mm = m.month.slice(5);
    return {
      month: `${mm}月`,
      fullMonth: m.month,
      介護事業: m.revenue.careServices,
      保険外事業: m.revenue.nonInsurance,
    };
  });

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>売上推移</h3>
      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={data}
            onClick={(e) => {
              const payload = (e as { activePayload?: { payload: { fullMonth: string } }[] })?.activePayload?.[0]?.payload;
              if (payload) onMonthClick(payload.fullMonth);
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={formatAmount} tick={{ fontSize: 12 }} width={70} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="介護事業" stackId="revenue" fill="#6366f1" />
            <Bar dataKey="保険外事業" stackId="revenue" fill="#f97316" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
