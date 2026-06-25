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

export default function BudgetComparisonChart({ data = [] }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-black text-gray-800 mb-6">
        مقایسه بودجه، مخارج و باقی‌مانده (۶ ماه اخیر)
      </h2>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1e293b" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#1e293b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f0f0f0"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                borderRadius: "16px",
                border: "none",
                boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
              }}
              // فرمت‌دهی به اعداد در Tooltip
              formatter={(value, name) => [
                `${Number(value || 0).toLocaleString("fa-IR")} تومان`,
                name,
              ]}
            />
            <Legend iconType="circle" />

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
  );
}
