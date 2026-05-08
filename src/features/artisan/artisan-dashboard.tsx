import { useNavigate } from 'react-router-dom';
import { useDashboardStats } from '../../hooks/use-dashboard-stats';

export function ArtisanDashboard() {
  const { data: stats, isLoading } = useDashboardStats();
  const navigate = useNavigate();

  const cards = [
    { name: 'Total Products', value: stats?.productCount, detail: 'Active listings', color: 'bg-blue-50 text-blue-700' },
    { name: 'Inventory Value', value: `$${stats?.totalValue}`, detail: 'Potential revenue', color: 'bg-green-50 text-green-700' },
    { name: 'Total Sales', value: '0', detail: 'Lifetime orders', color: 'bg-purple-50 text-purple-700' },
  ];

  if (isLoading) return <div className="p-8">Calculating your stats...</div>;

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Workshop Overview</h1>
        <p className="text-gray-500 text-sm">Track your craft's performance and inventory.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.name} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-sm font-medium text-gray-500">{card.name}</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-bold text-gray-900">{card.value}</span>
            </div>
            <p className={`mt-2 text-xs font-semibold px-2 py-1 rounded-full inline-block ${card.color}`}>
              {card.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <section className="bg-indigo-600 rounded-2xl p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-xl font-bold text-white">Ready to share a new masterpiece?</h2>
          <p className="text-indigo-100 text-sm mt-1">Add your latest artwork to the global marketplace.</p>
        </div>
        <button 
          onClick={() => navigate('/add-product-form')}
          className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-all whitespace-nowrap"
        >
          + Add New Product
        </button>
      </section>
    </div>
  );
}
