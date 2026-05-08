// import { useParams, useNavigate } from 'react-router-dom';
// import { useQuery } from '@tanstack/react-query';
// import { supabase } from '../../services/supabase';
// import { useCartStore } from '../../store/use-cart-store';

// export default function ProductDetails() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const addToCart = useCartStore((state) => state.addToCart);

//   const { data: product, isLoading } = useQuery({
//     queryKey: ['product', id],
//     queryFn: async () => {
//       const { data, error } = await supabase
//         .from('products')
//         .select('*, profiles(full_name, avatar_url, role)')
//         .eq('id', id)
//         .single();
//       if (error) throw error;
//       return data;
//     }
//   });

//   if (isLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
//   if (!product) return <div className="p-8 text-center">Product not found.</div>;

//   const isOutOfStock = product.stock <= 0;

//   return (
//     <div className="max-w-4xl mx-auto space-y-4">
//       <button 
//         onClick={() => navigate(-1)} 
//         className="text-xs font-bold text-gray-400 hover:text-indigo-600 flex items-center gap-1 transition-colors"
//       >
//         ← Back
//       </button>

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
//         {/* Shorter Image: Fixed at 320px */}
//         <div className="relative rounded-xl overflow-hidden bg-gray-50 h-[320px]">
//           <img 
//             src={product.image_url} 
//             alt={product.title} 
//             className={`w-full h-full object-cover ${isOutOfStock ? 'grayscale opacity-50' : ''}`}
//           />
//           {isOutOfStock && (
//             <div className="absolute inset-0 flex items-center justify-center bg-white/20">
//               <span className="bg-white px-4 py-1.5 rounded-full text-[10px] font-black text-red-600 shadow-lg border border-red-50 uppercase tracking-widest">
//                 Sold Out
//               </span>
//             </div>
//           )}
//         </div>

//         {/* Compressed Info Area */}
//         <div className="flex flex-col justify-between py-1">
//           <div>
//             <div className="flex justify-between items-center mb-2">
//               <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded">
//                 {product.category}
//               </span>
//               <span className={`text-[9px] font-bold ${isOutOfStock ? 'text-red-500' : 'text-green-500'}`}>
//                 {isOutOfStock ? 'Out of Stock' : 'In Stock'}
//               </span>
//             </div>
            
//             <h1 className="text-2xl font-black text-gray-900 leading-tight">{product.title}</h1>
//             <p className="text-xl font-bold text-gray-900 mt-1">${product.price}</p>
            
//             {/* Minimal Artisan Info */}
//             <div className="flex items-center gap-2 mt-3 mb-4">
//               <img 
//                 src={product.profiles.avatar_url || 'https://placeholder.com'} 
//                 className="w-6 h-6 rounded-full object-cover grayscale" 
//               />
//               <p className="text-[11px] font-bold text-gray-500">
//                 Crafted by <span className="text-gray-900">{product.profiles.full_name}</span>
//               </p>
//             </div>

//             <div className="mb-4">
//               <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
//                 {product.description}
//               </p>
//             </div>
//           </div>

//           <button 
//             onClick={() => !isOutOfStock && addToCart(product)}
//             disabled={isOutOfStock}
//             className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
//               isOutOfStock 
//               ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
//               : 'bg-gray-900 text-white hover:bg-indigo-600 active:scale-95'
//             }`}
//           >
//             {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
