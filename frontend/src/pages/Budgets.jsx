import { useEffect, useState } from "react";
import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";
import BudgetForm from "../components/budgets/BudgetForm";
import BudgetList from "../components/budgets/BudgetList";
import { getCurrentUser } from "../services/authAPI";
import { getCategories } from "../services/categoryAPI";
import {
  createBudget,
  deleteBudget,
  getBudgets,
  updateBudget,
} from "../services/budgetAPI";

export default function Budgets() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [editingBudget, setEditingBudget] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);

    try {
      const [profile, categoryList, budgetList] = await Promise.all([
        getCurrentUser().catch(() => null),
        getCategories().catch(() => []),
        getBudgets().catch(() => []),
      ]);

      setUser(profile);
      setCategories(categoryList);
      setBudgets(budgetList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (payload) => {
    if (editingBudget) {
      await updateBudget(editingBudget.id, payload);
      setEditingBudget(null);
    } else {
      await createBudget(payload);
    }

    await loadData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این بودجه مطمئن هستید؟")) return;

    await deleteBudget(id);
    await loadData();
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA]" dir="rtl">
      <Navbar user={user} onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
        <Header
          title="بودجه‌بندی"
          subtitle="درآمد ماهانه و بودجه هر دسته را مشخص کنید"
        />

        <BudgetForm
          categories={categories}
          initialValues={editingBudget}
          onSubmit={handleSubmit}
          onCancel={editingBudget ? () => setEditingBudget(null) : null}
        />

        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center font-bold text-gray-500 shadow-sm">
            در حال دریافت بودجه‌ها...
          </div>
        ) : (
          <BudgetList
            budgets={budgets}
            onEdit={setEditingBudget}
            onDelete={handleDelete}
          />
        )}
      </main>
    </div>
  );
}
