function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

function formatDate(value) {
  if (!value) return "-";

  try {
    return new Date(value).toLocaleDateString("fa-IR");
  } catch {
    return value;
  }
}

export default function TransactionList({
  transactions = [],
  onEdit,
  onDelete,
}) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <h2 className="mb-5 text-lg font-black text-gray-900">لیست تراکنش‌ها</h2>

      {transactions.length === 0 ? (
        <div className="rounded-2xl bg-gray-50 p-6 text-center text-gray-400">
          هنوز تراکنشی ثبت نشده است.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-right">
            <thead>
              <tr className="border-b border-gray-100 text-sm text-gray-500">
                <th className="py-3">نام خرج</th>
                <th className="py-3">دسته‌بندی</th>
                <th className="py-3">مبلغ</th>
                <th className="py-3">تاریخ</th>
                <th className="py-3">عملیات</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="border-b border-gray-50 text-sm"
                >
                  <td className="py-4 font-bold text-gray-800">
                    {transaction.title}
                  </td>
                  <td className="py-4 text-gray-500">
                    {transaction.category_name || "بدون دسته"}
                  </td>
                  <td className="py-4 font-black text-red-500">
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td className="py-4 text-gray-500">
                    {formatDate(transaction.transaction_date)}
                  </td>
                  <td className="py-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(transaction)}
                        className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600"
                      >
                        ویرایش
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(transaction.id)}
                        className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600"
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
