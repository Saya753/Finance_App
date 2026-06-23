import { NavLink, useNavigate } from "react-router-dom";
import { logoutUser } from "../../services/authAPI";

const menuItems = [
  { to: "/dashboard", label: "داشبورد", icon: "📊" },
  { to: "/transactions", label: "تراکنش‌ها", icon: "💳" },
  { to: "/budgets", label: "بودجه‌بندی", icon: "💰" },
  { to: "/profile", label: "تنظیمات پروفایل", icon: "⚙️" },
];

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {open && (
        <button
          type="button"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/30"
          aria-label="بستن منو"
        />
      )}

      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-72 flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="border-b border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-[#2AB893]">قلک</h2>
              <p className="mt-1 text-sm text-gray-500">مدیریت مالی و بودجه</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
            >
              ×
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${
                  isActive
                    ? "bg-[#2AB893] text-white"
                    : "text-gray-600 hover:bg-[#DFF7EF] hover:text-[#2AB893]"
                }`
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100"
          >
            خروج از حساب
          </button>
        </div>
      </aside>
    </>
  );
}
