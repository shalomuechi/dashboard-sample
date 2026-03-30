'use client';

import { useState, useMemo } from 'react';
import { X, ChevronDown, ChevronRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, ReferenceLine, Treemap,
} from 'recharts';
import type { MonthlySummary } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import { formatYen } from '@/lib/simulation';
import styles from './MonthDetailModal.module.css';

interface MonthDetailModalProps {
  month: string;
  summary: MonthlySummary;
  bigOutflows: { txnId: string; date: string; counterparty: string; amount: number }[];
  bigInflows: { txnId: string; date: string; counterparty: string; amount: number }[];
  accountBalances: { accountId: string; accountName: string; balance: number }[];
  onClose: () => void;
}

const EXPENSE_COLORS = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#06b6d4', '#8b5cf6', '#64748b'];

/* ツリーマップのカスタムContentコンポーネント */
function TreemapContent(props: {
  x: number; y: number; width: number; height: number;
  name: string; size: number; fill: string;
}) {
  const { x, y, width, height, name, size, fill } = props;
  if (width < 40 || height < 30) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={fill} stroke="#fff" strokeWidth={2} rx={2} />
      <text x={x + width / 2} y={y + height / 2 - 6} textAnchor="middle" fill="#fff" fontSize={11} fontWeight={600}>
        {name}
      </text>
      <text x={x + width / 2} y={y + height / 2 + 10} textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize={9}>
        {formatAmount(size)}
      </text>
    </g>
  );
}

/* Tooltip共通 */
function ChartTooltip({ active, payload, label, color }: {
  active?: boolean; payload?: { value: number }[]; label?: string; color: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--card-bg)', border: '1px solid var(--card-border)',
      borderRadius: 6, padding: '6px 10px', fontSize: 12,
    }}>
      <div style={{ fontWeight: 600, marginBottom: 2 }}>{label}</div>
      <div style={{ color }}>{formatAmount(payload[0].value)}</div>
    </div>
  );
}

/* 利益率Tooltip */
function MarginTooltip({ active, payload, label }: {
  active?: boolean; payload?: { value: number }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div style={{
      background: 'var(--card-bg)', border: '1px solid var(--card-border)',
      borderRadius: 6, padding: '6px 10px', fontSize: 12,
    }}>
      <div style={{ fontWeight: 600, marginBottom: 2 }}>{label}</div>
      <div style={{ color: v >= 0 ? '#10b981' : '#ef4444' }}>{v.toFixed(1)}%</div>
    </div>
  );
}

export function MonthDetailModal({ month, summary, bigOutflows, bigInflows, accountBalances, onClose }: MonthDetailModalProps) {
  const [expandedService, setExpandedService] = useState<string | null>(null);

  const { revenue, expenses, operatingProfit } = summary;

  // サービス別売上（売上降順）
  const revenueByService = useMemo(
    () => [...revenue.byService].sort((a, b) => b.amount - a.amount).map(s => ({ name: s.service, value: s.amount })),
    [revenue.byService],
  );

  // サービス別経費（金額降順）
  const expenseByService = useMemo(
    () => [...expenses.byService].sort((a, b) => b.amount - a.amount).map(s => ({ name: s.service, value: s.amount })),
    [expenses.byService],
  );

  // サービス別利益率
  const marginByService = useMemo(() => {
    const expMap = new Map(expenses.byService.map(e => [e.service, e.amount]));
    return revenue.byService.map(r => {
      const exp = expMap.get(r.service) ?? 0;
      const margin = r.amount > 0 ? ((r.amount - exp) / r.amount) * 100 : 0;
      return { name: r.service, value: Math.round(margin * 10) / 10 };
    }).sort((a, b) => b.value - a.value);
  }, [revenue.byService, expenses.byService]);

  // 経費内訳ツリーマップデータ
  const treemapData = useMemo(() => [
    { name: '人件費', size: expenses.personnel, fill: EXPENSE_COLORS[0] },
    { name: '委託費', size: expenses.outsourcing, fill: EXPENSE_COLORS[1] },
    { name: '家賃', size: expenses.rent, fill: EXPENSE_COLORS[2] },
    { name: '水道光熱', size: expenses.utilities, fill: EXPENSE_COLORS[3] },
    { name: '設備投資', size: expenses.capex, fill: EXPENSE_COLORS[4] },
    { name: '借入返済', size: expenses.loanRepayment, fill: EXPENSE_COLORS[5] },
    { name: 'その他', size: expenses.other, fill: EXPENSE_COLORS[6] },
  ].filter(d => d.size > 0), [expenses]);

  // 拠点展開用マップ
  const sitesByService = useMemo(() => {
    const map = new Map<string, { siteId: string; amount: number }[]>();
    revenue.byService.forEach(s => map.set(s.service, s.sites));
    return map;
  }, [revenue.byService]);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{month} の詳細</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>

        {/* 1. 月サマリ 4値 */}
        <div className={styles.summaryGrid}>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>売上</span>
            <span className={`${styles.summaryValue} ${styles.inflow}`}>{formatAmount(revenue.total)}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>経費</span>
            <span className={`${styles.summaryValue} ${styles.outflow}`}>{formatAmount(expenses.total)}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>営業利益</span>
            <span className={`${styles.summaryValue} ${operatingProfit >= 0 ? styles.inflow : styles.outflow}`}>
              {formatAmount(operatingProfit)}
            </span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>月末残高</span>
            <span className={`${styles.summaryValue} ${styles[summary.status]}`}>{formatAmount(summary.monthEndBalance)}</span>
          </div>
        </div>

        {/* 2. サービス別売上 横棒グラフ */}
        {revenueByService.length > 0 && (
          <div className={styles.chartSection}>
            <h3 className={styles.chartTitle}>サービス別売上</h3>
            <ResponsiveContainer width="100%" height={revenueByService.length * 35 + 30}>
              <BarChart data={revenueByService} layout="vertical" margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
                <XAxis type="number" tickFormatter={(v: number) => formatAmount(v)} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={75} />
                <Tooltip content={<ChartTooltip color="#6366f1" />} />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 3. サービス別経費 横棒グラフ */}
        {expenseByService.length > 0 && (
          <div className={styles.chartSection}>
            <h3 className={styles.chartTitle}>サービス別経費</h3>
            <ResponsiveContainer width="100%" height={expenseByService.length * 35 + 30}>
              <BarChart data={expenseByService} layout="vertical" margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
                <XAxis type="number" tickFormatter={(v: number) => formatAmount(v)} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={75} />
                <Tooltip content={<ChartTooltip color="#ef4444" />} />
                <Bar dataKey="value" fill="#ef4444" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 4. サービス別利益率 横棒グラフ（色分け） */}
        {marginByService.length > 0 && (
          <div className={styles.chartSection}>
            <h3 className={styles.chartTitle}>サービス別利益率</h3>
            <ResponsiveContainer width="100%" height={marginByService.length * 35 + 30}>
              <BarChart data={marginByService} layout="vertical" margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
                <XAxis type="number" tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={75} />
                <Tooltip content={<MarginTooltip />} />
                <ReferenceLine x={0} stroke="var(--card-border)" />
                <Bar dataKey="value" radius={[0, 2, 2, 0]}>
                  {marginByService.map((entry, i) => (
                    <Cell key={i} fill={entry.value >= 0 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 5. 経費内訳ツリーマップ */}
        {treemapData.length > 0 && (
          <div className={styles.chartSection}>
            <h3 className={styles.chartTitle}>経費内訳</h3>
            <ResponsiveContainer width="100%" height={200}>
              <Treemap data={treemapData} dataKey="size" content={<TreemapContent x={0} y={0} width={0} height={0} name="" size={0} fill="" />} />
            </ResponsiveContainer>
          </div>
        )}

        {/* 6. 拠点別展開 */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>サービス別内訳（拠点展開）</h3>
          <div className={styles.serviceList}>
            {revenue.byService.map((svc) => {
              const expAmount = expenses.byService.find(e => e.service === svc.service)?.amount ?? 0;
              return (
                <div key={svc.service} className={styles.serviceItem}>
                  <button
                    className={styles.serviceHeader}
                    onClick={() => setExpandedService(expandedService === svc.service ? null : svc.service)}
                  >
                    {expandedService === svc.service ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    <span className={styles.serviceName}>{svc.service}</span>
                    <span className={styles.serviceAmount}>
                      売上 {formatAmount(svc.amount)} / 経費 {formatAmount(expAmount)}
                    </span>
                  </button>
                  {expandedService === svc.service && svc.sites.length > 0 && (
                    <table className={styles.siteTable}>
                      <thead>
                        <tr><th>拠点</th><th>売上</th></tr>
                      </thead>
                      <tbody>
                        {svc.sites.map((site) => (
                          <tr key={site.siteId}>
                            <td>{site.siteId}</td>
                            <td className={styles.inflow}>{formatAmount(site.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 7. 大口出金Top */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>大口出金 Top</h3>
          <div className={styles.txnList}>
            {bigOutflows.length === 0 && <p className={styles.empty}>該当なし</p>}
            {bigOutflows.map((txn) => (
              <div key={txn.txnId} className={styles.txnItem}>
                <div>
                  <span className={styles.txnCounterparty}>{txn.counterparty}</span>
                  <span className={styles.txnDate}>{txn.date}</span>
                </div>
                <span className={`${styles.txnAmount} ${styles.outflow}`}>-{formatYen(txn.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 8. 大口入金Top */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>大口入金 Top</h3>
          <div className={styles.txnList}>
            {bigInflows.length === 0 && <p className={styles.empty}>該当なし</p>}
            {bigInflows.map((txn) => (
              <div key={txn.txnId} className={styles.txnItem}>
                <div>
                  <span className={styles.txnCounterparty}>{txn.counterparty}</span>
                  <span className={styles.txnDate}>{txn.date}</span>
                </div>
                <span className={`${styles.txnAmount} ${styles.inflow}`}>+{formatYen(txn.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 9. 口座別残高 */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>口座別残高</h3>
          <table className={styles.accountTable}>
            <thead><tr><th>口座</th><th>残高</th></tr></thead>
            <tbody>
              {accountBalances.map((acc) => (
                <tr key={acc.accountId}>
                  <td>{acc.accountName}</td>
                  <td>{formatYen(acc.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
