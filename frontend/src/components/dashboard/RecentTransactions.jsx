function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

function formatDate(value) {
  if (!value) return "-";
  // استفاده از تاریخ استاندارد جاوا اسکریپت
  try {
    return new Date(value).toLocaleDateString("fa-IR");
  } catch {
    return value;
  }
}

export default function RecentTransactions({ transactions = [] }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div className="mb-5">
        <h2 className="text-lg font-black text-gray-900">آخرین تراکنش‌ها</h2>
        <p className="mt-1 text-sm text-gray-500">جدیدترین خرج‌های ثبت‌شده</p>
      </div>

      {transactions.length === 0 ? (
        <div className="rounded-2xl bg-gray-50 p-4 text-center text-sm text-gray-400">
          هنوز تراکنشی ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between rounded-2xl border border-gray-100 p-4"
            >
              <div>
                <p className="font-bold text-gray-800">{transaction.title}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {/* هماهنگ شده با سرویس */}
                  {transaction.category_name} - {formatDate(transaction.date)}
                </p>
              </div>

              {/* رنگ داینامیک برای مبالغ (قرمز برای خرج، سبز برای درآمد) */}
              <p
                className={`font-black ${transaction.type === "expense" ? "text-red-500" : "text-emerald-500"}`}
              >
                {transaction.type === "expense" ? "-" : "+"}
                {formatCurrency(transaction.amount)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
