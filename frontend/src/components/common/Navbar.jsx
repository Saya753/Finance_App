export default function Navbar({ user, onMenuClick }) {
  const fullName = `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim();
  const displayName = fullName || user?.username || "کاربر قلک";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm md:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-2xl text-gray-700 transition hover:bg-gray-50"
        aria-label="باز کردن منو"
      >
        ☰
      </button>

      <div className="flex items-center gap-3">
        <div className="text-left">
          <p className="text-sm font-bold text-gray-800">{displayName}</p>
          <p className="text-xs text-gray-400">حساب کاربری</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DFF7EF] text-xl text-[#2AB893]">
          👤
        </div>
      </div>
    </header>
  );
}
