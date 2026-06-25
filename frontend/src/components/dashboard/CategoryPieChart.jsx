import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

// تابع کمکی برای فرمت‌دهی پول
function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export default function CategoryPieChart({
  data = [],
  totalSpent = 0,
  monthName = "",
}) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-black text-gray-800 mb-2">
        مخارج به تفکیک دسته‌بندی
      </h2>
      <p className="text-xs text-gray-400 mb-6">
        {monthName} - کل مخارج: {formatCurrency(totalSpent)}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* لیست دسته‌ها */}
        <div className="space-y-4">
          {data.map((item) => (
            <div key={item.category_id} className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-gray-700">{item.category_name}</span>
                <span className="text-gray-400">
                  {Number(item.spent_amount).toLocaleString("fa-IR")} ت
                  <span className="text-gray-300 mr-1">
                    %{Number(item.usage_percent).toFixed(0)} از بودجه
                  </span>
                </span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(item.usage_percent, 100)}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* نمودار دوناتی */}
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="spent_amount" // هماهنگ شده با سرویس
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(val) => [formatCurrency(val), "مبلغ"]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
