import { Wallet, ArrowDownToLine, ArrowUpFromLine, TrendingUp } from 'lucide-react';
import type { Status } from '@/lib/types';
import { formatOku } from '@/lib/simulation';
import styles from './KpiCards.module.css';

interface KpiCardsProps {
  balance: number;
  inflow: number;
  outflow: number;
  net: number;
  status: Status;
}

export function KpiCards({ balance, inflow, outflow, net, status }: KpiCardsProps) {
  return (
    <div className={styles.grid}>
      <div className={`${styles.card} ${styles[status]}`}>
        <div className={styles.header}>
          <span className={styles.label}>月末残高</span>
          <Wallet className={styles.icon} />
        </div>
        <div className={styles.value}>{formatOku(balance)}</div>
      </div>
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.label}>当月 入金合計</span>
          <ArrowDownToLine className={styles.icon} />
        </div>
        <div className={styles.value}>{formatOku(inflow)}</div>
      </div>
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.label}>当月 出金合計</span>
          <ArrowUpFromLine className={styles.icon} />
        </div>
        <div className={styles.value}>{formatOku(outflow)}</div>
      </div>
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.label}>当月 純増減</span>
          <TrendingUp className={styles.icon} />
        </div>
        <div className={`${styles.value} ${net >= 0 ? styles.positive : styles.negative}`}>
          {net >= 0 ? '+' : ''}{formatOku(net)}
        </div>
      </div>
    </div>
  );
}
