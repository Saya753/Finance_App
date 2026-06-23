const cards = [
  {
    key: "total_income",
    label: "درآمد کل",
    icon: "💵",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "total_budget",
    label: "بودجه تعیین‌شده",
    icon: "🎯",
    color: "bg-blue-50 text-blue-600",
  },
  {
    key: "total_expense",
    label: "مخارج",
    icon: "💳",
    color: "bg-red-50 text-red-600",
  },
  {
    key: "remaining",
    label: "باقی‌مانده",
    icon: "📌",
    color: "bg-amber-50 text-amber-600",
  },
];

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export default function SummaryCards({ summary }) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.key}
          className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100"
        >
          <div className="mb-5 flex items-center justify-between">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl ${card.color}`}
            >
              {card.icon}
            </div>
            <span className="text-sm font-bold text-gray-400">
              {card.label}
            </span>
          </div>

          <p className="text-2xl font-black text-gray-900">
            {formatCurrency(summary?.[card.key])}
          </p>
        </div>
      ))}
    </section>
  );
}
