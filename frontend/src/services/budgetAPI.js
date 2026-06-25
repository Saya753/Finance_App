import api from "./api";

export async function getMonthlyBudget(month) {
  const response = await api.get(`/monthly-budgets/${month}`);
  return response.data;
}

export async function createMonthlyBudget(payload) {
  const response = await api.post("/monthly-budgets", {
    month: payload.month,
    total_amount: Number(payload.total_amount || 0),
    allocations: (payload.allocations ?? payload.items ?? [])
      .filter((item) => item.category_id && item.amount !== "")
      .map((item) => ({
        category_id: Number(item.category_id),
        amount: Number(item.amount || 0),
      })),
  });

  return response.data;
}

export async function updateMonthlyBudget(id, payload) {
  const response = await api.put(`/monthly-budgets/${id}`, {
    month: payload.month,
    total_amount: Number(payload.total_amount || 0),
    allocations: (payload.allocations ?? payload.items ?? [])
      .filter((item) => item.category_id && item.amount !== "")
      .map((item) => ({
        category_id: Number(item.category_id),
        amount: Number(item.amount || 0),
      })),
  });

  return response.data;
}

export async function deleteMonthlyBudget(id) {
  await api.delete(`/monthly-budgets/${id}`);
}

export async function getMonthlyBudgets() {
  const response = await api.get("/monthly-budgets");
  return response.data;
}
