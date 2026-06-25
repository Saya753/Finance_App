import { useState, useEffect } from "react";
import { getDashboardData } from "./api"; // مسیر فایل api.js شما
import SummaryCards from "./SummaryCards";
// سایر ایمپورت‌ها (نمودارها و ...)

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const result = await getDashboardData();
      setData(result);
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) return <div>در حال بارگذاری داشبورد...</div>;

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">داشبورد مالی</h1>

      {/* استفاده از کامپوننت SummaryCards */}
      <SummaryCards summary={data.summary} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* اینجا نمودارهای دیگر را قرار دهید */}
        {/* مثلا: <MonthlyTrendChart data={data.monthly_trends} /> */}
      </div>
    </div>
  );
}
