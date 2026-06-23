import { useState } from "react";

const initialState = {
  title: "",
  amount: "",
  category_id: "",
  transaction_date: new Date().toISOString().slice(0, 10),
  description: "",
};

export default function TransactionForm({
  categories = [],
  initialValues,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(initialValues || initialState);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      title: form.title.trim(),
      amount: Number(form.amount),
      type: "expense",
      // category_id: form.category_id ? Number(form.category_id) : null,
      category_id: Number(form.category_id),
      date: form.transaction_date,
      description: form.description || null,
    };

    setSubmitting(true);

    try {
      await onSubmit(payload);
      setForm(initialState);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-gray-100"
    >
      <h2 className="mb-5 text-lg font-black text-gray-900">
        {initialValues ? "ویرایش تراکنش" : "ثبت تراکنش جدید"}
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-bold text-gray-700">نام خرج</span>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            placeholder="مثلاً خرید مواد غذایی"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-bold text-gray-700">مبلغ</span>
          <input
            name="amount"
            type="number"
            value={form.amount}
            onChange={handleChange}
            required
            min="0"
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            placeholder="مثلاً 850000"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-bold text-gray-700">دسته‌بندی</span>
          <select
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            required
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
          >
            <option value="">انتخاب دسته‌بندی</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.icon} {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-bold text-gray-700">تاریخ</span>
          <input
            name="transaction_date"
            type="date"
            value={form.transaction_date}
            onChange={handleChange}
            required
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
          />
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-bold text-gray-700">توضیحات</span>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            placeholder="توضیحات اختیاری"
          />
        </label>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-2xl bg-[#2AB893] px-6 py-3 text-sm font-black text-white transition hover:bg-[#239b7d] disabled:opacity-60"
        >
          {submitting ? "در حال ذخیره..." : "ذخیره تراکنش"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl bg-gray-100 px-6 py-3 text-sm font-black text-gray-600"
          >
            لغو
          </button>
        )}
      </div>
    </form>
  );
}
