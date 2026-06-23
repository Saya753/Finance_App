import React from "react";

function Sidebar({ active, setActive }) {
  const items = [
    { id: "dashboard", label: "Dashboard" },
    { id: "users", label: "Users" },
  ];

  return (
    <div className="flex h-screen w-64 flex-col bg-gray-900 text-white">
      <div className="border-b border-gray-700 p-6">
        <h2 className="text-xl font-bold">Admin Panel</h2>
      </div>

      <nav className="flex flex-1 flex-col gap-2 p-4">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setActive(item.id)}
            className={`rounded-lg px-4 py-3 text-left transition ${
              active === item.id ? "bg-blue-600" : "hover:bg-gray-800"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default Sidebar;
