import { useState } from 'react'; // 1. Add useState
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/side-bar';
import Header from '../components/header';
import CartSidebar from '../components/cart-sidebar';
import { Toaster } from 'react-hot-toast';

export default function MainLayout() {
    // 3. Create state to control sidebar visibility
    const [isCartOpen, setIsCartOpen] = useState(false);

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden relative">

            <Toaster position="top-center" reverseOrder={false} />

            {/* 4. Place CartSidebar here (it will overlay everything) */}
            <CartSidebar 
                isOpen={isCartOpen} 
                onClose={() => setIsCartOpen(false)} 
            />

            {/* 1. Sidebar - Fixed width */}
            <Sidebar />

            {/* 2. Main Content Wrapper */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* 5. Pass the toggle function to the Header */}
                <Header onCartClick={() => setIsCartOpen(true)} />

                {/* Scrollable Page Content */}
                <main className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-6xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
