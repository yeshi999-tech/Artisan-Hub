# Project: Artisan Marketplace (E-Commerce)

## 1. Project Overview
A web application for traditional artworks and crafts where local artisans can upload their work and clients can purchase them. The app supports three distinct user roles: **Admin**, **Artisans** (Sellers), and **Clients** (Buyers).

## 2. Tech Stack
- **Frontend**: React (Vite + TypeScript)
- **Styling**: Tailwind CSS
- **State Management & Data Fetching**: TanStack Query (React Query)
- **State Management (Cart)**: Zustand (with Persistence)
- **Form Handling**: React Hook Form
- **Backend & Auth**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **Payments**: Stripe Checkout via Supabase Edge Functions
- **Routing**: React Router DOM

## 3. Database Schema (Supabase)
### `public.profiles`
- `id`: uuid (references auth.users)
- `role`: text (check constraint: 'artisan', 'client', or 'admin')
- `full_name`: text
- `avatar_url`: text

### `public.products`
- `id`: uuid (primary key)
- `artisan_id`: uuid (references profiles.id)
- `title`: text
- `description`: text
- `price`: numeric
- `image_url`: text
- `category`: text
- `stock`: integer

### `public.orders` & `public.order_items`
- [x] Implemented: Tables to track successful transactions and individual product sales.
- [x] RLS: Enabled to allow users to view only their own orders.

## 4. Current Implementation Status
### Authentication & Profile
- [x] **Google OAuth**: Integrated with automatic profile creation.
- [x] **Onboarding**: Role selection flow for social login users.
- [x] **Protected Routes**: Role-based access control (RBAC) with redirection logic and Admin bypass.
- [x] **Profile Page**: Update Name and Avatar with **Supabase Storage** (Fixed RLS folder pathing).

### Layout & UI
- [x] **MainLayout**: Sidebar navigation + Top Header with real-time Auth/Profile data.
- [x] **Reusable Modal**: Used for deletions, product quick-view, and logout confirmations.
- [x] **Marketplace UI**: Search, category filters, pagination (12 items/page), and Skeleton Loaders.
- [x] **Toaster**: Integrated `react-hot-toast` for cart and auth notifications.

### Admin Features (Platform Management)
- [x] **Admin Role**: Manual promotion via SQL using `app_metadata` to prevent RLS recursion.
- [x] **User Management**: Table with search, role filters, and delete/ban functionality.
- [x] **Product Moderation**: Global view of all products with the ability to remove listings.
- [x] **Admin Dashboard**: High-level stats (Total Revenue, Active Users, Listings).

### Artisan Features (Seller)
- [x] **Add/Edit Product**: Comprehensive forms with image management.
- [x] **My Products**: Dashboard to manage active listings and inventory.

### Client Features (Buyer)
- [x] **Shopping Cart**: Zustand-powered cart with persistence.
- [x] **Checkout Integration**: Stripe Checkout flow via secure Supabase Edge Functions.
- [x] **Order History**: "My Orders" page fetching nested data (Order -> Items -> Product Details).

## 5. Pending Features (Roadmap)
1. **Artisan Sales View**: "My Sales" dashboard for artisans to track incoming orders.
2. **Stock Auto-Update**: Logic to decrement stock in `public.products` inside the Stripe Webhook.
3. **Admin Category Manager**: Global UI to manage marketplace categories.
4. **Order Status Tracking**: Ability for artisans to update shipping status (e.g., Pending -> Shipped).
