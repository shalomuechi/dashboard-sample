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

export interface ActionItem {
  priority: 'high' | 'medium' | 'low';
  category: string;
  action: string;
  impact: string;
  metric: string;
}

export function generateActionItems(
  monthlySummary: MonthlySummary[],
  currentMonth: string,
  params: Parameters
): ActionItem[] {
  const currentIdx = monthlySummary.findIndex(m => m.month === currentMonth);
  const current = monthlySummary[currentIdx];
  const previous = currentIdx > 0 ? monthlySummary[currentIdx - 1] : null;
  const targets = params.targets;
  const items: ActionItem[] = [];

  // 残高が危険水準
  if (current.status === 'danger') {
    items.push({
      priority: 'high',
      category: '資金繰り',
      action: '支払いサイトの見直しと入金の早期化を検討',
      impact: `残高が危険水準を${formatAmount(params.dangerThreshold - current.monthEndBalance)}下回っています`,
      metric: formatAmount(current.monthEndBalance),
    });
  }

  // 赤字サービスの改善
  const lossServices = current.revenue.byService
    .map((rs, i) => {
      const expense = current.expenses.byService[i]?.amount || 0;
      return { name: rs.service, loss: expense - rs.amount };
    })
    .filter(s => s.loss > 0)
    .sort((a, b) => b.loss - a.loss);

  if (lossServices.length > 0) {
    items.push({
      priority: 'high',
      category: '収益改善',
      action: `${lossServices[0].name}の収支改善（コスト削減または単価見直し）`,
      impact: `月${formatAmount(lossServices[0].loss)}の赤字を解消できれば年間${formatAmount(lossServices[0].loss * 12)}の改善`,
      metric: `${lossServices.length}事業が赤字`,
    });
  }

  // 人件費率が目標超過
  const personnelRatio = current.expenses.personnel / current.revenue.total * 100;
  if (personnelRatio > targets.personnelRatio) {
    const excess = current.expenses.personnel - current.revenue.total * targets.personnelRatio / 100;
    items.push({
      priority: personnelRatio > 60 ? 'high' : 'medium',
      category: '人件費',
      action: '人員配置の最適化とシフト効率の改善',
      impact: `人件費率${personnelRatio.toFixed(1)}%（目標${targets.personnelRatio}%）。${formatAmount(Math.round(excess))}の削減余地`,
      metric: `${personnelRatio.toFixed(1)}%`,
    });
  }

  // 売上が前月比で減少
  if (previous && current.revenue.total < previous.revenue.total) {
    const decline = previous.revenue.total - current.revenue.total;
    items.push({
      priority: 'medium',
      category: '売上回復',
      action: '稼働率の改善と新規利用者の獲得強化',
      impact: `前月比${formatAmount(decline)}の売上減少。稼働率1%改善で月${formatAmount(Math.round(current.revenue.total * 0.008))}の増収見込み`,
      metric: `前月比-${((decline / previous.revenue.total) * 100).toFixed(1)}%`,
    });
  }

  // 年間売上目標に対するペース不足
  const cumulativeRevenue = monthlySummary.slice(0, currentIdx + 1).reduce((s, m) => s + m.revenue.total, 0);
  const expectedPace = targets.annualRevenue * ((currentIdx + 1) / 12);
  const paceDiff = cumulativeRevenue - expectedPace;
  if (paceDiff < 0) {
    items.push({
      priority: 'medium',
      category: '売上目標',
      action: '目標売上ペースの回復に向けた営業強化',
      impact: `年間目標に対して${formatAmount(Math.abs(paceDiff))}のビハインド`,
      metric: `達成率${Math.round((cumulativeRevenue / targets.annualRevenue) * 100)}%`,
    });
  }

  // 利益率が目標未達
  if (current.operatingMargin < targets.operatingMargin) {
    items.push({
      priority: 'low',
      category: '利益率',
      action: '高収益サービスの拡大と低収益サービスの見直し',
      impact: `利益率${current.operatingMargin.toFixed(1)}%（目標${targets.operatingMargin}%）。あと${(targets.operatingMargin - current.operatingMargin).toFixed(1)}ptの改善が必要`,
      metric: `${current.operatingMargin.toFixed(1)}%`,
    });
  }

  // 設備投資がある月の次月なら資金回復を促す
  if (previous && previous.expenses.capex > 30000000) {
    items.push({
      priority: 'low',
      category: '資金回復',
      action: '前月の設備投資後の資金回復を確認',
      impact: `前月に${formatAmount(previous.expenses.capex)}の設備投資を実施`,
      metric: formatAmount(current.monthEndBalance),
    });
  }

  return items.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

export function calculateHealthScore(
  monthlySummary: MonthlySummary[],
  currentMonth: string,
  params: Parameters
): { current: HealthScore; previous: HealthScore | null; monthly: { month: string; score: HealthScore }[] } {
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

  // 全月分のスコアを計算
  const monthly = monthlySummary.map(m => ({
    month: m.month,
    score: calc(m),
  }));

  return { current, previous, monthly };
}
