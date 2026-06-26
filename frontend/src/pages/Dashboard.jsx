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

const initialDashboardData = {
  summary: { total_budget: 0, total_spent: 0, remaining_balance: 0 },
  monthly_trends: [],
  budget_comparison: [],
  category_status: [],
  alerts: [],
  recent_transactions: [],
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
    // ۱. محاسبه بودجه کل
    // در لاگ شما ۶ آیتم بودجه وجود دارد؛ مجموع مقادیر آن‌ها را می‌گیریم
    const totalBudget = (data.budget_comparison || []).reduce((sum, item) => {
      // بررسی نام‌های مختلف فیلد مبلغ در دیتای شما
      const val =
        item.amount ||
        item.budget_limit ||
        item.limit ||
        item.budget_amount ||
        0;
      return sum + Number(val);
    }, 0);

    // ۲. محاسبه مجموع مخارج
    // در لاگ شما ۶ تراکنش وجود دارد
    const totalSpent = (data.recent_transactions || []).reduce((sum, t) => {
      // اگر تراکنش از نوع هزینه باشد (معمولاً نوع هزینه در دیتای شما مشخص است)
      // اگر فیلد type ندارید، شرط را بردارید تا همه را جمع بزند
      const isExpense = !t.type || t.type === "expense" || t.type === "هزینه";

      if (isExpense) {
        const val = t.amount || t.value || 0;
        return sum + Number(val);
      }
      return sum;
    }, 0);

    return {
      total_budget: totalBudget,
      total_spent: totalSpent,
      remaining_balance: totalBudget - totalSpent,
    };
  }, [data.budget_comparison, data.recent_transactions]);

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
              <MonthlyExpenseChart data={data.monthly_trends} />
              <BudgetComparisonChart data={data.budget_comparison} />
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">
              <CategoryPieChart
                data={data.category_status}
                totalSpent={computedSummary.total_spent}
                monthName="تیر ۱۴۰۳"
              />
              <BudgetAlerts alerts={data.alerts} />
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
