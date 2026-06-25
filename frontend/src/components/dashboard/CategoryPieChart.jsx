import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function CategoryPieChart({ data = [] }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-black text-gray-800 mb-2">
        مخارج به تفکیک دسته‌بندی
      </h2>
      <p className="text-xs text-gray-400 mb-6">
        شهریور - کل مخارج: ۷,۶۰۰,۰۰۰ تومان
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* لیست دسته‌ها و پروگرس بارها (سمت چپ تصویر) */}
        <div className="space-y-4">
          {data.map((item, index) => (
            <div key={index} className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-gray-700">{item.category}</span>
                <span className="text-gray-400">
                  {item.amount.toLocaleString()} ت
                  <span className="text-gray-300 mr-1">
                    %{item.percent} از بودجه
                  </span>
                </span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.percent}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* نمودار دوناتی (سمت راست تصویر) */}
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="amount"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
