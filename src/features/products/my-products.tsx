import { useState } from 'react';
import { useArtisanProducts } from "../../hooks/use-products";
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../services/supabase';
import Modal from '../../components/modal';
import { useNavigate } from 'react-router-dom';

export default function MyProducts() {
    const { data: products, isLoading, isError } = useArtisanProducts();
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

    // Delete Mutation
    const deleteProduct = useMutation({
        mutationFn: async (id: string) => {
            const { error } = await supabase.from('products').delete().eq('id', id);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setIsModalOpen(false);
            setSelectedProductId(null);
        },
        onError: (error: any) => {
            alert(error.message);
        }
    });

    const handleDeleteClick = (id: string) => {
        setSelectedProductId(id);
        setIsModalOpen(true);
    };

    if (isLoading) return <div className="flex justify-center p-12">Loading products...</div>;
    if (isError) return <div className="text-red-500">Error loading your products.</div>;

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Products</h1>
                    <p className="text-sm text-gray-500">Manage your active listings and inventory.</p>
                </div>
            </header>

            {products?.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-100">
                    <p className="text-gray-400">You haven't added any products yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products?.map((product) => (
                        <div key={product.id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                            <div className="h-48 overflow-hidden bg-gray-100">
                                <img
                                    src={product.image_url}
                                    alt={product.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-gray-900 truncate">{product.title}</h3>
                                    <span className="text-indigo-600 font-bold">${product.price}</span>
                                </div>
                                <p className="text-sm text-gray-500 line-clamp-2 mb-4">{product.description}</p>
                                <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                                    <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Stock: {product.stock}
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => navigate(`/edit-product/${product.id}`)}
                                            className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClick(product.id)}
                                            className="text-xs font-bold text-red-500 hover:text-red-600"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Confirmation Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={() => selectedProductId && deleteProduct.mutate(selectedProductId)}
                title="Delete Artwork"
                confirmText={deleteProduct.isPending ? "Deleting..." : "Delete Listing"}
                isDanger={true}
            >
                Are you sure you want to delete this item? This action is permanent and will remove the product from the marketplace.
            </Modal>
        </div>
    );
}
