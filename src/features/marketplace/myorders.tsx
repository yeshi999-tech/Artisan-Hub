import { useOrders } from "../../hooks/use-orders";

export default function MyOrders() {
  const { data: orders, isLoading } = useOrders();

  if (isLoading) return <div className="p-12 text-center text-gray-500">Loading your orders...</div>;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
        <p className="text-sm text-gray-500">Track your past purchases and status.</p>
      </header>

      {orders?.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-gray-100">
          <p className="text-gray-400 mb-4">You haven't placed any orders yet.</p>
          <a href="/marketplace" className="text-indigo-600 font-bold hover:underline">Start shopping</a>
        </div>
      ) : (
        <div className="space-y-6">
          {orders?.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Order Header */}
              <div className="bg-gray-50 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm">
                <div className="grid grid-cols-2 sm:flex gap-8">
                  <div>
                    <span className="block text-xs text-gray-400 uppercase tracking-wider font-bold">Order Placed</span>
                    <span className="font-medium text-gray-900">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-400 uppercase tracking-wider font-bold">Total</span>
                    <span className="font-medium text-gray-900">${order.total_amount.toFixed(2)}</span>
                  </div>
                </div>
                <div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                        {order.status}
                    </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-4 divide-y divide-gray-100">
                {order.order_items.map((item: any) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                    <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                      <img 
                        src={item.products?.image_url} 
                        alt={item.products?.title} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900">{item.products?.title}</h4>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      <p className="text-sm font-bold text-indigo-600 mt-1">${item.price_at_purchase}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
