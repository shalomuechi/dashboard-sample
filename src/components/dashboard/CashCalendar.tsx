'use client';

import { Calendar } from 'lucide-react';
import type { MonthlySummary, Parameters } from '@/lib/types';
import { formatAmount } from '@/lib/simulation';
import styles from './CashCalendar.module.css';

interface CashCalendarProps {
  monthlySummary: MonthlySummary[];
  params: Parameters;
}

interface CalendarEvent {
  date: string;
  label: string;
  amount: number;
  type: 'inflow' | 'outflow';
}

function generateEvents(m: MonthlySummary): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const month = m.month;

  // 介護報酬（毎月10日頃に入金）
  events.push({
    date: `${month}-10`,
    label: '介護報酬入金',
    amount: Math.round(m.revenue.careServices * 0.7),
    type: 'inflow',
  });

  // 保険外収入（毎月末）
  events.push({
    date: `${month}-28`,
    label: '保険外事業入金',
    amount: m.revenue.nonInsurance,
    type: 'inflow',
  });

  // 補助金（あれば15日頃）
  if (m.revenue.total > m.revenue.careServices + m.revenue.nonInsurance + 1000000) {
    events.push({
      date: `${month}-15`,
      label: '補助金入金',
      amount: Math.round(m.revenue.careServices * 0.3),
      type: 'inflow',
    });
  }

  // 給与（25日）
  events.push({
    date: `${month}-25`,
    label: '給与支払',
    amount: m.expenses.personnel,
    type: 'outflow',
  });

  // 家賃（月初）
  events.push({
    date: `${month}-01`,
    label: '家賃・地代',
    amount: m.expenses.rent,
    type: 'outflow',
  });

  // 委託費（20日頃）
  events.push({
    date: `${month}-20`,
    label: '委託費支払',
    amount: m.expenses.outsourcing,
    type: 'outflow',
  });

  // 借入返済（末日）
  events.push({
    date: `${month}-28`,
    label: '借入返済',
    amount: m.expenses.loanRepayment,
    type: 'outflow',
  });

  // 設備投資（あれば中旬）
  if (m.expenses.capex > 0) {
    events.push({
      date: `${month}-15`,
      label: '設備投資',
      amount: m.expenses.capex,
      type: 'outflow',
    });
  }

  return events.sort((a, b) => a.date.localeCompare(b.date));
}

export function CashCalendar({ monthlySummary, params }: CashCalendarProps) {
  const currentIdx = monthlySummary.findIndex(m => m.month === params.currentMonth);
  const current = monthlySummary[currentIdx];
  const next = currentIdx < monthlySummary.length - 1 ? monthlySummary[currentIdx + 1] : null;

  const currentEvents = generateEvents(current);
  const nextEvents = next ? generateEvents(next) : [];

  function renderEvents(events: CalendarEvent[], monthLabel: string) {
    return (
      <div className={styles.monthBlock}>
        <h4 className={styles.monthLabel}>{monthLabel}</h4>
        <div className={styles.events}>
          {events.map((event, i) => (
            <div key={i} className={`${styles.event} ${styles[event.type]}`}>
              <span className={styles.eventDate}>{event.date.slice(8)}日</span>
              <span className={styles.eventLabel}>{event.label}</span>
              <span className={`${styles.eventAmount} ${styles[event.type]}`}>
                {event.type === 'outflow' ? '-' : '+'}{formatAmount(event.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Calendar className={styles.headerIcon} />
        <h3 className={styles.title}>入出金カレンダー</h3>
      </div>
      <div className={styles.months}>
        {renderEvents(currentEvents, `${params.currentMonth.slice(5)}月（当月）`)}
        {next && renderEvents(nextEvents, `${next.month.slice(5)}月（翌月）`)}
      </div>
    </div>
  );
}
