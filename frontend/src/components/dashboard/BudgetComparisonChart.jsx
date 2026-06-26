import { useMemo } from "react"; // اضافه شدن این خط برای رفع خطای صفحه سفید
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export default function BudgetComparisonChart({ data = [] }) {
  // بهینه‌سازی داده‌ها برای نمودار
  const chartData = useMemo(() => {
    return data.map((item) => ({
      ...item,
      budget: Number(item.budget || 0),
      spent: Number(item.spent || 0),
      remaining: Number(item.remaining || 0),
      month_label: item.label || item.month,
    }));
  }, [data]);

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100 w-full min-w-0">
      <h2 className="text-lg font-black text-gray-800 mb-6">
        مقایسه بودجه، مخارج و باقی‌مانده
      </h2>

      {chartData.length === 0 ? (
        <div className="rounded-2xl bg-gray-50 p-4 text-center text-sm text-gray-400">
          داده‌ای برای نمایش نمودار وجود ندارد.
        </div>
      ) : (
        <div className="w-full min-w-0 overflow-hidden" style={{ height: 320 }}>
          <div
            className="w-full min-w-0 overflow-hidden"
            style={{ height: 320 }}
          >
            <ResponsiveContainer
              width="99%"
              height={320}
              minWidth={0}
              minHeight={320}
            >
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
              >
                <defs>
                  <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1e293b" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#1e293b" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />

                <XAxis
                  dataKey="month_label"
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  minTickGap={20}
                  tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 700 }}
                />

                <YAxis hide domain={["dataMin", "dataMax"]} />

                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                    textAlign: "right",
                  }}
                  formatter={(value, name) => [formatCurrency(value), name]}
                />

                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: "20px" }}
                />

                <Area
                  type="monotone"
                  dataKey="budget"
                  name="بودجه"
                  stroke="#1e293b"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorBudget)"
                />
                <Area
                  type="monotone"
                  dataKey="spent"
                  name="خرج‌شده"
                  stroke="#ef4444"
                  strokeWidth={3}
                  fill="transparent"
                />
                <Area
                  type="monotone"
                  dataKey="remaining"
                  name="باقی‌مانده"
                  stroke="#2ab893"
                  strokeWidth={3}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
