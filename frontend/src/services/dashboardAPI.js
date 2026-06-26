import api from "./api";

const defaultColors = [
  "#2AB893",
  "#F59E0B",
  "#EF4444",
  "#3B82F6",
  "#8B5CF6",
  "#14B8A6",
  "#F97316",
  "#6366F1",
];

function toNumber(value) {
  if (value === null || value === undefined || value === "") return 0;

  const number = Number(value);
  return Number.isNaN(number) ? 0 : number;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeSummary(data = {}) {
  return {
    total_budget: toNumber(data.total_budget),
    total_spent: toNumber(data.total_spent),
    remaining_balance: toNumber(data.remaining_balance),
  };
}

function normalizeMonthlyTrends(data) {
  return asArray(data).map((item) => ({
    month: item?.month || "",
    income: toNumber(item?.income),
    expense: toNumber(item?.expense),
  }));
}

function normalizeBudgetComparison(data) {
  return asArray(data).map((item) => {
    const budget = toNumber(item?.budget);
    const spent = toNumber(item?.spent);
    const remaining =
      item?.remaining === null || item?.remaining === undefined
        ? budget - spent
        : toNumber(item.remaining);

    return {
      month: item?.month || "",
      budget,
      spent,
      remaining,
    };
  });
}

function normalizeCategoryStatus(data) {
  return asArray(data).map((item, index) => ({
    category_name: item?.category_name || "بدون دسته",
    category_id: item?.category_id ?? null,
    budgeted_amount: toNumber(item?.budgeted_amount),
    spent_amount: toNumber(item?.spent_amount),
    usage_percent: toNumber(item?.usage_percent),
    is_exceeded: Boolean(item?.is_exceeded),
    color: item?.color || defaultColors[index % defaultColors.length],
  }));
}

function normalizeAlerts(data) {
  return asArray(data).map((item) => ({
    budget_id: item?.budget_id ?? null,
    category_id: item?.category_id ?? null,
    category_name: item?.category_name || "بدون دسته",
    limit_amount: toNumber(item?.limit_amount),
    spent_amount: toNumber(item?.spent_amount),
    usage_percent: toNumber(item?.usage_percent),
    message: item?.message || "",
  }));
}

function normalizeRecentTransactions(data) {
  return asArray(data).map((item) => ({
    id: item?.id,
    title: item?.title || "بدون عنوان",
    category_id: item?.category_id ?? null,
    category_name: item?.category_name || "بدون دسته",
    amount: toNumber(item?.amount),
    date: item?.date || "",
    type: item?.type || "expense",
  }));
}

function normalizeDashboardData(data = {}) {
  return {
    summary: normalizeSummary(data.summary),
    monthly_trends: normalizeMonthlyTrends(data.monthly_trends),
    budget_comparison: normalizeBudgetComparison(data.budget_comparison),
    category_status: normalizeCategoryStatus(data.category_status),
    alerts: normalizeAlerts(data.alerts),
    recent_transactions: normalizeRecentTransactions(data.recent_transactions),
  };
}

export async function getDashboardData() {
  const response = await api.get("/dashboard/");
  return normalizeDashboardData(response.data);
}
