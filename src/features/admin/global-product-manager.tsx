import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../services/supabase";
import Modal from "../../components/modal";

export default function GlobalProductManager() {
  const queryClient = useQueryClient();
  
  // 1. Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{id: string, title: string} | null>(null);

  const { data: products, isLoading } = useQuery({
    queryKey: ['admin-all-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*, profiles(full_name)');
      if (error) throw error;
      return data;
    }
  });

  // 2. Delete Mutation
  const deleteProduct = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-all-products'] });
      setIsModalOpen(false);
      setSelectedProduct(null);
    },
    onError: (err: any) => {
      alert(`Error: ${err.message}`);
    }
  });

  if (isLoading) return <div className="p-8 text-gray-500">Loading catalog...</div>;

  return (
    <div className="space-y-4">
      <header className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Product Moderation</h2>
        <p className="text-sm text-gray-500">Monitor and manage all active listings on the platform.</p>
      </header>

      {products?.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-gray-100 text-gray-400">
          No products currently listed.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {products?.map(product => (
            <div key={product.id} className="bg-white p-4 rounded-xl border border-gray-100 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                  <img src={product.image_url} className="w-full h-full object-cover" alt={product.title} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 leading-tight">{product.title}</h4>
                  <p className="text-xs text-gray-400 font-medium">By {product.profiles?.full_name || 'Unknown'}</p>
                  <p className="text-[10px] text-indigo-600 font-bold mt-1 uppercase">${product.price}</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => {
                    setSelectedProduct({ id: product.id, title: product.title });
                    setIsModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-500 hover:bg-red-50 transition-colors"
                >
                  Remove Listing
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Confirmation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => selectedProduct && deleteProduct.mutate(selectedProduct.id)}
        title="Remove from Marketplace"
        confirmText={deleteProduct.isPending ? "Removing..." : "Confirm Removal"}
        isDanger={true}
      >
        Are you sure you want to remove <span className="font-bold text-gray-900">{selectedProduct?.title}</span>? 
        The artisan will no longer be able to sell this item until they re-list it.
      </Modal>
    </div>
  );
}
