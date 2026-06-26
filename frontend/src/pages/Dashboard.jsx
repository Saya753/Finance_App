import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";
import SummaryCards from "../components/dashboard/SummaryCards";
import MonthlyExpenseChart from "../components/dashboard/MonthlyExpenseChart";
import BudgetComparisonChart from "../components/dashboard/BudgetComparisonChart";
import CategoryPieChart from "../components/dashboard/CategoryPieChart";
import BudgetAlerts from "../components/dashboard/BudgetAlerts";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import { getCurrentUser } from "../services/authAPI";
import { getDashboardData } from "../services/dashboardAPI";
import { getCategories } from "../services/categoryAPI";

import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";

const initialDashboardData = {
  summary: { total_budget: 0, total_spent: 0, remaining_balance: 0 },
  monthly_trends: [],
  budget_comparison: [],
  category_status: [],
  alerts: [],
  recent_transactions: [],
};

const parseTransactionDate = (transaction) => {
  const value = transaction?.date || transaction?.transaction_date;
  if (!value) return null;

  return value.toString().slice(0, 10);
};

const isoToJalaliMonthKey = (isoDate) => {
  if (!isoDate) return null;

  const jalaliDate = new DateObject({
    date: isoDate.slice(0, 10),
    format: "YYYY-MM-DD",
    calendar: gregorian,
    locale: gregorian_en,
  }).convert(persian, persian_fa);

  return `${jalaliDate.year}-${String(jalaliDate.month.number).padStart(2, "0")}`;
};

const formatJalaliMonthLabel = (monthKey) => {
  const [year, month] = monthKey.split("-").map(Number);
  const monthNames = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
  ];

  return `${monthNames[month - 1]} ${year}`;
};

const getLastJalaliMonthKeys = (count = 6, transactions = []) => {
  const transactionDates = transactions
    .map(parseTransactionDate)
    .filter(Boolean)
    .sort();

  const referenceIsoDate =
    transactionDates.length > 0
      ? transactionDates[transactionDates.length - 1]
      : new Date().toISOString().slice(0, 10);

  const referenceJalali = new DateObject({
    date: referenceIsoDate,
    format: "YYYY-MM-DD",
    calendar: gregorian,
    locale: gregorian_en,
  }).convert(persian, persian_fa);

  let year = referenceJalali.year;
  let month = referenceJalali.month.number;

  const months = [];

  for (let index = 0; index < count; index += 1) {
    months.unshift(`${year}-${String(month).padStart(2, "0")}`);

    month -= 1;

    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }

  return months;
};

const toGregorianMonthKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

const parseDbDate = (value) => {
  if (!value) return null;

  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? null : value;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const getLastGregorianMonthKeys = (count = 6, transactions = []) => {
  const months = [];
  let referenceDate = new Date();
  if (transactions.length > 0) {
    const dates = transactions
      .map((t) => parseDbDate(t.date || t.created_at || t.transaction_date))
      .filter((d) => d !== null);

    if (dates.length > 0) {
      referenceDate = new Date(Math.max(...dates));
    }
  }

  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() - index,
      1,
      12,
    );
    months.push(toGregorianMonthKey(date));
  }

  return months;
};

const jalaliToIsoMonthKey = (jalaliMonthKey) => {
  if (!jalaliMonthKey) return null;

  const [year, month] = jalaliMonthKey.split("-").map(Number);

  const date = new DateObject({
    year,
    month,
    day: 1,
    calendar: persian,
    locale: persian_fa,
  }).convert(gregorian, gregorian_en);

  return `${date.year}-${String(date.month.number).padStart(2, "0")}`;
};

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [data, setData] = useState(initialDashboardData);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const [profile, dashboard, categoriesResponse] = await Promise.all([
        getCurrentUser().catch(() => null),
        getDashboardData(),
        getCategories().catch(() => []),
      ]);

      if (profile) {
        setUser(profile);
        localStorage.setItem("user", JSON.stringify(profile));
      }

      setData({ ...initialDashboardData, ...dashboard });

      const cats = categoriesResponse?.data || categoriesResponse || [];
      setCategories(Array.isArray(cats) ? cats : []);
    } catch (err) {
      console.error("DASHBOARD ERROR:", err);
      setError("اطلاعات داشبورد دریافت نشد.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const computedSummary = useMemo(() => {
    const totalBudget = (data.budget_comparison || []).reduce((sum, item) => {
      const val =
        item.amount ||
        item.budget_limit ||
        item.limit ||
        item.budget_amount ||
        0;

      return sum + Number(val);
    }, 0);

    const fallbackSpent = (data.recent_transactions || []).reduce((sum, t) => {
      const isExpense = !t.type || t.type === "expense" || t.type === "هزینه";

      if (!isExpense) return sum;

      return sum + Number(t.amount || t.value || 0);
    }, 0);

    const totalSpent = Number(data.summary?.total_spent ?? fallbackSpent);
    const totalBudgetFinal = Number(data.summary?.total_budget ?? totalBudget);

    return {
      total_budget: totalBudgetFinal,
      total_spent: totalSpent,
      remaining_balance: totalBudgetFinal - totalSpent,
    };
  }, [data]);

  const computedMonthlyTrends = useMemo(() => {
    const transactions = data.recent_transactions || [];
    const monthKeys = getLastJalaliMonthKeys(6, transactions);

    const trendsMap = monthKeys.reduce((acc, monthKey) => {
      acc[monthKey] = {
        month: monthKey,
        label: formatJalaliMonthLabel(monthKey),
        spent: 0,
      };

      return acc;
    }, {});

    transactions.forEach((transaction) => {
      const isoDate = parseTransactionDate(transaction);
      if (!isoDate) return;

      const monthKey = isoToJalaliMonthKey(isoDate);
      if (!monthKey || !trendsMap[monthKey]) return;

      const isExpense =
        !transaction.type ||
        transaction.type === "expense" ||
        transaction.type === "هزینه";

      if (isExpense) {
        trendsMap[monthKey].spent += Number(transaction.amount || 0);
      }
    });

    return monthKeys.map((monthKey) => trendsMap[monthKey]);
  }, [data.recent_transactions]);

  const computedBudgetComparison = useMemo(() => {
    const budgetList = data.budgets || data.budget_comparison || [];
    const transactions = data.recent_transactions || [];
    const monthKeys = getLastJalaliMonthKeys(6, transactions);

    const comparisonMap = monthKeys.reduce((acc, monthKey) => {
      // ۱. تبدیل شمسی به میلادی
      const isoMonthKey = jalaliToIsoMonthKey(monthKey);

      // ۲. پیدا کردن بودجه با منطق منعطف‌تر
      const foundBudget = budgetList.find((b) => {
        const bMonth = String(b.month || b.date || "");

        // اگر ماه در بک‌اندر به صورت کامل (2026-06) باشد یا بخشی از آن باشد
        // همچنین حذف فاصله‌های احتمالی
        return (
          bMonth.trim().includes(isoMonthKey) ||
          isoMonthKey.includes(bMonth.trim())
        );
      });

      // ۳. لاگ کمکی برای دیدن اینکه چرا پیدا نمی‌شود (فقط در زمان توسعه)
      if (monthKey === "1405-04" || monthKey === "1405-03") {
        console.log(
          `Checking ${monthKey}: converted to ${isoMonthKey}. Found?`,
          foundBudget,
        );
      }

      const budgetAmount = foundBudget
        ? Number(
            foundBudget.total_amount ??
              foundBudget.amount ??
              foundBudget.budget_limit ??
              foundBudget.limit ??
              foundBudget.budget ??
              0,
          )
        : 0;

      acc[monthKey] = {
        month: monthKey,
        label: formatJalaliMonthLabel(monthKey),
        budget: budgetAmount,
        spent: 0,
        remaining: budgetAmount,
      };
      return acc;
    }, {});

    // محاسبه مخارج (بدون تغییر)
    transactions.forEach((transaction) => {
      const isoDate = parseTransactionDate(transaction);
      if (!isoDate) return;
      const monthKey = isoToJalaliMonthKey(isoDate);
      if (!monthKey || !comparisonMap[monthKey]) return;

      const isExpense =
        !transaction.type ||
        transaction.type === "expense" ||
        transaction.type === "هزینه";
      if (!isExpense) return;

      comparisonMap[monthKey].spent += Number(transaction.amount || 0);
      comparisonMap[monthKey].remaining =
        comparisonMap[monthKey].budget - comparisonMap[monthKey].spent;
    });

    return monthKeys.map((monthKey) => comparisonMap[monthKey]);
  }, [data.recent_transactions, data.budgets, data.budget_comparison]);

  const computedCategoryStatus = useMemo(() => {
    const transactions = data.recent_transactions || [];
    const monthKeys = getLastJalaliMonthKeys(1, transactions);
    const currentMonthKey = monthKeys[0];
    const currentIsoMonthKey = jalaliToIsoMonthKey(currentMonthKey); // تبدیل به میلادی: مثلاً "2026-06"

    // ۱. پیدا کردن بودجه کل ماه جاری از لیست بودجه‌ها
    const budgetList = data.budgets || data.budget_comparison || [];
    const currentBudget = budgetList.find((b) => {
      const bMonth = String(b.month || b.date || "");
      return (
        bMonth.trim().includes(currentIsoMonthKey) ||
        currentIsoMonthKey.includes(bMonth.trim())
      );
    });

    // ۲. استخراج تخصیص‌های بودجه (allocations) برای دسته‌بندی‌ها در ماه جاری
    const allocations = currentBudget?.allocations || [];

    if (budgetList.length > 0 && allocations.length === 0) {
      console.warn(
        `[دقت کنید] بودجه ماه جاری (${currentIsoMonthKey}) یافت شد، اما لیست تخصیص دسته‌ها (allocations) همراه آن فرستاده نشده است!`,
        currentBudget,
      );
    }

    // تبدیل لیست تخصیص‌ها به یک نقشه (Map) برای دسترسی سریع‌تر
    const allocationMap = {};
    allocations.forEach((alloc) => {
      allocationMap[String(alloc.category_id)] = Number(alloc.amount || 0);
    });

    // ۳. ایجاد نقشه دسته‌بندی‌ها با بودجه‌های واقعی تخصیص‌یافته
    const statsMap = {};
    categories.forEach((cat) => {
      const budgetLimit = allocationMap[String(cat.id)] || 0;

      statsMap[String(cat.id)] = {
        category_id: cat.id,
        category_name: cat.name,
        color: cat.color || "#CBD5E1",
        spent_amount: 0,
        budget_limit: budgetLimit,
      };
    });

    // ۴. محاسبه مجموع مخارج ماه جاری برای هر دسته
    transactions.forEach((t) => {
      const isoDate = parseTransactionDate(t);
      if (!isoDate || isoToJalaliMonthKey(isoDate) !== currentMonthKey) return;

      const isExpense = !t.type || t.type === "expense" || t.type === "هزینه";
      if (!isExpense) return;

      const catId = String(t.category_id);
      if (statsMap[catId]) {
        statsMap[catId].spent_amount += Number(t.amount || 0);
      }
    });

    // ۵. محاسبه درصد نهایی و وضعیت عبور از بودجه
    return Object.values(statsMap)
      .map((item) => {
        const spent = item.spent_amount;
        const limit = item.budget_limit;

        let usage = 0;
        if (limit > 0) {
          usage = (spent / limit) * 100;
        } else {
          usage = spent > 0 ? 100 : 0; // اگر بودجه‌ای تعریف نشده ولی خرج شده
        }

        return {
          ...item,
          usage_percent: Math.round(usage),
          // اگر بودجه تعریف شده باشد و خرج بیشتر از بودجه باشد، وضعیت قرمز می‌شود
          is_exceeded: limit > 0 && spent > limit,
        };
      })
      .filter((item) => item.spent_amount > 0 || item.budget_limit > 0)
      .sort((a, b) => b.spent_amount - a.spent_amount);
  }, [
    data.recent_transactions,
    data.budgets,
    data.budget_comparison,
    categories,
  ]);

  // ۶. محاسبه هشدارها بر اساس وضعیت نهایی دسته‌بندی‌ها
  const computedBudgetAlerts = useMemo(() => {
    return computedCategoryStatus
      .filter((item) => item.is_exceeded)
      .map((item) => ({
        category_id: item.category_id,
        category_name: item.category_name,
        spent_amount: item.spent_amount,
        limit_amount: item.budget_limit,
        message: `بودجه دسته ${item.category_name} رد شده است!`,
      }));
  }, [computedCategoryStatus]);

  return (
    <div className="min-h-screen bg-[#F6F8FA]" dir="rtl">
      <Navbar user={user} onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="mx-auto max-w-7xl p-4 md:p-8">
        <Header title="داشبورد مالی" subtitle="خلاصه وضعیت مالی" />

        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center font-bold text-gray-500 shadow-sm">
            در حال دریافت اطلاعات...
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-red-50 p-6 text-center font-bold text-red-600">
            {error}
          </div>
        ) : (
          <div className="space-y-6">
            {/* استفاده از مقادیر محاسبه شده جدید */}
            <SummaryCards summary={computedSummary} />

            <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">
              <MonthlyExpenseChart data={computedMonthlyTrends} />
              <BudgetComparisonChart data={computedBudgetComparison} />
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">
              <CategoryPieChart
                data={computedCategoryStatus}
                totalSpent={computedCategoryStatus.reduce(
                  (sum, item) => sum + item.spent_amount,
                  0,
                )}
                monthName={formatJalaliMonthLabel(
                  getLastJalaliMonthKeys(1, data.recent_transactions)[0],
                )}
              />
              <BudgetAlerts alerts={computedBudgetAlerts} />
            </div>

            <RecentTransactions
              transactions={data.recent_transactions}
              categories={categories}
            />
          </div>
        )}
      </main>
    </div>
  );
}
