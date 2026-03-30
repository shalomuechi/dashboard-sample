import type { MonthlySummary, SimulationInput, SimulationResult, Status, Parameters } from './types';

export function getStatus(balance: number, params: Parameters): Status {
  const cautionLine = params.dangerThreshold * (1 + params.cautionBandPercent / 100);
  if (balance >= cautionLine) return 'safe';
  if (balance >= params.dangerThreshold) return 'caution';
  return 'danger';
}

export function runSimulation(
  monthlySummary: MonthlySummary[],
  currentMonth: string,
  input: SimulationInput,
  params: Parameters,
  horizonMonths: number = 6
): SimulationResult {
  const currentIdx = monthlySummary.findIndex(m => m.month === currentMonth);
  const current = monthlySummary[currentIdx];
  if (!current) {
    return { forecastBalances: [], runwayMonths: -1, statuses: [] };
  }

  // 直近3か月の平均をベースにする
  const recentMonths = monthlySummary.slice(Math.max(0, currentIdx - 2), currentIdx + 1);
  const avgInflow = recentMonths.reduce((s, m) => s + m.inflowTotal, 0) / recentMonths.length;
  const avgOutflow = recentMonths.reduce((s, m) => s + m.outflowTotal, 0) / recentMonths.length;

  // シミュレーション調整
  const adjustedInflow = avgInflow * (1 + input.inflowDeltaPct / 100);
  const adjustedOutflow = avgOutflow * (1 + input.outflowDeltaPct / 100) + input.capexEvent;

  // 新フィールドの影響を追加
  const occupancyImpact = avgInflow * (input.occupancyDeltaPct * 0.8 / 100);
  const rewardImpact = avgInflow * 0.8 * (input.rewardRevisionPct / 100);
  const totalAdjustedInflow = adjustedInflow + occupancyImpact + rewardImpact;

  const staffCost = input.staffChange * 300000;
  const totalAdjustedOutflow = adjustedOutflow + staffCost + input.plannedCapex;

  const adjustedNet = totalAdjustedInflow - totalAdjustedOutflow;

  const lastBalance = current.monthEndBalance;
  const forecastBalances: number[] = [];
  const statuses: Status[] = [];

  for (let i = 1; i <= horizonMonths; i++) {
    const balance = lastBalance + adjustedNet * i;
    forecastBalances.push(Math.round(balance));
    statuses.push(getStatus(balance, params));
  }

  // ランウェイ計算
  let runwayMonths = -1;
  if (lastBalance > params.dangerThreshold && adjustedNet < 0) {
    runwayMonths = parseFloat(
      ((lastBalance - params.dangerThreshold) / Math.abs(adjustedNet)).toFixed(1)
    );
  } else if (lastBalance <= params.dangerThreshold) {
    runwayMonths = 0;
  }

  return { forecastBalances, runwayMonths, statuses };
}

export function formatOku(amount: number): string {
  const oku = amount / 100000000;
  return oku.toFixed(2) + '億';
}

export function formatMan(amount: number): string {
  const man = amount / 10000;
  return man.toLocaleString('ja-JP', { maximumFractionDigits: 0 }) + '万';
}

export function formatYen(amount: number): string {
  return '¥' + amount.toLocaleString('ja-JP');
}

export function formatAmount(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  const oku = Math.floor(abs / 100000000);
  const man = Math.round((abs % 100000000) / 10000);
  if (oku > 0) {
    return `${sign}${oku}億${man.toLocaleString()}万円`;
  }
  if (man >= 100) {
    return `${sign}${man.toLocaleString()}万円`;
  }
  return `${sign}¥${abs.toLocaleString()}`;
}

export function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}
