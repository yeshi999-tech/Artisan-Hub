import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/use-cart-store';

export default function CheckoutSuccess() {
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
      <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mb-6">
        ✓
      </div>
      <h1 className="text-3xl font-black text-gray-900 mb-2">Payment Successful!</h1>
      <p className="text-gray-500 mb-8 max-w-md">
        Thank you for supporting our artisans. Your order has been placed and is being processed.
      </p>
      <Link to="/orders" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all">
        View My Orders
      </Link>
    </div>
  );
}
