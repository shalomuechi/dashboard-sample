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

// サービス別売上
export interface ServiceRevenue {
  service: string;
  amount: number;
  sites: { siteId: string; amount: number }[];
}

// サービス別経費
export interface ServiceExpense {
  service: string;
  amount: number;
}

// 売上
export interface Revenue {
  total: number;
  careServices: number;
  nonInsurance: number;
  byService: ServiceRevenue[];
}

// 経費
export interface Expenses {
  total: number;
  personnel: number;
  outsourcing: number;
  rent: number;
  utilities: number;
  capex: number;
  loanRepayment: number;
  other: number;
  byService: ServiceExpense[];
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
  revenue: Revenue;
  expenses: Expenses;
  operatingProfit: number;
  operatingMargin: number;
  budget: {
    revenue: number;
    expenses: number;
  };
}

// 予測
export interface Forecast {
  baseMonth: string;
  horizonMonths: number;
  forecastBalances: number[];
  runwayMonths: number;
}

// 経営目標
export interface BusinessTargets {
  annualRevenue: number;       // 年間売上目標（例: 40億）
  monthlyProfit: number;       // 月間営業利益目標（例: 1,500万）
  yearEndBalance: number;      // 期末残高目標（例: 3億）
  operatingMargin: number;     // 営業利益率目標（例: 5.0%）
  personnelRatio: number;      // 人件費率目標（例: 55.0%以下）
}

// パラメータ
export interface Parameters {
  dangerThreshold: number;
  bigTxnThreshold: number;
  cautionBandPercent: number;
  fiscalYearStart: string;
  currentMonth: string;
  targets: BusinessTargets;
}

// シミュレーション入力
export interface SimulationInput {
  inflowDeltaPct: number;
  outflowDeltaPct: number;
  capexEvent: number;
  staffChange: number;
  occupancyDeltaPct: number;
  rewardRevisionPct: number;
  plannedCapex: number;
}

// シミュレーション結果
export interface SimulationResult {
  forecastBalances: number[];
  runwayMonths: number;
  statuses: Status[];
}
