import { useEffect, useState } from "react";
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

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  // 1. هماهنگ‌سازی کلیدهای state با سرویس dashboardAPI.js
  const [data, setData] = useState({
    summary: {},
    monthly_trends: [],
    budget_comparison: [],
    category_status: [],
    budget_alerts: [],
    recent_transactions: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [profile, dashboard] = await Promise.all([
        getCurrentUser().catch(() => null),
        getDashboardData(),
      ]);

      if (profile) {
        setUser(profile);
        localStorage.setItem("user", JSON.stringify(profile));
      }

      // 2. ست کردن مستقیم داده‌ها
      setData(dashboard);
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

  return (
    <div className="min-h-screen bg-[#F6F8FA]" dir="rtl">
      <Navbar user={user} onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="mx-auto max-w-7xl p-4 md:p-8">
        <Header
          title="داشبورد مالی"
          subtitle="نمای کلی درآمد، بودجه، مخارج و هشدارهای مالی شما"
        />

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
            {/* پاس دادن propها با نام‌های صحیح */}
            <SummaryCards summary={data.summary} />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <MonthlyExpenseChart data={data.monthly_trends} />
              <BudgetComparisonChart data={data.budget_comparison} />
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <CategoryPieChart
                data={data.category_status}
                totalSpent={data.summary.total_spent} // پاس دادن مبلغ کل برای نمایش در هدر نمودار
                monthName="ماه جاری"
              />
              <BudgetAlerts alerts={data.budget_alerts} />
            </div>

            <RecentTransactions transactions={data.recent_transactions} />
          </div>
        )}
      </main>
    </div>
  );
}
