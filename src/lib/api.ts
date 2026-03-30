import type { Account, Transaction, MonthlySummary, Forecast, Parameters } from './types';

import accountsData from '@/data/accounts.json';
import transactionsData from '@/data/transactions.json';
import monthlySummaryData from '@/data/monthly-summary.json';
import forecastData from '@/data/forecast.json';
import parametersData from '@/data/parameters.json';

export function getAccounts(): Account[] {
  return accountsData as Account[];
}

export function getTransactions(): Transaction[] {
  return transactionsData as Transaction[];
}

export function getMonthlySummary(): MonthlySummary[] {
  return monthlySummaryData as MonthlySummary[];
}

export function getForecast(): Forecast {
  return forecastData as Forecast;
}

export function getParameters(): Parameters {
  return parametersData as Parameters;
}

export function getCurrentMonthSummary(): MonthlySummary | undefined {
  const params = getParameters();
  return getMonthlySummary().find(m => m.month === params.currentMonth);
}

export function getBigTransactions(month: string, direction: 'in' | 'out'): Transaction[] {
  const params = getParameters();
  return getTransactions()
    .filter(t => t.date.startsWith(month) && t.direction === direction && t.amount >= params.bigTxnThreshold)
    .sort((a, b) => b.amount - a.amount);
}

export function getAccountBalances(month: string): { accountId: string; accountName: string; balance: number }[] {
  const accounts = getAccounts();
  const txns = getTransactions().filter(t => t.date <= `${month}-31`);

  return accounts.map(acc => {
    const accTxns = txns.filter(t => t.accountId === acc.accountId);
    const balance = accTxns.reduce((sum, t) => {
      return sum + (t.direction === 'in' ? t.amount : -t.amount);
    }, 0);
    return { accountId: acc.accountId, accountName: acc.accountName, balance: Math.abs(balance) };
  }).sort((a, b) => b.balance - a.balance);
}
