import { Bell, AlertTriangle, TrendingDown, ArrowUpFromLine } from 'lucide-react';
import styles from './EventFeed.module.css';

interface Event {
  id: string;
  date: string;
  message: string;
  type: 'big_outflow' | 'big_inflow' | 'danger_forecast' | 'info';
}

interface EventFeedProps {
  events: Event[];
}

const iconMap = {
  big_outflow: ArrowUpFromLine,
  big_inflow: TrendingDown,
  danger_forecast: AlertTriangle,
  info: Bell,
} as const;

export function EventFeed({ events }: EventFeedProps) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Bell className={styles.headerIcon} />
        <h3 className={styles.title}>重要イベント</h3>
      </div>
      <div className={styles.list}>
        {events.map((event) => {
          const Icon = iconMap[event.type];
          return (
            <div key={event.id} className={`${styles.item} ${styles[event.type]}`}>
              <Icon className={styles.icon} />
              <div className={styles.content}>
                <span className={styles.message}>{event.message}</span>
                <span className={styles.date}>{event.date}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type { Event };
