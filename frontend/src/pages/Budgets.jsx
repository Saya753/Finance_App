import { useEffect, useState } from "react";
import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";
import BudgetForm from "../components/budgets/BudgetForm";
import BudgetList from "../components/budgets/BudgetList";
import { getCurrentUser } from "../services/authAPI";
import { getCategories } from "../services/categoryAPI";
import {
  createMonthlyBudget,
  getMonthlyBudget,
  getMonthlyBudgets,
  updateMonthlyBudget,
  deleteMonthlyBudget,
} from "../services/budgetAPI";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

const months = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

const years = [1402, 1403, 1404, 1405, 1406];

const buildShamsiMonth = (year, month) =>
  `${year}-${String(month).padStart(2, "0")}`;

const normalizeErrorMessage = (err) => {
  const detail = err?.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item?.msg) return item.msg;
        return JSON.stringify(item);
      })
      .join(" | ");
  }

  if (detail && typeof detail === "object") {
    if (detail.msg) return detail.msg;
    return JSON.stringify(detail);
  }

  return "خطا در ثبت بودجه";
};

export default function Budgets() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [budget, setBudget] = useState(null);
  const [allBudgets, setAllBudgets] = useState([]);
  const [shYear, setShYear] = useState(() => {
    return new DateObject({ calendar: persian, locale: persian_fa }).year;
  });
  const [shMonth, setShMonth] = useState(() => {
    return new DateObject({ calendar: persian, locale: persian_fa }).month
      .number;
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedMonth = buildShamsiMonth(shYear, shMonth);

  const loadData = async (month) => {
    setLoading(true);
    setError("");

    try {
      const [profile, categoryList, monthlyBudget, budgetList] =
        await Promise.all([
          getCurrentUser().catch(() => null),
          getCategories().catch(() => []),
          getMonthlyBudget(month).catch((err) => {
            if (err.response?.status === 404) return null;
            throw err;
          }),
          getMonthlyBudgets().catch(() => []),
        ]);

      setUser(profile);
      setCategories(categoryList);
      setBudget(monthlyBudget);
      setAllBudgets(budgetList);
    } catch (err) {
      console.error("Load Error:", err);
      setError("خطا در بارگذاری اطلاعات از سرور");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (month) => {
    const [year, monthNumber] = month.split("-");

    setShYear(Number(year));
    setShMonth(Number(monthNumber));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    loadData(selectedMonth);
  }, [selectedMonth]);

  const handleSubmit = async (payload, isEdit) => {
    try {
      setLoading(true);
      setError("");

      const finalPayload = {
        ...payload,
        month: selectedMonth,
      };

      if (isEdit && budget?.id) {
        await updateMonthlyBudget(budget.id, finalPayload);
      } else {
        await createMonthlyBudget(finalPayload);
      }

      await loadData(selectedMonth);
    } catch (err) {
      setError(normalizeErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف کامل بودجه این ماه اطمینان دارید؟")) return;

    try {
      setLoading(true);
      setError("");
      await deleteMonthlyBudget(id);
      await loadData(selectedMonth);
    } catch (err) {
      setError("خطا در حذف بودجه");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA]" dir="rtl">
      <Navbar user={user} onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
        <Header
          title="بودجه‌بندی"
          subtitle="مدیریت هوشمند هزینه‌ها بر اساس دسته‌بندی"
        />

        <div className="rounded-3xl bg-white p-5 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-gray-500">
              انتخاب دوره:
            </span>

            <select
              value={shMonth}
              onChange={(e) => setShMonth(Number(e.target.value))}
              className="rounded-xl border-none bg-gray-100 px-4 py-2 font-bold text-emerald-700 outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {months.map((m, i) => (
                <option key={i} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>

            <select
              value={shYear}
              onChange={(e) => setShYear(Number(e.target.value))}
              className="rounded-xl border-none bg-gray-100 px-4 py-2 font-bold text-emerald-700 outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100 mr-auto">
            <span className="text-emerald-600 text-sm font-bold">
              وضعیت فعلی:
            </span>
            <span className="text-emerald-800 font-black">
              {months[shMonth - 1]} {shYear}
            </span>
          </div>
        </div>

        {error ? (
          <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-medium text-sm">
            {String(error)}
          </div>
        ) : null}

        <BudgetForm
          categories={categories}
          selectedMonth={selectedMonth}
          existingBudget={budget}
          onSubmit={handleSubmit}
          loading={loading}
        />

        {loading ? (
          <div className="text-center p-10 text-gray-400 font-bold animate-pulse">
            در حال دریافت اطلاعات...
          </div>
        ) : (
          <BudgetList
            budgets={allBudgets}
            categories={categories}
            onDelete={handleDelete}
            onEdit={handleEditClick}
          />
        )}
      </main>
    </div>
  );
}
