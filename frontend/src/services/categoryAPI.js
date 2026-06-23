import api from "./api";

const defaultCategories = [
  { id: 1, name: "خوراک", color: "#F97316", icon: "🍔" },
  { id: 2, name: "حمل‌ونقل", color: "#3B82F6", icon: "🚕" },
  { id: 3, name: "خرید", color: "#A855F7", icon: "🛍️" },
  { id: 4, name: "اجاره", color: "#EF4444", icon: "🏠" },
  { id: 5, name: "درمان", color: "#10B981", icon: "💊" },
  { id: 6, name: "تفریح", color: "#EC4899", icon: "🎮" },
  { id: 7, name: "قبض‌ها", color: "#64748B", icon: "🧾" },
  { id: 8, name: "سایر", color: "#2AB893", icon: "📁" },
];

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.categories)) return value.categories;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

export async function getCategories() {
  try {
    const response = await api.get("/categories");

    const categories = asArray(response.data).map((item) => ({
      id: item.id,
      name: item.name ?? item.title ?? "بدون نام",
      color: item.color ?? "#2AB893",
      icon: item.icon ?? "📁",
    }));

    return categories.length > 0 ? categories : defaultCategories;
  } catch (error) {
    console.error("GET CATEGORIES ERROR:", error);
    return defaultCategories;
  }
}
