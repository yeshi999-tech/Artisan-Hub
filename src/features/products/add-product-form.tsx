import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { useUser } from '../../hooks/use-user';

type ProductFormData = Readonly<{
  title: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image: FileList;
}>;

export default function AddProductForm() {
  const { data: user } = useUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [preview, setPreview] = useState<string | null>(null);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<ProductFormData>({
    defaultValues: { stock: 1 }
  });

  // Image Preview Logic
  const imageFile = watch('image');
  useEffect(() => {
    if (imageFile && imageFile.length > 0) {
      const url = URL.createObjectURL(imageFile[0]);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [imageFile]);

  const addProduct = useMutation({
    mutationFn: async (data: ProductFormData) => {
      // 1. Upload Image
      const file = data.image[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${user?.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      // 3. Insert into Database
      const { error: dbError } = await supabase.from('products').insert({
        title: data.title,
        description: data.description,
        price: data.price,
        category: data.category,
        stock: data.stock,
        image_url: publicUrl,
        artisan_id: user?.id,
      });

      if (dbError) throw dbError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate('/artisan-dashboard');
    },
  });

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">List New Artwork</h1>
        <p className="text-gray-500 text-sm">Share your craft with the community.</p>
      </header>

      <form onSubmit={handleSubmit((data) => addProduct.mutate(data))} className="space-y-8 bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
        {/* Image Upload Area */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">Product Photo</label>
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors relative overflow-hidden">
              {preview ? (
                <img src={preview} className="w-full h-full object-cover" alt="Preview" />
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <p className="mb-2 text-sm text-gray-500 font-semibold">Click to upload photo</p>
                  <p className="text-xs text-gray-400">PNG, JPG or WEBP (Max. 800x400px)</p>
                </div>
              )}
              <input type="file" className="hidden" accept="image/*" {...register('image', { required: "Image is required" })} />
            </label>
          </div>
          {errors.image && <p className="text-red-500 text-xs">{errors.image.message}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
            <input 
              {...register('title', { required: "Title is required" })} 
              placeholder="e.g. Hand-woven Bamboo Basket"
              className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
            <textarea 
              {...register('description', { required: "Description is required" })}
              rows={4}
              placeholder="Describe the materials and technique used..."
              className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Price ($)</label>
            <input 
              type="number" 
              step="0.01"
              {...register('price', { required: "Price is required", min: 1 })}
              className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
            <select 
              {...register('category')}
              className="w-full rounded-lg border border-gray-300 p-2.5 bg-white outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="pottery">Pottery</option>
              <option value="textiles">Textiles</option>
              <option value="woodwork">Woodwork</option>
              <option value="jewelry">Jewelry</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={addProduct.isPending}
            className="bg-indigo-600 text-white px-10 py-3 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 shadow-lg transition-all active:scale-95"
          >
            {addProduct.isPending ? 'Publishing...' : 'List Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
