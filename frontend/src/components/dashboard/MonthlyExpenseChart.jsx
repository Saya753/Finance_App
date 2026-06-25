import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function MonthlyExpenseChart({ data = [] }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-black text-gray-800 mb-6">
        مخارج ماهانه (۶ ماه اخیر)
      </h2>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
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
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: "16px",
                border: "none",
                boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
              }}
              // استفاده از toLocaleString("fa-IR") برای نمایش اعداد فارسی
              formatter={(val) => [
                `${val.toLocaleString("fa-IR")} تومان`,
                "مبلغ",
              ]}
            />
            <Bar
              dataKey="expense"
              fill="#1e293b"
              radius={[6, 6, 0, 0]}
              barSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
