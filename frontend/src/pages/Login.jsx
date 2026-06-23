import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, getCurrentUser } from "../services/authAPI";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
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
      await loginUser(form.username, form.password);
      try {
        const user = await getCurrentUser();
        localStorage.setItem("user", JSON.stringify(user));
      } catch {
        // اگر گرفتن اطلاعات کاربر خطا داد، ورود همچنان موفق است.
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("AUTH ERROR:", err);
      console.log(
        "AUTH BACKEND DETAIL:",
        JSON.stringify(err.response?.data, null, 2),
      );

      setError(
        "نام کاربری یا رمز عبور اشتباه است، یا ارتباط با سرور برقرار نشد.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-[#F6F8FA] p-4"
      dir="rtl"
    >
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-black text-[#2AB893]">قلک</h1>
          <p className="mt-3 text-sm text-gray-500">
            ورود به مدیریت مالی و بودجه‌بندی
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-bold text-gray-700">نام کاربری</span>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
              placeholder="نام کاربری خود را وارد کنید"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-bold text-gray-700">رمز عبور</span>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
              placeholder="رمز عبور خود را وارد کنید"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#2AB893] py-3 font-black text-white transition hover:bg-[#239b7d] disabled:opacity-60"
          >
            {loading ? "در حال ورود..." : "ورود"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          حساب کاربری ندارید؟{" "}
          <Link to="/register" className="font-black text-[#2AB893]">
            ثبت‌نام کنید
          </Link>
        </p>
      </div>
    </main>
  );
}
