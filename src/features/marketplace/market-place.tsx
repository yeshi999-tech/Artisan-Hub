import { useState } from 'react';
import { toast } from 'react-hot-toast'; // 1. Import Toast
import { useMarketplace } from '../../hooks/use-market-place';
import { useCartStore } from '../../store/use-cart-store';
import Modal from '../../components/modal';

export function MarketPlace() {
    const [category, setCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState(1);
    
    const ITEMS_PER_PAGE = 12;
    const categories = ['all', 'pottery', 'textiles', 'woodwork', 'jewelry'];

    const { data, isLoading, isFetching } = useMarketplace(category, searchTerm, currentPage, ITEMS_PER_PAGE);
    
    const products = data?.products || [];
    const totalCount = data?.count || 0;
    const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

    const addToCart = useCartStore((state) => state.addToCart);

    const handleAddToCart = (product: any) => {
        addToCart(product);
        setSelectedProduct(null);
        // 2. Trigger Toast
        toast.success(`${product.title} added to cart!`, {
            style: {
                borderRadius: '12px',
                background: '#333',
                color: '#fff',
                fontSize: '14px',
                fontWeight: 'bold'
            },
        });
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Search & Filters */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="relative w-full md:w-96">
                    <input
                        type="text"
                        placeholder="Search unique crafts..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1); // Reset to page 1 on search
                        }}
                    />
                    <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                </div>

                <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 ">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => {
                                setCategory(cat);
                                setCurrentPage(1); // Reset to page 1 on filter change
                            }}
                            className={`px-4 cursor-pointer py-2 rounded-full text-xs font-bold capitalize transition-all whitespace-nowrap ${
                                category === cat ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Product Grid - 4 items per row */}
           {isLoading || isFetching ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="bg-white rounded-2xl p-4 space-y-4 border border-gray-100 shadow-sm">
                            <div className="h-48 bg-gray-200 animate-pulse rounded-xl" />
                            <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4" />
                            <div className="h-10 bg-gray-200 animate-pulse rounded-xl" />
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
                        {products.map((product) => (
                            <div key={product.id} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all flex flex-col">
                                <div className="relative h-64 overflow-hidden">
                                    <img src={product.image_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-indigo-600">
                                        ${product.price}
                                    </div>
                                </div>
                                <div className="p-4 flex flex-col flex-1">
                                    <h3 className="font-bold text-gray-900 truncate mb-4">{product.title}</h3>
                                    <button
                                        onClick={() => setSelectedProduct(product)}
                                        className="mt-auto w-full bg-gray-900 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-600 transition-colors cursor-pointer"
                                    >
                                        Quick View
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-12 ">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                                className="p-2 rounded-lg border border-gray-200 disabled:opacity-30 hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                ← Prev
                            </button>
                            
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`w-10 h-10 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                                        currentPage === i + 1 
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                                        : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-400'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}

                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                                className="p-2 rounded-lg border border-gray-200 disabled:opacity-30 hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                Next →
                            </button>
                        </div>
                    )}
                </>
            )}

            {selectedProduct && (
               <Modal
                    isOpen={!!selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    onConfirm={() => selectedProduct.stock > 0 && handleAddToCart(selectedProduct)}
                    title={selectedProduct.title}
                    confirmText={selectedProduct.stock > 0 ? "Add to Cart" : "Out of Stock"}
                >
                    <div className="space-y-4"> {/* Reduced from space-y-5 */}
                        {/* Shortened Image: Reduced to h-48 */}
                        <div className="relative h-48 w-full rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                            <img
                                src={selectedProduct.image_url}
                                className={`w-full h-full object-cover ${selectedProduct.stock <= 0 ? 'grayscale opacity-60' : ''}`}
                                alt={selectedProduct.title}
                            />
                            <div className="absolute top-2 left-2 bg-indigo-600 text-white text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded">
                                {selectedProduct.category}
                            </div>
                            {selectedProduct.stock <= 0 && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/10">
                                    <span className="bg-white px-3 py-1 rounded-full text-[10px] font-black text-red-600 shadow-lg uppercase tracking-wider">Sold Out</span>
                                </div>
                            )}
                        </div>

                        {/* Compressed Artisan & Stock Info */}
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <img
                                    src={selectedProduct.profiles.avatar_url || 'https://placeholder.com'}
                                    className="w-6 h-6 rounded-full border border-gray-100 shadow-sm"
                                />
                                <div>
                                    <p className="text-[11px] font-bold text-gray-800 leading-none">
                                        <span className="text-gray-400 font-medium">By</span> {selectedProduct.profiles.full_name}
                                    </p>
                                </div>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${selectedProduct.stock > 0 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
                                }`}>
                                {selectedProduct.stock > 0 ? `${selectedProduct.stock} Left` : 'Unavailable'}
                            </span>
                        </div>

                        {/* Compact Description */}
                        <div className="px-1">
                            <p className="text-xs text-gray-500 leading-relaxed line-clamp-3 italic">
                                "{selectedProduct.description}"
                            </p>
                        </div>

                        {/* Slimmer Price Footer */}
                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Price</span>
                            <span className="text-xl font-black text-indigo-600">${selectedProduct.price}</span>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}

