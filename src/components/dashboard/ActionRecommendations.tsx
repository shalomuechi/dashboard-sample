'use client';

import { Zap, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import type { ActionItem } from '@/lib/insights';
import styles from './ActionRecommendations.module.css';

interface ActionRecommendationsProps {
  actions: ActionItem[];
}

const priorityConfig = {
  high: { icon: AlertTriangle, label: '緊急', color: 'var(--danger)' },
  medium: { icon: AlertCircle, label: '重要', color: 'var(--warning)' },
  low: { icon: Info, label: '改善', color: 'var(--primary)' },
} as const;

export function ActionRecommendations({ actions }: ActionRecommendationsProps) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Zap className={styles.headerIcon} />
        <h3 className={styles.title}>推奨アクション</h3>
        <span className={styles.count}>{actions.length}件</span>
      </div>
      <div className={styles.list}>
        {actions.map((action, i) => {
          const config = priorityConfig[action.priority];
          const Icon = config.icon;
          return (
            <div key={i} className={`${styles.item} ${styles[action.priority]}`}>
              <div className={styles.priorityBadge}>
                <Icon className={styles.priorityIcon} />
                <span className={styles.priorityLabel}>{config.label}</span>
              </div>
              <div className={styles.content}>
                <div className={styles.actionRow}>
                  <span className={styles.category}>{action.category}</span>
                  <span className={styles.metric}>{action.metric}</span>
                </div>
                <p className={styles.action}>{action.action}</p>
                <p className={styles.impact}>{action.impact}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
