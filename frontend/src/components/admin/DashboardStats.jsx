import React from "react";

function DashboardStats({ stats }) {
  const cards = [
    {
      label: "Total Users",
      value: stats?.total_users ?? 0,
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      label: "Active Users",
      value: stats?.active_users ?? 0,
      color: "bg-green-50 text-green-700 border-green-200",
    },
    {
      label: "Inactive Users",
      value: stats?.inactive_users ?? 0,
      color: "bg-red-50 text-red-700 border-red-200",
    },
    {
      label: "Verified Users",
      value: stats?.verified_users ?? 0,
      color: "bg-purple-50 text-purple-700 border-purple-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-2xl border p-5 shadow-sm ${card.color}`}
        >
          <p className="text-sm font-medium">{card.label}</p>
          <h3 className="mt-2 text-3xl font-bold">{card.value}</h3>
        </div>
      ))}
    </div>
  );
}

export default DashboardStats;
