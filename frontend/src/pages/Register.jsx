import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser, loginUser } from "../services/authAPI";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    phone_number: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await registerUser(form);

      try {
        await loginUser(form.username, form.password);
        navigate("/dashboard", { replace: true });
      } catch {
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.log("REGISTER ERROR:", error);
      console.log("BACKEND DETAIL:", error.response?.data);

      setError(error.response?.data?.detail || "ثبت‌نام ناموفق بود");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-[#F6F8FA] p-4"
      dir="rtl"
    >
      <div className="w-full max-w-2xl rounded-[2rem] bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-black text-[#2AB893]">ثبت‌نام در قلک</h1>
          <p className="mt-3 text-sm text-gray-500">
            حساب کاربری خود را بسازید
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-600">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <label className="space-y-2">
            <span className="text-sm font-bold text-gray-700">نام</span>
            <input
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-bold text-gray-700">
              نام خانوادگی
            </span>
            <input
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-bold text-gray-700">نام کاربری</span>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-bold text-gray-700">
              شماره موبایل
            </span>
            <input
              name="phone_number"
              value={form.phone_number}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-bold text-gray-700">ایمیل</span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-bold text-gray-700">رمز عبور</span>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="md:col-span-2 rounded-2xl bg-[#2AB893] py-3 font-black text-white transition hover:bg-[#239b7d] disabled:opacity-60"
          >
            {loading ? "در حال ثبت‌نام..." : "ثبت‌نام"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          قبلاً حساب ساخته‌اید؟{" "}
          <Link to="/login" className="font-black text-[#2AB893]">
            وارد شوید
          </Link>
        </p>
      </div>
    </main>
  );
}
