'use client';

import { useState, useRef, useMemo } from 'react';
import { ConclusionCard } from '@/components/dashboard/ConclusionCard';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { BigTransactions } from '@/components/dashboard/BigTransactions';
import { EventFeed } from '@/components/dashboard/EventFeed';
import type { Event } from '@/components/dashboard/EventFeed';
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
  const currentMonth = monthlySummary.find(m => m.month === params.currentMonth)!;

  const bigOutflows = getBigTransactions(params.currentMonth, 'out');
  const bigInflows = getBigTransactions(params.currentMonth, 'in');
  const bigTxnRef = useRef<HTMLDivElement>(null);

  // シミュレーション状態
  const [simInput, setSimInput] = useState<SimulationInput>({
    inflowDeltaPct: 0,
    outflowDeltaPct: 0,
    capexEvent: 0,
  });

  const simResult = useMemo(
    () => runSimulation(monthlySummary, params.currentMonth, simInput, params),
    [monthlySummary, params, simInput]
  );

  const currentStatus = currentMonth.status;

  // モーダル状態
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const selectedSummary = selectedMonth ? monthlySummary.find(m => m.month === selectedMonth) : null;

  // 重要イベント（ダミー固定）
  const events: Event[] = [
    { id: '1', date: '2026-03-25', message: '大口出金: 8,200万円（ABC設備株式会社）', type: 'big_outflow' },
    { id: '2', date: '2026-03-20', message: '介護報酬入金: 1.2億円', type: 'big_inflow' },
    { id: '3', date: '予測', message: '4月は危険水準割れの見込み（シミュレーション結果）', type: 'danger_forecast' },
    { id: '4', date: '2026-03-15', message: '補助金入金: 2,500万円（大阪府）', type: 'big_inflow' },
  ];

  return (
    <div className={styles.container}>
      {/* エリア1: 当月ファーストビュー */}
      <ConclusionCard
        status={currentStatus}
        mainCause={currentMonth.mainCause}
        balance={currentMonth.monthEndBalance}
        dangerThreshold={params.dangerThreshold}
        onViewCause={() => bigTxnRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />

      <KpiCards
        balance={currentMonth.monthEndBalance}
        inflow={currentMonth.inflowTotal}
        outflow={currentMonth.outflowTotal}
        net={currentMonth.net}
        status={currentStatus}
      />

      <div ref={bigTxnRef} className={styles.bigTxnRef}>
        <BigTransactions outflows={bigOutflows} inflows={bigInflows} />
      </div>

      <EventFeed events={events} />

      {/* エリア2: 年次 */}
      <div className={styles.annualSection}>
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

      {/* エリア3: モーダル */}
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
