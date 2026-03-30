'use client';

import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';
import type { HealthScore } from '@/lib/insights';
import styles from './HealthRadar.module.css';

interface HealthRadarProps {
  current: HealthScore;
  previous: HealthScore | null;
}

const LABELS: Record<keyof HealthScore, string> = {
  profitability: '収益性',
  safety: '安全性',
  efficiency: '効率性',
  growth: '成長性',
  risk: 'リスク耐性',
};

const AXIS_ORDER: (keyof HealthScore)[] = ['profitability', 'safety', 'efficiency', 'growth', 'risk'];

export function HealthRadar({ current, previous }: HealthRadarProps) {
  const data = AXIS_ORDER.map(key => ({
    axis: LABELS[key],
    今月: current[key],
    前月: previous ? previous[key] : undefined,
  }));

  const avgScore = Math.round(AXIS_ORDER.reduce((s, k) => s + current[k], 0) / AXIS_ORDER.length);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>経営ヘルスチェック</h3>
        <div className={styles.score}>
          <span className={styles.scoreValue}>{avgScore}</span>
          <span className={styles.scoreLabel}>/ 100</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="var(--card-border)" />
          <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: 'var(--foreground)' }} />
          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--secondary)' }} />
          {previous && (
            <Radar name="前月" dataKey="前月" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} strokeDasharray="4 4" />
          )}
          <Radar name="今月" dataKey="今月" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
          <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
        </RadarChart>
      </ResponsiveContainer>
      <div className={styles.axes}>
        {AXIS_ORDER.map(key => {
          const val = current[key];
          const diff = previous ? current[key] - previous[key] : 0;
          return (
            <div key={key} className={styles.axisItem}>
              <span className={styles.axisName}>{LABELS[key]}</span>
              <span className={`${styles.axisValue} ${val >= 60 ? styles.good : val >= 40 ? styles.mid : styles.bad}`}>{Math.round(val)}</span>
              {previous && Math.round(diff) !== 0 && (
                <span className={`${styles.axisDiff} ${diff > 0 ? styles.up : styles.down}`}>
                  {diff > 0 ? '↑' : '↓'}{Math.abs(Math.round(diff))}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
