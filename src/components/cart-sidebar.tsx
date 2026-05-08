import { useState } from 'react';
import { useCartStore } from "../store/use-cart-store";
import { supabase } from '../services/supabase';
import { useUser } from '../hooks/use-user';
import { toast } from 'react-hot-toast';

export default function CartSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { cart, removeFromCart, totalPrice } = useCartStore();
  const { data: user } = useUser();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      toast.error("Please login to proceed to checkout");
      return;
    }

    try {
      setIsCheckingOut(true);
      const loadingToast = toast.loading("Preparing secure checkout...");

      // Call the Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: { 
          items: cart,
          user_id: user.id 
        }
      });

      toast.dismiss(loadingToast);

      if (error) throw error;

      if (data?.url) {
        // Redirect to Stripe-hosted checkout page
        window.location.href = data.url;
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      toast.error(err.message || "Checkout failed. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 overflow-hidden ${isOpen ? 'visible' : 'invisible'}`}>
      <div 
        className={`absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0'}`} 
        onClick={onClose} 
      />
      
      <div className={`absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full p-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Your Cart</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl transition-transform hover:scale-110">×</button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center mt-20 space-y-4">
                <span className="text-5xl opacity-20">🛍️</span>
                <p className="text-center text-gray-500 font-medium">Your cart is empty.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 group">
                  <img src={item.image_url} className="w-20 h-20 rounded-xl object-cover shadow-sm" />
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{item.title}</h4>
                      <p className="text-xs font-bold text-indigo-600 mt-1">${item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-white px-2 py-0.5 rounded-md border border-gray-200 text-gray-500 font-bold">
                        Qty: {item.quantity}
                      </span>
                      <button 
                        onClick={() => {
                          removeFromCart(item.id);
                          toast.success("Removed from cart");
                        }} 
                        className="text-[10px] font-black text-red-400 hover:text-red-600 uppercase tracking-wider"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-gray-100 pt-6 mt-6">
            <div className="space-y-2 mb-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Shipping</span>
                <span className="text-gray-900 font-bold">Calculated at checkout</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-bold uppercase text-xs tracking-widest">Subtotal</span>
                <span className="text-2xl font-black text-gray-900">${totalPrice().toFixed(2)}</span>
              </div>
            </div>
            
            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0 || isCheckingOut}
              className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold hover:bg-indigo-600 disabled:opacity-50 disabled:bg-gray-300 shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {isCheckingOut ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : (
                'Secure Checkout'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
