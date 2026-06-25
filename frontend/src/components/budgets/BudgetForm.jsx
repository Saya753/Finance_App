import { useEffect, useMemo, useState } from "react";

export default function BudgetForm({
  categories = [],
  selectedMonth,
  existingBudget,
  onSubmit,
  loading = false,
}) {
  const [form, setForm] = useState({
    total_amount: "",
    allocations: [{ category_id: "", amount: "" }],
  });

  const [localError, setLocalError] = useState("");

  useEffect(() => {
    setLocalError("");

    if (existingBudget) {
      setForm({
        total_amount: existingBudget.total_amount,
        allocations:
          existingBudget.allocations?.length > 0
            ? existingBudget.allocations.map((a) => ({
                category_id: String(a.category_id),
                amount: a.amount,
              }))
            : [{ category_id: "", amount: "" }],
      });
    } else {
      setForm({
        total_amount: "",
        allocations: [{ category_id: "", amount: "" }],
      });
    }
  }, [existingBudget, selectedMonth]);

  const totalAmount = Number(form.total_amount || 0);

  const allocatedSum = useMemo(() => {
    return form.allocations.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    );
  }, [form.allocations]);

  const remainingAmount = totalAmount - allocatedSum;

  const validateForm = () => {
    if (!Number(form.total_amount)) {
      return "لطفاً مبلغ کل بودجه را وارد کنید";
    }

    if (form.allocations.some((item) => !item.category_id || !item.amount)) {
      return "لطفاً همه دسته‌ها و مبالغ را کامل کنید";
    }

    if (allocatedSum > totalAmount) {
      return "جمع مبالغ دسته‌ها نمی‌تواند از مبلغ کل بیشتر باشد";
    }

    return "";
  };

  const handleAddItem = () => {
    setLocalError("");

    if (!totalAmount) {
      setLocalError("ابتدا مبلغ کل بودجه را وارد کنید");
      return;
    }

    if (allocatedSum >= totalAmount) {
      setLocalError(
        "نمی‌توانید دسته جدید اضافه کنید، چون جمع مبالغ دسته‌ها به سقف بودجه کل رسیده است",
      );
      return;
    }

    setForm((p) => ({
      ...p,
      allocations: [...p.allocations, { category_id: "", amount: "" }],
    }));
  };

  const handleRemoveItem = (index) => {
    setLocalError("");
    setForm((p) => ({
      ...p,
      allocations: p.allocations.filter((_, i) => i !== index),
    }));
  };

  const handleItemChange = (index, field, value) => {
    setLocalError("");
    const next = [...form.allocations];
    next[index][field] = value;
    setForm((p) => ({ ...p, allocations: next }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const errorMessage = validateForm();
    if (errorMessage) {
      setLocalError(errorMessage);
      return;
    }

    setLocalError("");
    onSubmit(form, !!existingBudget);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100"
    >
      <h2 className="text-lg font-black text-gray-900 mb-6">
        {existingBudget ? "ویرایش تنظیمات بودجه" : "تعریف بودجه جدید"}
      </h2>

      <div className="mb-6">
        <label className="block text-sm font-bold text-gray-700 mb-2">
          مبلغ کل در نظر گرفته شده (تومان)
        </label>
        <input
          type="number"
          min="0"
          value={form.total_amount}
          onChange={(e) => {
            setLocalError("");
            setForm({ ...form, total_amount: e.target.value });
          }}
          className="w-full rounded-2xl border bg-gray-50 p-4 outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
          required
        />
      </div>

      <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-gray-50 p-3 border text-sm font-bold text-gray-700">
          مبلغ کل: {Number(totalAmount).toLocaleString()}
        </div>
        <div className="rounded-2xl bg-blue-50 p-3 border text-sm font-bold text-blue-700">
          جمع تخصیص‌ها: {Number(allocatedSum).toLocaleString()}
        </div>
        <div
          className={`rounded-2xl p-3 border text-sm font-bold ${
            remainingAmount < 0
              ? "bg-red-50 text-red-700"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          باقیمانده: {Number(remainingAmount).toLocaleString()}
        </div>
      </div>

      {localError ? (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-2xl border border-red-100 text-sm font-medium">
          {localError}
        </div>
      ) : null}

      <div className="space-y-4 mb-8">
        <span className="text-sm font-bold text-gray-700 block">
          تخصیص به تفکیک دسته‌ها:
        </span>

        {form.allocations.map((item, index) => (
          <div
            key={index}
            className="flex gap-2 items-center bg-gray-50 p-2 rounded-2xl border border-dashed border-gray-200"
          >
            <select
              value={item.category_id}
              onChange={(e) =>
                handleItemChange(index, "category_id", e.target.value)
              }
              className="w-2/5 rounded-xl border-none p-3 bg-white text-sm font-bold shadow-sm"
              required
            >
              <option value="">انتخاب دسته...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0"
              placeholder="مبلغ"
              value={item.amount}
              onChange={(e) =>
                handleItemChange(index, "amount", e.target.value)
              }
              className="flex-1 rounded-xl border-none p-3 bg-white font-bold shadow-sm"
              required
            />

            <button
              type="button"
              onClick={() => handleRemoveItem(index)}
              className="p-2 text-red-400 hover:text-red-600"
            >
              ✕
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddItem}
          className="text-sm text-emerald-600 font-black hover:underline"
        >
          + افزودن دسته
        </button>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-2xl bg-[#2AB893] p-4 text-white font-black shadow-lg shadow-emerald-100 hover:bg-[#24a382] transition-all disabled:opacity-50"
      >
        {loading
          ? "در حال ثبت..."
          : existingBudget
            ? "به‌روزرسانی بودجه این ماه"
            : "ذخیره بودجه"}
      </button>
    </form>
  );
}
