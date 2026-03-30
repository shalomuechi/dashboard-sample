'use client';

import { useState, useRef, useMemo } from 'react';
import { ConclusionCard } from '@/components/dashboard/ConclusionCard';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { RevenueExpenseDonut } from '@/components/dashboard/RevenueExpenseDonut';
import { CashflowPipeline } from '@/components/dashboard/CashflowPipeline';
import { FundFlowDiagram } from '@/components/dashboard/FundFlowDiagram';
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
import { AiBriefing } from '@/components/dashboard/AiBriefing';
import { HealthRadar } from '@/components/dashboard/HealthRadar';
import { GoalTracker } from '@/components/dashboard/GoalTracker';
import { RiskTimeline } from '@/components/dashboard/RiskTimeline';
import { ServiceHeatmap } from '@/components/dashboard/ServiceHeatmap';
import { getMonthlySummary, getParameters, getBigTransactions, getAccountBalances } from '@/lib/api';
import { runSimulation } from '@/lib/simulation';
import { generateBriefing, calculateHealthScore, generateActionItems } from '@/lib/insights';
import { ActionRecommendations } from '@/components/dashboard/ActionRecommendations';
import { YearOverYear } from '@/components/dashboard/YearOverYear';
import { FacilityRanking } from '@/components/dashboard/FacilityRanking';
import { CashCalendar } from '@/components/dashboard/CashCalendar';
import { BreakevenAnalysis } from '@/components/dashboard/BreakevenAnalysis';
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
    staffChange: 0,
    occupancyDeltaPct: 0,
    rewardRevisionPct: 0,
    plannedCapex: 0,
  });

  const simResult = useMemo(
    () => runSimulation(monthlySummary, params.currentMonth, simInput, params),
    [monthlySummary, params, simInput]
  );

  const briefing = useMemo(() => generateBriefing(monthlySummary, params.currentMonth, params), [monthlySummary, params]);
  const healthScore = useMemo(() => calculateHealthScore(monthlySummary, params.currentMonth, params), [monthlySummary, params]);
  const actionItems = useMemo(() => generateActionItems(monthlySummary, params.currentMonth, params), [monthlySummary, params]);

  const [highlightedMonth, setHighlightedMonth] = useState<string | null>(null);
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
      {/* v3: 語りかけるUI */}
      <AiBriefing briefing={briefing} />

      <div className={styles.insightRow}>
        <HealthRadar current={healthScore.current} previous={healthScore.previous} monthlyScores={healthScore.monthly} />
      </div>

      <RiskTimeline
        monthlySummary={monthlySummary}
        simResult={simResult}
        params={params}
        onMonthClick={setSelectedMonth}
      />

      <ServiceHeatmap monthlySummary={monthlySummary} onMonthClick={setSelectedMonth} />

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

      <GoalTracker monthlySummary={monthlySummary} params={params} />

      <RevenueExpenseDonut current={currentMonth} />

      <CashflowPipeline current={currentMonth} monthlySummary={monthlySummary} />

      <FundFlowDiagram current={currentMonth} />

      <ActionRecommendations actions={actionItems} />

      <div className={styles.twoColumnRow}>
        <YearOverYear current={currentMonth} />
        <FacilityRanking current={currentMonth} />
      </div>

      <div className={styles.twoColumnRow}>
        <CashCalendar monthlySummary={monthlySummary} params={params} />
        <BreakevenAnalysis current={currentMonth} />
      </div>

      <EventFeed events={events} />

      {/* Layer 2: 年次トレンド */}
      <div className={styles.trendSection}>
        <RevenueTrend monthlySummary={monthlySummary} params={params} onMonthClick={setSelectedMonth} highlightedMonth={highlightedMonth} onMonthHover={setHighlightedMonth} />
        <ExpenseTrend monthlySummary={monthlySummary} onMonthClick={setSelectedMonth} highlightedMonth={highlightedMonth} onMonthHover={setHighlightedMonth} />
        <ProfitTrend monthlySummary={monthlySummary} onMonthClick={setSelectedMonth} highlightedMonth={highlightedMonth} onMonthHover={setHighlightedMonth} />

        <BalanceChart
          monthlySummary={monthlySummary}
          forecastBalances={simResult.forecastBalances}
          forecastStatuses={simResult.statuses}
          params={params}
          onMonthClick={setSelectedMonth}
          highlightedMonth={highlightedMonth}
          onMonthHover={setHighlightedMonth}
        />

        <div className={styles.annualControls}>
          <RunwayDisplay
            runwayMonths={simResult.runwayMonths}
            currentBalance={currentMonth.monthEndBalance}
            dangerThreshold={params.dangerThreshold}
            cautionThreshold={params.dangerThreshold * (1 + params.cautionBandPercent / 100)}
          />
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
