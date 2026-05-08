import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../services/supabase';
import { useUser } from '../hooks/use-user';

export default function Onboarding() {
  const { data: user } = useUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = useState<'artisan' | 'client'>('client');

  const completeOnboarding = useMutation({
    mutationFn: async (role: 'artisan' | 'client') => {
      const { error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', user?.id);
      if (error) throw error;
    },
    // FIX: Changed to async and added await to invalidateQueries
    onSuccess: async () => {
      // This ensures the global 'user' state is fresh before we move pages
      await queryClient.invalidateQueries({ queryKey: ['user'] });
      
      const destination = selectedRole === 'artisan' ? '/artisan-dashboard' : '/marketplace';
      navigate(destination, { replace: true });
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-10 text-center animate-in fade-in zoom-in duration-300">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">Almost there!</h1>
        <p className="text-gray-500 mb-8">How do you plan to use ArtisanHub?</p>

        <div className="grid grid-cols-1 gap-4 mb-8">
          <button
            type="button"
            onClick={() => setSelectedRole('client')}
            className={`p-6 rounded-2xl border-2 transition-all text-left group ${
              selectedRole === 'client'
                ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-50'
                : 'border-gray-100 hover:border-gray-200 bg-white'
            }`}
          >
            <span className={`block text-lg font-bold ${selectedRole === 'client' ? 'text-indigo-700' : 'text-gray-900'}`}>
              I am a Buyer
            </span>
            <span className="text-sm text-gray-500 leading-relaxed">
              I want to discover and purchase unique traditional crafts.
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedRole('artisan')}
            className={`p-6 rounded-2xl border-2 transition-all text-left group ${
              selectedRole === 'artisan'
                ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-50'
                : 'border-gray-100 hover:border-gray-200 bg-white'
            }`}
          >
            <span className={`block text-lg font-bold ${selectedRole === 'artisan' ? 'text-indigo-700' : 'text-gray-900'}`}>
              I am an Artisan
            </span>
            <span className="text-sm text-gray-500 leading-relaxed">
              I want to list my artwork and reach a global audience.
            </span>
          </button>
        </div>

        <button
          onClick={() => completeOnboarding.mutate(selectedRole)}
          disabled={completeOnboarding.isPending}
          className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 active:scale-[0.98]"
        >
          {completeOnboarding.isPending ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Setting up...
            </span>
          ) : (
            'Get Started'
          )}
        </button>
      </div>
    </div>
  );
}
