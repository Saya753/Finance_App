import api from "./api";

const toIsoDate = (value) => {
  if (!value) return undefined;
  if (typeof value === "string") return value.slice(0, 10);
  return value;
};

const normalizeDescription = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;

  const trimmed = String(value).trim();
  return trimmed ? trimmed : null;
};

const normalizeTransaction = (item) => {
  const transactionDate = item.transaction_date ?? item.date ?? "";
  return {
    ...item,
    transaction_date: transactionDate,
    date: transactionDate,
    category_id: item.category_id ?? item.category?.id ?? null,
    category_name: item.category_name ?? item.category?.name ?? "",
    description: item.description ?? "",
    created_at: item.created_at,
  };
};

const normalizePayloadForCreate = (payload) => {
  const date = toIsoDate(payload.date ?? payload.transaction_date);

  return {
    title: payload.title,
    amount: Number(payload.amount),
    category_id: payload.category_id || null,
    type: payload.type,
    date,
    description: normalizeDescription(payload.description),
  };
};

const normalizePayloadForUpdate = (payload) => {
  const normalized = {};

  if (payload.title !== undefined) normalized.title = payload.title;
  if (payload.amount !== undefined) normalized.amount = Number(payload.amount);
  if (payload.category_id !== undefined)
    normalized.category_id = payload.category_id || null;
  if (payload.type !== undefined) normalized.type = payload.type;

  const date = toIsoDate(payload.date ?? payload.transaction_date);
  if (date) normalized.date = date;

  const description = normalizeDescription(payload.description);
  if (description !== undefined) normalized.description = description;

  return normalized;
};

const asArray = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.results)) return value.results;
  return [];
};

export const getTransactions = async (params = {}) => {
  const response = await api.get("/transactions", { params });
  return asArray(response.data).map(normalizeTransaction);
};

export const createTransaction = async (payload) => {
  const response = await api.post(
    "/transactions",
    normalizePayloadForCreate(payload),
  );
  return normalizeTransaction(response.data);
};

export const updateTransaction = async (id, payload) => {
  const response = await api.patch(
    `/transactions/${id}`,
    normalizePayloadForUpdate(payload),
  );
  return normalizeTransaction(response.data);
};

export const deleteTransaction = async (id) => {
  const response = await api.delete(`/transactions/${id}`);
  return response.data;
};
