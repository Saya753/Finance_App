function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export default function BudgetList({ budgets = [], onEdit, onDelete }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <h2 className="mb-5 text-lg font-black text-gray-900">لیست بودجه‌ها</h2>

      {budgets.length === 0 ? (
        <div className="rounded-2xl bg-gray-50 p-6 text-center text-gray-400">
          هنوز بودجه‌ای ثبت نشده است.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-right">
            <thead>
              <tr className="border-b border-gray-100 text-sm text-gray-500">
                <th className="py-3">دسته‌بندی</th>
                <th className="py-3">درآمد ماهانه</th>
                <th className="py-3">بودجه</th>
                <th className="py-3">خرج‌شده</th>
                <th className="py-3">باقی‌مانده</th>
                <th className="py-3">ماه / سال</th>
                <th className="py-3">عملیات</th>
              </tr>
            </thead>

            <tbody>
              {budgets.map((budget) => {
                const remaining =
                  budget.remaining ||
                  Number(budget.budget_amount || 0) - Number(budget.spent || 0);
                const isOver = remaining < 0;

                return (
                  <tr
                    key={budget.id}
                    className="border-b border-gray-50 text-sm"
                  >
                    <td className="py-4 font-bold text-gray-800">
                      {budget.category_name || "بدون دسته"}
                    </td>
                    <td className="py-4 text-gray-500">
                      {formatCurrency(budget.income_amount)}
                    </td>
                    <td className="py-4 text-gray-500">
                      {formatCurrency(budget.budget_amount)}
                    </td>
                    <td className="py-4 text-red-500">
                      {formatCurrency(budget.spent)}
                    </td>
                    <td
                      className={`py-4 font-black ${isOver ? "text-red-600" : "text-emerald-600"}`}
                    >
                      {formatCurrency(remaining)}
                    </td>
                    <td className="py-4 text-gray-500">
                      {budget.month} / {budget.year}
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(budget)}
                          className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600"
                        >
                          ویرایش
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(budget.id)}
                          className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
