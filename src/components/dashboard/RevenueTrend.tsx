'use client';

import {
  ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import type { MonthlySummary, Parameters } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './RevenueTrend.module.css';

interface RevenueTrendProps {
  monthlySummary: MonthlySummary[];
  params: Parameters;
  onMonthClick: (month: string) => void;
  highlightedMonth?: string | null;
  onMonthHover?: (month: string | null) => void;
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

export default function RevenueTrend({ monthlySummary, params, onMonthClick, highlightedMonth, onMonthHover }: RevenueTrendProps) {
  let cumulative = 0;
  const data = monthlySummary.map((m) => {
    cumulative += m.revenue.total;
    const mm = m.month.slice(5);
    return {
      month: `${mm}月`,
      fullMonth: m.month,
      介護事業: m.revenue.careServices,
      保険外事業: m.revenue.nonInsurance,
      予算: m.budget.revenue,
      達成率: Math.round((cumulative / params.targets.annualRevenue) * 100),
    };
  });

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>売上推移</h3>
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
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: 'var(--secondary)' }} tickFormatter={(v: number) => `${v}%`} width={40} />
            <Tooltip content={<CustomTooltip />} wrapperStyle={{ zIndex: 10 }} />
            <Legend />
            <Bar yAxisId="left" dataKey="介護事業" stackId="revenue" fill="#6366f1">
              {data.map((entry, i) => (
                <Cell key={i} opacity={!highlightedMonth || entry.fullMonth === highlightedMonth ? 1 : 0.3} />
              ))}
            </Bar>
            <Bar yAxisId="left" dataKey="保険外事業" stackId="revenue" fill="#f97316">
              {data.map((entry, i) => (
                <Cell key={i} opacity={!highlightedMonth || entry.fullMonth === highlightedMonth ? 1 : 0.3} />
              ))}
            </Bar>
            <Line yAxisId="left" type="monotone" dataKey="予算" stroke="#94a3b8" strokeDasharray="6 3" strokeWidth={1.5} dot={false} />
            <Line yAxisId="right" type="monotone" dataKey="達成率" stroke="#6366f1" strokeWidth={2} dot={{ r: 3, fill: '#6366f1' }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
