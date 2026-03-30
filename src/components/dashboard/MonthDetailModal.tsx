'use client';

import { useState } from 'react';
import { X, ChevronDown, ChevronRight } from 'lucide-react';
import type { MonthlySummary } from '@/lib/types';
import { formatOku, formatMan, formatYen } from '@/lib/simulation';
import styles from './MonthDetailModal.module.css';

interface MonthDetailModalProps {
  month: string;
  summary: MonthlySummary;
  bigOutflows: { txnId: string; date: string; counterparty: string; amount: number }[];
  bigInflows: { txnId: string; date: string; counterparty: string; amount: number }[];
  accountBalances: { accountId: string; accountName: string; balance: number }[];
  onClose: () => void;
}

export function MonthDetailModal({ month, summary, bigOutflows, bigInflows, accountBalances, onClose }: MonthDetailModalProps) {
  const [expandedService, setExpandedService] = useState<string | null>(null);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{month} の詳細</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>

        {/* 月サマリ */}
        <div className={styles.summaryGrid}>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>入金合計</span>
            <span className={`${styles.summaryValue} ${styles.inflow}`}>{formatOku(summary.inflowTotal)}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>出金合計</span>
            <span className={`${styles.summaryValue} ${styles.outflow}`}>{formatOku(summary.outflowTotal)}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>純増減</span>
            <span className={`${styles.summaryValue} ${summary.net >= 0 ? styles.inflow : styles.outflow}`}>
              {summary.net >= 0 ? '+' : ''}{formatOku(summary.net)}
            </span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>月末残高</span>
            <span className={`${styles.summaryValue} ${styles[summary.status]}`}>{formatOku(summary.monthEndBalance)}</span>
          </div>
        </div>

        {/* サービス別内訳 */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>サービス別内訳</h3>
          <div className={styles.serviceList}>
            {summary.breakdownByService.map((svc) => (
              <div key={svc.service} className={styles.serviceItem}>
                <button
                  className={styles.serviceHeader}
                  onClick={() => setExpandedService(expandedService === svc.service ? null : svc.service)}
                >
                  {expandedService === svc.service ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <span className={styles.serviceName}>{svc.service}</span>
                  <span className={styles.serviceAmount}>
                    入金 {formatMan(svc.inflowSubtotal)} / 出金 {formatMan(svc.outflowSubtotal)}
                  </span>
                </button>
                {expandedService === svc.service && svc.sites.length > 0 && (
                  <table className={styles.siteTable}>
                    <thead>
                      <tr><th>拠点</th><th>入金</th><th>出金</th></tr>
                    </thead>
                    <tbody>
                      {svc.sites.map((site) => (
                        <tr key={site.siteId}>
                          <td>{site.siteId}</td>
                          <td className={styles.inflow}>{formatMan(site.inflow)}</td>
                          <td className={styles.outflow}>{formatMan(site.outflow)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 大口出金Top */}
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

        {/* 大口入金Top */}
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

        {/* 口座別残高 */}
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
