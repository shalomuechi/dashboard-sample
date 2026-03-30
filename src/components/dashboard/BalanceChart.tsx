'use client';

import {
  ComposedChart, Line, ReferenceLine, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import type { MonthlySummary, Status, Parameters } from '@/lib/types';
import { getStatus, formatOku } from '@/lib/simulation';
import styles from './BalanceChart.module.css';

interface BalanceChartProps {
  monthlySummary: MonthlySummary[];
  forecastBalances: number[];
  forecastStatuses: Status[];
  params: Parameters;
  onMonthClick: (month: string) => void;
  highlightedMonth?: string | null;
  onMonthHover?: (month: string | null) => void;
}

const statusColor = { safe: '#10b981', caution: '#f59e0b', danger: '#ef4444' };

interface DotPayload {
  month: string;
  fullMonth: string;
  balance: number;
  status: Status;
  isCurrent: boolean;
  isMin: boolean;
  isForecast: boolean;
}

function CustomDot(props: { cx?: number; cy?: number; payload?: DotPayload; highlightedMonth?: string | null }) {
  const { cx = 0, cy = 0, payload, highlightedMonth } = props;
  if (!payload) return null;

  const color = statusColor[payload.status];
  const isHighlighted = highlightedMonth && payload.fullMonth === highlightedMonth;
  const size = isHighlighted ? 9 : payload.status === 'danger' ? 8 : payload.isCurrent ? 7 : 5;

  if (payload.isMin) {
    return (
      <g>
        <polygon
          points={`${cx},${cy - 14} ${cx - 6},${cy - 6} ${cx + 6},${cy - 6}`}
          fill={color}
        />
        <circle cx={cx} cy={cy} r={size} fill={color} stroke="#fff" strokeWidth={2} />
      </g>
    );
  }

  return (
    <circle
      cx={cx} cy={cy} r={size}
      fill={payload.isForecast ? 'transparent' : color}
      stroke={color}
      strokeWidth={2}
      strokeDasharray={payload.isForecast ? '4 2' : undefined}
    />
  );
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { payload: DotPayload }[] }) {
  if (!active || !payload?.[0]) return null;
  const data = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipMonth}>{data.fullMonth}{data.isForecast ? '（予測）' : ''}</div>
      <div className={styles.tooltipBalance}>{formatOku(data.balance)}</div>
      <div className={`${styles.tooltipStatus} ${styles[data.status]}`}>
        {data.status === 'safe' ? '安全' : data.status === 'caution' ? '注意' : '危険'}
      </div>
    </div>
  );
}

export function BalanceChart({ monthlySummary, forecastBalances, forecastStatuses, params, onMonthClick, highlightedMonth, onMonthHover }: BalanceChartProps) {
  const currentIdx = monthlySummary.findIndex(m => m.month === params.currentMonth);

  // 実績の最小残高月を特定
  const minBalanceMonth = monthlySummary.reduce((min, m) =>
    m.monthEndBalance < min.monthEndBalance ? m : min
  , monthlySummary[0]);

  // 実績データ
  const actualData: DotPayload[] = monthlySummary.map((m) => ({
    month: m.month.slice(5),
    fullMonth: m.month,
    balance: m.monthEndBalance,
    status: m.status,
    isCurrent: m.month === params.currentMonth,
    isMin: m.month === minBalanceMonth.month,
    isForecast: false,
  }));

  // 予測データ
  const currentMonth = monthlySummary[currentIdx];
  const forecastData: DotPayload[] = forecastBalances.map((balance, i) => {
    const d = new Date(currentMonth.month + '-01');
    d.setMonth(d.getMonth() + i + 1);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return {
      month: monthStr.slice(5),
      fullMonth: monthStr,
      balance,
      status: forecastStatuses[i] || getStatus(balance, params),
      isCurrent: false,
      isMin: false,
      isForecast: true,
    };
  });

  const chartData = [...actualData, ...forecastData];
  const dangerLine = params.dangerThreshold;

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>年次残高推移（会計年度 9月〜8月）</h3>
      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={380}>
          <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            onClick={(e) => {
              const payload = (e as { activePayload?: { payload: DotPayload }[] })?.activePayload?.[0]?.payload;
              if (payload?.fullMonth) {
                onMonthClick(payload.fullMonth);
              }
            }}
            onMouseMove={(state: any) => {
              if (state?.activePayload?.[0]?.payload?.fullMonth) {
                onMonthHover?.(state.activePayload[0].payload.fullMonth);
              }
            }}
            onMouseLeave={() => onMonthHover?.(null)}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
            <XAxis
              dataKey="month"
              tick={(props: { x: number; y: number; payload: { value: string } }) => {
                const { x, y, payload } = props;
                const item = chartData.find(d => d.month === payload.value);
                const color = item?.status === 'danger' ? '#ef4444' : 'var(--secondary)';
                const weight = item?.isCurrent ? 700 : 400;
                return (
                  <text x={x} y={y + 16} textAnchor="middle" fill={color} fontWeight={weight} fontSize={12}>
                    {payload.value}月
                  </text>
                );
              }}
            />
            <YAxis
              tickFormatter={(v: number) => formatOku(v)}
              tick={{ fill: 'var(--secondary)', fontSize: 12 }}
              width={70}
            />
            <Tooltip content={<CustomTooltip />} wrapperStyle={{ zIndex: 10 }} />
            <ReferenceLine
              y={dangerLine}
              stroke="#ef4444"
              strokeDasharray="8 4"
              strokeWidth={2}
              label={{ value: `危険水準: ${formatOku(dangerLine)}`, fill: '#ef4444', fontSize: 12, position: 'insideTopRight' }}
            />
            <Line
              type="monotone"
              dataKey="balance"
              stroke="var(--primary)"
              strokeWidth={2.5}
              dot={<CustomDot highlightedMonth={highlightedMonth} />}
              activeDot={{ r: 8, cursor: 'pointer' }}
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
