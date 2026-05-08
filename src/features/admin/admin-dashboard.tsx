import { useAdminStats } from "../../hooks/use-admin-stats";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminStats();

  const metrics = [
    { name: 'Total Platform Users', value: stats?.totalUsers, icon: '👥', color: 'text-blue-600' },
    { name: 'Active Listings', value: stats?.totalProducts, icon: '🎨', color: 'text-indigo-600' },
    { name: 'Total Revenue', value: `$${stats?.totalRevenue}`, icon: '💰', color: 'text-green-600' },
  ];

  if (isLoading) return <div className="p-8">Loading administration data...</div>;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Admin Control Center</h1>
        <p className="text-gray-500">Monitor users, products, and platform transactions.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map((m) => (
          <div key={m.name} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="text-2xl mb-2">{m.icon}</div>
            <p className="text-sm font-medium text-gray-500">{m.name}</p>
            <p className={`text-3xl font-bold mt-1 ${m.color}`}>{m.value}</p>
          </div>
        ))}
      </div>

    </div>
  );
}
