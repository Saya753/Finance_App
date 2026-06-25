import { TrashIcon } from "@heroicons/react/24/outline";

const months = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

const formatShamsiMonth = (monthValue) => {
  if (!monthValue || typeof monthValue !== "string") return "";

  const [year, month] = monthValue.split("-");
  const monthIndex = Number(month) - 1;

  if (monthIndex < 0 || monthIndex > 11) return monthValue;

  return `${months[monthIndex]} ${year}`;
};

export default function BudgetList({ budget, categories = [], onDelete }) {
  if (!budget) return null;

  const persianDate = formatShamsiMonth(budget.month);

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-black text-gray-800">
          وضعیت بودجه در <span className="text-emerald-600">{persianDate}</span>
        </h3>

        <div className="flex gap-2">
          <button
            onClick={() => onDelete(budget.id)}
            className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
            title="حذف بودجه این ماه"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {budget.items?.map((item) => {
          const category = categories.find((c) => c.id === item.category);
          const percent = Math.min((item.spent / item.amount) * 100, 100);

          return (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-gray-50 border border-gray-100"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{category?.icon || "📁"}</span>
                  <span className="font-bold text-gray-700">
                    {category?.name || "نامشخص"}
                  </span>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-lg font-bold ${
                    percent > 90
                      ? "bg-red-100 text-red-600"
                      : "bg-emerald-100 text-emerald-600"
                  }`}
                >
                  {percent.toFixed(0)}%
                </span>
              </div>

              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${percent}%`,
                    backgroundColor: category?.color || "#2AB893",
                  }}
                />
              </div>

              <div className="flex justify-between mt-2 text-[10px] md:text-xs text-gray-500 font-medium">
                <span>مصرف: {Number(item.spent).toLocaleString()}</span>
                <span>سقف: {Number(item.amount).toLocaleString()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
