'use client';

import { useState, useEffect } from 'react';
import { BrainCircuit, AlertTriangle } from 'lucide-react';
import type { BriefingData } from '@/lib/insights';
import styles from './AiBriefing.module.css';

interface AiBriefingProps {
  briefing: BriefingData;
}

export function AiBriefing({ briefing }: AiBriefingProps) {
  const fullText = `${briefing.greeting}\n\n${briefing.summary}\n\n${briefing.outlook}`;
  const [displayedText, setDisplayedText] = useState('');
  const [showWarnings, setShowWarnings] = useState(false);

  useEffect(() => {
    let i = 0;
    setDisplayedText('');
    setShowWarnings(false);
    const timer = setInterval(() => {
      if (i < fullText.length) {
        setDisplayedText(fullText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
        setTimeout(() => setShowWarnings(true), 300);
      }
    }, 30);
    return () => clearInterval(timer);
  }, [fullText]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <BrainCircuit className={styles.icon} />
        <span className={styles.title}>AI経営ブリーフィング</span>
        <span className={styles.badge}>Auto-generated</span>
      </div>
      <div className={styles.body}>
        <p className={styles.text}>
          {displayedText}
          {displayedText.length < fullText.length && <span className={styles.cursor}>|</span>}
        </p>
      </div>
      {showWarnings && briefing.warnings.length > 0 && (
        <div className={styles.warnings}>
          {briefing.warnings.map((w, i) => (
            <div key={i} className={styles.warningItem}>
              <AlertTriangle className={styles.warningIcon} />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
