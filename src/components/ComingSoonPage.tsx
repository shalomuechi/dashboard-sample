import { Construction } from 'lucide-react';
import styles from './ComingSoonPage.module.css';

interface ComingSoonPageProps {
  title: string;
  description: string;
}

export function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <Construction className={styles.icon} />
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
        <span className={styles.badge}>Coming Soon</span>
      </div>
    </div>
  );
}
