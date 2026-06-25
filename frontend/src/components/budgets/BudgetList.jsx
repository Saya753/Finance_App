// import { TrashIcon, PencilSquareIcon } from "@heroicons/react/24/outline";

// const months = [
//   "فروردین",
//   "اردیبهشت",
//   "خرداد",
//   "تیر",
//   "مرداد",
//   "شهریور",
//   "مهر",
//   "آبان",
//   "آذر",
//   "دی",
//   "بهمن",
//   "اسفند",
// ];

// const formatShamsiMonth = (monthValue) => {
//   if (!monthValue || typeof monthValue !== "string") return "";

//   const [year, month] = monthValue.split("-");
//   const monthIndex = Number(month) - 1;

//   if (monthIndex < 0 || monthIndex > 11) return monthValue;

//   return `${months[monthIndex]} ${year}`;
// };

// export default function BudgetList({
//   budgets = [],
//   categories = [],
//   onDelete,
//   onEdit,
// }) {
//   if (!budgets.length) {
//     return (
//       <div className="text-center p-10 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
//         <p className="text-gray-500 font-bold">
//           هنوز هیچ بودجه‌ای ثبت نشده است.
//         </p>
//       </div>
//     );
//   }

//   const sortedBudgets = [...budgets].sort((a, b) =>
//     b.month.localeCompare(a.month),
//   );

//   return (
//     <div className="space-y-6">
//       <h2 className="text-xl font-black text-gray-800">
//         لیست بودجه‌های ثبت‌شده
//       </h2>

//       {sortedBudgets.map((budget) => {
//         const persianDate = formatShamsiMonth(budget.month);
//         const totalAmount = Number(budget.total_amount || 0);

//         return (
//           <div
//             key={budget.id}
//             className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100"
//           >
//             <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
//               <div>
//                 <h3 className="font-black text-gray-800">
//                   بودجه <span className="text-emerald-600">{persianDate}</span>
//                 </h3>

//                 <p className="text-sm text-gray-500 mt-2 font-bold">
//                   مبلغ کل: {totalAmount.toLocaleString()} تومان
//                 </p>
//               </div>

//               <div className="flex gap-2">
//                 <button
//                   type="button"
//                   onClick={() => onEdit(budget.month)}
//                   className="flex items-center gap-1 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors text-sm font-bold"
//                   title="ویرایش بودجه"
//                 >
//                   <PencilSquareIcon className="w-5 h-5" />
//                   ویرایش
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => onDelete(budget.id)}
//                   className="flex items-center gap-1 px-3 py-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors text-sm font-bold"
//                   title="حذف بودجه"
//                 >
//                   <TrashIcon className="w-5 h-5" />
//                   حذف
//                 </button>
//               </div>
//             </div>

//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               {budget.allocations?.map((item) => {
//                 const category = categories.find(
//                   (c) => c.id === item.category_id,
//                 );

//                 const amount = Number(item.amount || 0);
//                 const percent = totalAmount
//                   ? Math.min((amount / totalAmount) * 100, 100)
//                   : 0;

//                 return (
//                   <div
//                     key={item.id}
//                     className="p-4 rounded-2xl bg-gray-50 border border-gray-100"
//                   >
//                     <div className="flex justify-between items-start mb-3">
//                       <div className="flex items-center gap-2">
//                         <span className="text-xl">
//                           {category?.icon || "📁"}
//                         </span>

//                         <span className="font-bold text-gray-700">
//                           {category?.name || "نامشخص"}
//                         </span>
//                       </div>

//                       <span className="text-xs px-2 py-1 rounded-lg font-bold bg-emerald-100 text-emerald-600">
//                         {percent.toFixed(0)}%
//                       </span>
//                     </div>

//                     <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
//                       <div
//                         className="h-full transition-all duration-500"
//                         style={{
//                           width: `${percent}%`,
//                           backgroundColor: category?.color || "#2AB893",
//                         }}
//                       />
//                     </div>

//                     <div className="flex justify-between mt-2 text-[10px] md:text-xs text-gray-500 font-medium">
//                       <span>مبلغ تخصیص‌یافته:</span>
//                       <span>{amount.toLocaleString()} تومان</span>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         );
//       })}
//     </div>
//   );
// }

import { TrashIcon, PencilSquareIcon } from "@heroicons/react/24/outline";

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

const formatShamsiMonth = (monthValue) => {
  if (!monthValue) return "";
  const [year, month] = monthValue.split("-");
  return `${months[parseInt(month) - 1]} ${year}`;
};

export default function BudgetList({ budgets = [], onDelete, onEdit }) {
  if (!budgets.length) {
    return (
      <div className="text-center p-10 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
        <p className="text-gray-500 font-bold">
          هنوز هیچ بودجه‌ای ثبت نشده است.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black text-gray-800">
        لیست بودجه‌های ثبت‌شده
      </h2>
      <div className="grid gap-4">
        {budgets.map((budget) => (
          <div
            key={budget.id}
            className="flex items-center justify-between p-5 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-emerald-200 transition-all"
          >
            <div>
              <h3 className="font-bold text-gray-800">
                {formatShamsiMonth(budget.month)}
              </h3>
              <p className="text-sm text-gray-500 font-medium">
                مبلغ کل بودجه:{" "}
                <span className="text-emerald-600">
                  {Number(budget.total_amount).toLocaleString()} تومان
                </span>
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => onEdit(budget.month)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                title="ویرایش"
              >
                <PencilSquareIcon className="w-6 h-6" />
              </button>
              <button
                onClick={() => onDelete(budget.id)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                title="حذف"
              >
                <TrashIcon className="w-6 h-6" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
