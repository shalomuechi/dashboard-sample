'use client';

import { useState } from 'react';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './CashflowPipeline.module.css';

interface CashflowPipelineProps {
  current: MonthlySummary;
}

interface PipelineSegment {
  label: string;
  amount: number;
  color: string;
  pct: string;
}

export function CashflowPipeline({ current }: CashflowPipelineProps) {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  const revenue = current.revenue.total;
  const expenses = current.expenses;

  // 経費を大きい順にソート
  const expenseItems: PipelineSegment[] = [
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
    expenseItems.push({ label: '設備投資', amount: expenses.capex, color: '#06b6d4', pct: ((expenses.capex / revenue) * 100).toFixed(1) });
    expenseItems.sort((a, b) => b.amount - a.amount);
  }

  const profit = current.operatingProfit;
  const profitPct = ((profit / revenue) * 100).toFixed(1);

  // SVG dimensions
  const width = 900;
  const height = 360;
  const padding = { top: 40, bottom: 40, left: 20, right: 20 };
  const pipeTop = padding.top;
  const pipeBottom = height - padding.bottom;
  const pipeHeight = pipeBottom - pipeTop;
  const usableWidth = width - padding.left - padding.right;

  // Calculate positions for each expense branch
  let currentTop = pipeTop;

  const segmentCount = expenseItems.length;
  const segmentWidth = usableWidth / (segmentCount + 1.5);

  const branches = expenseItems.map((item, i) => {
    const branchHeight = (item.amount / revenue) * pipeHeight;
    const x = padding.left + segmentWidth * (i + 0.5);
    const branchTop = currentTop;
    currentTop += branchHeight;

    return {
      ...item,
      x,
      branchTop,
      branchHeight,
      branchBottom: branchTop + branchHeight,
    };
  });

  // Remaining pipe (profit)
  const profitTop = currentTop;
  const profitHeight = pipeBottom - profitTop;
  const profitX = padding.left + segmentWidth * (segmentCount + 0.5);

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>売上から利益への道筋</h3>
      <svg viewBox={`0 0 ${width} ${height}`} className={styles.svg}>
        {/* 売上（左端の太い帯） */}
        <rect
          x={padding.left}
          y={pipeTop}
          width={segmentWidth * 0.4}
          height={pipeHeight}
          fill="#10b981"
          rx={4}
          opacity={!hoveredSegment ? 1 : 0.3}
        />
        <text x={padding.left + segmentWidth * 0.2} y={pipeTop - 8} textAnchor="middle" className={styles.svgLabelTop}>
          売上
        </text>
        <text x={padding.left + segmentWidth * 0.2} y={pipeTop - 22} textAnchor="middle" className={styles.svgAmount}>
          {formatAmount(revenue)}
        </text>

        {/* メインパイプ（残りの部分） */}
        {branches.map((branch, i) => {
          const isHovered = hoveredSegment === branch.label;
          const nextX = i < branches.length - 1 ? branches[i + 1].x : profitX;
          const pipeRemainingTop = branch.branchBottom;
          const pipeRemainingHeight = pipeBottom - pipeRemainingTop;

          return (
            <g key={branch.label}
              onMouseEnter={() => setHoveredSegment(branch.label)}
              onMouseLeave={() => setHoveredSegment(null)}
              style={{ cursor: 'default' }}
            >
              {/* 分岐前のパイプ（上部） */}
              <rect
                x={branch.x}
                y={pipeTop}
                width={4}
                height={branch.branchTop - pipeTop}
                fill="#e5e7eb"
                opacity={0.3}
              />

              {/* 経費の分岐（横に出る帯） */}
              <rect
                x={branch.x + 4}
                y={branch.branchTop}
                width={segmentWidth * 0.6}
                height={Math.max(branch.branchHeight, 2)}
                fill={branch.color}
                rx={2}
                opacity={isHovered ? 1 : (!hoveredSegment ? 0.8 : 0.2)}
              />

              {/* 分岐ラベル */}
              <text
                x={branch.x + 4 + segmentWidth * 0.3}
                y={branch.branchTop + Math.max(branch.branchHeight, 2) / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                className={styles.svgBranchLabel}
                opacity={isHovered ? 1 : (!hoveredSegment ? 0.9 : 0.3)}
              >
                {branch.label}
              </text>
              <text
                x={branch.x + 4 + segmentWidth * 0.3}
                y={branch.branchTop + Math.max(branch.branchHeight, 2) + 14}
                textAnchor="middle"
                className={styles.svgBranchAmount}
                opacity={isHovered ? 1 : (!hoveredSegment ? 0.7 : 0.2)}
              >
                {formatAmount(branch.amount)} ({branch.pct}%)
              </text>

              {/* 残りパイプ */}
              {pipeRemainingHeight > 0 && (
                <rect
                  x={branch.x}
                  y={pipeRemainingTop}
                  width={nextX - branch.x}
                  height={pipeRemainingHeight}
                  fill="#10b981"
                  opacity={!hoveredSegment ? 0.15 : 0.05}
                  rx={0}
                />
              )}

              {/* 接続線 */}
              <line
                x1={branch.x}
                y1={branch.branchTop}
                x2={branch.x + 4}
                y2={branch.branchTop}
                stroke={branch.color}
                strokeWidth={1}
                opacity={0.5}
              />
            </g>
          );
        })}

        {/* 営業利益（右端） */}
        <rect
          x={profitX}
          y={profitTop}
          width={segmentWidth * 0.4}
          height={Math.max(profitHeight, 4)}
          fill={profit >= 0 ? '#6366f1' : '#ef4444'}
          rx={4}
          opacity={hoveredSegment === '利益' ? 1 : (!hoveredSegment ? 1 : 0.3)}
          onMouseEnter={() => setHoveredSegment('利益')}
          onMouseLeave={() => setHoveredSegment(null)}
        />
        <text x={profitX + segmentWidth * 0.2} y={profitTop - 8} textAnchor="middle" className={styles.svgLabelTop}>
          営業利益
        </text>
        <text x={profitX + segmentWidth * 0.2} y={profitTop - 22} textAnchor="middle" className={styles.svgAmount}>
          {formatAmount(profit)} ({profitPct}%)
        </text>

        {/* 矢印ライン（左→右） */}
        <line
          x1={padding.left + segmentWidth * 0.4 + 4}
          y1={height / 2}
          x2={profitX - 4}
          y2={height / 2}
          stroke="var(--card-border)"
          strokeWidth={1}
          strokeDasharray="4 4"
          opacity={0.3}
        />
      </svg>

      {/* ホバー時の詳細 */}
      {hoveredSegment && hoveredSegment !== '利益' && (
        <div className={styles.detail}>
          {(() => {
            const item = expenseItems.find(e => e.label === hoveredSegment);
            if (!item) return null;
            return (
              <>
                <span className={styles.detailLabel}>{item.label}</span>
                <span className={styles.detailAmount}>{formatAmount(item.amount)}</span>
                <span className={styles.detailPct}>売上の{item.pct}%</span>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
