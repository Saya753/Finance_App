import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export default function MonthlyExpenseChart({ data = [] }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div className="mb-5">
        <h2 className="text-lg font-black text-gray-900">خرج ماهانه</h2>
        <p className="mt-1 text-sm text-gray-500">نمایش مخارج ۶ ماه اخیر</p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-72 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
          داده‌ای برای نمایش وجود ندارد.
        </div>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis
                tickFormatter={(value) => Number(value).toLocaleString("fa-IR")}
                tick={{ fontSize: 12 }}
              />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar
                dataKey="expense"
                name="خرج"
                fill="#2AB893"
                radius={[10, 10, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
