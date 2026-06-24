function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

function formatDate(dateString) {
  if (!dateString) return "-";

  const [year, month, day] = dateString.slice(0, 10).split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export default function TransactionList({
  transactions = [],
  categories = [],
  onEdit,
  onDelete,
}) {
  const getCategoryName = (transaction) => {
    if (
      transaction.category_name &&
      transaction.category_name !== "بدون دسته"
    ) {
      return transaction.category_name;
    }

    if (transaction.category?.name) {
      return transaction.category.name;
    }

    const categoryId =
      transaction.category_id ??
      transaction.categoryId ??
      transaction.category?.id ??
      null;

    if (categoryId === null || categoryId === undefined) {
      return "بدون دسته";
    }

    const foundCategory = categories.find(
      (category) => String(category.id) === String(categoryId),
    );

    return foundCategory?.name || "بدون دسته";
  };

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <h2 className="mb-5 text-lg font-black text-gray-900">لیست تراکنش‌ها</h2>

      {transactions.length === 0 ? (
        <div className="rounded-2xl bg-gray-50 p-6 text-center text-gray-400">
          هنوز تراکنشی ثبت نشده است.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-right">
            <thead>
              <tr className="border-b border-gray-100 text-sm text-gray-500">
                <th className="py-3">نام خرج</th>
                <th className="py-3">دسته‌بندی</th>
                <th className="py-3">مبلغ</th>
                <th className="py-3">تاریخ تراکنش</th>
                <th className="py-3">توضیحات</th>
                <th className="py-3">عملیات</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => {
                const transactionDate =
                  transaction.date || transaction.transaction_date;

                return (
                  <tr
                    key={transaction.id}
                    className="border-b border-gray-50 text-sm"
                  >
                    <td className="py-4 font-bold text-gray-800">
                      {transaction.title}
                    </td>

                    <td className="py-4 text-gray-500">
                      {getCategoryName(transaction)}
                    </td>

                    <td className="py-4 font-black text-red-500">
                      {formatCurrency(transaction.amount)}
                    </td>

                    <td className="py-4 text-gray-500">
                      {formatDate(transactionDate)}
                    </td>

                    <td className="max-w-[260px] py-4 text-gray-500">
                      {transaction.description ? (
                        <span className="line-clamp-2">
                          {transaction.description}
                        </span>
                      ) : (
                        <span className="text-gray-300">-</span>
                      )}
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
