import type { MonthlySummary, Parameters } from './types';
import { formatAmount } from './simulation';

export interface BriefingData {
  greeting: string;
  summary: string;
  outlook: string;
  warnings: string[];
}

export interface HealthScore {
  profitability: number;
  safety: number;
  efficiency: number;
  growth: number;
  risk: number;
}

export function generateBriefing(
  monthlySummary: MonthlySummary[],
  currentMonth: string,
  params: Parameters
): BriefingData {
  const currentIdx = monthlySummary.findIndex(m => m.month === currentMonth);
  const current = monthlySummary[currentIdx];
  const previous = currentIdx > 0 ? monthlySummary[currentIdx - 1] : null;

  const recent3 = monthlySummary.slice(Math.max(0, currentIdx - 2), currentIdx + 1);

  const lossServices = current.revenue.byService
    .map((rs, i) => {
      const expense = current.expenses.byService[i]?.amount || 0;
      const profit = rs.amount - expense;
      return { name: rs.service, profit, margin: rs.amount > 0 ? (profit / rs.amount) * 100 : 0 };
    })
    .filter(s => s.profit < 0);

  const decliningServices: string[] = [];
  if (currentIdx >= 2) {
    const services = current.revenue.byService.map(s => s.service);
    for (const svc of services) {
      const vals = monthlySummary.slice(currentIdx - 2, currentIdx + 1).map(m => {
        const found = m.revenue.byService.find(s => s.service === svc);
        return found?.amount || 0;
      });
      if (vals.length === 3 && vals[0] > vals[1] && vals[1] > vals[2]) {
        const decline = vals[0] - vals[2];
        const annualized = decline * 12;
        decliningServices.push(`${svc}の売上が3ヶ月連続で低下しており、放置すると年間${formatAmount(annualized)}の減収リスクがあります`);
      }
    }
  }

  const greeting = '経営状況をご報告します。';

  const revDiff = previous ? current.revenue.total - previous.revenue.total : 0;
  const revDirection = revDiff >= 0 ? '回復基調' : '減少傾向';
  const balanceStatus = current.status === 'danger' ? '危険水準にあります'
    : current.status === 'caution' ? '注意水準です'
    : '安全圏です';

  const summary = `売上は${formatAmount(current.revenue.total)}で${previous ? `前月比${revDiff >= 0 ? '+' : ''}${formatAmount(revDiff)}と${revDirection}です` : ''}。`
    + `経費は${formatAmount(current.expenses.total)}、営業利益は${formatAmount(current.operatingProfit)}（利益率${current.operatingMargin.toFixed(1)}%）です。`
    + `残高は${formatAmount(current.monthEndBalance)}で${balanceStatus}。`;

  const futureMonths = monthlySummary.slice(currentIdx + 1);
  const safeMonth = futureMonths.find(m => m.status === 'safe');
  const outlook = safeMonth
    ? `${safeMonth.month.slice(5)}月には安全圏への復帰が見込まれます。`
    : current.status === 'safe'
    ? '当面の資金繰りに問題はありません。'
    : '引き続き資金繰りに注意が必要です。';

  const warnings: string[] = [];
  if (lossServices.length > 0) {
    for (const s of lossServices) {
      warnings.push(`${s.name}が赤字（利益率${s.margin.toFixed(1)}%）です。コスト構造の見直しを検討してください`);
    }
  }
  warnings.push(...decliningServices);

  if (current.expenses.personnel / current.revenue.total > 0.60) {
    warnings.push(`人件費率が${(current.expenses.personnel / current.revenue.total * 100).toFixed(1)}%と高水準です`);
  }

  return { greeting, summary, outlook, warnings };
}

export function calculateHealthScore(
  monthlySummary: MonthlySummary[],
  currentMonth: string,
  params: Parameters
): { current: HealthScore; previous: HealthScore | null } {
  function calc(m: MonthlySummary): HealthScore {
    const profitability = Math.round(Math.min(100, Math.max(0, m.operatingMargin * 16)));
    const safetyRatio = m.monthEndBalance / params.dangerThreshold;
    const safety = Math.round(Math.min(100, Math.max(0, (safetyRatio - 0.5) * 100)));
    const personnelRate = m.expenses.personnel / m.revenue.total * 100;
    const efficiency = Math.round(Math.min(100, Math.max(0, (70 - personnelRate) * 5)));

    const idx = monthlySummary.findIndex(ms => ms.month === m.month);
    let growth = 50;
    if (idx > 0) {
      const prev = monthlySummary[idx - 1];
      const growthRate = (m.revenue.total - prev.revenue.total) / prev.revenue.total * 100;
      growth = Math.round(Math.min(100, Math.max(0, 50 + growthRate * 5)));
    }

    const serviceCount = m.revenue.byService.length;
    const lossCount = m.revenue.byService.filter((rs, i) => {
      const exp = m.expenses.byService[i]?.amount || 0;
      return rs.amount - exp < 0;
    }).length;
    const risk = serviceCount > 0 ? Math.round((1 - lossCount / serviceCount) * 100) : 50;

    return { profitability, safety, efficiency, growth, risk };
  }

  const currentIdx = monthlySummary.findIndex(m => m.month === currentMonth);
  const current = calc(monthlySummary[currentIdx]);
  const previous = currentIdx > 0 ? calc(monthlySummary[currentIdx - 1]) : null;

  return { current, previous };
}
