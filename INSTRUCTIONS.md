# Project: Artisan Marketplace (E-Commerce)

## 1. Project Overview
A web application for traditional artworks and crafts where local artisans can upload their work and clients can purchase them. The app supports two distinct user roles: **Artisans** (Sellers) and **Clients** (Buyers).

## 2. Tech Stack
- **Frontend**: React (Vite + TypeScript)
- **Styling**: Tailwind CSS
- **State Management & Data Fetching**: TanStack Query (React Query)
- **State Management (Cart)**: Zustand (with Persistence)
- **Form Handling**: React Hook Form
- **Backend & Auth**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **Routing**: React Router DOM

## 3. Database Schema (Supabase)
### `public.profiles`
- `id`: uuid (references auth.users)
- `role`: text (check constraint: 'artisan' or 'client')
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

### `public.orders` & `public.order_items` (In Progress)
- Tables created to track successful transactions and individual product sales.

## 4. Current Implementation Status
### Authentication & Profile
- [x] Role-based metadata sync via SQL Triggers.
- [x] Protected Routes with role-based redirection.
- [x] **Profile Page**: Update Name and Avatar with **Supabase Storage** integration.
- [x] **Logout**: Confirmation via reusable Modal.

### Layout & UI
- [x] **MainLayout**: Sidebar navigation + Top Header with user profile.
- [x] **Reusable Modal**: Used for deletions and logout confirmations.
- [x] **Responsive Sidebar**: Role-specific links (Artisan Dashboard vs. Marketplace).

### Artisan Features (Seller)
- [x] **Add Product**: Form with image upload to `product-images` bucket.
- [x] **My Products**: Management list with Edit/Delete functionality.
- [x] **Dashboard Stats**: Real-time calculation of total products and inventory value.

### Client Features (Buyer)
- [x] **Marketplace**: Searchable gallery with category filtering.
- [x] **Quick View**: Product details displayed in a modal within the marketplace.
- [x] **Shopping Cart**: Zustand-powered cart with persistence and sidebar UI.

## 5. Pending Features (Roadmap)
1. **Checkout Integration**: Complete the Stripe Edge Function deployment.
2. **Success/Cancel Pages**: Handle post-purchase redirects.
3. **Order History**: "My Orders" view for clients and "Sales" view for artisans.
4. **Stock Auto-Update**: Decrement stock in `public.products` after successful checkout.
