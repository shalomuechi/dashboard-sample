'use client';

import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, ReferenceLine, Tooltip } from 'recharts';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './CashflowPipeline.module.css';

interface CashflowPipelineProps {
  current: MonthlySummary;
  monthlySummary: MonthlySummary[];
}

interface PipelineSegment {
  label: string;
  amount: number;
  color: string;
  pct: string;
}

interface DetailItem {
  name: string;
  amount: number;
}

export function CashflowPipeline({ current, monthlySummary }: CashflowPipelineProps) {
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  const revenue = current.revenue.total;
  const expenses = current.expenses;

  const expenseItems: PipelineSegment[] = useMemo(() => {
    const items = [
      { label: '人件費', amount: expenses.personnel, color: '#ef4444', pct: '' },
      { label: '委託費', amount: expenses.outsourcing, color: '#f97316', pct: '' },
      { label: '家賃・地代', amount: expenses.rent, color: '#f59e0b', pct: '' },
      { label: '借入返済', amount: expenses.loanRepayment, color: '#8b5cf6', pct: '' },
      { label: '水道光熱', amount: expenses.utilities, color: '#84cc16', pct: '' },
      { label: 'その他', amount: expenses.other, color: '#64748b', pct: '' },
    ].filter(item => item.amount > 0)
     .sort((a, b) => b.amount - a.amount)
     .map(item => ({ ...item, pct: ((item.amount / revenue) * 100).toFixed(1) }));

    if (expenses.capex > 0) {
      items.push({ label: '設備投資', amount: expenses.capex, color: '#06b6d4', pct: ((expenses.capex / revenue) * 100).toFixed(1) });
      items.sort((a, b) => b.amount - a.amount);
    }
    return items;
  }, [expenses, revenue]);

  const profit = current.operatingProfit;
  const profitPct = ((profit / revenue) * 100).toFixed(1);

  // SVG dimensions (left 3/4 area)
  const width = 680;
  const height = 340;
  const padding = { top: 40, bottom: 40, left: 20, right: 10 };
  const pipeTop = padding.top;
  const pipeBottom = height - padding.bottom;
  const pipeHeight = pipeBottom - pipeTop;
  const usableWidth = width - padding.left - padding.right;

  let runningTop = pipeTop;
  const segmentCount = expenseItems.length;
  const segmentWidth = usableWidth / (segmentCount + 1.5);

  const branches = expenseItems.map((item, i) => {
    const branchHeight = (item.amount / revenue) * pipeHeight;
    const x = padding.left + segmentWidth * (i + 0.5);
    const branchTop = runningTop;
    runningTop += branchHeight;
    return { ...item, x, branchTop, branchHeight, branchBottom: branchTop + branchHeight };
  });

  const profitTop = runningTop;
  const profitHeight = pipeBottom - profitTop;
  const profitX = padding.left + segmentWidth * (segmentCount + 0.5);

  // 選択/ホバーのハイライト判定
  const active = selectedSegment || hoveredSegment;

  function handleClick(label: string) {
    setSelectedSegment(prev => prev === label ? null : label);
  }

  // 詳細パネル用のデータ生成
  function getDetailData(): { title: string; subtitle?: string; items?: DetailItem[]; type: 'breakdown' | 'profit' } | null {
    if (!selectedSegment) return null;

    if (selectedSegment === '売上') {
      return {
        title: '売上の内訳',
        subtitle: `合計: ${formatAmount(revenue)}`,
        items: current.revenue.byService
          .map(s => ({ name: s.service, amount: s.amount }))
          .sort((a, b) => b.amount - a.amount),
        type: 'breakdown',
      };
    }

    if (selectedSegment === '営業利益') {
      return { title: '営業利益の推移', type: 'profit' };
    }

    // 経費項目の場合
    const expItem = expenseItems.find(e => e.label === selectedSegment);
    if (!expItem) return null;

    // サービス別に按分: 各サービスの経費 × (この費目 / 総経費)
    const ratio = expItem.amount / expenses.total;
    const items = current.expenses.byService
      .map(s => ({ name: s.service, amount: Math.round(s.amount * ratio) }))
      .sort((a, b) => b.amount - a.amount);

    return {
      title: `${selectedSegment}の内訳`,
      subtitle: `合計: ${formatAmount(expItem.amount)}（売上の${expItem.pct}%）`,
      items,
      type: 'breakdown',
    };
  }

  const detail = getDetailData();

  // 営業利益推移データ
  const profitTrendData = monthlySummary.map(m => ({
    month: m.month.slice(5),
    profit: m.operatingProfit,
  }));

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>売上から利益への道筋</h3>
      <div className={styles.layout}>
        {/* 左側: パイプライン図 */}
        <div className={styles.pipelineArea}>
          <svg viewBox={`0 0 ${width} ${height}`} className={styles.svg}>
            {/* 売上 */}
            <g onClick={() => handleClick('売上')} style={{ cursor: 'pointer' }}>
              <rect x={padding.left} y={pipeTop} width={segmentWidth * 0.4} height={pipeHeight}
                fill="#10b981" rx={4}
                opacity={!active || selectedSegment === '売上' ? 1 : 0.3}
                stroke={selectedSegment === '売上' ? '#059669' : 'none'} strokeWidth={2}
              />
              <text x={padding.left + segmentWidth * 0.2} y={pipeTop - 8} textAnchor="middle" className={styles.svgLabelTop}>売上</text>
              <text x={padding.left + segmentWidth * 0.2} y={pipeTop - 22} textAnchor="middle" className={styles.svgAmount}>{formatAmount(revenue)}</text>
            </g>

            {/* 経費分岐 */}
            {branches.map((branch, i) => {
              const isSelected = selectedSegment === branch.label;
              const isHighlighted = isSelected || hoveredSegment === branch.label;
              const nextX = i < branches.length - 1 ? branches[i + 1].x : profitX;
              const pipeRemainingTop = branch.branchBottom;
              const pipeRemainingHeight = pipeBottom - pipeRemainingTop;

              return (
                <g key={branch.label}
                  onMouseEnter={() => setHoveredSegment(branch.label)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={() => handleClick(branch.label)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect x={branch.x} y={pipeTop} width={4} height={branch.branchTop - pipeTop}
                    fill="#e5e7eb" opacity={0.3}
                  />
                  <rect x={branch.x + 4} y={branch.branchTop}
                    width={segmentWidth * 0.6} height={Math.max(branch.branchHeight, 2)}
                    fill={branch.color} rx={2}
                    opacity={isHighlighted ? 1 : (!active ? 0.8 : 0.2)}
                    stroke={isSelected ? branch.color : 'none'} strokeWidth={2} strokeOpacity={0.5}
                  />
                  <text x={branch.x + 4 + segmentWidth * 0.3}
                    y={branch.branchTop + Math.max(branch.branchHeight, 2) / 2}
                    textAnchor="middle" dominantBaseline="middle"
                    className={styles.svgBranchLabel}
                    opacity={isHighlighted ? 1 : (!active ? 0.9 : 0.3)}
                  >{branch.label}</text>
                  <text x={branch.x + 4 + segmentWidth * 0.3}
                    y={branch.branchTop + Math.max(branch.branchHeight, 2) + 14}
                    textAnchor="middle" className={styles.svgBranchAmount}
                    opacity={isHighlighted ? 1 : (!active ? 0.7 : 0.2)}
                  >{formatAmount(branch.amount)} ({branch.pct}%)</text>
                  {pipeRemainingHeight > 0 && (
                    <rect x={branch.x} y={pipeRemainingTop} width={nextX - branch.x} height={pipeRemainingHeight}
                      fill="#10b981" opacity={!active ? 0.15 : 0.05} rx={0}
                    />
                  )}
                  <line x1={branch.x} y1={branch.branchTop} x2={branch.x + 4} y2={branch.branchTop}
                    stroke={branch.color} strokeWidth={1} opacity={0.5}
                  />
                </g>
              );
            })}

            {/* 営業利益 */}
            <g onClick={() => handleClick('営業利益')} style={{ cursor: 'pointer' }}>
              <rect x={profitX} y={profitTop} width={segmentWidth * 0.4} height={Math.max(profitHeight, 4)}
                fill={profit >= 0 ? '#6366f1' : '#ef4444'} rx={4}
                opacity={!active || selectedSegment === '営業利益' ? 1 : 0.3}
                stroke={selectedSegment === '営業利益' ? '#4f46e5' : 'none'} strokeWidth={2}
              />
              <text x={profitX + segmentWidth * 0.2} y={profitTop - 8} textAnchor="middle" className={styles.svgLabelTop}>営業利益</text>
              <text x={profitX + segmentWidth * 0.2} y={profitTop - 22} textAnchor="middle" className={styles.svgAmount}>{formatAmount(profit)} ({profitPct}%)</text>
            </g>

            <line x1={padding.left + segmentWidth * 0.4 + 4} y1={height / 2}
              x2={profitX - 4} y2={height / 2}
              stroke="var(--card-border)" strokeWidth={1} strokeDasharray="4 4" opacity={0.3}
            />
          </svg>
        </div>

        {/* 右側: 詳細パネル */}
        <div className={styles.detailPanel}>
          {!detail ? (
            <div className={styles.placeholder}>
              <p className={styles.placeholderText}>項目をクリックして<br/>内訳を表示</p>
            </div>
          ) : detail.type === 'breakdown' && detail.items ? (
            <div className={styles.breakdownPanel}>
              <h4 className={styles.detailTitle}>{detail.title}</h4>
              {detail.subtitle && <p className={styles.detailSubtitle}>{detail.subtitle}</p>}
              <div className={styles.breakdownList}>
                {detail.items.map((item) => {
                  const maxAmount = detail.items![0].amount;
                  const widthPct = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
                  return (
                    <div key={item.name} className={styles.breakdownItem}>
                      <div className={styles.breakdownHeader}>
                        <span className={styles.breakdownName}>{item.name}</span>
                        <span className={styles.breakdownAmount}>{formatAmount(item.amount)}</span>
                      </div>
                      <div className={styles.breakdownBarBg}>
                        <div className={styles.breakdownBar}
                          style={{
                            width: `${widthPct}%`,
                            background: selectedSegment === '売上' ? '#6366f1' :
                              expenseItems.find(e => e.label === selectedSegment)?.color || '#64748b'
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : detail.type === 'profit' ? (
            <div className={styles.profitPanel}>
              <h4 className={styles.detailTitle}>{detail.title}</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={profitTrendData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 9, fill: 'var(--secondary)' }} tickFormatter={(v: string) => `${v}月`} />
                  <YAxis tick={{ fontSize: 9, fill: 'var(--secondary)' }} tickFormatter={(v: number) => formatAmount(v)} width={55} />
                  <Tooltip formatter={(value: number) => [formatAmount(value), '営業利益']} labelFormatter={(l: string) => `${l}月`} />
                  <ReferenceLine y={0} stroke="var(--secondary)" strokeWidth={0.5} />
                  <Bar dataKey="profit" radius={[2, 2, 0, 0]}>
                    {profitTrendData.map((entry, i) => (
                      <Cell key={i} fill={entry.profit >= 0 ? '#10b981' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
