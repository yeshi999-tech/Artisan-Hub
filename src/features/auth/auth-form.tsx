import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query'; // Added useQueryClient
import { supabase } from '../../services/supabase';

type AuthFormData = {
    email: string;
    password: string;
    fullName?: string;
    role: 'artisan' | 'client' | 'admin';
};

export default function AuthForm() {
    const [isSignUp, setIsSignUp] = useState(false);
    const navigate = useNavigate();
    const queryClient = useQueryClient(); // Initialize Query Client

    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<AuthFormData>({
        defaultValues: { role: 'client' }
    });

    const selectedRole = watch('role');

    const authMutation = useMutation({
        mutationFn: async (data: AuthFormData) => {
            // FIX: Added the if/else logic back to handle both Signup and Login
            if (isSignUp) {
                const { data: authData, error } = await supabase.auth.signUp({
                    email: data.email,
                    password: data.password,
                    options: {
                        data: {
                            role: data.role,
                            full_name: data.fullName,
                        },
                    },
                });
                if (error) throw error;
                return authData;
            } else {
                const { data: authData, error } = await supabase.auth.signInWithPassword({
                    email: data.email,
                    password: data.password,
                });
                if (error) throw error;
                return authData;
            }
        },
        onSuccess: async () => {
            // FIX: Manual cache invalidation to prevent the "second attempt" bug
            await queryClient.invalidateQueries({ queryKey: ['user'] });
            
            if (!isSignUp) {
                navigate('/', { replace: true });
            }
        }
    });

    const onSubmit = (data: AuthFormData) => {
        authMutation.mutate(data);
    };

    const handleGoogleLogin = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                // Point to root; ProtectedRoute handles the rest
                redirectTo: `${window.location.origin}/`,
            },
        });
        if (error) console.error(error.message);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
            <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-10 shadow-xl">
                <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                        {isSignUp ? 'Join the Community' : 'Welcome Back'}
                    </h2>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                    {isSignUp && (
                        <div className="grid grid-cols-2 gap-4">
                            {(['client', 'artisan'] as const).map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setValue('role', role)}
                                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                                        selectedRole === role
                                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                                        : 'border-gray-100 text-gray-500 hover:border-gray-200'
                                    }`}
                                >
                                    <span className="block font-bold capitalize">{role}</span>
                                    <span className="text-[10px] uppercase opacity-70">
                                        {role === 'client' ? 'I want to buy' : 'I want to sell'}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="space-y-4">
                        {isSignUp && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input
                                    {...register('fullName', { required: isSignUp ? "Name is required" : false })}
                                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    placeholder="John Doe"
                                />
                                {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email address</label>
                            <input
                                {...register('email', {
                                    required: "Email is required",
                                    pattern: { value: /^\S+@\S+$/i, message: "Invalid email format" }
                                })}
                                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                placeholder="you@example.com"
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <input
                                type="password"
                                {...register('password', { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } })}
                                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                placeholder="••••••••"
                            />
                            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
                        </div>
                    </div>

                    {authMutation.isError && (
                        <div className="text-sm p-3 rounded-lg bg-red-50 text-red-700 font-medium">
                            {(authMutation.error as Error).message}
                        </div>
                    )}
                    
                    {authMutation.isSuccess && isSignUp && (
                        <div className="text-sm p-3 rounded-lg bg-green-50 text-green-700 font-medium border border-green-100">
                            Success! Check your email to verify your account.
                        </div>
                    )}

                    <div className="space-y-4 pt-2">
                        <button
                            type="submit"
                            disabled={authMutation.isPending}
                            className="w-full rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
                        >
                            {authMutation.isPending ? 'Processing...' : isSignUp ? 'Create Account' : 'Sign In'}
                        </button>

                        <div className="relative flex items-center justify-center py-2">
                            <div className="w-full border-t border-gray-200"></div>
                            <span className="absolute bg-white px-3 text-xs text-gray-400 uppercase tracking-widest">or</span>
                        </div>

                        <button
                            type="button" 
                            onClick={handleGoogleLogin}
                            className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                        >
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="" className="h-5 w-5" />
                            Continue with Google
                        </button>
                    </div>
                </form>

                <div className="text-center pt-2">
                    <button
                        type="button"
                        onClick={() => {
                            setIsSignUp(!isSignUp);
                            authMutation.reset();
                        }}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
                    >
                        {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                    </button>
                </div>
            </div>
        </div>
    );
}
