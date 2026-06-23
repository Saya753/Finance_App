// import api from "./api";

// function normalizeTransaction(item) {
//   return {
//     id: item.id,
//     title: item.title ?? item.name ?? "",
//     amount: Number(item.amount ?? 0),
//     category_id: item.category_id ?? item.category?.id ?? "",
//     category_name: item.category_name ?? item.category?.name ?? "",
//     transaction_type: item.transaction_type ?? item.type ?? "expense",
//     transaction_date: item.transaction_date ?? item.date ?? "",
//     description: item.description ?? "",
//   };
// }

// function asArray(value) {
//   if (Array.isArray(value)) return value;
//   if (Array.isArray(value?.data)) return value.data;
//   if (Array.isArray(value?.items)) return value.items;
//   if (Array.isArray(value?.transactions)) return value.transactions;
//   if (Array.isArray(value?.results)) return value.results;
//   return [];
// }

// export async function getTransactions(params = {}) {
//   const response = await api.get("/transactions", { params });
//   return asArray(response.data).map(normalizeTransaction);
// }

// export async function createTransaction(payload) {
//   const response = await api.post("/transactions", payload);
//   return normalizeTransaction(response.data);
// }

// export async function updateTransaction(id, payload) {
//   const response = await api.put(`/transactions/${id}`, payload);
//   return normalizeTransaction(response.data);
// }

// export async function deleteTransaction(id) {
//   const response = await api.delete(`/transactions/${id}`);
//   return response.data;
// }

// export async function createTransaction(payload) {
//   try {
//     const response = await api.post("/transactions", payload);
//     return response.data;
//   } catch (error) {
//     console.error("CREATE TRANSACTION ERROR:", error.response?.data);
//     throw error;
//   }
// }

import api from "./api";

function normalizeTransaction(item) {
  return {
    id: item.id,
    title: item.title ?? item.name ?? "",
    amount: Number(item.amount ?? 0),
    category_id: item.category_id ?? item.category?.id ?? "",
    category_name: item.category_name ?? item.category?.name ?? "",
    transaction_type: item.transaction_type ?? item.type ?? "expense",
    transaction_date: item.transaction_date ?? item.date ?? "",
    description: item.description ?? "",
  };
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.transactions)) return value.transactions;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

export async function getTransactions(params = {}) {
  const response = await api.get("/transactions", { params });
  return asArray(response.data).map(normalizeTransaction);
}

export async function createTransaction(payload) {
  try {
    const response = await api.post("/transactions", payload);
    return normalizeTransaction(response.data);
  } catch (error) {
    console.error("CREATE TRANSACTION ERROR:", error.response?.data);
    throw error;
  }
}

export async function updateTransaction(id, payload) {
  const response = await api.put(`/transactions/${id}`, payload);
  return normalizeTransaction(response.data);
}

export async function deleteTransaction(id) {
  const response = await api.delete(`/transactions/${id}`);
  return response.data;
}
