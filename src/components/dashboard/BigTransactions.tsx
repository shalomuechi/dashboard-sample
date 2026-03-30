import { ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import type { Transaction } from '@/lib/types';
import { formatMan } from '@/lib/simulation';
import styles from './BigTransactions.module.css';

interface BigTransactionsProps {
  outflows: Transaction[];
  inflows: Transaction[];
}

export function BigTransactions({ outflows, inflows }: BigTransactionsProps) {
  return (
    <div className={styles.grid}>
      <div className={styles.column}>
        <div className={styles.columnHeader}>
          <ArrowUpFromLine className={styles.headerIcon} />
          <h3 className={styles.columnTitle}>大口出金 Top</h3>
        </div>
        <div className={styles.list}>
          {outflows.slice(0, 5).map((txn) => (
            <div key={txn.txnId} className={styles.item}>
              <div className={styles.itemInfo}>
                <span className={styles.counterparty}>{txn.counterparty}</span>
                <span className={styles.date}>{txn.date}</span>
              </div>
              <span className={`${styles.amount} ${styles.outflow}`}>-{formatMan(txn.amount)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.column}>
        <div className={styles.columnHeader}>
          <ArrowDownToLine className={styles.headerIcon} />
          <h3 className={styles.columnTitle}>大口入金 Top</h3>
        </div>
        <div className={styles.list}>
          {inflows.slice(0, 5).map((txn) => (
            <div key={txn.txnId} className={styles.item}>
              <div className={styles.itemInfo}>
                <span className={styles.counterparty}>{txn.counterparty}</span>
                <span className={styles.date}>{txn.date}</span>
              </div>
              <span className={`${styles.amount} ${styles.inflow}`}>+{formatMan(txn.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
