import api from "./api";

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.transactions)) return value.transactions;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

function normalizeSummary(data) {
  return {
    total_income: Number(
      data?.total_income ?? data?.income ?? data?.totalIncome ?? 0,
    ),
    total_budget: Number(
      data?.total_budget ?? data?.budget ?? data?.totalBudget ?? 0,
    ),
    total_expense: Number(
      data?.total_expense ??
        data?.expense ??
        data?.totalExpense ??
        data?.spent ??
        0,
    ),
    remaining: Number(data?.remaining ?? data?.balance ?? 0),
  };
}

function normalizeMonthlyTrend(data) {
  return asArray(data).map((item) => ({
    month: item.month_name ?? item.month ?? item.label ?? "",
    expense: Number(
      item.expense ?? item.total_expense ?? item.spent ?? item.amount ?? 0,
    ),
    budget: Number(item.budget ?? item.total_budget ?? 0),
    spent: Number(item.spent ?? item.expense ?? item.total_expense ?? 0),
    remaining: Number(
      item.remaining ??
        Math.max(
          Number(item.budget ?? 0) - Number(item.spent ?? item.expense ?? 0),
          0,
        ),
    ),
  }));
}

function normalizeCategorySpending(data) {
  return asArray(data).map((item, index) => ({
    category: item.category ?? item.category_name ?? item.name ?? "بدون دسته",
    amount: Number(item.amount ?? item.total ?? item.spent ?? 0),
    percent: Number(item.percent ?? item.percentage ?? 0),
    color:
      item.color ??
      ["#2AB893", "#F59E0B", "#EF4444", "#3B82F6", "#8B5CF6", "#14B8A6"][
        index % 6
      ],
  }));
}

function normalizeBudgetAlerts(data) {
  return asArray(data).map((item) => ({
    category: item.category ?? item.category_name ?? "بدون دسته",
    budget: Number(item.budget ?? item.budget_amount ?? 0),
    spent: Number(item.spent ?? item.total_spent ?? 0),
    over_amount: Number(item.over_amount ?? item.exceeded_amount ?? 0),
    message:
      item.message ??
      `بودجه دسته ${item.category ?? item.category_name ?? ""} رد شده است.`,
  }));
}

function normalizeRecentTransactions(data) {
  return asArray(data).map((item) => ({
    id: item.id,
    title: item.title ?? item.name ?? "تراکنش",
    category:
      item.category?.name ?? item.category_name ?? item.category ?? "بدون دسته",
    amount: Number(item.amount ?? 0),
    transaction_date: item.transaction_date ?? item.date ?? item.created_at,
    type: item.transaction_type ?? item.type ?? "expense",
  }));
}

async function safeRequest(request, fallback) {
  try {
    const response = await request;
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      throw error;
    }

    console.error("Dashboard request failed:", error);
    return fallback;
  }
}

export async function getDashboardData() {
  const [
    summary,
    monthlyTrend,
    categorySpending,
    budgetAlerts,
    recentTransactions,
  ] = await Promise.all([
    safeRequest(api.get("/dashboard/summary"), {}),
    safeRequest(api.get("/dashboard/monthly-trend"), []),
    safeRequest(api.get("/dashboard/category-spending"), []),
    safeRequest(api.get("/dashboard/budget-alerts"), []),
    safeRequest(api.get("/dashboard/last-transactions"), []),
  ]);

  const normalizedMonthlyTrend = normalizeMonthlyTrend(monthlyTrend);

  return {
    summary: normalizeSummary(summary),
    monthlyTrend: normalizedMonthlyTrend,
    budgetComparison: normalizedMonthlyTrend,
    categorySpending: normalizeCategorySpending(categorySpending),
    budgetAlerts: normalizeBudgetAlerts(budgetAlerts),
    recentTransactions: normalizeRecentTransactions(recentTransactions),
  };
}
