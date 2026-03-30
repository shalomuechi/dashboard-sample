'use client';

import { useState } from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import type { HealthScore } from '@/lib/insights';
import styles from './HealthRadar.module.css';

interface HealthRadarProps {
  current: HealthScore;
  previous: HealthScore | null;
  monthlyScores: { month: string; score: HealthScore }[];
}

const LABELS: Record<keyof HealthScore, string> = {
  profitability: '収益性',
  safety: '安全性',
  efficiency: '効率性',
  growth: '成長性',
  risk: 'リスク耐性',
};

const AXIS_ORDER: (keyof HealthScore)[] = ['profitability', 'safety', 'efficiency', 'growth', 'risk'];

const AXIS_COLORS: Record<keyof HealthScore, string> = {
  profitability: '#6366f1',
  safety: '#10b981',
  efficiency: '#f97316',
  growth: '#06b6d4',
  risk: '#8b5cf6',
};

const AXIS_DESCRIPTIONS: Record<keyof HealthScore, { good: string; bad: string; basis: string }> = {
  profitability: { good: '利益率が目標水準を達成', bad: '利益率が低く、収益構造の改善が必要', basis: '営業利益率に基づく（5%で80点）' },
  safety: { good: '残高に十分な余裕あり', bad: '残高が危険水準に近い', basis: '残高/危険水準の比率に基づく' },
  efficiency: { good: '人件費が適正範囲内', bad: '人件費率が高く、効率化が必要', basis: '人件費率に基づく（55%で75点）' },
  growth: { good: '前月比で売上が成長', bad: '売上が前月比で減少', basis: '売上の前月比成長率に基づく' },
  risk: { good: '全事業が黒字', bad: '赤字事業があり、リスクが高い', basis: '黒字事業の割合に基づく' },
};

type TabId = 'radar' | 'trend' | 'detail';

export function HealthRadar({ current, previous, monthlyScores }: HealthRadarProps) {
  const [activeTab, setActiveTab] = useState<TabId>('radar');

  const avgScore = Math.round(AXIS_ORDER.reduce((s, k) => s + current[k], 0) / AXIS_ORDER.length);
  const prevAvg = previous ? Math.round(AXIS_ORDER.reduce((s, k) => s + previous[k], 0) / AXIS_ORDER.length) : null;

  const tabs: { id: TabId; label: string }[] = [
    { id: 'radar', label: 'レーダー' },
    { id: 'trend', label: '推移' },
    { id: 'detail', label: '詳細' },
  ];

  // レーダーデータ
  const radarData = AXIS_ORDER.map(key => ({
    axis: LABELS[key],
    今月: current[key],
    前月: previous ? previous[key] : undefined,
  }));

  // 推移データ
  const trendData = monthlyScores.map(ms => ({
    month: ms.month.slice(5),
    ...Object.fromEntries(AXIS_ORDER.map(key => [LABELS[key], ms.score[key]])),
  }));

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>経営ヘルスチェック</h3>
        <div className={styles.score}>
          <span className={styles.scoreValue}>{avgScore}</span>
          <span className={styles.scoreLabel}>/ 100</span>
          {prevAvg !== null && avgScore !== prevAvg && (
            <span className={`${styles.scoreDiff} ${avgScore > prevAvg ? styles.up : styles.down}`}>
              {avgScore > prevAvg ? '↑' : '↓'}{Math.abs(avgScore - prevAvg)}
            </span>
          )}
        </div>
      </div>

      <div className={styles.tabs}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* レーダービュー */}
      {activeTab === 'radar' && (
        <div className={styles.radarView}>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="var(--card-border)" />
              <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: 'var(--foreground)' }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--secondary)' }} />
              {previous && (
                <Radar name="前月" dataKey="前月" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} strokeDasharray="4 4" />
              )}
              <Radar name="今月" dataKey="今月" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
              <Legend wrapperStyle={{ fontSize: '0.6875rem' }} />
            </RadarChart>
          </ResponsiveContainer>
          <div className={styles.axisScores}>
            {AXIS_ORDER.map(key => {
              const val = current[key];
              const diff = previous ? Math.round(current[key] - previous[key]) : 0;
              return (
                <div key={key} className={styles.axisItem}>
                  <span className={styles.axisDot} style={{ background: AXIS_COLORS[key] }} />
                  <span className={styles.axisName}>{LABELS[key]}</span>
                  <span className={`${styles.axisValue} ${val >= 60 ? styles.good : val >= 40 ? styles.mid : styles.bad}`}>{Math.round(val)}</span>
                  {diff !== 0 && (
                    <span className={`${styles.axisDiff} ${diff > 0 ? styles.up : styles.down}`}>
                      {diff > 0 ? '↑' : '↓'}{Math.abs(diff)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 推移ビュー */}
      {activeTab === 'trend' && (
        <div className={styles.trendView}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--secondary)' }} tickFormatter={(v: string) => `${v}月`} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--secondary)' }} width={30} />
              <Tooltip
                contentStyle={{ fontSize: '0.75rem', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius)' }}
                formatter={(value: number, name: string) => [`${Math.round(value)}点`, name]}
                labelFormatter={(label: string) => `${label}月`}
              />
              {AXIS_ORDER.map(key => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={LABELS[key]}
                  stroke={AXIS_COLORS[key]}
                  strokeWidth={2}
                  dot={{ r: 3, fill: AXIS_COLORS[key] }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <div className={styles.trendLegend}>
            {AXIS_ORDER.map(key => (
              <div key={key} className={styles.trendLegendItem}>
                <span className={styles.trendLegendDot} style={{ background: AXIS_COLORS[key] }} />
                <span className={styles.trendLegendName}>{LABELS[key]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 詳細ビュー */}
      {activeTab === 'detail' && (
        <div className={styles.detailView}>
          {AXIS_ORDER.map(key => {
            const val = Math.round(current[key]);
            const desc = AXIS_DESCRIPTIONS[key];
            return (
              <div key={key} className={styles.detailItem}>
                <div className={styles.detailHeader}>
                  <span className={styles.detailDot} style={{ background: AXIS_COLORS[key] }} />
                  <span className={styles.detailName}>{LABELS[key]}</span>
                  <span className={`${styles.detailScore} ${val >= 60 ? styles.good : val >= 40 ? styles.mid : styles.bad}`}>{val}点</span>
                </div>
                <div className={styles.detailBar}>
                  <div className={styles.detailBarTrack}>
                    <div
                      className={styles.detailBarFill}
                      style={{
                        width: `${val}%`,
                        background: AXIS_COLORS[key],
                      }}
                    />
                  </div>
                </div>
                <p className={styles.detailDesc}>
                  {val >= 60 ? desc.good : desc.bad}
                </p>
                <p className={styles.detailBasis}>{desc.basis}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
