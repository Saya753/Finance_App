import React from "react";

export default function RecentTransactions({
  transactions = [],
  categories = [],
}) {
  const getCategoryName = (transaction) => {
    if (!transaction) return "بدون دسته";

    // اگر بک‌اند نام دسته را مستقیم داخل تراکنش فرستاده باشد
    if (
      transaction.category_name &&
      transaction.category_name !== "بدون دسته"
    ) {
      return transaction.category_name;
    }

    if (transaction.categoryName && transaction.categoryName !== "بدون دسته") {
      return transaction.categoryName;
    }

    // اگر category به صورت آبجکت آمده باشد
    if (transaction.category?.name) {
      return transaction.category.name;
    }

    if (transaction.category?.title) {
      return transaction.category.title;
    }

    // پیدا کردن دسته از روی ID
    const categoryId =
      transaction.category_id ??
      transaction.categoryId ??
      transaction.category?.id;

    if (!categoryId || !Array.isArray(categories) || categories.length === 0) {
      return "بدون دسته";
    }

    const foundCategory = categories.find(
      (category) => String(category.id) === String(categoryId),
    );

    return foundCategory?.name || foundCategory?.title || "بدون دسته";
  };

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("fa-IR");
  };

  const formatDate = (date) => {
    if (!date) return "-";

    try {
      return new Date(date).toLocaleDateString("fa-IR");
    } catch {
      return "-";
    }
  };

  if (!transactions.length) {
    return (
      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
        <h2 className="mb-4 text-lg font-black text-gray-900">
          آخرین تراکنش‌ها
        </h2>

        <div className="rounded-2xl bg-gray-50 p-6 text-center text-sm text-gray-500">
          هنوز تراکنشی ثبت نشده است.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-black text-gray-900">آخرین تراکنش‌ها</h2>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100">
        <div className="hidden grid-cols-4 bg-gray-50 px-5 py-3 text-xs font-bold text-gray-500 md:grid">
          <span>عنوان</span>
          <span className="text-center">دسته</span>
          <span className="text-center">تاریخ</span>
          <span className="text-left">مبلغ</span>
        </div>

        <div className="divide-y divide-gray-100">
          {transactions.map((transaction) => {
            const isExpense = transaction.type === "expense";
            const categoryName = getCategoryName(transaction);

            return (
              <div
                key={transaction.id}
                className="grid grid-cols-1 gap-3 px-5 py-4 md:grid-cols-4 md:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-gray-800">
                    {transaction.title ||
                      transaction.description ||
                      "تراکنش بدون عنوان"}
                  </p>

                  <p className="mt-1 text-xs text-gray-400 md:hidden">
                    {categoryName}
                  </p>

                  <p className="mt-1 text-xs text-gray-400 md:hidden">
                    {formatDate(transaction.date || transaction.created_at)}
                  </p>
                </div>

                <div className="hidden text-center md:block">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                    {categoryName}
                  </span>
                </div>

                <div className="hidden text-center text-sm text-gray-500 md:block">
                  {formatDate(transaction.date || transaction.created_at)}
                </div>

                <div className="flex justify-end md:block md:text-left">
                  <span
                    className={`font-black ${
                      isExpense ? "text-red-500" : "text-emerald-500"
                    }`}
                  >
                    {isExpense ? "-" : "+"}
                    {formatAmount(transaction.amount)} تومان
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
