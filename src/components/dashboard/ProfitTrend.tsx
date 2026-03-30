'use client';

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './ProfitTrend.module.css';

interface ProfitTrendProps {
  monthlySummary: MonthlySummary[];
  onMonthClick: (month: string) => void;
  highlightedMonth?: string | null;
  onMonthHover?: (month: string | null) => void;
}

interface TooltipPayload {
  active?: boolean;
  label?: string;
  payload?: { value: number; payload: { fullMonth: string; profit: number; margin: number } }[];
}

function CustomTooltip({ active, payload }: TooltipPayload) {
  if (!active || !payload?.length) return null;
  const { fullMonth, profit, margin } = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipMonth}>{fullMonth}</div>
      <div className={styles.tooltipProfit} style={{ color: profit >= 0 ? '#10b981' : '#ef4444' }}>
        {formatAmount(profit)}
      </div>
      <div className={styles.tooltipMargin}>利益率 {margin.toFixed(1)}%</div>
    </div>
  );
}

export default function ProfitTrend({ monthlySummary, onMonthClick, highlightedMonth, onMonthHover }: ProfitTrendProps) {
  const data = monthlySummary.map((m) => {
    const mm = m.month.slice(5);
    return {
      month: `${mm}月`,
      fullMonth: m.month,
      profit: m.operatingProfit,
      margin: m.operatingMargin,
    };
  });

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>営業利益推移</h3>
      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart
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
            <YAxis tickFormatter={formatAmount} tick={{ fontSize: 12 }} width={70} />
            <Tooltip content={<CustomTooltip />} wrapperStyle={{ zIndex: 10 }} />
            <ReferenceLine y={0} stroke="var(--secondary)" strokeDasharray="3 3" />
            <Bar dataKey="profit" name="営業利益">
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.profit >= 0 ? '#10b981' : '#ef4444'} opacity={!highlightedMonth || entry.fullMonth === highlightedMonth ? 1 : 0.3} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
