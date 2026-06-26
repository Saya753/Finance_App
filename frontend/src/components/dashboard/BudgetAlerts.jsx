function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export default function BudgetAlerts({ alerts = [] }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <div className="mb-5">
        <h2 className="text-lg font-black text-gray-900">هشدارهای بودجه</h2>
        <p className="mt-1 text-sm text-gray-500">
          دسته‌هایی که از بودجه تعیین‌شده عبور کرده‌اند
        </p>
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
          فعلاً هیچ بودجه‌ای رد نشده است.
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert, index) => {
            const overAmount = Math.max(
              0,
              Number(alert.spent_amount || 0) - Number(alert.limit_amount || 0),
            );

            return (
              <div
                key={`${alert.budget_id ?? "budget"}-${alert.category_id ?? index}`}
                className="rounded-2xl border border-red-100 bg-red-50 p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="font-black text-red-700">
                    ⚠️ {alert.category_name}
                  </h3>
                  <span className="text-sm font-bold text-red-600">
                    اضافه‌خرج: {formatCurrency(overAmount)}
                  </span>
                </div>

                <p className="text-sm text-red-700">
                  {alert.message ||
                    `بودجه دسته ${alert.category_name} رد شده است.`}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-red-700">
                  <span>بودجه: {formatCurrency(alert.limit_amount)}</span>
                  <span>خرج‌شده: {formatCurrency(alert.spent_amount)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
