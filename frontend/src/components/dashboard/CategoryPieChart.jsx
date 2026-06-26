import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

function formatPercent(value) {
  return `${Number(value || 0).toLocaleString("fa-IR", {
    maximumFractionDigits: 0,
  })}%`;
}

export default function CategoryPieChart({
  data = [],
  totalSpent = 0,
  monthName = "",
}) {
  const chartData = data.filter((item) => Number(item.spent_amount || 0) > 0);

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 className="mb-2 text-lg font-black text-gray-800">
        مخارج به تفکیک دسته‌بندی
      </h2>

      <p className="mb-6 text-xs text-gray-400">
        {monthName ? `${monthName} - ` : ""}
        کل مخارج: {formatCurrency(totalSpent)}
      </p>

      {data.length === 0 ? (
        <div className="flex h-80 items-center justify-center rounded-2xl bg-gray-50 text-sm font-bold text-gray-400">
          هنوز داده‌ای برای نمایش وجود ندارد.
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <div className="space-y-4">
            {data.map((item, index) => (
              <div key={item.category_id ?? `${item.category_name}-${index}`}>
                <div className="mb-1 flex justify-between gap-3 text-xs font-bold">
                  <span className="text-gray-700">{item.category_name}</span>
                  <span className="text-left text-gray-400">
                    {formatCurrency(item.spent_amount)}
                    <span
                      className={`mr-1 ${
                        item.is_exceeded ? "text-red-500" : "text-gray-300"
                      }`}
                    >
                      {formatPercent(item.usage_percent)} از بودجه
                    </span>
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(Number(item.usage_percent || 0), 100)}%`,
                      backgroundColor: item.is_exceeded
                        ? "#EF4444"
                        : item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="h-64">
            {chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-2xl bg-gray-50 text-sm font-bold text-gray-400">
                هنوز مخارجی ثبت نشده است.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="spent_amount"
                    nameKey="category_name"
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${entry.category_id ?? index}`}
                        fill={entry.color}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [formatCurrency(value), name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
