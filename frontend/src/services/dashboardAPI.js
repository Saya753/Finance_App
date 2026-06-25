import axios from "axios";

// فرض بر این است که 'api' یک instance از axios با base URL تنظیم شده است.
// اگر از axios instance مستقیماً استفاده می‌کنید، این خط را حذف کنید.
// import api from "./api";

const API_URL = "/api/dashboard"; // آدرس بیس API شما

// ---------- توابع نرمال‌سازی ----------

/**
 * اطمینان از اینکه خروجی همیشه یک آرایه است.
 * @param {*} value - داده ورودی
 * @returns {Array} - داده نرمال‌شده به صورت آرایه
 */
function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value?.data && Array.isArray(value.data)) return value.data;
  if (value?.items && Array.isArray(value.items)) return value.items;
  if (value?.transactions && Array.isArray(value.transactions))
    return value.transactions;
  if (value?.results && Array.isArray(value.results)) return value.results;
  if (value?.alerts && Array.isArray(value.alerts)) return value.alerts; // برای alerts
  if (value?.category_status && Array.isArray(value.category_status))
    return value.category_status; // برای category_status
  if (value?.monthly_trends && Array.isArray(value.monthly_trends))
    return value.monthly_trends; // برای monthly_trends
  if (value?.budget_comparison && Array.isArray(value.budget_comparison))
    return value.budget_comparison; // برای budget_comparison
  return [];
}

/**
 * نرمال‌سازی داده‌های خلاصه داشبورد.
 * @param {object} data - داده خام از API
 * @returns {object} - داده نرمال‌شده خلاصه
 */
function normalizeSummary(data) {
  return {
    total_budget: Number(data?.total_budget ?? data?.budget ?? 0),
    total_spent: Number(data?.total_spent ?? data?.expense ?? data?.spent ?? 0),
    remaining_balance: Number(data?.remaining_balance ?? data?.balance ?? 0),
  };
}

/**
 * نرمال‌سازی داده‌های روند ماهانه (برای نمودار خطی).
 * @param {object} data - داده خام از API
 * @returns {Array<object>} - لیست داده‌های نرمال‌شده روند ماهانه
 */
function normalizeMonthlyTrends(data) {
  return asArray(data).map((item) => ({
    month: item.month ?? item.month_name ?? "",
    income: Number(item.income ?? 0),
    expense: Number(item.expense ?? 0),
  }));
}

/**
 * نرمال‌سازی داده‌های مقایسه بودجه ماهانه (برای نمودار ستونی).
 * @param {object} data - داده خام از API
 * @returns {Array<object>} - لیست داده‌های نرمال‌شده مقایسه بودجه
 */
function normalizeBudgetComparison(data) {
  return asArray(data).map((item) => ({
    month: item.month ?? item.month_name ?? "",
    budget: Number(item.budget ?? 0),
    spent: Number(item.spent ?? 0),
    remaining: Number(
      item.remaining ??
        Math.max(Number(item.budget ?? 0) - Number(item.spent ?? 0), 0),
    ),
  }));
}

/**
 * نرمال‌سازی وضعیت بودجه دسته‌بندی‌ها (برای نمودار دایره‌ای).
 * @param {object} data - داده خام از API
 * @returns {Array<object>} - لیست وضعیت بودجه دسته‌بندی‌ها
 */
function normalizeCategoryStatus(data) {
  const defaultColors = [
    "#2AB893",
    "#F59E0B",
    "#EF4444",
    "#3B82F6",
    "#8B5CF6",
    "#14B8A6",
  ];
  return asArray(data).map((item, index) => ({
    category_name: item.category_name ?? item.category ?? "بدون دسته",
    category_id: item.category_id ?? null,
    budgeted_amount: Number(item.budgeted_amount ?? item.budget ?? 0),
    spent_amount: Number(item.spent_amount ?? item.spent ?? 0),
    usage_percent: Number(item.usage_percent ?? item.percentage ?? 0),
    is_exceeded: item.is_exceeded ?? false,
    color: item.color ?? defaultColors[index % defaultColors.length],
  }));
}

/**
 * نرمال‌سازی هشدارهای بودجه.
 * @param {object} data - داده خام از API
 * @returns {Array<object>} - لیست هشدارهای بودجه
 */
function normalizeBudgetAlerts(data) {
  return asArray(data).map((item) => ({
    category_name: item.category_name ?? item.category ?? "بدون دسته",
    category_id: item.category_id ?? null,
    limit_amount: Number(item.limit_amount ?? item.budget ?? 0),
    spent_amount: Number(item.spent_amount ?? item.spent ?? 0),
    usage_percent: Number(item.usage_percent ?? item.percentage ?? 0),
    message:
      item.message ??
      `هشدار: بودجه دسته '${item.category_name ?? item.category ?? ""}' رد شده است.`,
  }));
}

/**
 * نرمال‌سازی آخرین تراکنش‌ها.
 * @param {object} data - داده خام از API
 * @returns {Array<object>} - لیست آخرین تراکنش‌ها
 */
function normalizeRecentTransactions(data) {
  return asArray(data).map((item) => ({
    id: item.id,
    title: item.title ?? item.name ?? "تراکنش",
    category_name:
      item.category_name ?? item.category?.name ?? item.category ?? "بدون دسته",
    amount: Number(item.amount ?? 0),
    date:
      item.date ??
      item.transaction_date ??
      item.created_at ??
      new Date().toISOString(),
    type: item.type ?? item.transaction_type ?? "expense",
  }));
}

/**
 * اجرای امن درخواست API و مدیریت خطا.
 * @param {Promise<object>} request - Promise درخواست axios
 * @param {*} fallback - مقدار بازگشتی در صورت بروز خطا
 * @returns {Promise<object>} - داده پاسخ یا مقدار fallback
 */
async function safeRequest(request, fallback) {
  try {
    const response = await request;
    return response.data; // برگرداندن داده‌های پاسخ
  } catch (error) {
    // اگر خطای 401 (unauthorized) باشد، آن را دوباره throw می‌کنیم تا در فرانت‌اِند مدیریت شود (مثلاً ریدایرکت به صفحه لاگین)
    if (error.response?.status === 401) {
      throw error;
    }
    console.error("Dashboard request failed:", error);
    // در صورت بروز خطای دیگر، مقدار fallback را برمی‌گردانیم
    return fallback;
  }
}

// ---------- تابع اصلی دریافت داده‌های داشبورد ----------

export async function getDashboardData() {
  const responseData = await safeRequest(axios.get(`${API_URL}/`), null); // دریافت کل داده‌ها در یک درخواست

  if (responseData === null) {
    // اگر درخواست اصلی شکست خورد، مقادیر پیش‌فرض برمی‌گردانیم
    return {
      summary: normalizeSummary({}),
      monthly_trends: [],
      budget_comparison: [],
      category_status: [],
      budget_alerts: [],
      recent_transactions: [],
    };
  }

  // نرمال‌سازی داده‌های دریافتی از بک‌اند
  return {
    summary: normalizeSummary(responseData.summary),
    monthly_trends: normalizeMonthlyTrends(responseData.monthly_trends),
    budget_comparison: normalizeBudgetComparison(
      responseData.budget_comparison,
    ),
    category_status: normalizeCategoryStatus(responseData.category_status),
    budget_alerts: normalizeBudgetAlerts(responseData.alerts),
    recent_transactions: normalizeRecentTransactions(
      responseData.recent_transactions,
    ),
  };
}
