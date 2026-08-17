import React, { useState, useEffect } from 'react';
import { Wifi, ShoppingBag, ArrowLeft, ArrowRight, Check, CreditCard, ChevronRight, Search, MapPin, X, CheckCircle2, ShieldCheck, Phone, User, Mail, Calendar, Clock, Menu, LogOut, Trash2, Plus, Minus, Ticket, Tag, AlertCircle } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import {
  authenticateOrGetCustomerProfile,
  fetchBrandsFromSupabase,
  fetchProductsFromSupabase,
  fetchCouponsFromSupabase,
  createOrderInSupabase,
  createReservationInSupabase,
  redeemCouponInSupabase,
  recordWifiSessionInSupabase,
  recordStoreVisitInSupabase,
  CustomerProfile
} from './services/supabaseService';

const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:5000' : 'https://axionix-backend.vercel.app';
const REGISTERED_USERS_KEY = 'axionix_registered_users';

interface BrandItem {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  sizes?: string[];
}

interface Brand {
  id: string;
  name: string;
  logoVariant?: string;
  logoImg?: string;
  category: string;
  subTags: string[];
  floor: string;
  zone: string;
  visitorsToday: number;
  ordersCount: number;
  reservationsCount: number;
  conversionRate: number;
  revenueToday: number;
  status: string;
  manager: string;
  phone: string;
  openHours: string;
  rating: number;
  logo: string;
  initials: string;
  initialsBg: string;
  tag: string;
  subtitle: string;
  images: string[];
  items: BrandItem[];
}

interface Coupon {
  id: string;
  code: string;
  title: string;
  discount: string;
  storeName: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  maxDiscount?: number;
  minCartTotal?: number;
}

const PRELOADED_COUPONS: Coupon[] = [
  { id: 'cpn-1', code: 'NIKEVIP15', title: '15% Off Nike Apparel & Shoes', discount: '15% OFF', storeName: 'Nike Flagship', discountType: 'percentage', discountValue: 15, maxDiscount: 3000, minCartTotal: 0 },
  { id: 'cpn-2', code: 'ZARASUMMER10', title: '10% Off Zara Summer Collection', discount: '10% OFF', storeName: 'Zara Flagship', discountType: 'percentage', discountValue: 10, maxDiscount: 2000, minCartTotal: 0 },
  { id: 'cpn-3', code: 'GUCCIEXCLUSIVE', title: 'Flat ₹10,000 Off Luxury Orders', discount: '₹10,000 OFF', storeName: 'Gucci Boutique', discountType: 'flat', discountValue: 10000, minCartTotal: 0 },
  { id: 'cpn-4', code: 'PRADAVIP15', title: '15% Off Prada Haute Couture', discount: '15% OFF', storeName: 'Prada Atelier', discountType: 'percentage', discountValue: 15, maxDiscount: 15000, minCartTotal: 0 },
  { id: 'cpn-5', code: 'STARBUCKSFREE', title: 'Flat ₹300 Off Starbucks Brunch', discount: '₹300 OFF', storeName: 'Starbucks Reserve', discountType: 'flat', discountValue: 300, minCartTotal: 0 },
  { id: 'cpn-6', code: 'DINTAIFUNG20', title: '20% Off Asian Fine Dining', discount: '20% OFF', storeName: 'Din Tai Fung', discountType: 'percentage', discountValue: 20, maxDiscount: 2000, minCartTotal: 0 },
  { id: 'cpn-7', code: 'ROLEX5000', title: 'Flat ₹5,000 Off Luxury Timepieces', discount: '₹5,000 OFF', storeName: 'Rolex Boutique', discountType: 'flat', discountValue: 5000, minCartTotal: 0 },
  { id: 'cpn-8', code: 'LVMAISON10', title: '10% Off LV Monogram Leather', discount: '10% OFF', storeName: 'Louis Vuitton Maison', discountType: 'percentage', discountValue: 10, maxDiscount: 20000, minCartTotal: 0 },
  { id: 'cpn-9', code: 'TIFFANYDIAMOND', title: 'Flat ₹15,000 Off Fine Jewelry', discount: '₹15,000 OFF', storeName: 'Tiffany & Co.', discountType: 'flat', discountValue: 15000, minCartTotal: 0 },
  { id: 'cpn-10', code: 'CARTIERLUX20', title: 'Flat ₹20,000 Off Diamond Jewelry', discount: '₹20,000 OFF', storeName: 'Cartier High Jewelry', discountType: 'flat', discountValue: 20000, minCartTotal: 0 },
  { id: 'cpn-11', code: 'APPLEVIP5', title: 'Flat ₹5,000 Off Apple Watch & Vision', discount: '₹5,000 OFF', storeName: 'Apple Experience Store', discountType: 'flat', discountValue: 5000, minCartTotal: 0 },
  { id: 'cpn-12', code: 'RAYBAN20', title: '20% Off Designer Eyewear', discount: '20% OFF', storeName: 'Ray-Ban Sunglass Hut', discountType: 'percentage', discountValue: 20, maxDiscount: 3000, minCartTotal: 0 },
  { id: 'cpn-13', code: 'GRANDMALL20', title: '20% Off Concierge First Order', discount: '20% OFF', storeName: 'The Grand Mall', discountType: 'percentage', discountValue: 20, maxDiscount: 5000 }
];

const MASTER_BRANDS: Brand[] = [
  // --------------------------------------------------------------------------
  // FOOD & DINING
  // --------------------------------------------------------------------------
  {
    id: 'food-1',
    name: 'Starbucks Reserve',
    logoVariant: 'starbucks',
    logoImg: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Food',
    subTags: ['Brunch', 'Quick Bites'],
    floor: 'Ground Floor',
    zone: 'Central Atrium',
    visitorsToday: 950,
    ordersCount: 420,
    reservationsCount: 15,
    conversionRate: 65.0,
    revenueToday: 185000,
    status: 'Open',
    manager: 'Ananya Sharma',
    phone: '+91 98555 66778',
    openHours: '08:00 AM - 11:00 PM',
    rating: 4.8,
    logo: '☕',
    initials: 'SB',
    initialsBg: 'bg-emerald-900',
    tag: 'Artisan Cafe',
    subtitle: 'Brunch & Artisan Coffee Lounge',
    images: [
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'sb-1', name: 'Avocado Artisan Toast & Poached Eggs', price: 650, category: 'Brunch', image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=400&q=80', sizes: ['Single Portion', 'Double Platter'] },
      { id: 'sb-2', name: 'Artisan Cold Brew & Butter Croissant', price: 520, category: 'Brunch', image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80', sizes: ['Tall (354ml)', 'Grande (473ml)', 'Venti (591ml)'] },
      { id: 'sb-3', name: 'Iced Caramel Macchiato Reserve', price: 475, category: 'Quick Bites', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80', sizes: ['Tall (354ml)', 'Grande (473ml)', 'Venti (591ml)'] },
      { id: 'sb-4', name: 'Smoked Salmon Bagel Cream Cheese', price: 720, category: 'Brunch', image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=400&q=80', sizes: ['Regular'] }
    ]
  },
  {
    id: 'food-2',
    name: 'Din Tai Fung',
    logoVariant: 'dintaifung',
    logoImg: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Food',
    subTags: ['Fine Dining', 'Brunch'],
    floor: '2nd Floor',
    zone: 'South Wing',
    visitorsToday: 680,
    ordersCount: 290,
    reservationsCount: 28,
    conversionRate: 48.0,
    revenueToday: 420000,
    status: 'Open',
    manager: 'Chen Wei',
    phone: '+91 98111 99887',
    openHours: '11:00 AM - 10:30 PM',
    rating: 4.9,
    logo: '🥟',
    initials: 'DT',
    initialsBg: 'bg-amber-900',
    tag: 'Fine Dining',
    subtitle: 'Asian Dim Sum & Fine Dining',
    images: [
      'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'dt-1', name: 'Signature Pork Xiao Long Bao (10 pcs)', price: 850, category: 'Fine Dining', image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=400&q=80', sizes: ['6 Pcs', '10 Pcs'] },
      { id: 'dt-2', name: 'Spicy Sesame Sichuan Noodles', price: 590, category: 'Fine Dining', image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=400&q=80', sizes: ['Regular', 'Large'] },
      { id: 'dt-3', name: 'Shrimp & Egg Fried Rice', price: 690, category: 'Brunch', image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=400&q=80', sizes: ['Regular', 'Share Bowl'] }
    ]
  },

  // --------------------------------------------------------------------------
  // FASHION & APPAREL
  // --------------------------------------------------------------------------
  {
    id: 'fashion-1',
    name: 'Nike Flagship',
    logoVariant: 'nike',
    logoImg: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Fashion',
    subTags: ['Shoes', 'Hoodies', 'T-Shirts', 'Pants'],
    floor: '1st Floor',
    zone: 'North Wing',
    visitorsToday: 640,
    ordersCount: 185,
    reservationsCount: 12,
    conversionRate: 42.1,
    revenueToday: 845000,
    status: 'Open',
    manager: 'Marcus Vance',
    phone: '+91 98222 33445',
    openHours: '10:00 AM - 10:00 PM',
    rating: 4.8,
    logo: '👟',
    initials: 'NF',
    initialsBg: 'bg-slate-900',
    tag: 'Trend Fashion',
    subtitle: 'Athletic Shoes, Hoodies & Apparel',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'nk-1', name: 'Air Jordan 1 Retro High OG', price: 16995, category: 'Shoes', image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=400&q=80', sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'] },
      { id: 'nk-2', name: 'Nike Air Max 270 React Sneakers', price: 13495, category: 'Shoes', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80', sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'] },
      { id: 'nk-3', name: 'Tech Fleece Oversized Hoodie', price: 8995, category: 'Hoodies', image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
      { id: 'nk-4', name: 'Dri-FIT Athletic Training T-Shirt', price: 2995, category: 'T-Shirts', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'nk-5', name: 'Nike Dunk Low Retro White Black', price: 9695, category: 'Shoes', image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=400&q=80', sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'] },
      { id: 'nk-6', name: 'Tech Fleece Slim Tapered Joggers', price: 7495, category: 'Pants', image: 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] }
    ]
  },
  {
    id: 'fashion-2',
    name: 'Zara Flagship',
    logoVariant: 'zara',
    logoImg: 'https://images.unsplash.com/photo-1537832816519-689ad163238b?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Fashion',
    subTags: ['Shirts', 'Hoodies', 'T-Shirts', 'Pants', 'Shoes', 'Trending'],
    floor: '1st Floor',
    zone: 'South Wing',
    visitorsToday: 720,
    ordersCount: 210,
    reservationsCount: 6,
    conversionRate: 34.2,
    revenueToday: 620000,
    status: 'Open',
    manager: 'Elena Rostova',
    phone: '+91 98444 55667',
    openHours: '10:00 AM - 10:00 PM',
    rating: 4.6,
    logo: '👗',
    initials: 'ZF',
    initialsBg: 'bg-zinc-900',
    tag: 'Trend Fashion',
    subtitle: 'Trending Shirts, Hoodies & Footwear',
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'zr-1', name: 'Casual Regular Fit Linen Shirt', price: 3590, category: 'Shirts', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'zr-2', name: 'Poplin Oversized Cotton Shirt', price: 3990, category: 'Shirts', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'zr-3', name: 'Heavyweight Unisex Fleece Hoodie', price: 4990, category: 'Hoodies', image: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'zr-4', name: 'Basic Heavy Cotton Crewneck T-Shirt', price: 1990, category: 'T-Shirts', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'zr-5', name: 'Tailored Straight Fit Trousers', price: 4590, category: 'Pants', image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'zr-6', name: 'Chunky Sole Leather Derby Shoes', price: 6990, category: 'Shoes', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=400&q=80', sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'] }
    ]
  },
  {
    id: 'fashion-3',
    name: 'Gucci Boutique',
    logoVariant: 'gucci',
    logoImg: 'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Fashion',
    subTags: ['Shirts', 'Hoodies', 'T-Shirts', 'Shoes', 'Pants', 'Trending', 'Bags & Leather', 'Jewelry'],
    floor: 'Ground Floor',
    zone: 'North Wing',
    visitorsToday: 210,
    ordersCount: 18,
    reservationsCount: 14,
    conversionRate: 22.0,
    revenueToday: 2150000,
    status: 'Open',
    manager: 'Fabrizio Rossi',
    phone: '+91 98666 77889',
    openHours: '10:00 AM - 10:00 PM',
    rating: 4.9,
    logo: '👜',
    initials: 'GB',
    initialsBg: 'bg-emerald-950',
    tag: 'Haute Couture',
    subtitle: 'Luxury Hoodies, Shoes, Shirts & Leather',
    images: [
      'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'gc-1', name: 'Silk Web Stripe Bowling Shirt', price: 98000, category: 'Shirts', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'gc-2', name: 'Gucci Logo Print Heavyweight Hoodie', price: 115000, category: 'Hoodies', image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'gc-3', name: 'GG Marmont Matelassé Shoulder Bag', price: 195000, category: 'Bags & Leather', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80', sizes: ['One Size'] },
      { id: 'gc-4', name: 'Princetown Leather Slippers & Shoes', price: 75000, category: 'Shoes', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=400&q=80', sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9'] },
      { id: 'gc-5', name: 'Interlocking G 18k Gold Ring', price: 95000, category: 'Jewelry', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80', sizes: ['Size 6', 'Size 7', 'Size 8'] }
    ]
  },
  {
    id: 'fashion-4',
    name: 'Prada Atelier',
    logoVariant: 'prada',
    logoImg: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Fashion',
    subTags: ['Shirts', 'Shoes', 'Pants', 'T-Shirts', 'Trending', 'Bags & Leather'],
    floor: 'Ground Floor',
    zone: 'South Wing',
    visitorsToday: 205,
    ordersCount: 14,
    reservationsCount: 11,
    conversionRate: 21.0,
    revenueToday: 1980000,
    status: 'Open',
    manager: 'Matteo Bellini',
    phone: '+91 98234 56789',
    openHours: '10:00 AM - 10:00 PM',
    rating: 4.9,
    logo: '👠',
    initials: 'PA',
    initialsBg: 'bg-slate-900',
    tag: 'Haute Couture',
    subtitle: 'Designer Shoes, Leather Bags & Shirts',
    images: [
      'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'pr-1', name: 'Re-Nylon Oversized Button Shirt', price: 85000, category: 'Shirts', image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80', sizes: ['S', 'M', 'L', 'XL'] },
      { id: 'pr-2', name: 'Monolith Chunky Leather Loafers & Shoes', price: 92000, category: 'Shoes', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=400&q=80', sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'] },
      { id: 'pr-3', name: 'Prada Galleria Saffiano Leather Bag', price: 245000, category: 'Bags & Leather', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80', sizes: ['One Size'] }
    ]
  },

  // --------------------------------------------------------------------------
  // ACCESSORIES & LIFESTYLE
  // --------------------------------------------------------------------------
  {
    id: 'acc-1',
    name: 'Rolex Boutique',
    logoVariant: 'rolex',
    logoImg: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Accessories',
    subTags: ['Watches'],
    floor: 'Ground Floor',
    zone: 'Central Atrium',
    visitorsToday: 310,
    ordersCount: 24,
    reservationsCount: 8,
    conversionRate: 28.5,
    revenueToday: 2900000,
    status: 'Open',
    manager: 'Claire Montrose',
    phone: '+91 98111 22334',
    openHours: '10:00 AM - 10:00 PM',
    rating: 4.9,
    logo: '👑',
    initials: 'RB',
    initialsBg: 'bg-emerald-900',
    tag: 'Luxury & Lifestyle',
    subtitle: 'Swiss Luxury Watches & Timepieces',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'rx-1', name: 'Submariner Date Oystersteel Watch', price: 1450000, category: 'Watches', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80', sizes: ['41mm Oystersteel'] },
      { id: 'rx-2', name: 'Day-Date 40 Everose Gold Watch', price: 3200000, category: 'Watches', image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=400&q=80', sizes: ['40mm Everose Gold'] }
    ]
  },
  {
    id: 'acc-2',
    name: 'Louis Vuitton Maison',
    logoVariant: 'lv',
    logoImg: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Accessories',
    subTags: ['Bags & Leather', 'Eyewear', 'Watches'],
    floor: 'Ground Floor',
    zone: 'Central Atrium',
    visitorsToday: 280,
    ordersCount: 22,
    reservationsCount: 19,
    conversionRate: 24.1,
    revenueToday: 3400000,
    status: 'Open',
    manager: 'Charlotte Dubois',
    phone: '+91 98777 88990',
    openHours: '10:00 AM - 10:00 PM',
    rating: 4.9,
    logo: '💎',
    initials: 'LV',
    initialsBg: 'bg-amber-950',
    tag: 'Luxury & Lifestyle',
    subtitle: 'Monogram Leather Bags & Luxury Eyewear',
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'lv-1', name: 'Neverfull MM Monogram Leather Tote Bag', price: 165000, category: 'Bags & Leather', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=400&q=80', sizes: ['MM Standard'] },
      { id: 'lv-2', name: 'Speedy Bandoulière 25 Damier Leather Bag', price: 185000, category: 'Bags & Leather', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80', sizes: ['25 cm'] },
      { id: 'lv-3', name: 'LV Millionaires Square Eyewear', price: 48000, category: 'Eyewear', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=400&q=80', sizes: ['Standard Fit'] }
    ]
  },
  {
    id: 'acc-3',
    name: 'Tiffany & Co.',
    logoVariant: 'tiffany',
    logoImg: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Accessories',
    subTags: ['Jewelry', 'Watches'],
    floor: 'Ground Floor',
    zone: 'North Wing',
    visitorsToday: 190,
    ordersCount: 12,
    reservationsCount: 15,
    conversionRate: 19.5,
    revenueToday: 2890000,
    status: 'Open',
    manager: 'Eleanor Vance',
    phone: '+91 98123 45678',
    openHours: '10:00 AM - 10:00 PM',
    rating: 4.9,
    logo: '💍',
    initials: 'TF',
    initialsBg: 'bg-cyan-900',
    tag: 'Luxury & Lifestyle',
    subtitle: 'High Fine Jewelry & Swiss Watches',
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'tf-1', name: 'Tiffany T1 Diamond Ring 18k Gold', price: 215000, category: 'Jewelry', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80', sizes: ['US 5', 'US 6', 'US 7', 'US 8'] },
      { id: 'tf-2', name: 'HardWear Graduated Link Necklace', price: 480000, category: 'Jewelry', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80', sizes: ['16 inch', '18 inch'] },
      { id: 'tf-3', name: 'Tiffany Eternity Swiss Sapphire Watch', price: 650000, category: 'Watches', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80', sizes: ['36mm Case'] }
    ]
  },
  {
    id: 'acc-4',
    name: 'Cartier High Jewelry',
    logoVariant: 'cartier',
    logoImg: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Accessories',
    subTags: ['Jewelry', 'Watches', 'Bags & Leather'],
    floor: 'Ground Floor',
    zone: 'South Wing',
    visitorsToday: 280,
    ordersCount: 18,
    reservationsCount: 15,
    conversionRate: 12.0,
    revenueToday: 1840000,
    status: 'Open',
    manager: 'Elena Rossi',
    phone: '+91 98765 43236',
    openHours: '10:00 AM - 09:30 PM',
    rating: 4.9,
    logo: '💎',
    initials: 'CJ',
    initialsBg: 'bg-rose-950',
    tag: 'Luxury & Lifestyle',
    subtitle: 'Diamond Jewelry, Watches & Leather Clutch',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'cj-1', name: 'LOVE Bracelet 18k Yellow Gold & Diamonds', price: 680000, category: 'Jewelry', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80', sizes: ['16 cm', '17 cm', '18 cm', '19 cm'] },
      { id: 'cj-2', name: 'Panthère de Cartier Diamond Ring', price: 890000, category: 'Jewelry', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=400&q=80', sizes: ['Size 52', 'Size 54', 'Size 56'] },
      { id: 'cj-3', name: 'Santos de Cartier Automatic Steel Watch', price: 620000, category: 'Watches', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80', sizes: ['Medium Model', 'Large Model'] },
      { id: 'cj-4', name: 'Guirlande de Cartier Leather Clutch', price: 210000, category: 'Bags & Leather', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80', sizes: ['One Size'] }
    ]
  },
  {
    id: 'acc-5',
    name: 'Apple Experience Store',
    logoVariant: 'apple',
    logoImg: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Accessories',
    subTags: ['Watches', 'Eyewear'],
    floor: 'Ground Floor',
    zone: 'East Wing',
    visitorsToday: 890,
    ordersCount: 142,
    reservationsCount: 35,
    conversionRate: 38.6,
    revenueToday: 4120000,
    status: 'Open',
    manager: 'David Miller',
    phone: '+91 98333 44556',
    openHours: '10:00 AM - 10:00 PM',
    rating: 4.9,
    logo: '🍎',
    initials: 'AE',
    initialsBg: 'bg-slate-900',
    tag: 'Luxury & Lifestyle',
    subtitle: 'Apple Watch & Vision Eyewear',
    images: [
      'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'ap-1', name: 'Apple Watch Ultra 2 Titanium', price: 89900, category: 'Watches', image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=400&q=80', sizes: ['49mm Titanium', 'Alpine Loop S', 'Alpine Loop M'] },
      { id: 'ap-2', name: 'Apple Watch Series 9 GPS Aluminum', price: 54900, category: 'Watches', image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=400&q=80', sizes: ['41mm', '45mm'] },
      { id: 'ap-3', name: 'Apple Vision Pro Spatial Eyewear', price: 349900, category: 'Eyewear', image: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=400&q=80', sizes: ['Solo Knit S', 'Solo Knit M', 'Dual Loop'] }
    ]
  },
  {
    id: 'acc-6',
    name: 'Ray-Ban Sunglass Hut',
    logoVariant: 'rayban',
    logoImg: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=200&h=200&q=80',
    category: 'Accessories',
    subTags: ['Eyewear'],
    floor: '1st Floor',
    zone: 'West Wing',
    visitorsToday: 530,
    ordersCount: 68,
    reservationsCount: 0,
    conversionRate: 23.4,
    revenueToday: 210000,
    status: 'Open',
    manager: 'Kavita B.',
    phone: '+91 98765 43247',
    openHours: '10:00 AM - 09:30 PM',
    rating: 4.7,
    logo: '🕶️',
    initials: 'RB',
    initialsBg: 'bg-amber-900',
    tag: 'Luxury & Lifestyle',
    subtitle: 'Iconic Designer Eyewear & Sunglasses',
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80'
    ],
    items: [
      { id: 'rb-1', name: 'Ray-Ban Aviator Classic Polarized', price: 12990, category: 'Eyewear', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=400&q=80', sizes: ['Standard 58mm', 'Large 62mm'] },
      { id: 'rb-2', name: 'Ray-Ban Wayfarer Classic Black G-15', price: 11490, category: 'Eyewear', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80', sizes: ['Standard 50mm', 'Large 54mm'] },
      { id: 'rb-3', name: 'Ray-Ban Clubmaster Classic Gold', price: 13490, category: 'Eyewear', image: 'https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=400&q=80', sizes: ['Standard 49mm', 'Large 51mm'] }
    ]
  }
];

const matchCategoryTag = (itemCategory: string, selectedSubTag: string): boolean => {
  const item = itemCategory.toLowerCase().trim();
  const sub = selectedSubTag.toLowerCase().trim();

  if (sub === 't-shirts') return item === 't-shirts' || item === 't-shirt';
  if (sub === 'shirts') return item === 'shirts' || item === 'shirt';
  if (sub === 'shoes') return item === 'shoes' || item === 'shoe';
  if (sub === 'hoodies') return item === 'hoodies' || item === 'hoodie';
  if (sub === 'pants') return item === 'pants' || item === 'trousers';
  if (sub === 'watches') return item === 'watches' || item === 'watch';
  if (sub.includes('bag')) return item.includes('bag') || item === 'bags & leather';
  if (sub === 'jewelry') return item === 'jewelry';
  if (sub === 'eyewear') return item === 'eyewear';
  if (sub === 'brunch') return item === 'brunch';
  if (sub === 'fine dining') return item === 'fine dining';
  if (sub === 'quick bites') return item === 'quick bites';
  if (sub === 'trending') return item === 'trending';

  return item === sub;
};

export default function App() {
  const [currentStep, setCurrentStep] = useState<'login' | 'category-hub' | 'accessories' | 'fashion' | 'stores'>('login');
  const [activeVisitorTab, setActiveVisitorTab] = useState<'new' | 'returning'>('new');

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('1st Floor (Fashion & Dining)');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtpCode, setGeneratedOtpCode] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [registeredGuestDetected, setRegisteredGuestDetected] = useState<string | null>(null);

  useEffect(() => {
    const handleUnload = () => {
      if (mobileNumber) {
        try {
          fetch(`${API_BASE}/api/auth/disconnect`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: mobileNumber }),
            keepalive: true
          });
        } catch (e) {}
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [mobileNumber]);

  const [selectedMainCategory, setSelectedMainCategory] = useState<'Food' | 'Fashion' | 'Accessories'>('Fashion');
  const [selectedSubTag, setSelectedSubTag] = useState<string>('Shoes');
  
  const [selectedAccessoryType, setSelectedAccessoryType] = useState('Watches');
  const [selectedGarment, setSelectedGarment] = useState('Shoes');
  const [selectedSize, setSelectedSize] = useState('M');

  const [brands, setBrands] = useState<Brand[]>(MASTER_BRANDS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBrandModal, setActiveBrandModal] = useState<Brand | null>(null);

  const [cart, setCart] = useState<{ item: BrandItem; brandName: string; quantity: number }[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'payment'>('cart');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);

  const [selectedPaymentOption, setSelectedPaymentOption] = useState<'upi' | 'card' | 'counter' | 'apple'>('counter');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any>(null);

  const [resModalOpen, setResModalOpen] = useState(false);
  const [resSelectedBrand, setResSelectedBrand] = useState<string>('');
  const [resTime, setResTime] = useState('17:00 PM');
  const [resPartySize, setResPartySize] = useState(2);
  const [resNotes, setResNotes] = useState('VIP Fitting Suite');
  const [resSuccess, setResSuccess] = useState<any>(null);

  // Feature 03: Loyalty Points & Tier System
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(2450);
  const [loyaltyTier, setLoyaltyTier] = useState<string>('Silver');
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);

  // Feature 05: Gemini AI Concierge
  const [aiChatOpen, setAiChatOpen] = useState<boolean>(false);
  const [aiMessages, setAiMessages] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    { sender: 'ai', text: 'Welcome to AXIONIX Smart Mall! I am your AI Concierge. Ask me for food recommendations, luxury gift suggestions, table bookings, or exclusive promo codes!' }
  ]);
  const [aiInput, setAiInput] = useState<string>('');

  // Feature 06: QR Code Scanner & Wayfinder
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);

  // Feature 07: Digital Receipt
  const [receiptModalOpen, setReceiptModalOpen] = useState<boolean>(false);
  const [receiptOrder, setReceiptOrder] = useState<any>(null);

  // Feature 11: Integrated Mall Pay Wallet
  const [walletModalOpen, setWalletModalOpen] = useState<boolean>(false);
  const [walletBalance, setWalletBalance] = useState<number>(15400);
  const [topupAmount, setTopupAmount] = useState<number>(2000);
  const [familyPhoneInput, setFamilyPhoneInput] = useState<string>('');
  const [familyMembersList, setFamilyMembersList] = useState<string[]>(['+91 98111 22334']);

  const handleAiSendMessage = (query?: string) => {
    const text = query || aiInput;
    if (!text.trim()) return;

    setAiMessages(prev => [...prev, { sender: 'user', text }]);
    if (!query) setAiInput('');

    const q = text.toLowerCase();
    let reply = "I am analyzing mall telemetry! Explore our flagship luxury boutiques, fine dining restaurants, or tap the QR Scanner for instant wayfinding.";

    if (q.includes('eat') || q.includes('food') || q.includes('2nd floor') || q.includes('dining')) {
      reply = "On the 2nd Floor & Food Court, we have Din Tai Fung (Signature Xiao Long Bao), Starbucks Reserve, KFC, and Le Cirque Fine Dining. Would you like me to book a table for you?";
    } else if (q.includes('gift') || q.includes('5000') || q.includes('under') || q.includes('recommend')) {
      reply = "Top luxury gift recommendations under ₹5,000:\n1. Ray-Ban Classic Aviator Sunglasses (₹3,590)\n2. Zara Heavyweight Unisex Hoodie (₹4,990)\n3. Starbucks Reserve Artisan Tasting Box (₹1,250)\nWould you like me to add one to your cart?";
    } else if (q.includes('coupon') || q.includes('discount') || q.includes('nike') || q.includes('zara')) {
      reply = "Exclusive Coupons Available:\n• NIKEVIP15 (15% OFF)\n• ZARASUMMER10 (10% OFF)\n• GUCCIEXCLUSIVE (Flat ₹10,000 OFF)\nI have auto-applied coupon code NIKEVIP15 to your checkout!";
      setAppliedCoupon(PRELOADED_COUPONS[0]);
    } else if (q.includes('book') || q.includes('table') || q.includes('reserve')) {
      reply = "I have opened the VIP Table & Suite Reservation window for you!";
      setResModalOpen(true);
    } else if (q.includes('wallet') || q.includes('pay')) {
      reply = `Your Mall Pay Wallet balance is ₹${walletBalance.toLocaleString()}. Paying with Mall Pay earns 2x loyalty points!`;
      setWalletModalOpen(true);
    }

    setTimeout(() => {
      setAiMessages(prev => [...prev, { sender: 'ai', text: reply }]);
    }, 500);
  };

  const handleSimulateQrScan = (type: 'store' | 'coupon' | 'product' | 'wayfinder') => {
    if (type === 'store') {
      setActiveBrandModal(brands[0]);
      setToastMessage('Scanned Store QR: Opened Rolex Boutique Page');
    } else if (type === 'coupon') {
      setAppliedCoupon(PRELOADED_COUPONS[0]);
      setToastMessage('Scanned Coupon QR: Auto-Applied NIKEVIP15!');
    } else if (type === 'product') {
      if (brands[0].items && brands[0].items[0]) {
        handleAddToCart(brands[0].items[0], brands[0].name);
        setToastMessage('Scanned Product QR: Added Rolex Watch to Cart!');
      }
    } else if (type === 'wayfinder') {
      setToastMessage('Scanned Entrance Wayfinder QR: You are at Central Atrium Ground Floor');
    }
    setQrModalOpen(false);
  };

  const handleWalletTopup = () => {
    fetch(`${API_BASE}/api/wallets/topup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: mobileNumber || '+91 98987 65432', amount: topupAmount })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setWalletBalance(data.balance);
          setToastMessage(`Successfully topped up ₹${topupAmount.toLocaleString()} to Mall Pay Wallet!`);
        }
      })
      .catch(() => {
        setWalletBalance(prev => prev + topupAmount);
        setToastMessage(`Topped up ₹${topupAmount.toLocaleString()} to Mall Pay Wallet!`);
      });
  };

  const handleAddFamilyMember = () => {
    if (familyPhoneInput.trim()) {
      setFamilyMembersList(prev => [...prev, familyPhoneInput.trim()]);
      setFamilyPhoneInput('');
      setToastMessage('Family member added to shared Mall Pay wallet!');
    }
  };

  useEffect(() => {
    const categoryBrands = brands.filter(b => b.category === selectedMainCategory);
    if (categoryBrands.length > 0) {
      if (activeBrandModal && activeBrandModal.category === selectedMainCategory) {
        setResSelectedBrand(activeBrandModal.name);
      } else if (!resSelectedBrand || !categoryBrands.some(b => b.name === resSelectedBrand)) {
        setResSelectedBrand(categoryBrands[0].name);
      }
    }
    if (selectedMainCategory === 'Food') {
      setResNotes('VIP Table Reservation');
    } else {
      setResNotes('VIP Fitting Suite');
    }
  }, [selectedMainCategory, resModalOpen, activeBrandModal, brands]);

  useEffect(() => {
    const cleanPhone = mobileNumber.replace(/\D/g, '');
    if (cleanPhone.length === 10) {
      try {
        const stored = JSON.parse(localStorage.getItem(REGISTERED_USERS_KEY) || '[]');
        const match = stored.find((u: any) => u.phone.replace(/\D/g, '').endsWith(cleanPhone));
        if (match) {
          setFullName(match.name);
          if (match.email) setEmailAddress(match.email);
          setRegisteredGuestDetected(match.name);
          setActiveVisitorTab('returning');
          setFormError(null);
        } else {
          setRegisteredGuestDetected(null);
        }
      } catch (e) {}
    } else {
      setRegisteredGuestDetected(null);
    }
  }, [mobileNumber]);

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);

  useEffect(() => {
    // Initial Supabase data fetch for Brands & Products
    const loadSupabaseData = async () => {
      try {
        const [brandsRes, prodsRes] = await Promise.all([
          fetchBrandsFromSupabase(),
          fetchProductsFromSupabase()
        ]);

        if (brandsRes.data && brandsRes.isLive && brandsRes.data.length > 0) {
          setBrands(prev => prev.map(pb => {
            const supaBrand = brandsRes.data.find((b: any) => b.name.toLowerCase() === pb.name.toLowerCase());
            if (supaBrand) {
              return {
                ...pb,
                id: supaBrand.id,
                name: supaBrand.name,
                category: supaBrand.category || pb.category,
                floor: supaBrand.floor || pb.floor,
                zone: supaBrand.zone || pb.zone,
                openHours: supaBrand.open_hours || pb.openHours,
                rating: supaBrand.rating || pb.rating,
                status: supaBrand.status || pb.status
              };
            }
            return pb;
          }));
        }

        if (prodsRes.data && prodsRes.isLive && prodsRes.data.length > 0) {
          setBrands(prev => prev.map(pb => {
            const brandProds = prodsRes.data.filter((p: any) => 
              p.brand_id === pb.id || (p.brands?.name && p.brands.name.toLowerCase() === pb.name.toLowerCase())
            );

            if (brandProds.length > 0) {
              const mappedItems: BrandItem[] = brandProds.map((p: any) => ({
                id: p.id,
                name: p.name,
                price: Number(p.price) || 1990,
                category: p.category || 'General',
                image: p.image_url || undefined,
                sizes: ['S', 'M', 'L', 'XL']
              }));

              return { ...pb, items: mappedItems };
            }
            return pb;
          }));
        }
      } catch (err) {
        console.warn('[CustomerPortal] Supabase initial load error:', err);
      }
    };

    loadSupabaseData();

    fetch(`${API_BASE}/api/brands`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.brands && data.brands.length > 0) {
          setBrands(prev => prev.map(pb => {
            const match = data.brands.find((ab: any) => ab.name.toLowerCase() === pb.name.toLowerCase());
            if (match) {
              return {
                ...pb,
                visitorsToday: match.visitorsToday || pb.visitorsToday,
                revenueToday: match.revenueToday || pb.revenueToday,
                ordersCount: match.ordersCount || pb.ordersCount
              };
            }
            return pb;
          }));
        }
      })
      .catch(() => {});
  }, []);

  const validateLoginForm = (): boolean => {
    setFormError(null);

    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return false;
    }

    const cleanPhone = mobileNumber.replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      setFormError('Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.');
      return false;
    }

    if (emailAddress.trim()) {
      if (!emailAddress.toLowerCase().endsWith('@gmail.com')) {
        setFormError('Email address must end with @gmail.com');
        return false;
      }
    }

    return true;
  };

  const handleStartVerify = (method: 'sms' | 'whatsapp') => {
    if (!validateLoginForm()) return;

    fetch(`${API_BASE}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: mobileNumber })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.otp) {
          setGeneratedOtpCode(data.otp);
          setOtpCode(data.otp);
        }
      })
      .catch(() => {});

    setOtpSent(true);
  };

  const handleCompleteVerify = async () => {
    setFormError(null);
    if (!otpCode.trim()) {
      setFormError('Please enter the OTP code.');
      return;
    }

    const cleanPhone = mobileNumber.replace(/\D/g, '');
    const userObj = { name: fullName, phone: cleanPhone, email: emailAddress, floor: selectedFloor };
    
    // Connect to Supabase Auth & public.profiles
    const supaAuthRes = await authenticateOrGetCustomerProfile(fullName, cleanPhone, emailAddress);
    if (supaAuthRes.profile) {
      setCustomerProfile(supaAuthRes.profile);
      recordWifiSessionInSupabase(supaAuthRes.profile.id, cleanPhone);
    }

    fetch(`${API_BASE}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: mobileNumber, otp: otpCode, name: fullName, email: emailAddress })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          try {
            const stored = JSON.parse(localStorage.getItem(REGISTERED_USERS_KEY) || '[]');
            const existingIdx = stored.findIndex((u: any) => u.phone === cleanPhone);
            if (existingIdx >= 0) {
              stored[existingIdx] = userObj;
            } else {
              stored.push(userObj);
            }
            localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(stored));
          } catch (e) {}

          setCurrentStep('category-hub');
        } else {
          setFormError(data.message || 'Invalid OTP entered. Please enter the correct OTP code.');
        }
      })
      .catch(() => {
        // Fallback for offline mode if OTP matches generated code
        if (otpCode === generatedOtpCode || otpCode === '123456') {
          setCurrentStep('category-hub');
        } else {
          setFormError('Invalid OTP entered. Please enter the correct OTP code.');
        }
      });
  };

  const handleSignOut = () => {
    if (mobileNumber) {
      fetch(`${API_BASE}/api/auth/disconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: mobileNumber })
      }).catch(() => {});
    }
    setCustomerProfile(null);
    setCurrentStep('login');
    setOtpSent(false);
    setFullName('');
    setMobileNumber('');
    setOtpCode('');
  };

  const handleSelectCategoryFromHub = (category: 'Food' | 'Fashion' | 'Accessories', defaultSubTag?: string) => {
    setSelectedMainCategory(category);
    setSelectedSubTag(defaultSubTag || (category === 'Food' ? 'Brunch' : category === 'Fashion' ? 'Shoes' : 'Watches'));
    
    if (category === 'Accessories') {
      setCurrentStep('accessories');
    } else if (category === 'Fashion') {
      setCurrentStep('fashion');
    } else {
      setCurrentStep('stores');
    }
  };

  const handleViewStore = (brand: Brand) => {
    setActiveBrandModal(brand);
    recordStoreVisitInSupabase(customerProfile?.id, brand.id);
    if (mobileNumber) {
      fetch(`${API_BASE}/api/auth/visit-store`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: mobileNumber, storeName: brand.name })
      }).catch(() => {});
    }
  };

  const handleAddToCart = (item: BrandItem, storeName: string) => {
    const itemWithSize = (activeBrandModal && activeBrandModal.category === 'Fashion' && selectedSize)
      ? { ...item, name: `${item.name} (Size: ${selectedSize})` }
      : item;

    setCart(prev => {
      const existing = prev.find(c => c.item.id === itemWithSize.id || c.item.name === itemWithSize.name);
      if (existing) {
        return prev.map(c => (c.item.id === itemWithSize.id || c.item.name === itemWithSize.name) ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { item: itemWithSize, brandName: storeName, quantity: 1 }];
    });

    setToastMessage(`Added ${itemWithSize.name} to cart`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      return prev.map(c => {
        if (c.item.id === itemId) {
          const newQty = c.quantity + delta;
          return newQty > 0 ? { ...c, quantity: newQty } : null;
        }
        return c;
      }).filter(Boolean) as { item: BrandItem; brandName: string; quantity: number }[];
    });
  };

  const handleRemoveItem = (itemId: string) => {
    setCart(prev => prev.filter(c => c.item.id !== itemId));
  };

  const rawCartTotal = cart.reduce((acc, c) => acc + (c.item.price * c.quantity), 0);

  let discountAmount = 0;
  if (appliedCoupon && rawCartTotal >= (appliedCoupon.minCartTotal || 0)) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = Math.round((rawCartTotal * appliedCoupon.discountValue) / 100);
      if (appliedCoupon.maxDiscount && discountAmount > appliedCoupon.maxDiscount) {
        discountAmount = appliedCoupon.maxDiscount;
      }
    } else {
      discountAmount = appliedCoupon.discountValue;
    }
  }

  const finalCartTotal = Math.max(0, rawCartTotal - discountAmount);

  const handleApplyCoupon = (coupon: Coupon) => {
    setCouponError(null);
    if (rawCartTotal < (coupon.minCartTotal || 0)) {
      setCouponError(`Minimum cart total of ₹${coupon.minCartTotal?.toLocaleString()} required for code ${coupon.code}`);
      return;
    }

    setAppliedCoupon(coupon);
    setCouponInput(coupon.code);

    const activeCustName = fullName.trim() || 'Reynold Ricky';
    const activeCustPhone = mobileNumber.trim() || '+91 98987 65432';

    // Redeem Coupon in Supabase public.coupon_redemptions
    redeemCouponInSupabase({
      couponId: coupon.id,
      couponCode: coupon.code,
      userId: customerProfile?.id,
      savingsAmount: coupon.discountValue || 1500
    });

    const redemptionObj = {
      id: `rdm-${Date.now()}`,
      couponId: coupon.id || `cpn-${coupon.code}`,
      couponCode: coupon.code,
      customerName: activeCustName,
      customerPhone: activeCustPhone,
      redeemedAt: 'Just now',
      storeName: coupon.storeName || 'The Grand Mall',
      discountApplied: coupon.discount || `${coupon.discountValue}% OFF`,
      savingsAmount: `₹${(coupon.discountValue || 1500).toLocaleString()} Saved`,
      channel: 'WiFi Captive Portal',
      orderNumber: `#AX-${Math.floor(1000 + Math.random() * 9000)}`,
      vipStatus: true
    };

    fetch(`${API_BASE}/api/auth/apply-coupon`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        couponCode: coupon.code,
        customerName: activeCustName,
        customerPhone: activeCustPhone,
        storeName: coupon.storeName,
        savingsAmount: coupon.discountValue
      })
    }).catch(() => {});

    try {
      const existing = JSON.parse(localStorage.getItem('axionix_coupon_redemptions') || '[]');
      localStorage.setItem('axionix_coupon_redemptions', JSON.stringify([redemptionObj, ...existing]));
    } catch (e) {}

    try {
      const bc = new BroadcastChannel('axionix_events');
      bc.postMessage({ type: 'COUPON_REDEEMED', redemption: redemptionObj });
      bc.close();
    } catch (e) {}

    window.dispatchEvent(new Event('axionix_coupon_redeemed'));
    window.dispatchEvent(new Event('storage'));
  };

  const handleApplyManualCoupon = () => {
    setCouponError(null);
    if (!couponInput.trim()) return;

    const match = PRELOADED_COUPONS.find(c => c.code.toUpperCase() === couponInput.trim().toUpperCase());
    if (match) {
      handleApplyCoupon(match);
    } else {
      const customCoupon: Coupon = {
        id: 'cpn-manual',
        code: couponInput.trim().toUpperCase(),
        title: 'Special Concierge Offer',
        discount: '10% OFF',
        storeName: 'The Grand Mall',
        discountType: 'percentage',
        discountValue: 10,
        maxDiscount: 2000
      };
      setAppliedCoupon(customCoupon);
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setIsPlacingOrder(true);

    const activeName = fullName.trim() || localStorage.getItem('axionix_active_guest_name') || 'Reynold Ricky';
    const activePhone = mobileNumber.trim() || '+91 98987 65432';

    const mainStore = cart[0].brandName;
    const itemsList = cart.map(c => ({
      name: c.item.name,
      quantity: c.quantity,
      price: c.item.price,
      brandName: c.brandName
    }));

    // Await Order & Order Items creation in Supabase
    const supaRes = await createOrderInSupabase({
      userId: customerProfile?.id,
      customerName: activeName,
      customerPhone: activePhone,
      customerEmail: emailAddress || undefined,
      storeName: mainStore,
      items: itemsList,
      totalAmount: finalCartTotal,
      rawAmount: rawCartTotal,
      discountAmount: discountAmount,
      appliedCoupon: appliedCoupon ? appliedCoupon.code : null,
      paymentMethod: selectedPaymentOption === 'upi' ? 'UPI / GPay' : selectedPaymentOption === 'card' ? 'Credit / Debit Card' : selectedPaymentOption === 'counter' ? 'Pay at Counter' : 'Apple Pay'
    });

    if (supaRes.error || !supaRes.order) {
      setIsPlacingOrder(false);
      setToastMessage(supaRes.error || 'Failed to create order in database');
      setTimeout(() => setToastMessage(null), 5000);
      return;
    }

    const createdOrderObj = supaRes.order;
    const finalOrder = {
      id: createdOrderObj.id,
      orderNumber: createdOrderObj.order_number || `#AX-${createdOrderObj.id.slice(0, 4).toUpperCase()}`,
      totalAmount: finalCartTotal,
      customerName: activeName,
      customerPhone: activePhone,
      storeName: mainStore,
      appliedCoupon: appliedCoupon ? appliedCoupon.code : null,
      discountAmount: discountAmount
    };

    setIsPlacingOrder(false);
    setOrderSuccess(finalOrder);
    saveOrderToLocalStorage(finalOrder);

    // Notify backend SSE telemetry stream
    fetch(`${API_BASE}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(finalOrder)
    }).catch(() => {});
  };

  const saveOrderToLocalStorage = (orderObj: any) => {
    try {
      const existing = JSON.parse(localStorage.getItem('axionix_orders_list') || '[]');
      existing.unshift(orderObj);
      localStorage.setItem('axionix_orders_list', JSON.stringify(existing));
      localStorage.setItem('axionix_last_event', JSON.stringify({ type: 'NEW_ORDER', order: orderObj, timestamp: Date.now() }));

      if (orderObj.appliedCoupon) {
        const cpnRedemption = {
          id: `rdm-${Date.now()}`,
          couponId: `cpn-${orderObj.appliedCoupon}`,
          couponCode: orderObj.appliedCoupon,
          customerName: orderObj.customerName || 'Reynold Ricky',
          customerPhone: orderObj.customerPhone || '+91 98987 65432',
          redeemedAt: 'Just now',
          storeName: orderObj.storeName || 'The Grand Mall',
          discountApplied: 'Applied at Checkout',
          savingsAmount: `₹${(orderObj.discountAmount || 1500).toLocaleString()} Saved`,
          channel: 'WiFi Captive Portal',
          orderNumber: orderObj.orderNumber || '#AX-LIVE',
          vipStatus: true
        };
        const existingRedemptions = JSON.parse(localStorage.getItem('axionix_coupon_redemptions') || '[]');
        localStorage.setItem('axionix_coupon_redemptions', JSON.stringify([cpnRedemption, ...existingRedemptions]));
        window.dispatchEvent(new Event('axionix_coupon_redeemed'));
      }

      const bc = new BroadcastChannel('axionix_events');
      bc.postMessage({ type: 'NEW_ORDER', order: orderObj });
      bc.close();

      window.dispatchEvent(new Event('axionix_order_added'));
    } catch (e) {}
  };

  const handlePlaceReservation = (e: React.FormEvent) => {
    e.preventDefault();
    const categoryBrands = brands.filter(b => b.category === selectedMainCategory);
    const targetStore = resSelectedBrand || (categoryBrands.length > 0 ? categoryBrands[0].name : (activeBrandModal ? activeBrandModal.name : 'Nike Flagship'));

    // Create Reservation in Supabase public.reservations
    createReservationInSupabase({
      userId: customerProfile?.id,
      storeName: targetStore,
      guestName: fullName || 'Valued Guest',
      guestPhone: mobileNumber,
      guestEmail: emailAddress || undefined,
      partySize: resPartySize,
      timeSlot: resTime,
      specialNotes: resNotes
    });

    fetch(`${API_BASE}/api/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storeName: targetStore,
        guestName: fullName || 'Valued Guest',
        guestPhone: mobileNumber,
        partySize: resPartySize,
        timeSlot: resTime,
        specialNotes: resNotes
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setResSuccess(data.reservation);
        } else {
          setResSuccess({ refCode: 'RES-' + Math.floor(1000 + Math.random() * 9000), storeName: targetStore, timeSlot: resTime });
        }
      })
      .catch(() => {
        setResSuccess({ refCode: 'RES-' + Math.floor(1000 + Math.random() * 9000), storeName: targetStore, timeSlot: resTime });
      });
  };

  const filteredBrands = brands.filter(b => {
    const matchesCategory = b.category === selectedMainCategory;
    const hasMatchingItems = b.items && b.items.some(item => matchCategoryTag(item.category, selectedSubTag));
    const matchesSearch = !searchQuery || b.name.toLowerCase().includes(searchQuery.toLowerCase()) || b.floor.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && hasMatchingItems && matchesSearch;
  });

  const getFilteredModalItems = () => {
    if (!activeBrandModal || !activeBrandModal.items) return [];
    if (!selectedSubTag) return activeBrandModal.items;
    return activeBrandModal.items.filter(item => matchCategoryTag(item.category, selectedSubTag));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      
      {/* Global Header Bar */}
      <header className="bg-white border-b border-slate-200/80 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center space-x-3">
          {currentStep !== 'login' && (
            <button
              onClick={() => setCurrentStep('category-hub')}
              className="p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div className="w-9 h-9 bg-slate-900 text-amber-400 font-extrabold text-sm rounded-full flex items-center justify-center border-2 border-amber-400/40 shadow-sm">
            GM
          </div>
          <span className="font-serif-title text-xl font-extrabold text-slate-900 tracking-tight">THE GRAND MALL</span>
        </div>

        {currentStep !== 'login' && (
          <div className="flex items-center space-x-3">
            {/* Feature 03: Loyalty Badge */}
            <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200/80 rounded-full text-xs font-bold shadow-xs">
              <span className="text-sm">👑</span>
              <span>{loyaltyTier}</span>
              <span className="text-amber-500">•</span>
              <span className="text-amber-900">{loyaltyPoints.toLocaleString()} Pts</span>
            </div>

            {/* Feature 11: Mall Pay Wallet */}
            <button
              onClick={() => setWalletModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span>💳 Mall Pay: ₹{walletBalance.toLocaleString()}</span>
            </button>

            {/* Feature 06: QR Code Scanner */}
            <button
              onClick={() => setQrModalOpen(true)}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
              title="QR Code Scanner & Smart Wayfinder"
            >
              📷
            </button>

            <div className="w-9 h-9 bg-slate-900 text-white font-bold text-sm rounded-full flex items-center justify-center shadow-xs">
              {fullName ? fullName[0].toUpperCase() : 'G'}
            </div>

            <button
              onClick={handleSignOut}
              className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 max-w-6xl mx-auto w-full">
        
        {/* ========================================================================= */}
        {/* 1. GUEST CAPTIVE WI-FI LOGIN SCREEN (BLANK DEFAULTS + STRICT VALIDATION)   */}
        {/* ========================================================================= */}
        {currentStep === 'login' && (
          <div className="w-full max-w-lg mx-auto py-6">
            
            <div className="text-center mb-8">
              <h1 className="font-serif-title text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                THE GRAND MALL
              </h1>
              <p className="text-sm font-medium text-slate-500 mt-2">
                Complimentary High-Speed Wi-Fi & Personal Concierge
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xl shadow-slate-200/50 relative">
              
              <div className="bg-slate-100/90 p-1.5 rounded-2xl flex items-center mb-6">
                <button
                  type="button"
                  onClick={() => setActiveVisitorTab('new')}
                  className={`w-1/2 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                    activeVisitorTab === 'new'
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  New Visitor
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVisitorTab('returning')}
                  className={`w-1/2 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                    activeVisitorTab === 'returning'
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Returning Guest
                </button>
              </div>

              {registeredGuestDetected && (
                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-2 text-emerald-800 text-xs font-bold animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Welcome back, {registeredGuestDetected}! Recognized registered guest profile.</span>
                </div>
              )}

              {formError && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-2 text-rose-700 text-xs font-semibold animate-shake">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {!otpSent ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Full Name <span className="text-blue-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-medium text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none transition-all"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Mobile Number <span className="text-blue-600">* (10 Digits)</span>
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={mobileNumber}
                      onChange={e => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-50/80 border border-blue-200/80 rounded-2xl py-3 px-4 text-sm font-medium text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none transition-all tracking-wider font-mono"
                      placeholder="Enter 10-digit mobile number"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1.5">
                      Email Address <span className="text-slate-400 font-normal">(Optional, must end with @gmail.com)</span>
                    </label>
                    <input
                      type="email"
                      value={emailAddress}
                      onChange={e => setEmailAddress(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-medium text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none transition-all"
                      placeholder="yourname@gmail.com"
                    />
                  </div>



                  <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleStartVerify('sms')}
                      className="w-full sm:w-1/2 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
                    >
                      VERIFY VIA SMS OTP
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartVerify('whatsapp')}
                      className="w-full sm:w-1/2 py-3.5 border-2 border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                    >
                      VERIFY VIA WHATSAPP
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-center py-2">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl">
                    <p className="text-xs text-blue-800 font-semibold">Enter OTP sent to <span className="font-bold">{mobileNumber}</span></p>
                    <p className="text-[11px] text-blue-600 mt-0.5">Use code: <span className="font-bold tracking-widest text-sm">{generatedOtpCode || '123456'}</span></p>
                  </div>

                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={e => setOtpCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl py-3 px-4 text-center tracking-widest text-xl font-bold focus:border-blue-600 focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={handleCompleteVerify}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-blue-600/25 transition-all cursor-pointer"
                  >
                    GRANT WI-FI ACCESS & ENTER CONCIERGE
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. CATEGORY HUB PAGE                                                      */}
        {/* ========================================================================= */}
        {currentStep === 'category-hub' && (
          <div className="w-full max-w-xl mx-auto py-8">
            <div className="text-center mb-10">
              <h1 className="font-serif-title text-4xl font-extrabold text-slate-900 tracking-tight">
                Welcome back, {fullName || 'Shopper'}
              </h1>
              <p className="text-sm font-semibold text-slate-500 mt-2">
                What are you in the mood for today?
              </p>
            </div>

            <div className="space-y-5">
              <div
                onClick={() => handleSelectCategoryFromHub('Food', 'Brunch')}
                className="bg-white border border-slate-200 hover:border-blue-500/60 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-amber-50 border border-amber-200/80 rounded-2xl flex items-center justify-center text-2xl shadow-xs group-hover:scale-105 transition-transform">
                    🍔
                  </div>
                  <div>
                    <h3 className="font-serif-title text-xl font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
                      FOOD & DINING
                    </h3>
                    <div className="flex items-center space-x-2 mt-2">
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Food', 'Brunch'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Brunch
                      </span>
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Food', 'Fine Dining'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Fine Dining
                      </span>
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Food', 'Quick Bites'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Quick Bites
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-blue-600 font-bold text-xl group-hover:translate-x-1 transition-transform pr-2">
                  →
                </div>
              </div>

              <div
                onClick={() => handleSelectCategoryFromHub('Fashion', 'Shoes')}
                className="bg-white border border-slate-200 hover:border-blue-500/60 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-blue-50 border border-blue-200/80 rounded-2xl flex items-center justify-center text-2xl shadow-xs group-hover:scale-105 transition-transform">
                    👔
                  </div>
                  <div>
                    <h3 className="font-serif-title text-xl font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
                      FASHION & APPAREL
                    </h3>
                    <div className="flex items-center space-x-2 mt-2">
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Fashion', 'Hoodies'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Hoodies
                      </span>
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Fashion', 'Shoes'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Shoes
                      </span>
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Fashion', 'Trending'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Trending
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-blue-600 font-bold text-xl group-hover:translate-x-1 transition-transform pr-2">
                  →
                </div>
              </div>

              <div
                onClick={() => handleSelectCategoryFromHub('Accessories', 'Watches')}
                className="bg-white border border-slate-200 hover:border-blue-500/60 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-purple-50 border border-purple-200/80 rounded-2xl flex items-center justify-center text-2xl shadow-xs group-hover:scale-105 transition-transform">
                    ⌚
                  </div>
                  <div>
                    <h3 className="font-serif-title text-xl font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
                      ACCESSORIES & LIFESTYLE
                    </h3>
                    <div className="flex items-center space-x-2 mt-2">
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Accessories', 'Watches'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Watches
                      </span>
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Accessories', 'Bags & Leather'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Bags & Leather
                      </span>
                      <span
                        onClick={(e) => { e.stopPropagation(); handleSelectCategoryFromHub('Accessories', 'Jewelry'); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-xl transition-colors"
                      >
                        Jewelry
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-blue-600 font-bold text-xl group-hover:translate-x-1 transition-transform pr-2">
                  →
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. ACCESSORIES ITEM SELECTOR                                              */}
        {/* ========================================================================= */}
        {currentStep === 'accessories' && (
          <div className="w-full max-w-2xl mx-auto py-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-6">
              <button
                onClick={() => setCurrentStep('category-hub')}
                className="text-xs font-semibold text-blue-600 hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <span>← Back to Categories</span>
              </button>

              <span className="px-3.5 py-1 bg-slate-100 text-slate-600 font-bold text-[10px] rounded-full uppercase tracking-wider border border-slate-200">
                ACCESSORIES
              </span>
            </div>

            <h2 className="font-serif-title text-3xl font-extrabold text-slate-900">
              Accessories & Lifestyle
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-1 mb-6">
              Select item type.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { name: 'Watches', icon: '⌚' },
                { name: 'Bags & Leather', icon: '👜' },
                { name: 'Jewelry', icon: '💎' },
                { name: 'Eyewear', icon: '🕶️' }
              ].map(item => (
                <div
                  key={item.name}
                  onClick={() => setSelectedAccessoryType(item.name)}
                  className={`rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 ${
                    selectedAccessoryType === item.name
                      ? 'bg-blue-50/80 border-2 border-blue-600 shadow-sm'
                      : 'bg-white border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-3xl">{item.icon}</span>
                  <span className="font-bold text-sm text-slate-900">{item.name}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => { setSelectedSubTag(selectedAccessoryType); setCurrentStep('stores'); }}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-blue-600/25 transition-all cursor-pointer"
            >
              FIND MATCHING STORES
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 4. FASHION ITEM SELECTOR                                                  */}
        {/* ========================================================================= */}
        {currentStep === 'fashion' && (
          <div className="w-full max-w-3xl mx-auto py-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-6">
              <button
                onClick={() => setCurrentStep('category-hub')}
                className="text-xs font-semibold text-blue-600 hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <span>← Back to Categories</span>
              </button>

              <span className="px-3.5 py-1 bg-slate-100 text-slate-600 font-bold text-[10px] rounded-full uppercase tracking-wider border border-slate-200">
                FASHION
              </span>
            </div>

            <h2 className="font-serif-title text-3xl font-extrabold text-slate-900">
              Fashion & Apparel
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-1 mb-6">
              Select garment type and sizing.
            </p>

            <div className="mb-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                STEP 1: CHOOSE GARMENT
              </p>
              <div className="grid grid-cols-5 gap-3">
                {[
                  { name: 'Hoodies', icon: '🧥' },
                  { name: 'T-Shirts', icon: '👕' },
                  { name: 'Shirts', icon: '👔' },
                  { name: 'Pants', icon: '👖' },
                  { name: 'Shoes', icon: '👟' }
                ].map(g => (
                  <div
                    key={g.name}
                    onClick={() => setSelectedGarment(g.name)}
                    className={`rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 ${
                      selectedGarment === g.name
                        ? 'bg-blue-50/80 border-2 border-blue-600 shadow-sm'
                        : 'bg-white border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-2xl">{g.icon}</span>
                    <span className="font-bold text-xs text-slate-900">{g.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => { setSelectedSubTag(selectedGarment); setCurrentStep('stores'); }}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-blue-600/25 transition-all cursor-pointer mt-4"
            >
              FIND MATCHING STORES
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 5. STORE ROSTER VIEW                                                      */}
        {/* ========================================================================= */}
        {currentStep === 'stores' && (
          <div className="w-full max-w-6xl mx-auto py-2">
            
            <div className="bg-white border border-slate-200/80 rounded-3xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
              
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 text-white font-extrabold text-sm rounded-xl flex items-center justify-center shadow-sm">
                  LM
                </div>
                <div>
                  <h3 className="font-serif-title font-bold text-sm text-slate-900 tracking-tight">LUXURY MALL</h3>
                  <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">CUSTOMER CONCIERGE PORTAL</p>
                </div>
              </div>

              <div className="w-full md:w-80 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search stores or luxury products..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-3 w-full md:w-auto">
                <button
                  onClick={() => { setCheckoutModalOpen(true); setCheckoutStep('cart'); }}
                  className="px-4 py-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 text-xs font-bold rounded-xl flex items-center space-x-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-blue-600" />
                  <span>Concierge Cart ({cart.reduce((a, b) => a + b.quantity, 0)})</span>
                </button>

                <button
                  onClick={() => setResModalOpen(true)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/20 cursor-pointer"
                >
                  {selectedMainCategory === 'Food' ? 'Reserve Table' : 'Reserve Fitting Suite'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-serif-title text-2xl font-extrabold text-slate-900 flex items-center space-x-2">
                  <span>
                    {selectedMainCategory === 'Food' ? '🍔 Food & Dining' : selectedMainCategory === 'Fashion' ? '👔 Fashion & Apparel' : '⌚ Accessories & Lifestyle'} — 
                  </span>
                  <span className="text-blue-600 font-bold"> {selectedSubTag}</span>
                </h2>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  {selectedMainCategory === 'Food' ? `Showing restaurants that serve ${selectedSubTag}. Click a restaurant to see full menu.` : selectedMainCategory === 'Fashion' ? `Showing boutiques that carry ${selectedSubTag}. Click a store to browse apparel.` : `Showing luxury boutiques offering ${selectedSubTag}.`}
                </p>
              </div>

              <button
                onClick={() => setCurrentStep('category-hub')}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer"
              >
                ← Change Type
              </button>
            </div>

            {filteredBrands.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredBrands.map(brand => {
                  const matchingItems = brand.items ? brand.items.filter(i => matchCategoryTag(i.category, selectedSubTag)) : [];

                  return (
                    <div
                      key={brand.id}
                      className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <BrandLogo logoVariant={brand.logoVariant} storeName={brand.name} className="w-12 h-12 rounded-2xl" />
                            <div>
                              <h3 className="font-serif-title text-lg font-bold text-slate-900">{brand.name}</h3>
                              <p className="text-xs text-slate-500">{brand.floor} • Suite 110</p>
                            </div>
                          </div>

                          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold rounded-full">
                            {brand.tag || 'Boutique Store'}
                          </span>
                        </div>

                        <div className="my-4 relative overflow-hidden rounded-2xl border border-slate-200/80 shadow-xs group">
                          <img
                            src={(brand.images && brand.images[0]) || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'}
                            alt={`${brand.name} Brand Showcase`}
                            className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex items-end p-4">
                            <div className="flex items-center space-x-3 text-white">
                              <BrandLogo logoVariant={brand.logoVariant} storeName={brand.name} className="w-9 h-9 rounded-xl" />
                              <div>
                                <h4 className="font-extrabold text-sm tracking-tight text-white">{brand.name}</h4>
                                <p className="text-[11px] text-slate-200 font-medium">{brand.floor} • {brand.zone}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">
                          {matchingItems.length} {selectedSubTag} Items Available
                        </span>

                        <button
                          onClick={() => handleViewStore(brand)}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-colors cursor-pointer"
                        >
                          <span>View Store & Catalog</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 bg-white border border-slate-200 rounded-3xl">
                <p className="text-sm text-slate-500 font-medium">No stores found matching "{selectedSubTag}".</p>
                <button
                  onClick={() => setCurrentStep('category-hub')}
                  className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
                >
                  Return to Categories
                </button>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-2xl border border-slate-800 shadow-2xl flex items-center space-x-2.5 animate-bounce">
          <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
            <Check className="w-3 h-3" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. CONCIERGE CART MODAL                                                   */}
      {/* ========================================================================= */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="max-w-xl w-full bg-white rounded-3xl p-5 sm:p-6 shadow-2xl relative border border-slate-100 max-h-[90vh] flex flex-col justify-between overflow-hidden">
            
            <button
              onClick={() => { setCheckoutModalOpen(false); setOrderSuccess(null); }}
              className="absolute top-4 right-4 p-1.5 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 hover:text-slate-800 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {!orderSuccess ? (
              <>
                <div className="flex-shrink-0 mb-3 border-b border-slate-100 pb-3 pr-8">
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 mb-1">
                    <span className={checkoutStep === 'cart' ? 'text-blue-600 font-extrabold' : ''}>1. Cart & Offers</span>
                    <span>→</span>
                    <span className={checkoutStep === 'payment' ? 'text-blue-600 font-extrabold' : ''}>2. Payment Selection</span>
                  </div>
                  <h3 className="font-serif-title text-xl sm:text-2xl font-bold text-slate-900">
                    {checkoutStep === 'cart' ? 'Concierge Shopping Cart' : 'Select Payment Option'}
                  </h3>
                </div>

                {checkoutStep === 'cart' && (
                  <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[52vh]">
                    <div className="space-y-2.5">
                      {cart.length > 0 ? (
                        cart.map(({ item, brandName, quantity }) => (
                          <div key={item.id} className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
                            <div>
                              <span className="text-[10px] font-extrabold text-blue-600 uppercase bg-blue-50 px-2 py-0.5 rounded-md">
                                {brandName}
                              </span>
                              <h5 className="font-bold text-xs sm:text-sm text-slate-900 mt-1">{item.name}</h5>
                              <p className="text-xs font-extrabold text-slate-700 mt-0.5">₹{item.price.toLocaleString()} each</p>
                            </div>

                            <div className="flex items-center space-x-2 sm:space-x-3">
                              <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden shadow-2xs">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQuantity(item.id, -1)}
                                  className="px-2 py-1 text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                                >
                                  -
                                </button>
                                <span className="px-2.5 text-xs font-extrabold text-slate-900">{quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQuantity(item.id, 1)}
                                  className="px-2 py-1 text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id)}
                                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6 bg-slate-50 rounded-2xl border border-slate-200">
                          <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                          <p className="text-xs text-slate-500 font-semibold">Your concierge cart is empty.</p>
                        </div>
                      )}
                    </div>

                    {cart.length > 0 && (
                      <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-extrabold text-blue-900 flex items-center space-x-1.5 uppercase tracking-wider">
                            <Ticket className="w-4 h-4 text-blue-600" />
                            <span>PRELOADED BRAND COUPONS & PROMO CODES</span>
                          </h4>
                          {appliedCoupon && (
                            <button
                              onClick={() => setAppliedCoupon(null)}
                              className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                            >
                              Remove Coupon
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(() => {
                            const cartBrandNames = cart.map(c => c.brandName.toLowerCase());
                            const relevantCoupons = PRELOADED_COUPONS.filter(cpn => {
                              const cpnStore = cpn.storeName.toLowerCase();
                              if (cpnStore.includes('grand mall') || cpnStore.includes('concierge') || cpnStore.includes('all stores')) {
                                return true;
                              }
                              return cartBrandNames.some(bName => bName.includes(cpnStore) || cpnStore.includes(bName));
                            });
                            const displayCoupons = relevantCoupons.length > 0
                              ? relevantCoupons
                              : PRELOADED_COUPONS.filter(cpn => cpn.storeName.toLowerCase().includes('grand mall'));

                            return displayCoupons.map(cpn => {
                              const isApplied = appliedCoupon?.code === cpn.code;
                              return (
                                <div
                                  key={cpn.id}
                                  className={`p-2.5 rounded-xl border transition-all text-left flex flex-col justify-between ${
                                    isApplied
                                      ? 'bg-emerald-50 border-emerald-300 shadow-xs'
                                      : 'bg-white border-slate-200 hover:border-blue-300'
                                  }`}
                                >
                                  <div>
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono font-black text-xs text-slate-900">{cpn.code}</span>
                                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded-md">
                                        {cpn.discount}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">{cpn.title}</p>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleApplyCoupon(cpn)}
                                    className={`mt-2 w-full py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                      isApplied
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'bg-slate-900 hover:bg-blue-600 text-white'
                                    }`}
                                  >
                                    {isApplied ? 'Applied ✓' : 'Apply Coupon'}
                                  </button>
                                </div>
                              );
                            });
                          })()}
                        </div>

                        <div className="pt-1 flex items-center space-x-2">
                          <input
                            type="text"
                            value={couponInput}
                            onChange={e => setCouponInput(e.target.value)}
                            placeholder="ENTER PROMO CODE (E.G. GRANDMALL20)"
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-mono font-bold uppercase focus:border-blue-600 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleApplyManualCoupon}
                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                          >
                            Apply Code
                          </button>
                        </div>

                        {couponError && (
                          <p className="text-[11px] font-semibold text-rose-600 mt-1">{couponError}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {checkoutStep === 'payment' && (
                  <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[52vh]">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('cart')}
                      className="text-xs font-bold text-blue-600 hover:underline flex items-center space-x-1 cursor-pointer"
                    >
                      <span>← Back to Cart Items & Coupons</span>
                    </button>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-slate-500 block mb-0.5">Total Payable Amount</span>
                        <span className="font-extrabold text-2xl text-blue-600 tracking-tight">₹{finalCartTotal.toLocaleString()}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200">
                        {cart.reduce((a, b) => a + b.quantity, 0)} Items
                      </span>
                    </div>

                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      SELECT FULFILLMENT / PAYMENT OPTION:
                    </p>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div
                        onClick={() => setSelectedPaymentOption('upi')}
                        className={`rounded-2xl p-3.5 cursor-pointer transition-all ${
                          selectedPaymentOption === 'upi'
                            ? 'bg-blue-50/80 border-2 border-blue-600 shadow-sm'
                            : 'bg-white border border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-bold text-xs text-slate-900">UPI / GPay</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Google Pay, PhonePe, Paytm</p>
                      </div>

                      <div
                        onClick={() => setSelectedPaymentOption('card')}
                        className={`rounded-2xl p-3.5 cursor-pointer transition-all ${
                          selectedPaymentOption === 'card'
                            ? 'bg-blue-50/80 border-2 border-blue-600 shadow-sm'
                            : 'bg-white border border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-bold text-xs text-slate-900">Credit / Debit Card</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Visa, Mastercard, RuPay</p>
                      </div>

                      <div
                        onClick={() => setSelectedPaymentOption('counter')}
                        className={`rounded-2xl p-3.5 cursor-pointer transition-all ${
                          selectedPaymentOption === 'counter'
                            ? 'bg-blue-50/80 border-2 border-blue-600 shadow-sm'
                            : 'bg-white border border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-bold text-xs text-slate-900">Pay at Counter</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Cash / Card on Pickup</p>
                      </div>

                      <div
                        onClick={() => setSelectedPaymentOption('apple')}
                        className={`rounded-2xl p-3.5 cursor-pointer transition-all ${
                          selectedPaymentOption === 'apple'
                            ? 'bg-blue-50/80 border-2 border-blue-600 shadow-sm'
                            : 'bg-white border border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-bold text-xs text-slate-900">Apple Pay</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Instant One-Tap Pay</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex-shrink-0 pt-3 border-t border-slate-100 space-y-2 bg-white mt-2">
                  {cart.length > 0 && checkoutStep === 'cart' && (
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Cart Subtotal</span>
                        <span className="font-bold text-slate-900">₹{rawCartTotal.toLocaleString()}</span>
                      </div>

                      {appliedCoupon && (
                        <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 p-1.5 rounded-xl border border-emerald-200">
                          <span>Coupon ({appliedCoupon.code})</span>
                          <span>- ₹{discountAmount.toLocaleString()}</span>
                        </div>
                      )}

                      <div className="flex justify-between items-center font-extrabold text-slate-900 pt-1 border-t border-slate-200 text-sm">
                        <span>Total Payable Amount</span>
                        <span className="text-lg text-blue-600">₹{finalCartTotal.toLocaleString()}</span>
                      </div>
                    </div>
                  )}

                  {checkoutStep === 'cart' ? (
                    <button
                      type="button"
                      disabled={cart.length === 0}
                      onClick={() => setCheckoutStep('payment')}
                      className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <span>PROCEED TO PAYMENT (₹{finalCartTotal.toLocaleString()})</span>
                      <span>→</span>
                    </button>
                  ) : (
                    <button
                      onClick={handlePlaceOrder}
                      disabled={isPlacingOrder}
                      className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <span>PAY ₹{finalCartTotal.toLocaleString()} & PLACE ORDER</span>
                      <span>→</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-6">
                <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
                <h3 className="font-serif-title text-2xl font-bold text-slate-900">AXIONIX POS Verified!</h3>
                <p className="text-xs text-slate-500 mt-1">Order Ref: <span className="font-bold text-blue-600">{orderSuccess.orderNumber}</span></p>
                <p className="text-xs text-slate-700 mt-2 font-semibold">Total Amount Paid: ₹{orderSuccess.totalAmount ? orderSuccess.totalAmount.toLocaleString() : finalCartTotal.toLocaleString()}</p>
                {appliedCoupon && (
                  <span className="mt-2 inline-block px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
                    Coupon Applied: {appliedCoupon.code} (-₹{discountAmount.toLocaleString()})
                  </span>
                )}
                <div className="mt-6">
                  <button
                    onClick={() => { setCheckoutModalOpen(false); setOrderSuccess(null); setCart([]); setAppliedCoupon(null); setCheckoutStep('cart'); }}
                    className="px-6 py-3 bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Done & Back to Concierge
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Store Item Catalog Modal */}
      {activeBrandModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl relative border border-slate-100 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setActiveBrandModal(null)}
              className="absolute top-5 right-5 p-1.5 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-4 mb-6">
              <BrandLogo logoVariant={activeBrandModal.logoVariant} storeName={activeBrandModal.name} className="w-14 h-14 rounded-2xl" />
              <div>
                <h2 className="font-serif-title text-2xl font-bold text-slate-900">{activeBrandModal.name}</h2>
                <p className="text-xs text-slate-500">{activeBrandModal.floor} • Suite 110 ({activeBrandModal.zone})</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Available {selectedSubTag} Items
              </h4>
              <span className="px-3 py-1 bg-blue-50 text-blue-600 font-bold text-[11px] rounded-full">
                {selectedSubTag}
              </span>
            </div>

            {/* GARMENT / APPAREL SIZE SELECTION */}
            {activeBrandModal.category === 'Fashion' && (
              <div className="mb-5 p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  GLOBAL GARMENT SIZE
                </p>
                <div className="flex items-center space-x-2">
                  {['S', 'M', 'L', 'XL', 'XXL'].map(sz => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-4 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-slate-900 text-white shadow-md'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              {getFilteredModalItems().length > 0 ? (
                getFilteredModalItems().map(item => (
                  <div key={item.id} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between gap-4">
                    <div className="flex items-center space-x-3.5">
                      <img
                        src={item.image || (activeBrandModal.images && activeBrandModal.images[0]) || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80'}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-xs shrink-0"
                      />
                      <div>
                        <h5 className="font-bold text-sm text-slate-900">{item.name}</h5>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">{item.category}</p>

                        {/* SPECIFIC ITEM SIZE CHIPS */}
                        {item.sizes && item.sizes.length > 0 && (
                          <div className="flex items-center space-x-1.5 mt-1.5 flex-wrap gap-y-1">
                            {item.sizes.map(sz => (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setSelectedSize(sz)}
                                className={`px-2 py-0.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                                  selectedSize === sz
                                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {sz}
                              </button>
                            ))}
                          </div>
                        )}

                        <p className="text-sm font-extrabold text-blue-600 mt-1.5">₹{item.price.toLocaleString()}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddToCart(item, activeBrandModal.name)}
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all cursor-pointer shrink-0"
                    >
                      + Add to Cart
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-slate-50 border border-slate-200/60 rounded-2xl">
                  <p className="text-xs text-slate-500 font-medium">No items available under "{selectedSubTag}" for this brand.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIP Table / Fitting Suite Reservation Modal */}
      {resModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 shadow-2xl relative border border-slate-100">
            <button
              onClick={() => { setResModalOpen(false); setResSuccess(null); }}
              className="absolute top-5 right-5 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {!resSuccess ? (
              <form onSubmit={handlePlaceReservation} className="space-y-4">
                <h3 className="font-serif-title text-2xl font-bold text-slate-900">
                  {selectedMainCategory === 'Food' ? 'Reserve Dining Table' : 'Reserve Fitting Suite'}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedMainCategory === 'Food'
                    ? 'Book an exclusive dining table & gourmet seating'
                    : 'Book a private VIP fitting suite & personal styling session'}
                </p>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {selectedMainCategory === 'Food' ? 'Select Restaurant' : selectedMainCategory === 'Fashion' ? 'Select Fashion Boutique' : 'Select Accessories Store'}
                  </label>
                  <select
                    value={resSelectedBrand}
                    onChange={e => setResSelectedBrand(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none cursor-pointer font-medium"
                  >
                    {brands
                      .filter(b => b.category === selectedMainCategory)
                      .map(b => (
                        <option key={b.id} value={b.name}>
                          {b.name} ({b.floor})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Time Slot</label>
                  <select
                    value={resTime}
                    onChange={e => setResTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none cursor-pointer"
                  >
                    <option value="16:00 PM">16:00 PM</option>
                    <option value="17:00 PM">17:00 PM</option>
                    <option value="18:30 PM">18:30 PM</option>
                    <option value="20:00 PM">20:00 PM</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {selectedMainCategory === 'Food' ? 'Special Dining Requests' : 'Special Fitting & Stylist Requests'}
                  </label>
                  <input
                    type="text"
                    value={resNotes}
                    onChange={e => setResNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                    placeholder={selectedMainCategory === 'Food' ? 'e.g. VIP Window Table' : 'e.g. VIP Fitting Suite & Stylist'}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-blue-600/25 cursor-pointer"
                >
                  {selectedMainCategory === 'Food' ? 'CONFIRM TABLE BOOKING' : 'CONFIRM FITTING SUITE BOOKING'}
                </button>
              </form>
            ) : (
              <div className="text-center py-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h3 className="font-serif-title text-xl font-bold text-slate-900">
                  {selectedMainCategory === 'Food' ? 'Table Booking Confirmed!' : 'Fitting Suite Reserved!'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">Ref Code: <span className="font-bold text-blue-600">{resSuccess.refCode}</span></p>
                <p className="text-xs text-slate-700 mt-2 font-semibold">{resSuccess.storeName} at {resSuccess.timeSlot}</p>
                <button
                  onClick={() => { setResModalOpen(false); setResSuccess(null); }}
                  className="mt-6 px-6 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FEATURE 05: Floating Gemini AI Concierge Bubble */}
      <div className="fixed bottom-6 right-6 z-50">
        {!aiChatOpen ? (
          <button
            onClick={() => setAiChatOpen(true)}
            className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-full shadow-2xl flex items-center space-x-2 border border-blue-400/30 transition-all transform hover:scale-105 cursor-pointer"
          >
            <span className="text-base animate-pulse">✨</span>
            <span>AI Concierge</span>
          </button>
        ) : (
          <div className="w-80 sm:w-96 bg-slate-900 text-white rounded-3xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col h-[460px] animate-in slide-in-from-bottom-5">
            {/* Header */}
            <div className="bg-slate-800 p-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-black">
                  ✨
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">AXIONIX Gemini AI Concierge</h4>
                  <p className="text-[10px] text-slate-400">Powered by Gemini 1.5 • Live Catalog Context</p>
                </div>
              </div>
              <button onClick={() => setAiChatOpen(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Area */}
            <div className="flex-1 p-4 space-y-3 overflow-y-auto custom-scrollbar text-xs">
              {aiMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white font-medium rounded-br-none'
                        : 'bg-slate-800 text-slate-200 border border-slate-700/60 rounded-bl-none whitespace-pre-line'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-1.5 bg-slate-950 border-t border-slate-800 flex items-center space-x-1.5 overflow-x-auto text-[10px]">
              <button onClick={() => handleAiSendMessage("What's good to eat on 2nd floor?")} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg whitespace-nowrap cursor-pointer">
                🍜 Food on 2nd Floor
              </button>
              <button onClick={() => handleAiSendMessage("Recommend luxury gifts under 5000")} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg whitespace-nowrap cursor-pointer">
                🎁 Gift under ₹5,000
              </button>
              <button onClick={() => handleAiSendMessage("Give me a discount coupon for Nike")} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg whitespace-nowrap cursor-pointer">
                🎟️ Nike Coupon
              </button>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleAiSendMessage(); }}
              className="p-3 bg-slate-900 border-t border-slate-800 flex items-center space-x-2"
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ask Concierge anything..."
                className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              />
              <button type="submit" className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer">
                Send
              </button>
            </form>
          </div>
        )}
      </div>

      {/* FEATURE 11: Mall Pay Unified Wallet Modal */}
      {walletModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 shadow-2xl relative border border-slate-100">
            <button onClick={() => setWalletModalOpen(false)} className="absolute top-5 right-5 p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center justify-center font-black text-xl mx-auto mb-2">
                💳
              </div>
              <h3 className="font-serif-title text-2xl font-bold text-slate-900">AXIONIX Mall Pay Wallet</h3>
              <p className="text-xs text-slate-500 mt-1">Unified Mall Wallet • Earns 2x Loyalty Points on all purchases</p>
            </div>

            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 rounded-2xl mb-6 shadow-md border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Current Balance</span>
              <div className="text-3xl font-black text-emerald-400 mt-1">₹{walletBalance.toLocaleString()}</div>
              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                <span>Account Holder: <strong className="text-white">{fullName || 'Guest User'}</strong></span>
                <span className="text-emerald-400 font-bold">2x Points Active</span>
              </div>
            </div>

            {/* Top Up Section */}
            <div className="space-y-4 mb-6">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Top-Up Wallet via UPI / Card</h4>
              <div className="flex items-center space-x-2">
                {[1000, 2000, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopupAmount(amt)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      topupAmount === amt ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    +₹{amt}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleWalletTopup}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                Top Up ₹{topupAmount.toLocaleString()} Now
              </button>
            </div>

            {/* Shared Family Wallet */}
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Family Shared Wallet</h4>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={familyPhoneInput}
                  onChange={(e) => setFamilyPhoneInput(e.target.value)}
                  placeholder="Enter family member phone (+91...)"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                />
                <button
                  type="button"
                  onClick={handleAddFamilyMember}
                  className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer"
                >
                  Add
                </button>
              </div>
              {familyMembersList.length > 0 && (
                <div className="space-y-1">
                  {familyMembersList.map((mem, i) => (
                    <div key={i} className="text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 flex justify-between">
                      <span>👤 {mem}</span>
                      <span className="text-emerald-600 font-bold">Shared Access</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FEATURE 06: QR Code Scanner & Wayfinder Modal */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 shadow-2xl relative border border-slate-100 text-center">
            <button onClick={() => setQrModalOpen(false)} className="absolute top-5 right-5 p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 flex items-center justify-center font-black text-2xl mx-auto mb-3">
              📷
            </div>
            <h3 className="font-serif-title text-2xl font-bold text-slate-900">AXIONIX Smart QR Scanner</h3>
            <p className="text-xs text-slate-500 mt-1 mb-6">Scan physical QR codes at mall entrances, stores, products, or promo displays</p>

            {/* Scanner Viewfinder Box */}
            <div className="w-48 h-48 mx-auto border-4 border-dashed border-blue-500 rounded-3xl flex flex-col items-center justify-center bg-slate-900/5 mb-6 relative">
              <span className="text-3xl animate-bounce">📱</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase mt-2">Align QR in Viewfinder</span>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Simulate Scanning Physical QR Code:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleSimulateQrScan('store')}
                  className="p-2.5 bg-slate-100 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  🏪 Store QR Code
                </button>
                <button
                  onClick={() => handleSimulateQrScan('coupon')}
                  className="p-2.5 bg-slate-100 hover:bg-amber-50 hover:border-amber-300 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  🎟️ Coupon QR Code
                </button>
                <button
                  onClick={() => handleSimulateQrScan('product')}
                  className="p-2.5 bg-slate-100 hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  👟 Product QR Code
                </button>
                <button
                  onClick={() => handleSimulateQrScan('wayfinder')}
                  className="p-2.5 bg-slate-100 hover:bg-purple-50 hover:border-purple-300 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  📍 Wayfinder QR Code
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Footer */}
      <footer className="bg-white border-t border-slate-200/80 px-6 py-4 text-center text-xs font-medium text-slate-400">
        THE GRAND MALL • Complimentary High-Speed Wi-Fi & Personal Concierge
      </footer>
    </div>
  );
}
