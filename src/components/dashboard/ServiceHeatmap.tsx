import type { MonthlySummary } from '@/lib/types';
import styles from './ServiceHeatmap.module.css';

interface ServiceHeatmapProps {
  monthlySummary: MonthlySummary[];
  onMonthClick: (month: string) => void;
}

function getColor(margin: number): string {
  if (margin < -5) return '#ef4444';
  if (margin < 0) return '#fca5a5';
  if (margin < 3) return '#fde68a';
  if (margin < 7) return '#86efac';
  return '#22c55e';
}

export function ServiceHeatmap({ monthlySummary, onMonthClick }: ServiceHeatmapProps) {
  const services = monthlySummary[0]?.revenue.byService.map(s => s.service) || [];
  const months = monthlySummary.map(m => m.month);

  // サービス別×月の利益率マトリクスを計算
  const matrix: { service: string; months: { month: string; margin: number }[] }[] = services.map(svc => ({
    service: svc,
    months: monthlySummary.map(m => {
      const rev = m.revenue.byService.find(s => s.service === svc);
      const exp = m.expenses.byService.find(s => s.service === svc);
      const revenue = rev?.amount || 0;
      const expense = exp?.amount || 0;
      const margin = revenue > 0 ? ((revenue - expense) / revenue) * 100 : 0;
      return { month: m.month, margin };
    }),
  }));

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>サービス別 利益率ヒートマップ</h3>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.serviceHeader}></th>
              {months.map(m => (
                <th key={m} className={styles.monthHeader}>{m.slice(5)}月</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map(row => (
              <tr key={row.service}>
                <td className={styles.serviceCell}>{row.service}</td>
                {row.months.map(cell => (
                  <td
                    key={cell.month}
                    className={styles.cell}
                    style={{ background: getColor(cell.margin) }}
                    onClick={() => onMonthClick(cell.month)}
                    title={`${row.service} ${cell.month}: ${cell.margin.toFixed(1)}%`}
                  >
                    <span className={styles.cellValue}>{cell.margin.toFixed(0)}%</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.legend}>
        <span className={styles.legendLabel}>赤字</span>
        <div className={styles.legendGradient} />
        <span className={styles.legendLabel}>黒字</span>
      </div>
    </div>
  );
}
