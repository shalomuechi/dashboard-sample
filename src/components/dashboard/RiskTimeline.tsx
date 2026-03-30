import { AlertTriangle, AlertCircle, TrendingUp, Flag } from 'lucide-react';
import type { TimelineEvent } from '@/lib/insights';
import styles from './RiskTimeline.module.css';

interface RiskTimelineProps {
  events: TimelineEvent[];
  currentMonth: string;
}

const iconMap = {
  danger: AlertTriangle,
  caution: AlertCircle,
  opportunity: TrendingUp,
  milestone: Flag,
} as const;

export function RiskTimeline({ events, currentMonth }: RiskTimelineProps) {
  return (
    <div className={styles.container}>
      <h3 className={styles.title}>リスク & 機会タイムライン</h3>
      <div className={styles.timeline}>
        <div className={styles.line} />
        {events.map((event, i) => {
          const Icon = iconMap[event.type];
          const isCurrent = event.month === currentMonth;
          return (
            <div key={`${event.month}-${i}`} className={`${styles.event} ${styles[event.type]} ${isCurrent ? styles.current : ''}`}>
              <div className={styles.dot}>
                <Icon className={styles.dotIcon} />
              </div>
              <div className={styles.content}>
                <div className={styles.monthLabel}>{event.month.slice(5)}月</div>
                <div className={styles.label}>{event.label}</div>
                <div className={styles.description}>{event.description}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
