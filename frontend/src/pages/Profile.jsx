import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";
import {
  deleteAccount,
  getCurrentUser,
  updateProfile,
} from "../services/authAPI";

export default function Profile() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    phone_number: "",
    email: "",
    password: "",
  });

  const loadProfile = async () => {
    const profile = await getCurrentUser();

    const normalizedProfile = {
      ...profile,
      first_name: profile.first_name ?? profile.firstName ?? "",
      last_name: profile.last_name ?? profile.lastName ?? "",
      phone_number: profile.phone_number ?? profile.phoneNumber ?? "",
    };

    console.log("PROFILE USER FROM BACKEND:", normalizedProfile);

    setUser(normalizedProfile);

    setForm({
      first_name: normalizedProfile.first_name,
      last_name: normalizedProfile.last_name,
      username: normalizedProfile.username ?? "",
      phone_number: normalizedProfile.phone_number,
      email: normalizedProfile.email ?? "",
      password: "",
    });

    localStorage.setItem("user", JSON.stringify(normalizedProfile));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setMessage("");

    const payload = {
      first_name: form.first_name,
      last_name: form.last_name,
      username: form.username,
      phone_number: form.phone_number,
      email: form.email,
    };

    if (form.password) {
      payload.password = form.password;
    }

    await updateProfile(payload);
    await loadProfile();

    setEditing(false);
    setMessage("اطلاعات پروفایل با موفقیت ویرایش شد.");
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "آیا مطمئن هستید که می‌خواهید حساب کاربری خود را حذف کنید؟ این عملیات قابل بازگشت نیست.",
    );

    if (!confirmed) return;

    await deleteAccount();

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA]" dir="rtl">
      <Navbar user={user} onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="mx-auto max-w-4xl p-4 md:p-8">
        <Header
          title="تنظیمات پروفایل"
          subtitle="اطلاعات حساب کاربری خود را مشاهده و ویرایش کنید"
        />

        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          {message && (
            <div className="mb-5 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
              {message}
            </div>
          )}

          {!editing ? (
            <div className="space-y-4">
              <ProfileRow label="نام" value={user?.first_name} />
              <ProfileRow label="نام خانوادگی" value={user?.last_name} />
              <ProfileRow label="نام کاربری" value={user?.username} />
              <ProfileRow label="شماره موبایل" value={user?.phone_number} />
              <ProfileRow label="ایمیل" value={user?.email} />

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="rounded-2xl bg-[#2AB893] px-6 py-3 text-sm font-black text-white"
                >
                  ویرایش اطلاعات
                </button>

                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="rounded-2xl bg-red-50 px-6 py-3 text-sm font-black text-red-600"
                >
                  حذف حساب کاربری
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <ProfileInput
                label="نام"
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
              />
              <ProfileInput
                label="نام خانوادگی"
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
              />
              <ProfileInput
                label="نام کاربری"
                name="username"
                value={form.username}
                onChange={handleChange}
              />
              <ProfileInput
                label="شماره موبایل"
                name="phone_number"
                value={form.phone_number}
                onChange={handleChange}
              />
              <ProfileInput
                label="ایمیل"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
              />
              <ProfileInput
                label="رمز عبور جدید، اختیاری"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
              />

              <div className="mt-3 flex gap-3 md:col-span-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-2xl bg-[#2AB893] px-6 py-3 text-sm font-black text-white"
                >
                  ذخیره تغییرات
                </button>

                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-2xl bg-gray-100 px-6 py-3 text-sm font-black text-gray-600"
                >
                  لغو
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function ProfileRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-gray-50 p-4 md:flex-row md:items-center md:justify-between">
      <span className="text-sm font-bold text-gray-500">{label}</span>
      <span className="font-black text-gray-900">{value || "-"}</span>
    </div>
  );
}

function ProfileInput({ label, name, value, onChange, type = "text" }) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-bold text-gray-700">{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
      />
    </label>
  );
}
