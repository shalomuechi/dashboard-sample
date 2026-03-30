'use client';

import { useState, useRef, useMemo } from 'react';
import { ConclusionCard } from '@/components/dashboard/ConclusionCard';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { RevenueExpenseDonut } from '@/components/dashboard/RevenueExpenseDonut';
import { WaterfallChart } from '@/components/dashboard/WaterfallChart';
import { BigTransactions } from '@/components/dashboard/BigTransactions';
import { EventFeed } from '@/components/dashboard/EventFeed';
import type { Event } from '@/components/dashboard/EventFeed';
import RevenueTrend from '@/components/dashboard/RevenueTrend';
import ExpenseTrend from '@/components/dashboard/ExpenseTrend';
import ProfitTrend from '@/components/dashboard/ProfitTrend';
import { BalanceChart } from '@/components/dashboard/BalanceChart';
import { RunwayDisplay } from '@/components/dashboard/RunwayDisplay';
import { SimulationPanel } from '@/components/dashboard/SimulationPanel';
import { MonthDetailModal } from '@/components/dashboard/MonthDetailModal';
import { getMonthlySummary, getParameters, getBigTransactions, getAccountBalances } from '@/lib/api';
import { runSimulation } from '@/lib/simulation';
import type { SimulationInput } from '@/lib/types';
import styles from './page.module.css';

export default function DashboardPage() {
  const monthlySummary = getMonthlySummary();
  const params = getParameters();
  const currentIdx = monthlySummary.findIndex(m => m.month === params.currentMonth);
  const currentMonth = monthlySummary[currentIdx];
  const previousMonth = currentIdx > 0 ? monthlySummary[currentIdx - 1] : undefined;

  const bigOutflows = getBigTransactions(params.currentMonth, 'out');
  const bigInflows = getBigTransactions(params.currentMonth, 'in');
  const bigTxnRef = useRef<HTMLDivElement>(null);

  const [simInput, setSimInput] = useState<SimulationInput>({
    inflowDeltaPct: 0,
    outflowDeltaPct: 0,
    capexEvent: 0,
  });

  const simResult = useMemo(
    () => runSimulation(monthlySummary, params.currentMonth, simInput, params),
    [monthlySummary, params, simInput]
  );

  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const selectedSummary = selectedMonth ? monthlySummary.find(m => m.month === selectedMonth) : null;

  const events: Event[] = [
    { id: '1', date: '2026-03-25', message: '大口出金: 8,200万円（ABC設備株式会社）', type: 'big_outflow' },
    { id: '2', date: '2026-03-20', message: '介護報酬入金: 1.2億円', type: 'big_inflow' },
    { id: '3', date: '予測', message: '4月は危険水準割れの見込み（シミュレーション結果）', type: 'danger_forecast' },
    { id: '4', date: '2026-03-15', message: '補助金入金: 2,500万円（大阪府）', type: 'big_inflow' },
  ];

  return (
    <div className={styles.container}>
      {/* Layer 1: エグゼクティブサマリ */}
      <ConclusionCard
        status={currentMonth.status}
        mainCause={currentMonth.mainCause}
        balance={currentMonth.monthEndBalance}
        dangerThreshold={params.dangerThreshold}
        onViewCause={() => bigTxnRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />

      <KpiCards
        current={currentMonth}
        previous={previousMonth}
        status={currentMonth.status}
      />

      <RevenueExpenseDonut current={currentMonth} />

      <WaterfallChart current={currentMonth} />

      <EventFeed events={events} />

      {/* Layer 2: 年次トレンド */}
      <div className={styles.trendSection}>
        <RevenueTrend monthlySummary={monthlySummary} onMonthClick={setSelectedMonth} />
        <ExpenseTrend monthlySummary={monthlySummary} onMonthClick={setSelectedMonth} />
        <ProfitTrend monthlySummary={monthlySummary} onMonthClick={setSelectedMonth} />

        <BalanceChart
          monthlySummary={monthlySummary}
          forecastBalances={simResult.forecastBalances}
          forecastStatuses={simResult.statuses}
          params={params}
          onMonthClick={setSelectedMonth}
        />

        <div className={styles.annualControls}>
          <RunwayDisplay runwayMonths={simResult.runwayMonths} />
          <SimulationPanel input={simInput} onChange={setSimInput} />
        </div>
      </div>

      <div ref={bigTxnRef} className={styles.bigTxnRef}>
        <BigTransactions outflows={bigOutflows} inflows={bigInflows} />
      </div>

      {/* Layer 3: モーダル */}
      {selectedMonth && selectedSummary && (
        <MonthDetailModal
          month={selectedMonth}
          summary={selectedSummary}
          bigOutflows={getBigTransactions(selectedMonth, 'out')}
          bigInflows={getBigTransactions(selectedMonth, 'in')}
          accountBalances={getAccountBalances(selectedMonth)}
          onClose={() => setSelectedMonth(null)}
        />
      )}
    </div>
  );
}
