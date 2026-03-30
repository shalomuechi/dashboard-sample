// 口座マスタ
export interface Account {
  accountId: string;
  accountName: string;
  type: 'ordinary' | 'current' | 'savings' | 'other';
  displayOrder: number;
}

// 入出金明細
export interface Transaction {
  txnId: string;
  date: string;
  accountId: string;
  direction: 'in' | 'out';
  amount: number;
  counterparty: string;
  category: string;
  memo?: string;
}

// 拠点別内訳
export interface SiteBreakdown {
  siteId: string;
  inflow: number;
  outflow: number;
}

// サービス別内訳
export interface ServiceBreakdown {
  service: string;
  sites: SiteBreakdown[];
  inflowSubtotal: number;
  outflowSubtotal: number;
}

// 月次サマリ
export type Status = 'safe' | 'caution' | 'danger';

export interface MonthlySummary {
  month: string;
  inflowTotal: number;
  outflowTotal: number;
  net: number;
  monthEndBalance: number;
  status: Status;
  mainCause: string;
  breakdownByService: ServiceBreakdown[];
}

// 予測
export interface Forecast {
  baseMonth: string;
  horizonMonths: number;
  forecastBalances: number[];
  runwayMonths: number;
}

// パラメータ
export interface Parameters {
  dangerThreshold: number;
  bigTxnThreshold: number;
  cautionBandPercent: number;
  fiscalYearStart: string;
  currentMonth: string;
}

// シミュレーション入力
export interface SimulationInput {
  inflowDeltaPct: number;
  outflowDeltaPct: number;
  capexEvent: number;
}

// シミュレーション結果
export interface SimulationResult {
  forecastBalances: number[];
  runwayMonths: number;
  statuses: Status[];
}
