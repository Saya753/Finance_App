import api from "./api";

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.budgets)) return value.budgets;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

function normalizeBudget(item) {
  return {
    id: item.id,
    category_id: item.category_id ?? item.category?.id ?? "",
    category_name:
      item.category_name ?? item.category?.name ?? item.category ?? "",
    month: item.month ?? "",
    year: item.year ?? "",
    income_amount: Number(item.income_amount ?? item.income ?? 0),
    budget_amount: Number(
      item.budget_amount ?? item.amount ?? item.budget ?? 0,
    ),
    spent: Number(item.spent ?? item.total_spent ?? 0),
    remaining: Number(item.remaining ?? 0),
  };
}

export async function getBudgets(params = {}) {
  const response = await api.get("/budgets", { params });
  return asArray(response.data).map(normalizeBudget);
}

export async function createBudget(payload) {
  const response = await api.post("/budgets", payload);
  return normalizeBudget(response.data);
}

export async function updateBudget(id, payload) {
  const response = await api.put(`/budgets/${id}`, payload);
  return normalizeBudget(response.data);
}

export async function deleteBudget(id) {
  const response = await api.delete(`/budgets/${id}`);
  return response.data;
}

export async function getBudgetUsage(id) {
  const response = await api.get(`/budgets/${id}/usage`);
  return response.data;
}
