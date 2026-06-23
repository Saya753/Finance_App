export default function Header({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-black text-gray-900 md:text-3xl">{title}</h1>
      {subtitle && <p className="mt-2 text-sm text-gray-500">{subtitle}</p>}
    </div>
  );
}
