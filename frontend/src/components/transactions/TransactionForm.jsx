import { useEffect, useState } from "react";
import DatePicker from "react-multi-date-picker";
import DateObject from "react-date-object";

import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";

import "react-multi-date-picker/styles/colors/teal.css";

const getTodayIsoDate = () => {
  const now = new Date();
  const timezoneOffset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - timezoneOffset).toISOString().slice(0, 10);
};

const getInitialState = () => ({
  title: "",
  amount: "",
  category_id: "",
  transaction_date: "",
  description: "",
  type: "expense",
});

const isoToPersianDateObject = (isoDate) => {
  if (!isoDate) return null;

  return new DateObject({
    date: isoDate.slice(0, 10),
    format: "YYYY-MM-DD",
    calendar: gregorian,
    locale: gregorian_en,
  }).convert(persian, persian_fa);
};

const persianDateObjectToIso = (dateObject) => {
  if (!dateObject) return "";

  return new DateObject(dateObject)
    .convert(gregorian, gregorian_en)
    .format("YYYY-MM-DD");
};

export default function TransactionForm({
  categories = [],
  initialValues,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(getInitialState());
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (dateObject) => {
    setForm((prev) => ({
      ...prev,
      transaction_date: persianDateObjectToIso(dateObject),
    }));
  };

  useEffect(() => {
    if (initialValues) {
      const resolvedDate = (
        initialValues.date ??
        initialValues.transaction_date ??
        ""
      )
        .toString()
        .slice(0, 10);

      setForm({
        title: initialValues.title ?? "",
        amount:
          initialValues.amount !== undefined && initialValues.amount !== null
            ? String(initialValues.amount)
            : "",
        category_id:
          initialValues.category_id !== undefined &&
          initialValues.category_id !== null
            ? String(initialValues.category_id)
            : "",
        transaction_date: resolvedDate,
        description: initialValues.description ?? "",
      });
      return;
    }

    setForm({
      ...getInitialState(),
      transaction_date: getTodayIsoDate(),
    });
  }, [initialValues]);

  // در فایل TransactionForm.jsx متد handleSubmit را به این شکل اصلاح کنید:

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        title: form.title.trim(),
        amount: Number(form.amount),
        category_id: form.category_id ? Number(form.category_id) : null,
        description: form.description.trim() || null,
        date: form.transaction_date,
        type: form.type || initialValues?.type || "expense",
      };

      await onSubmit(payload);
      if (!initialValues) {
        setForm({
          ...getInitialState(),
          transaction_date: getTodayIsoDate(),
        });
      }
    } catch (error) {
      console.error("FORM SUBMIT ERROR:", error);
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
              <option key={category.id} value={String(category.id)}>
                {category.icon} {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-bold text-gray-700">تاریخ</span>

          <DatePicker
            value={isoToPersianDateObject(form.transaction_date)}
            onChange={handleDateChange}
            calendar={persian}
            locale={persian_fa}
            format="YYYY/MM/DD"
            calendarPosition="bottom-right"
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
          />
        </label>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-2xl bg-[#2AB893] px-6 py-3 text-sm font-black text-white disabled:opacity-60"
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
