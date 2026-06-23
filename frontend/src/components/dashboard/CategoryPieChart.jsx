import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export default function CategoryPieChart({ data = [] }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div className="mb-5">
        <h2 className="text-lg font-black text-gray-900">
          مخارج بر اساس دسته‌بندی
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          سهم هر دسته از مخارج ماه جاری
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-72 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
          داده‌ای برای نمایش وجود ندارد.
        </div>
      ) : (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="amount"
                nameKey="category"
                cx="50%"
                cy="45%"
                outerRadius={95}
                label={(entry) =>
                  `${entry.category} ${entry.percent ? `${entry.percent}%` : ""}`
                }
              >
                {data.map((entry, index) => (
                  <Cell key={`${entry.category}-${index}`} fill={entry.color} />
                ))}
              </Pie>

              <Tooltip
                formatter={(value, name, item) => [
                  formatCurrency(value),
                  `${item.payload.category}${item.payload.percent ? ` - ${item.payload.percent}%` : ""}`,
                ]}
              />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
