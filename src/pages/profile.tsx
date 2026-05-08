import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../services/supabase';
import { useUser } from '../hooks/use-user';

type ProfileFormData = {
    fullName: string;
    avatarUrl: string;
    avatarFile?: FileList;
};

export default function Profile() {
    const { data: user, isLoading } = useUser();
    const queryClient = useQueryClient();
    const [preview, setPreview] = useState<string | null>(null);

    const { register, handleSubmit, watch, formState: { errors } } = useForm<ProfileFormData>({
        values: {
            fullName: user?.profile?.full_name || '',
            avatarUrl: user?.profile?.avatar_url || '',
        }
    });

    // Preview Logic
    const avatarFile = watch('avatarFile');
    useEffect(() => {
        if (avatarFile && avatarFile.length > 0) {
            const file = avatarFile[0];
            const url = URL.createObjectURL(file);
            setPreview(url);
            return () => URL.revokeObjectURL(url); // Memory cleanup
        }
    }, [avatarFile]);

    const updateProfile = useMutation({
        mutationFn: async (data: ProfileFormData) => {
            let finalAvatarUrl = data.avatarUrl;

            // 1. Upload new image if selected
            // Inside updateProfile mutationFn
            if (data.avatarFile && data.avatarFile.length > 0) {
                const file = data.avatarFile[0];
                const fileExt = file.name.split('.').pop();

                // CHANGE: Put the file inside a folder named after user.id
                const filePath = `${user?.id}/${Math.random()}.${fileExt}`;

                const { error: uploadError } = await supabase.storage
                    .from('avatars')
                    .upload(filePath, file, {
                        upsert: true // Highly recommended for profile pictures
                    });

                if (uploadError) throw uploadError;

                // Use filePath here instead of fileName
                const { data: { publicUrl } } = supabase.storage
                    .from('avatars')
                    .getPublicUrl(filePath);

                finalAvatarUrl = publicUrl;
            }

            // 3. Update Profile Table
            const { error } = await supabase
                .from('profiles')
                .update({ full_name: data.fullName, avatar_url: finalAvatarUrl })
                .eq('id', user?.id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user'] });
            alert('Profile updated successfully!');
        }
    });

    if (isLoading) return <div>Loading...</div>;

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-8">Account Settings</h1>

            <form onSubmit={handleSubmit((data) => updateProfile.mutate(data))} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-8">
                {/* Avatar Upload Section */}
                <div className="flex items-center gap-6">
                    <div className="relative group">
                        <div className="w-24 h-24 rounded-full overflow-hidden bg-indigo-50 border-2 border-indigo-100">
                            {preview || user?.profile?.avatar_url ? (
                                <img src={preview || user?.profile?.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-indigo-300 font-bold text-3xl">
                                    {user?.profile?.full_name?.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                        <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white text-[10px] uppercase font-bold opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-opacity">
                            Change
                            <input type="file" className="hidden" accept="image/*" {...register('avatarFile')} />
                        </label>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900">Your Photo</h3>
                        <p className="text-sm text-gray-500">JPG or PNG. Max 2MB.</p>
                    </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-100">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input
                            {...register('fullName', { required: 'Name is required' })}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                        {errors.fullName && (
                            <p className="mt-1 text-xs text-red-500 font-medium">
                                {errors.fullName.message}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={updateProfile.isPending}
                        className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg active:scale-95"
                    >
                        {updateProfile.isPending ? 'Uploading...' : 'Save Profile'}
                    </button>
                </div>
            </form>
        </div>
    );
}
