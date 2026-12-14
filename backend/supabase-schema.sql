-- ==============================================================================
-- MealGenie AI - Supabase Database Schema
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)
-- ==============================================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  password TEXT,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. FOOD_ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.food_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  rating NUMERIC DEFAULT 4.8,
  cuisine TEXT,
  category TEXT,
  image TEXT,
  kitchen_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. DRIVERS TABLE
CREATE TABLE IF NOT EXISTS public.drivers (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  display_phone TEXT,
  rating NUMERIC DEFAULT 5.0,
  vehicle_number TEXT,
  photo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Initial Demo Delivery Partners (5 Original Partners)
INSERT INTO public.drivers (id, name, phone, display_phone, rating, vehicle_number, photo)
VALUES
  ('drv-sujay', 'Sujay Bhunia', '+917384424220', '+91 73844 24220', 5.0, 'WB-34-BZ-5521', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'),
  ('drv-souvik', 'Souvik Manna', '+918617021429', '+91 86170 21429', 4.9, 'WB-26-AK-1042', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80'),
  ('drv-kaju', 'Kaju', '+917001948107', '+91 70019 48107', 4.9, 'WB-34-KJ-1003', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'),
  ('drv-laxmi', 'Laxmi', '+917719259908', '+91 77192 59908', 4.9, 'WB-34-LX-1004', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'),
  ('drv-sekhar', 'Sekhar Bag', '+917407736228', '+91 74077 36228', 4.9, 'WB-34-SK-1005', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80')
ON CONFLICT DO NOTHING;

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  kitchen_name TEXT,
  kitchen_id TEXT,
  subtotal NUMERIC DEFAULT 0,
  delivery_fee NUMERIC DEFAULT 0,
  taxes NUMERIC DEFAULT 0,
  tip_amount NUMERIC DEFAULT 0,
  discount_amount NUMERIC DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  applied_coupon TEXT,
  payment_method TEXT DEFAULT 'Instant UPI',
  delivery_address TEXT,
  status TEXT DEFAULT 'Order Placed',
  stage INTEGER DEFAULT 1,
  eta_minutes INTEGER DEFAULT 24,
  assignment_status TEXT DEFAULT 'pending_acceptance',
  driver JSONB,
  driver_location JSONB,
  otp_verified BOOLEAN DEFAULT FALSE,
  rating_given INTEGER,
  feedback TEXT,
  placed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ORDER_ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
  food_id TEXT,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  quantity INTEGER DEFAULT 1,
  customizations JSONB DEFAULT '{}'::jsonb
);

-- 6. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS public.payments (
  id BIGSERIAL PRIMARY KEY,
  order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  amount NUMERIC NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index optimizations
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(order_id);
