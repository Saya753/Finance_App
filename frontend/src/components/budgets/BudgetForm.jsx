import { useState } from "react";

const currentDate = new Date();

const initialState = {
  income_amount: "",
  budget_amount: "",
  category_id: "",
  month: currentDate.getMonth() + 1,
  year: currentDate.getFullYear(),
};

export default function BudgetForm({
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
      income_amount: Number(form.income_amount),
      budget_amount: Number(form.budget_amount),
      category_id: Number(form.category_id),
      month: Number(form.month),
      year: Number(form.year),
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
        {initialValues ? "ویرایش بودجه" : "ثبت بودجه ماهانه"}
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-bold text-gray-700">درآمد ماهانه</span>
          <input
            name="income_amount"
            type="number"
            value={form.income_amount}
            onChange={handleChange}
            required
            min="0"
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            placeholder="مثلاً 30000000"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-bold text-gray-700">
            بودجه این دسته
          </span>
          <input
            name="budget_amount"
            type="number"
            value={form.budget_amount}
            onChange={handleChange}
            required
            min="0"
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            placeholder="مثلاً 4000000"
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

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-2">
            <span className="text-sm font-bold text-gray-700">ماه</span>
            <input
              name="month"
              type="number"
              min="1"
              max="12"
              value={form.month}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-bold text-gray-700">سال</span>
            <input
              name="year"
              type="number"
              value={form.year}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-[#2AB893]"
            />
          </label>
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-2xl bg-[#2AB893] px-6 py-3 text-sm font-black text-white transition hover:bg-[#239b7d] disabled:opacity-60"
        >
          {submitting ? "در حال ذخیره..." : "ذخیره بودجه"}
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
