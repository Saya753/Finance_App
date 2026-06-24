import { useEffect, useState } from "react";
import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";
import TransactionForm from "../components/transactions/TransactionForm";
import TransactionList from "../components/transactions/TransactionList";
import { getCurrentUser } from "../services/authAPI";
import { getCategories } from "../services/categoryAPI";
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from "../services/transactionAPI";

export default function Transactions() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);

    try {
      const [profile, categoryList, transactionList] = await Promise.all([
        getCurrentUser().catch(() => null),
        getCategories().catch(() => []),
        getTransactions().catch(() => []),
      ]);

      setUser(profile);
      setCategories(categoryList);
      setTransactions(transactionList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (payload) => {
    if (editingTransaction) {
      await updateTransaction(editingTransaction.id, payload);
      setEditingTransaction(null);
    } else {
      await createTransaction(payload);
    }

    await loadData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این تراکنش مطمئن هستید؟")) return;
    await deleteTransaction(id);
    await loadData();
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA]" dir="rtl">
      <Navbar user={user} onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
        <Header
          title="تراکنش‌ها"
          subtitle="خرج‌های ماهانه خود را ثبت، ویرایش و مدیریت کنید"
        />

        <TransactionForm
          categories={categories}
          initialValues={editingTransaction}
          onSubmit={handleSubmit}
          onCancel={
            editingTransaction ? () => setEditingTransaction(null) : null
          }
        />

        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center font-bold text-gray-500 shadow-sm">
            در حال دریافت تراکنش‌ها...
          </div>
        ) : (
          <TransactionList
            transactions={transactions}
            categories={categories}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </main>
    </div>
  );
}
