import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import { createClient } from '@supabase/supabase-js';

const app = express();
const PORT = process.env.PORT || 5000;

const supabaseUrl = process.env.SUPABASE_URL || 'https://gulrhstrgfjosxhinehv.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || 'sb_publishable_ENgqsdhZ-mOyvr9IJUmNTw_b0GckK5C';

export const supabase = createClient(supabaseUrl, supabaseKey);

app.use(cors());
app.use(express.json());

// In-Memory Database Store initialized with Flagship Luxury Brands
let brands = [
  { id: '1', name: 'Rolex Boutique', category: 'Luxury', floor: 'Ground Floor', zone: 'Central Atrium', visitorsToday: 310, ordersCount: 24, reservationsCount: 8, conversionRate: 28.5, revenueToday: 2900000, status: 'Open', manager: 'Claire Montrose', phone: '+91 98111 22334', openHours: '10:00 AM - 10:00 PM', rating: 4.9, logo: '👑', items: [{ id: 'rx-1', name: 'Submariner Date Oystersteel Watch', price: 1450000, category: 'Watches' }, { id: 'rx-2', name: 'Day-Date 40 Everose Gold Watch', price: 3200000, category: 'Watches' }] },
  { id: '2', name: 'Nike Flagship', category: 'Fashion', floor: '1st Floor', zone: 'North Wing', visitorsToday: 640, ordersCount: 185, reservationsCount: 12, conversionRate: 42.1, revenueToday: 845000, status: 'Open', manager: 'Marcus Vance', phone: '+91 98222 33445', openHours: '10:00 AM - 10:00 PM', rating: 4.8, logo: '👟', items: [{ id: 'nk-1', name: 'Air Jordan 1 Retro High OG', price: 16995, category: 'Shoes' }, { id: 'nk-3', name: 'Tech Fleece Oversized Hoodie', price: 8995, category: 'Hoodies' }, { id: 'nk-4', name: 'Dri-FIT Athletic Training T-Shirt', price: 2995, category: 'T-Shirts' }] },
  { id: '3', name: 'Apple Experience Store', category: 'Electronics', floor: 'Ground Floor', zone: 'East Wing', visitorsToday: 890, ordersCount: 142, reservationsCount: 35, conversionRate: 38.6, revenueToday: 4120000, status: 'Open', manager: 'David Miller', phone: '+91 98333 44556', openHours: '10:00 AM - 10:00 PM', rating: 4.9, logo: '🍎', items: [{ id: 'ap-1', name: 'Apple Watch Ultra 2 Titanium', price: 89900, category: 'Watches' }, { id: 'ap-3', name: 'Apple Vision Pro Spatial Eyewear', price: 349900, category: 'Eyewear' }] },
  { id: '4', name: 'Zara Flagship', category: 'Fashion', floor: '1st Floor', zone: 'South Wing', visitorsToday: 720, ordersCount: 210, reservationsCount: 6, conversionRate: 34.2, revenueToday: 620000, status: 'Open', manager: 'Elena Rostova', phone: '+91 98444 55667', openHours: '10:00 AM - 10:00 PM', rating: 4.6, logo: '👗', items: [{ id: 'zr-1', name: 'Casual Regular Fit Linen Shirt', price: 3590, category: 'Shirts' }, { id: 'zr-3', name: 'Heavyweight Unisex Fleece Hoodie', price: 4990, category: 'Hoodies' }, { id: 'zr-4', name: 'Basic Heavy Cotton Crewneck T-Shirt', price: 1990, category: 'T-Shirts' }] },
  { id: '5', name: 'Starbucks Reserve', category: 'Food', floor: 'Ground Floor', zone: 'Central Atrium', visitorsToday: 950, ordersCount: 420, reservationsCount: 15, conversionRate: 65.0, revenueToday: 185000, status: 'Open', manager: 'Ananya Sharma', phone: '+91 98555 66778', openHours: '08:00 AM - 11:00 PM', rating: 4.8, logo: '☕', items: [{ id: 'sb-1', name: 'Avocado Artisan Toast & Poached Eggs', price: 650, category: 'Brunch' }, { id: 'sb-3', name: 'Iced Caramel Macchiato Reserve', price: 475, category: 'Quick Bites' }] },
  { id: '6', name: 'Gucci Boutique', category: 'Luxury', floor: 'Ground Floor', zone: 'North Wing', visitorsToday: 210, ordersCount: 18, reservationsCount: 14, conversionRate: 22.0, revenueToday: 2150000, status: 'Open', manager: 'Fabrizio Rossi', phone: '+91 98666 77889', openHours: '10:00 AM - 10:00 PM', rating: 4.9, logo: '👜', items: [{ id: 'gc-1', name: 'Silk Web Stripe Bowling Shirt', price: 98000, category: 'Shirts' }, { id: 'gc-2', name: 'Gucci Logo Print Heavyweight Hoodie', price: 115000, category: 'Hoodies' }, { id: 'gc-4', name: 'Princetown Leather Slippers & Shoes', price: 75000, category: 'Shoes' }] },
  { id: '7', name: 'Louis Vuitton Maison', category: 'Luxury', floor: 'Ground Floor', zone: 'Central Atrium', visitorsToday: 280, ordersCount: 22, reservationsCount: 19, conversionRate: 24.1, revenueToday: 3400000, status: 'Open', manager: 'Charlotte Dubois', phone: '+91 98777 88990', openHours: '10:00 AM - 10:00 PM', rating: 4.9, logo: '💎', items: [{ id: 'lv-1', name: 'Neverfull MM Monogram Tote Bag', price: 165000, category: 'Bags & Leather' }, { id: 'lv-3', name: 'LV Oversized Designer Eyewear', price: 48000, category: 'Eyewear' }] },
  { id: '8', name: 'Sephora Beauty Lounge', category: 'Accessories', floor: '1st Floor', zone: 'West Wing', visitorsToday: 510, ordersCount: 160, reservationsCount: 22, conversionRate: 48.0, revenueToday: 390000, status: 'Open', manager: 'Priya Mehta', phone: '+91 98888 99001', openHours: '10:00 AM - 10:00 PM', rating: 4.7, logo: '💄', items: [{ id: 'sp1', name: 'Dior Sauvage Elixir', price: 14500, category: 'Eyewear' }] },
  { id: '9', name: 'Tiffany & Co.', category: 'Luxury', floor: 'Ground Floor', zone: 'North Wing', visitorsToday: 190, ordersCount: 12, reservationsCount: 15, conversionRate: 19.5, revenueToday: 2890000, status: 'Open', manager: 'Eleanor Vance', phone: '+91 98123 45678', openHours: '10:00 AM - 10:00 PM', rating: 4.9, logo: '💍', items: [{ id: 'tf-1', name: 'Tiffany T1 Ring 18k Gold', price: 215000, category: 'Jewelry' }, { id: 'tf-4', name: 'Tiffany Eternity Swiss Watch', price: 650000, category: 'Watches' }] },
  { id: '10', name: 'Prada Atelier', category: 'Luxury', floor: 'Ground Floor', zone: 'South Wing', visitorsToday: 205, ordersCount: 14, reservationsCount: 11, conversionRate: 21.0, revenueToday: 1980000, status: 'Open', manager: 'Matteo Bellini', phone: '+91 98234 56789', openHours: '10:00 AM - 10:00 PM', rating: 4.9, logo: '👠', items: [{ id: 'pr-1', name: 'Re-Nylon Oversized Button Shirt', price: 85000, category: 'Shirts' }, { id: 'pr-2', name: 'Monolith Chunky Leather Loafers & Shoes', price: 92000, category: 'Shoes' }] },
  { id: '11', name: 'Din Tai Fung', category: 'Food', floor: '2nd Floor', zone: 'North Wing', visitorsToday: 680, ordersCount: 290, reservationsCount: 28, conversionRate: 48.0, revenueToday: 420000, status: 'Open', manager: 'Chen Wei', phone: '+91 98111 99887', openHours: '11:00 AM - 10:30 PM', rating: 4.9, logo: '🥟', items: [{ id: 'dt-1', name: 'Signature Pork Xiao Long Bao (10 pcs)', price: 850, category: 'Fine Dining' }, { id: 'dt-2', name: 'Spicy Sesame Sichuan Noodles', price: 590, category: 'Fine Dining' }] },
  { id: '12', name: 'Bose Premium Audio', category: 'Electronics', floor: '2nd Floor', zone: 'East Wing', visitorsToday: 410, ordersCount: 55, reservationsCount: 8, conversionRate: 26.0, revenueToday: 580000, status: 'Open', manager: 'Alex Turner', phone: '+91 98333 11223', openHours: '10:00 AM - 10:00 PM', rating: 4.8, logo: '🎧', items: [{ id: 'bs-1', name: 'Bose QuietComfort Ultra Headphones', price: 35900, category: 'Electronics' }] },
  { id: '13', name: 'Ray-Ban Sunglass Hut', category: 'Accessories', floor: '1st Floor', zone: 'West Wing', visitorsToday: 530, ordersCount: 68, reservationsCount: 0, conversionRate: 23.4, revenueToday: 210000, status: 'Open', manager: 'Kavita B.', phone: '+91 98765 43247', openHours: '10:00 AM - 09:30 PM', rating: 4.7, logo: '🕶️', items: [{ id: 'rb-1', name: 'Ray-Ban Classic Aviator Gold Mirror', price: 10990, category: 'Eyewear' }] },
  { id: '14', name: 'KFC Food Court', category: 'Food', floor: '3rd Floor', zone: 'East Wing', visitorsToday: 1890, ordersCount: 540, reservationsCount: 0, conversionRate: 48.0, revenueToday: 240000, status: 'Open', manager: 'Suresh P.', phone: '+91 98765 43233', openHours: '10:00 AM - 11:00 PM', rating: 4.5, logo: '🍗', items: [{ id: 'kfc-1', name: 'Zinger Deluxe Burger Box', price: 399, category: 'Quick Bites' }] },
  { id: '15', name: 'Le Cirque Luxury Dining', category: 'Food', floor: '3rd Floor', zone: 'East Wing', visitorsToday: 780, ordersCount: 145, reservationsCount: 65, conversionRate: 35.0, revenueToday: 890000, status: 'Open', manager: 'Jean-Luc P.', phone: '+91 98765 43234', openHours: '12:00 PM - 11:30 PM', rating: 4.9, logo: '🍷', items: [{ id: 'lc-1', name: 'Truffle Risotto & Fine Vintage Wine', price: 3200, category: 'Fine Dining' }] },
  { id: '16', name: 'Timezone Gaming Arcade', category: 'Entertainment', floor: '3rd Floor', zone: 'North Wing', visitorsToday: 1920, ordersCount: 380, reservationsCount: 42, conversionRate: 41.5, revenueToday: 245000, status: 'Open', manager: 'Varun Saxena', phone: '+91 98765 99881', openHours: '10:00 AM - 11:00 PM', rating: 4.8, logo: '🕹️', items: [{ id: 'tz-1', name: 'VIP Gold Arcade Play Pass 1000 Credits', price: 2500, category: 'Entertainment' }] }
];

let connectedUsers = [
  { id: 'usr-101', name: 'yoshi', phone: '+91 84950 93170', macAddress: 'A4:C3:F0:88:99:A1', ipAddress: '192.168.10.101', connectionTime: '10:15 AM', sessionDuration: '42 mins', visitedStores: ['Nike Flagship', 'Starbucks Reserve'], dataUsed: '340 MB', status: 'Active', vipStatus: true, zone: '1st Floor (Fashion)', deviceType: 'iOS' },
  { id: 'usr-102', name: 'Aastha Sharma', phone: '+91 98123 98765', macAddress: 'B2:E4:11:22:33:44', ipAddress: '192.168.10.102', connectionTime: '10:28 AM', sessionDuration: '29 mins', visitedStores: ['Nike Flagship', 'Zara Flagship'], dataUsed: '210 MB', status: 'Active', vipStatus: false, zone: 'North Wing', deviceType: 'Android' },
  { id: 'usr-103', name: 'Reynold Ricky', phone: '+91 98987 65432', macAddress: 'C6:F8:44:55:66:77', ipAddress: '192.168.10.103', connectionTime: '10:45 AM', sessionDuration: '12 mins', visitedStores: ['Apple Experience Store'], dataUsed: '145 MB', status: 'Active', vipStatus: true, zone: 'East Wing', deviceType: 'macOS' }
];

let orders = [
  { id: 'ORD-1089', orderNumber: '#AX-1089', customerName: 'yoshi', customerPhone: '+91 84950 93170', storeName: 'Rolex Boutique', storeCategory: 'Luxury', itemsCount: 1, itemsList: ['Submariner Date Oystersteel Watch'], totalAmount: 1450000, orderType: 'Store Pickup', paymentMethod: 'UPI / GPay', timestamp: '10:42 AM', status: 'Completed' },
  { id: 'ORD-1090', orderNumber: '#AX-1090', customerName: 'Aastha Sharma', customerPhone: '+91 98123 98765', storeName: 'Nike Flagship', storeCategory: 'Fashion', itemsCount: 1, itemsList: ['Air Jordan 1 Retro High OG'], totalAmount: 16995, orderType: 'Click & Collect', paymentMethod: 'Credit Card', timestamp: '10:48 AM', status: 'Completed' }
];

let reservations = [
  { id: 'RES-301', refCode: 'RES-8821', guestName: 'yoshi', guestPhone: '+91 84950 93170', storeName: 'Starbucks Reserve', partySize: 2, timeSlot: '17:00 PM', date: '2026-08-14', status: 'Confirmed', specialNotes: 'VIP Corner Seating' },
  { id: 'RES-302', refCode: 'RES-8822', guestName: 'Pudina Kumar', guestPhone: '+91 98754 36789', storeName: 'Rolex Boutique', partySize: 1, timeSlot: '17:00 PM', date: '2026-08-14', status: 'Confirmed', specialNotes: 'Private VIP Fitting Suite' }
];

let coupons = [
  { id: 'cpn-1', code: 'NIKEVIP15', title: '15% Off Nike Apparel & Shoes', discount: '15% OFF', storeName: 'Nike Flagship', category: 'Fashion', issuedCount: 1500, redeemedCount: 342, expiryDate: '2026-08-31', status: 'Active', targetSegment: 'All Mall Guests', discountType: 'percentage', discountValue: 15, maxDiscount: 3000 },
  { id: 'cpn-2', code: 'ZARASUMMER10', title: '10% Off Zara Summer Collection', discount: '10% OFF', storeName: 'Zara Flagship', category: 'Fashion', issuedCount: 2000, redeemedCount: 520, expiryDate: '2026-08-31', status: 'Active', targetSegment: 'Fashion Lovers', discountType: 'percentage', discountValue: 10, maxDiscount: 2000 },
  { id: 'cpn-3', code: 'GUCCIEXCLUSIVE', title: 'Flat ₹10,000 Off Luxury Orders', discount: '₹10,000 OFF', storeName: 'Gucci Boutique', category: 'Luxury', issuedCount: 500, redeemedCount: 88, expiryDate: '2026-08-31', status: 'Active', targetSegment: 'VIP Shoppers', discountType: 'flat', discountValue: 10000, maxDiscount: 10000 },
  { id: 'cpn-4', code: 'GRANDMALL20', title: '20% Off Concierge Order (Max ₹5,000)', discount: '20% OFF', storeName: 'The Grand Mall', category: 'All Stores', issuedCount: 3000, redeemedCount: 890, expiryDate: '2026-08-31', status: 'Active', targetSegment: 'WiFi Captive Portal Users', discountType: 'percentage', discountValue: 20, maxDiscount: 5000 },
  { id: 'cpn-5', code: 'STARBUCKSFREE', title: 'Flat ₹300 Off Starbucks Brunch', discount: '₹300 OFF', storeName: 'Starbucks Reserve', category: 'Food', issuedCount: 2200, redeemedCount: 680, expiryDate: '2026-08-31', status: 'Active', targetSegment: 'Coffee & Brunch Diners', discountType: 'flat', discountValue: 300, maxDiscount: 300 }
];

let couponRedemptions = [
  { id: 'rdm-101', couponId: 'cpn-1', couponCode: 'NIKEVIP15', customerName: 'yoshi', customerPhone: '+91 84950 93170', redeemedAt: '12 mins ago', storeName: 'Nike Flagship', discountApplied: '15% OFF', savingsAmount: '₹2,549 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1090', vipStatus: true },
  { id: 'rdm-102', couponId: 'cpn-1', couponCode: 'NIKEVIP15', customerName: 'Aastha Sharma', customerPhone: '+91 98123 98765', redeemedAt: '25 mins ago', storeName: 'Nike Flagship', discountApplied: '15% OFF', savingsAmount: '₹2,379 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1088', vipStatus: true },
  { id: 'rdm-103', couponId: 'cpn-1', couponCode: 'NIKEVIP15', customerName: 'Mahima Roy', customerPhone: '+91 98123 45678', redeemedAt: '42 mins ago', storeName: 'Nike Flagship', discountApplied: '15% OFF', savingsAmount: '₹1,850 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1075', vipStatus: true },

  { id: 'rdm-201', couponId: 'cpn-2', couponCode: 'ZARASUMMER10', customerName: 'Aastha Sharma', customerPhone: '+91 98123 98765', redeemedAt: '18 mins ago', storeName: 'Zara Flagship', discountApplied: '10% OFF', savingsAmount: '₹499 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1088', vipStatus: true },
  { id: 'rdm-202', couponId: 'cpn-2', couponCode: 'ZARASUMMER10', customerName: 'yoshi', customerPhone: '+91 84950 93170', redeemedAt: '35 mins ago', storeName: 'Zara Flagship', discountApplied: '10% OFF', savingsAmount: '₹359 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1082', vipStatus: true },
  { id: 'rdm-203', couponId: 'cpn-2', couponCode: 'ZARASUMMER10', customerName: 'Natasha Fernandez', customerPhone: '+91 98999 11122', redeemedAt: '1 hour ago', storeName: 'Zara Flagship', discountApplied: '10% OFF', savingsAmount: '₹459 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1060', vipStatus: false },

  { id: 'rdm-301', couponId: 'cpn-3', couponCode: 'GUCCIEXCLUSIVE', customerName: 'Priya Sharma', customerPhone: '+91 98345 67890', redeemedAt: '30 mins ago', storeName: 'Gucci Boutique', discountApplied: '₹10,000 OFF', savingsAmount: '₹10,000 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1085', vipStatus: true },
  { id: 'rdm-302', couponId: 'cpn-3', couponCode: 'GUCCIEXCLUSIVE', customerName: 'yoshi', customerPhone: '+91 84950 93170', redeemedAt: '50 mins ago', storeName: 'Gucci Boutique', discountApplied: '₹10,000 OFF', savingsAmount: '₹10,000 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1078', vipStatus: true },

  { id: 'rdm-401', couponId: 'cpn-4', couponCode: 'GRANDMALL20', customerName: 'Reynold Ricky', customerPhone: '+91 98987 65432', redeemedAt: '45 mins ago', storeName: 'The Grand Mall', discountApplied: '20% OFF', savingsAmount: '₹3,200 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1080', vipStatus: true },
  { id: 'rdm-402', couponId: 'cpn-4', couponCode: 'GRANDMALL20', customerName: 'yoshi', customerPhone: '+91 84950 93170', redeemedAt: '1 hour ago', storeName: 'The Grand Mall', discountApplied: '20% OFF', savingsAmount: '₹2,500 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1065', vipStatus: true },

  { id: 'rdm-501', couponId: 'cpn-5', couponCode: 'STARBUCKSFREE', customerName: 'Mahima Roy', customerPhone: '+91 98123 45678', redeemedAt: '1 hour ago', storeName: 'Starbucks Reserve', discountApplied: '₹300 OFF', savingsAmount: '₹300 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1072', vipStatus: true },
  { id: 'rdm-502', couponId: 'cpn-5', couponCode: 'STARBUCKSFREE', customerName: 'Ananya Sharma', customerPhone: '+91 98555 66778', redeemedAt: '2 hours ago', storeName: 'Starbucks Reserve', discountApplied: '₹300 OFF', savingsAmount: '₹300 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1050', vipStatus: false },

  { id: 'rdm-601', couponId: 'cpn-6', couponCode: 'ROLEX5000', customerName: 'yoshi', customerPhone: '+91 84950 93170', redeemedAt: '10:42 AM', storeName: 'Rolex Boutique', discountApplied: '₹5,000 OFF', savingsAmount: '₹5,000 Saved', channel: 'WiFi Captive Portal', orderNumber: '#AX-1089', vipStatus: true }
];

let activityLogs = [
  { id: 'act-1', timestamp: '10:42 AM', userName: 'yoshi', action: 'ordered', detail: 'Purchased Submariner Date (₹1,450,000)', storeName: 'Rolex Boutique', badgeType: 'purple' },
  { id: 'act-2', timestamp: '10:48 AM', userName: 'Aastha Sharma', action: 'ordered', detail: 'Purchased Air Jordan 1 Retro (₹16,995)', storeName: 'Nike Flagship', badgeType: 'blue' }
];

// New State Stores for Features 01-15
let otpSessions = {};
let loyaltyAccounts = {
  '+91 84950 93170': { userId: 'usr-101', name: 'yoshi', pointsBalance: 2450, tier: 'Silver', lifetimePoints: 2450 },
  '+91 98123 98765': { userId: 'usr-102', name: 'Aastha Sharma', pointsBalance: 6200, tier: 'Gold', lifetimePoints: 6200 },
  '+91 98987 65432': { userId: 'usr-103', name: 'Reynold Ricky', pointsBalance: 18500, tier: 'Platinum', lifetimePoints: 18500 }
};

let mallWallets = {
  '+91 84950 93170': { phone: '+91 84950 93170', name: 'yoshi', balance: 15400, familyMembers: ['+91 98111 22334'], transactions: [
    { id: 'tx-1', amount: 5000, type: 'credit', reference: 'UPI Top-Up', timestamp: '10:00 AM' },
    { id: 'tx-2', amount: 1450000, type: 'debit', reference: 'Rolex Watch Purchase', timestamp: '10:42 AM' }
  ]},
  '+91 98987 65432': { phone: '+91 98987 65432', name: 'Reynold Ricky', balance: 25000, familyMembers: [], transactions: [] }
};

let mallZones = [
  { id: 'zone-1', floor_id: 'floor-1', zone_name: 'Central Atrium', x_pos: 150, y_pos: 120, width: 300, height: 200, density: 'High', count: 480, capacity: 600 },
  { id: 'zone-2', floor_id: 'floor-1', zone_name: 'North Wing', x_pos: 480, y_pos: 80, width: 250, height: 180, density: 'Medium', count: 290, capacity: 400 },
  { id: 'zone-3', floor_id: 'floor-1', zone_name: 'East Wing', x_pos: 750, y_pos: 120, width: 220, height: 220, density: 'Low', count: 140, capacity: 350 },
  { id: 'zone-4', floor_id: 'floor-1', zone_name: 'South Wing', x_pos: 480, y_pos: 280, width: 250, height: 180, density: 'Medium', count: 210, capacity: 400 },
  { id: 'zone-5', floor_id: 'floor-1', zone_name: 'West Wing', x_pos: 150, y_pos: 340, width: 300, height: 160, density: 'Low', count: 110, capacity: 300 }
];

let sensorNodes = [
  { id: 'sns-101', zone_id: 'zone-1', zone_name: 'Central Atrium North Gate', status: 'Online', camera_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', count: 480, threshold: 600 },
  { id: 'sns-102', zone_id: 'zone-2', zone_name: 'North Wing Entrance', status: 'Online', camera_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', count: 290, threshold: 400 },
  { id: 'sns-103', zone_id: 'zone-3', zone_name: 'East Wing Entrance', status: 'Online', camera_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', count: 140, threshold: 350 }
];

let sensorEvents = [];

let adminAuditLogs = [
  { id: 'aud-1', admin_id: 'adm-001', admin_name: 'Super Admin', action: 'CREATE_COUPON', resource_type: 'coupon', resource_id: 'cpn-1', details: 'Created coupon NIKEVIP15 (15% OFF)', created_at: new Date().toISOString() },
  { id: 'aud-2', admin_id: 'adm-001', admin_name: 'Super Admin', action: 'APPROVE_STORE', resource_type: 'store', resource_id: 'str-1', details: 'Approved Rolex Boutique registration', created_at: new Date().toISOString() }
];

let pushNotifications = [
  { id: 'notif-1', title: 'Special VIP Offer at Gucci', message: 'Gucci has a new collection. Tap for 10% off.', category: 'Campaign', severity: 'info', timestamp: '10:30 AM', zone: 'North Wing', read: false }
];

let reservationWaitlist = [];

let malls = [
  { id: 'mall-1', name: 'AXIONIX Flagship City Center', location: 'Central Business District', totalStores: 16, revenueToday: 19500000 },
  { id: 'mall-2', name: 'AXIONIX Grand Galleria', location: 'North Metro Plaza', totalStores: 12, revenueToday: 14200000 },
  { id: 'mall-3', name: 'AXIONIX Royal Estate', location: 'South Bay', totalStores: 10, revenueToday: 9800000 }
];

// SSE Clients Registry
let sseClients = [];

function broadcastEvent(type, data) {
  const payload = `data: ${JSON.stringify({ type, data, timestamp: new Date().toISOString() })}\n\n`;
  sseClients.forEach(client => client.res.write(payload));
}

// 0. Root Endpoint — Live Mall Digital Twin Overview (Light Theme & Interactive Modals)
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en" class="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AXIONIX OS — Live Mall Digital Twin Hub</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
    .card-light { background: #ffffff; border: 1px solid rgba(226, 232, 240, 0.9); box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05); }
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 2px; }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col selection:bg-blue-600 selection:text-white">

  <!-- TOP HEADER & PORTAL SWITCHER -->
  <header class="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-blue-500/20">
          AX
        </div>
        <div>
          <div class="flex items-center space-x-2">
            <h1 class="text-lg font-black tracking-tight text-slate-900">AXIONIX OS</h1>
            <span class="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 uppercase">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> Live Digital Twin
            </span>
          </div>
          <p class="text-xs text-slate-500 font-medium">Smart Mall Operations & Realtime Telemetry Hub</p>
        </div>
      </div>

      <!-- PORTAL DIRECT NAVIGATION BUTTONS -->
      <div class="flex items-center space-x-3">
        <a href="http://localhost:3000" target="_blank" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-md shadow-blue-600/20 flex items-center space-x-2 cursor-pointer">
          <span>🏢 Open Admin Dashboard</span>
          <span class="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono">:3000</span>
        </a>
        <a href="http://localhost:3001" target="_blank" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-md shadow-emerald-600/20 flex items-center space-x-2 cursor-pointer">
          <span>📱 Open Guest WiFi Portal</span>
          <span class="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono">:3001</span>
        </a>
      </div>
    </div>
  </header>

  <!-- MAIN CONTAINER -->
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">

    <!-- METRICS OVERVIEW BAR (CLICKABLE) -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <div onclick="openUsersModal()" class="card-light rounded-2xl p-4 flex flex-col justify-between hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group">
        <span class="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-blue-600">Total Footfall</span>
        <div class="mt-2 flex items-baseline justify-between">
          <span id="metric-footfall" class="text-2xl font-black text-slate-900">4,965</span>
          <span class="text-xs text-emerald-600 font-extrabold flex items-center">↑ Live</span>
        </div>
        <p class="text-[10px] text-slate-400 mt-1 font-medium">Live Sensor Telemetry</p>
      </div>

      <div onclick="openOrdersModal()" class="card-light rounded-2xl p-4 flex flex-col justify-between hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer group">
        <span class="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-emerald-600">Gross Revenue Today</span>
        <div class="mt-2 flex items-baseline justify-between">
          <span id="metric-revenue" class="text-2xl font-black text-emerald-600">₹19.5M</span>
          <span class="text-xs text-emerald-600 font-extrabold flex items-center">↑ POS</span>
        </div>
        <p class="text-[10px] text-slate-400 mt-1 font-medium">Real-time POS Synced</p>
      </div>

      <div onclick="openUsersModal()" class="card-light rounded-2xl p-4 flex flex-col justify-between hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group">
        <span class="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-blue-600">Connected WiFi Users</span>
        <div class="mt-2 flex items-baseline justify-between">
          <span id="metric-users" class="text-2xl font-black text-blue-600">6 Active</span>
          <span class="text-xs text-blue-600 font-extrabold">Online</span>
        </div>
        <p class="text-[10px] text-slate-400 mt-1 font-medium">Captive Gateway Sessions</p>
      </div>

      <div onclick="openStoresModal()" class="card-light rounded-2xl p-4 flex flex-col justify-between hover:border-amber-500 hover:shadow-md transition-all cursor-pointer group">
        <span class="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-amber-600">Open Flagships</span>
        <div class="mt-2 flex items-baseline justify-between">
          <span id="metric-stores" class="text-2xl font-black text-amber-600">10 Stores</span>
          <span class="text-xs text-amber-600 font-extrabold">100% Active</span>
        </div>
        <p class="text-[10px] text-slate-400 mt-1 font-medium">All Zones Operational</p>
      </div>

      <div onclick="openOrdersModal()" class="card-light rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-500 hover:shadow-md transition-all cursor-pointer group">
        <span class="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-indigo-600">Orders & Reservations</span>
        <div class="mt-2 flex items-baseline justify-between">
          <span id="metric-orders" class="text-2xl font-black text-indigo-600">4 Orders</span>
          <span class="text-xs text-indigo-600 font-extrabold">Live Sync</span>
        </div>
        <p class="text-[10px] text-slate-400 mt-1 font-medium">Realtime Fulfilled</p>
      </div>
    </div>

    <!-- DIGITAL TWIN MAP & TELEMETRY -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

      <!-- SPATIAL FLOOR MAP TWIN (2 COLS) -->
      <div class="lg:col-span-2 card-light rounded-3xl p-6 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 class="text-lg font-black text-slate-900 tracking-tight flex items-center space-x-2">
              <span>🗺️ Interactive Mall Floor Twin</span>
            </h2>
            <p class="text-xs text-slate-500 font-medium">Click any store card to inspect live POS sales, visitor footfall & item catalog</p>
          </div>

          <!-- FLOOR TAB SWITCHER -->
          <div class="bg-slate-100 p-1 rounded-2xl flex items-center space-x-1">
            <button onclick="switchFloor('Ground Floor')" id="btn-fl-0" class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all bg-blue-600 text-white shadow-sm cursor-pointer">Ground Floor</button>
            <button onclick="switchFloor('1st Floor')" id="btn-fl-1" class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all text-slate-600 hover:text-slate-900 cursor-pointer">1st Floor</button>
            <button onclick="switchFloor('2nd Floor')" id="btn-fl-2" class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all text-slate-600 hover:text-slate-900 cursor-pointer">2nd Floor</button>
            <button onclick="switchFloor('3rd Floor')" id="btn-fl-3" class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all text-slate-600 hover:text-slate-900 cursor-pointer">3rd Floor</button>
          </div>
        </div>

        <!-- STORE TILES GRID -->
        <div id="store-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Dynamically Injected Store Cards -->
        </div>
      </div>

      <!-- RIGHT SIDEBAR: ZONE DENSITY & REALTIME SSE FEED -->
      <div class="space-y-6">
        
        <!-- ZONE DENSITY HEATMAP -->
        <div class="card-light rounded-3xl p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-black text-slate-900 tracking-tight flex items-center space-x-2">
              <span>🔥 LIVE ZONE DENSITY</span>
            </h3>
            <span class="text-[10px] font-bold text-slate-400 uppercase">Updated Live</span>
          </div>

          <div class="space-y-3.5">
            <div>
              <div class="flex justify-between text-xs font-bold mb-1">
                <span class="text-slate-700">Central Atrium & Luxury Zone</span>
                <span class="text-rose-600 font-black">88% Density</span>
              </div>
              <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full" style="width: 88%"></div>
              </div>
            </div>

            <div>
              <div class="flex justify-between text-xs font-bold mb-1">
                <span class="text-slate-700">North Wing (Fashion & Sport)</span>
                <span class="text-amber-600 font-black">64% Density</span>
              </div>
              <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-amber-500 rounded-full" style="width: 64%"></div>
              </div>
            </div>

            <div>
              <div class="flex justify-between text-xs font-bold mb-1">
                <span class="text-slate-700">East Wing (Electronics & Apple)</span>
                <span class="text-emerald-600 font-black">42% Density</span>
              </div>
              <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-emerald-500 rounded-full" style="width: 42%"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- REALTIME SSE TELEMETRY STREAM LOG -->
        <div class="card-light rounded-3xl p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-sm font-black text-slate-900 tracking-tight flex items-center space-x-2">
              <span>⚡ REALTIME SSE TELEMETRY</span>
            </h3>
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          </div>

          <div id="live-events" class="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start space-x-3 text-xs">
              <span class="text-base">⚡</span>
              <div>
                <div class="font-bold text-slate-900">SYSTEM TELEMETRY INITIALIZED</div>
                <div class="text-[10px] text-slate-500">${new Date().toLocaleTimeString()}</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </main>

  <!-- STORE DETAIL INSPECTION MODAL -->
  <div id="store-modal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 hidden">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 relative animate-in fade-in zoom-in duration-150">
      <button onclick="closeModal('store-modal')" class="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-lg font-bold">✕</button>
      <div id="store-modal-content"></div>
    </div>
  </div>

  <!-- CONNECTED USERS MODAL -->
  <div id="users-modal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 hidden">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 relative animate-in fade-in zoom-in duration-150">
      <button onclick="closeModal('users-modal')" class="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-lg font-bold">✕</button>
      <h3 class="text-lg font-black text-slate-900">📶 Connected Wi-Fi Guest Sessions</h3>
      <div id="users-modal-content" class="max-h-96 overflow-y-auto space-y-3"></div>
    </div>
  </div>

  <!-- ORDERS & POS MODAL -->
  <div id="orders-modal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 hidden">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 relative animate-in fade-in zoom-in duration-150">
      <button onclick="closeModal('orders-modal')" class="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-lg font-bold">✕</button>
      <h3 class="text-lg font-black text-slate-900">🛍️ Live Concierge & POS Orders</h3>
      <div id="orders-modal-content" class="max-h-96 overflow-y-auto space-y-3"></div>
    </div>
  </div>

  <script>
    let currentFloor = 'Ground Floor';
    let storesData = [];
    let connectedUsersData = [];
    let ordersData = [];
    let baseFootfall = 4965;

    function closeModal(id) {
      document.getElementById(id).classList.add('hidden');
    }

    function openUsersModal() {
      const modal = document.getElementById('users-modal');
      const content = document.getElementById('users-modal-content');
      modal.classList.remove('hidden');
      
      if (!connectedUsersData.length) {
        content.innerHTML = '<p class="text-xs text-slate-500">No active Wi-Fi sessions found.</p>';
        return;
      }

      content.innerHTML = connectedUsersData.map(function(u) {
        return '<div class="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">' +
          '<div class="flex items-center space-x-3">' +
            '<div class="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm">' +
              ((u.name || 'G')[0].toUpperCase()) +
            '</div>' +
            '<div>' +
              '<div class="font-extrabold text-slate-900 text-sm flex items-center gap-2">' +
                (u.name || 'Guest') +
                ' <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + (u.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600') + '">' + u.status + '</span>' +
              '</div>' +
              '<div class="text-xs text-slate-500 font-mono">' + (u.phone || '') + ' • ' + (u.ipAddress || '192.168.10.x') + ' • ' + (u.deviceType || 'Mobile') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="text-right text-xs">' +
            '<div class="font-bold text-slate-800">' + (u.zone || 'Central Atrium') + '</div>' +
            '<div class="text-[10px] text-slate-400">' + (u.connectionTime || 'Just now') + '</div>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    function openOrdersModal() {
      const modal = document.getElementById('orders-modal');
      const content = document.getElementById('orders-modal-content');
      modal.classList.remove('hidden');

      if (!ordersData.length) {
        content.innerHTML = '<p class="text-xs text-slate-500">No orders recorded yet.</p>';
        return;
      }

      content.innerHTML = ordersData.map(function(o) {
        return '<div class="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">' +
          '<div>' +
            '<div class="font-extrabold text-slate-900 text-sm">' + (o.orderNumber || '#AX-LIVE') + ' — ' + o.storeName + '</div>' +
            '<div class="text-xs text-slate-500">' + (o.customerName || 'Shopper') + ' • ' + (o.customerPhone || '') + '</div>' +
          '</div>' +
          '<div class="text-right">' +
            '<div class="font-black text-emerald-600 text-base">₹' + Number(o.totalAmount || 0).toLocaleString() + '</div>' +
            '<div class="text-[10px] font-bold text-blue-600">' + (o.status || 'Completed') + '</div>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    function renderBrandLogoHTML(storeName, extraClasses) {
      if (!extraClasses) extraClasses = 'w-10 h-10';
      const s = (storeName || '').toLowerCase();
      if (s.includes('nike')) {
        return '<div class="' + extraClasses + ' bg-slate-950 text-white rounded-2xl flex flex-col items-center justify-center border border-slate-800 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-sans font-black italic text-xs tracking-tighter transform -skew-x-12 uppercase text-white group-hover:translate-x-1 transition-all duration-300">NIKE</span>' +
          '<span class="w-4 h-0.5 bg-rose-600 rounded-full mt-0.5 transform -skew-x-12 opacity-80"></span>' +
        '</div>';
      }
      if (s.includes('zara')) {
        return '<div class="' + extraClasses + ' bg-stone-950 text-stone-100 rounded-2xl flex items-center justify-center border border-stone-800 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-serif font-light text-[11px] tracking-[0.25em] text-stone-100 uppercase">ZARA</span>' +
        '</div>';
      }
      if (s.includes('gucci')) {
        return '<div class="' + extraClasses + ' bg-gradient-to-b from-stone-950 via-neutral-900 to-black text-amber-200 rounded-2xl flex flex-col items-center justify-center border border-amber-900/40 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-serif font-extrabold text-[10px] tracking-[0.22em] text-amber-200 uppercase">GUCCI</span>' +
          '<span class="text-[6px] tracking-widest text-amber-400/60 uppercase font-sans">FLORENCE</span>' +
        '</div>';
      }
      if (s.includes('prada')) {
        return '<div class="' + extraClasses + ' bg-black text-white rounded-2xl flex flex-col items-center justify-center border border-neutral-800 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-sans font-black text-[10px] tracking-[0.2em] text-white uppercase">PRADA</span>' +
          '<span class="text-[6px] tracking-wider text-slate-400 font-mono">MILANO</span>' +
        '</div>';
      }
      if (s.includes('vuitton') || s.includes('lv')) {
        return '<div class="' + extraClasses + ' bg-gradient-to-br from-amber-950 via-stone-900 to-neutral-950 text-amber-300 rounded-2xl flex flex-col items-center justify-center border border-amber-800/40 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-serif font-black text-xs tracking-widest text-amber-300">LV</span>' +
          '<span class="text-[6px] font-sans font-semibold text-amber-400/70 tracking-wider">PARIS</span>' +
        '</div>';
      }
      if (s.includes('apple')) {
        return '<div class="' + extraClasses + ' bg-slate-100 text-slate-900 rounded-2xl flex items-center justify-center border border-slate-300 shadow-xs overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-sans font-extrabold text-[10px] tracking-[0.22em] text-slate-900 uppercase">APPLE</span>' +
        '</div>';
      }
      if (s.includes('ray-ban') || s.includes('rayban')) {
        return '<div class="' + extraClasses + ' bg-red-700 text-white rounded-2xl flex flex-col items-center justify-center border border-red-800 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-sans font-black italic text-[9px] tracking-tight transform -rotate-6 uppercase">RAY-BAN</span>' +
        '</div>';
      }
      if (s.includes('rolex')) {
        return '<div class="' + extraClasses + ' bg-emerald-950 text-amber-300 rounded-2xl flex flex-col items-center justify-center border border-amber-500/40 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="text-[10px] leading-none">👑</span>' +
          '<span class="font-serif font-black text-[8px] tracking-widest text-amber-300 uppercase">ROLEX</span>' +
        '</div>';
      }
      if (s.includes('tiffany')) {
        return '<div class="' + extraClasses + ' bg-teal-600 text-white rounded-2xl flex flex-col items-center justify-center border border-teal-700 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-serif font-bold text-[8px] tracking-wider text-white uppercase text-center leading-tight">TIFFANY</span>' +
        '</div>';
      }
      if (s.includes('cartier')) {
        return '<div class="' + extraClasses + ' bg-red-950 text-amber-200 rounded-2xl flex flex-col items-center justify-center border border-red-800 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-serif italic font-bold text-xs tracking-wide text-amber-200">Cartier</span>' +
        '</div>';
      }
      if (s.includes('starbucks')) {
        return '<div class="' + extraClasses + ' bg-emerald-950 text-emerald-100 rounded-2xl flex flex-col items-center justify-center border border-emerald-800 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="text-amber-400 text-[10px]">★</span>' +
          '<span class="font-serif font-bold text-[7px] tracking-widest text-amber-200 uppercase">RESERVE</span>' +
        '</div>';
      }
      if (s.includes('din tai fung') || s.includes('dintaifung')) {
        return '<div class="' + extraClasses + ' bg-rose-950 text-amber-200 rounded-2xl flex flex-col items-center justify-center border border-amber-900/50 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-serif font-bold text-[8px] tracking-wider text-amber-200 uppercase">DIN TAI FUNG</span>' +
        '</div>';
      }
      if (s.includes('polo') || s.includes('ralph')) {
        return '<div class="' + extraClasses + ' bg-slate-900 text-white rounded-2xl flex flex-col items-center justify-center border border-slate-700 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-serif font-extrabold text-[8px] tracking-widest text-white uppercase">U.S. POLO</span>' +
        '</div>';
      }
      if (s.includes('peter england')) {
        return '<div class="' + extraClasses + ' bg-gradient-to-r from-emerald-900 to-red-900 text-white rounded-2xl flex items-center justify-center border border-slate-800 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<div class="bg-black/90 px-1 py-0.5 rounded text-center"><span class="font-sans font-extrabold text-[7px] tracking-wider text-white uppercase">PETER ENGLAND</span></div>' +
        '</div>';
      }
      if (s.includes('spykar')) {
        return '<div class="' + extraClasses + ' bg-red-600 text-white rounded-2xl flex items-center justify-center border border-red-700 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<div class="bg-black px-1 py-0.5 rounded text-center"><span class="font-sans font-black text-[8px] tracking-wider text-white uppercase">spykar</span></div>' +
        '</div>';
      }
      if (s.includes('jack') || s.includes('jones')) {
        return '<div class="' + extraClasses + ' bg-white text-black rounded-2xl flex items-center justify-center border border-slate-300 shadow-xs overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
          '<span class="font-sans font-black text-[7px] tracking-tight text-slate-950 uppercase">JACK&JONES</span>' +
        '</div>';
      }
      const initials = storeName ? storeName.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() : 'GM';
      return '<div class="' + extraClasses + ' bg-gradient-to-b from-slate-900 to-slate-950 text-white rounded-2xl flex flex-col items-center justify-center border border-slate-800 shadow-md overflow-hidden relative group shrink-0 transition-transform duration-200 select-none">' +
        '<span class="font-serif font-extrabold text-xs tracking-wider text-amber-200">' + initials + '</span>' +
      '</div>';
    }

    function openStoresModal() {
      switchFloor('Ground Floor');
    }

    function openStoreModal(storeId) {
      const store = storesData.find(s => s.id === storeId);
      if (!store) return;
      const modal = document.getElementById('store-modal');
      const content = document.getElementById('store-modal-content');
      modal.classList.remove('hidden');

      content.innerHTML = 
        '<div class="flex items-center space-x-3 border-b border-slate-100 pb-4">' +
          renderBrandLogoHTML(store.name, 'w-12 h-12') +
          '<div>' +
            '<h3 class="text-xl font-black text-slate-900">' + store.name + '</h3>' +
            '<span class="text-xs font-bold text-slate-500">' + store.category + ' • ' + store.zone + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-3 gap-3 text-center my-4">' +
          '<div class="p-3 bg-slate-50 rounded-2xl border border-slate-200">' +
            '<div class="text-[10px] font-bold text-slate-400 uppercase">Visitors</div>' +
            '<div class="text-base font-black text-slate-900">' + (store.visitorsToday || 0) + '</div>' +
          '</div>' +
          '<div class="p-3 bg-slate-50 rounded-2xl border border-slate-200">' +
            '<div class="text-[10px] font-bold text-slate-400 uppercase">Orders</div>' +
            '<div class="text-base font-black text-slate-900">' + (store.ordersCount || 0) + '</div>' +
          '</div>' +
          '<div class="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">' +
            '<div class="text-[10px] font-bold text-emerald-700 uppercase">Revenue</div>' +
            '<div class="text-base font-black text-emerald-700">₹' + (Number(store.revenueToday) || 0).toLocaleString() + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="space-y-2 text-xs pt-2 border-t border-slate-100">' +
          '<div class="flex justify-between text-slate-600"><span>Manager:</span> <strong class="text-slate-900">' + (store.manager || 'Store Manager') + '</strong></div>' +
          '<div class="flex justify-between text-slate-600"><span>Contact:</span> <strong class="text-slate-900">' + (store.phone || '+91 80 4930 1000') + '</strong></div>' +
          '<div class="flex justify-between text-slate-600"><span>Rating:</span> <strong class="text-amber-600">★ ' + (store.rating || '4.9') + '</strong></div>' +
        '</div>';
    }

    function switchFloor(floor) {
      currentFloor = floor;
      ['0', '1', '2', '3'].forEach(idx => {
        const btn = document.getElementById('btn-fl-' + idx);
        if (btn) {
          const isMatch = (idx === '0' && floor === 'Ground Floor') || 
                          (idx === '1' && floor === '1st Floor') || 
                          (idx === '2' && floor === '2nd Floor') || 
                          (idx === '3' && floor === '3rd Floor');
          btn.className = isMatch
            ? 'px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all bg-blue-600 text-white shadow-sm cursor-pointer'
            : 'px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all text-slate-600 hover:text-slate-900 cursor-pointer';
        }
      });
      renderStores();
    }

    function renderStores() {
      const container = document.getElementById('store-grid');
      const filtered = storesData.filter(s => s.floor === currentFloor);
      if (!filtered.length) {
        container.innerHTML = '<div class="col-span-2 py-8 text-center text-xs text-slate-400 font-semibold">No stores registered on this floor yet.</div>';
        return;
      }

      container.innerHTML = filtered.map(function(store) {
        const visitors = store.visitorsToday || 0;
        const ordersNum = store.ordersCount || 0;
        const revVal = Number(store.revenueToday) || 0;
        const revK = (revVal / 1000).toFixed(0);

        const SQ = "'";
        return '<div onclick="openStoreModal(' + SQ + store.id + SQ + ')" class="card-light rounded-2xl p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group">' +
          '<div class="flex items-center justify-between mb-3">' +
            '<div class="flex items-center space-x-3">' +
              renderBrandLogoHTML(store.name, 'w-11 h-11') +
              '<div>' +
                '<h4 class="font-extrabold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">' + store.name + '</h4>' +
                '<div class="text-[11px] text-slate-500 font-medium">' + (store.category || 'General') + ' • ' + (store.zone || 'Central Atrium') + '</div>' +
              '</div>' +
            '</div>' +
            '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">' + (store.status === 'closed' ? 'Closed' : 'Open') + '</span>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">' +
            '<div>' +
              '<div class="text-[10px] text-slate-400 uppercase font-bold">Visitors</div>' +
              '<div class="font-extrabold text-slate-800 mt-0.5">' + visitors + '</div>' +
            '</div>' +
            '<div>' +
              '<div class="text-[10px] text-slate-400 uppercase font-bold">Orders</div>' +
              '<div class="font-extrabold text-slate-800 mt-0.5">' + ordersNum + '</div>' +
            '</div>' +
            '<div>' +
              '<div class="text-[10px] text-slate-400 uppercase font-bold">Revenue</div>' +
              '<div class="font-extrabold text-emerald-600 mt-0.5">₹' + revK + 'k</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    async function loadData() {
      try {
        const [mRes, bRes, uRes, oRes] = await Promise.all([
          fetch('/api/admin/metrics').then(r => r.json()),
          fetch('/api/brands').then(r => r.json()),
          fetch('/api/auth/connected-users').then(r => r.json()),
          fetch('/api/orders').then(r => r.json())
        ]);

        if (mRes.success) {
          baseFootfall = mRes.totalFootfall || 4965;
          document.getElementById('metric-footfall').innerText = baseFootfall.toLocaleString();
          document.getElementById('metric-revenue').innerText = '₹' + ((mRes.totalRevenue || 19500000) / 1000000).toFixed(1) + 'M';
          document.getElementById('metric-users').innerText = (mRes.activeUsers || 6) + ' Active';
          document.getElementById('metric-stores').innerText = (mRes.activeStores || 10) + ' Stores';
          document.getElementById('metric-orders').innerText = (mRes.totalOrders || 4) + ' Orders';
        }

        if (bRes.success) {
          storesData = bRes.brands;
          renderStores();
        }

        if (uRes.success) {
          connectedUsersData = uRes.users || [];
        }

        if (oRes.success) {
          ordersData = oRes.orders || [];
        }
      } catch(err) {}
    }

    // Realistic Live Telemetry Sensor Fluctuations (Every 3.5 seconds)
    setInterval(() => {
      const delta = Math.floor(Math.random() * 3) + 1;
      baseFootfall += delta;
      const elem = document.getElementById('metric-footfall');
      if (elem) elem.innerText = baseFootfall.toLocaleString();
    }, 3500);

    // Poll live backend endpoints every 2.5 seconds
    setInterval(loadData, 2500);

    // Connect to Backend Realtime SSE Stream
    const evtSource = new EventSource('/api/realtime/stream');
    evtSource.onmessage = function(e) {
      try {
        const payload = JSON.parse(e.data);
        const eventsContainer = document.getElementById('live-events');
        const item = document.createElement('div');
        item.className = 'p-2.5 rounded-xl bg-blue-50 border border-blue-200 flex items-start space-x-3 text-xs animate-in fade-in';
        item.innerHTML = '<span class="text-base">⚡</span>' +
          '<div>' +
            '<div class="font-bold text-blue-900">' + payload.type.replace(/_/g, ' ') + '</div>' +
            '<div class="text-[10px] text-blue-600">' + new Date().toLocaleTimeString() + '</div>' +
          '</div>';
        eventsContainer.prepend(item);
        loadData();
      } catch(err) {}
    };

    loadData();
  </script>
</body>
</html>`);
});

// 1. SSE Stream Endpoint
app.get('/api/realtime/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const clientId = Date.now();
  const newClient = { id: clientId, res };
  sseClients.push(newClient);

  req.on('close', () => {
    sseClients = sseClients.filter(c => c.id !== clientId);
  });
});

// 2. Authentication & Wi-Fi Gateway Routes
const pendingOtps = {};

app.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body;
  const cleanPhone = (phone || '').replace(/\D/g, '');
  const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

  if (cleanPhone) pendingOtps[cleanPhone] = generatedOtp;
  if (phone) pendingOtps[phone] = generatedOtp;

  res.json({ success: true, message: `OTP sent successfully to ${phone}`, otp: generatedOtp });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { phone, otp, name } = req.body;
  const cleanPhone = (phone || '').replace(/\D/g, '');
  const expectedOtp = pendingOtps[cleanPhone] || pendingOtps[phone];

  if (!otp || String(otp).trim() !== String(expectedOtp).trim()) {
    return res.status(400).json({ success: false, message: 'Invalid OTP entered. Please check the code displayed above.' });
  }

  if (cleanPhone) delete pendingOtps[cleanPhone];
  if (phone) delete pendingOtps[phone];

  const guestName = name || 'Valued Shopper';
  let existingUser = connectedUsers.find(u => u.phone === phone || u.phone.replace(/\D/g, '') === cleanPhone);
  if (!existingUser) {
    existingUser = {
      id: 'usr-' + Date.now(),
      name: guestName,
      phone: phone || '+91 98000 00000',
      macAddress: 'FE:88:99:A1:B2:C3',
      ipAddress: '192.168.10.' + (Math.floor(Math.random() * 150) + 100),
      connectionTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sessionDuration: 'Just connected',
      visitedStores: [],
      dataUsed: '15 MB',
      status: 'Active',
      vipStatus: false,
      zone: 'Ground Floor Atrium',
      deviceType: 'iOS'
    };
    connectedUsers.unshift(existingUser);
  } else {
    existingUser.status = 'Active';
    if (name) existingUser.name = name;
  }

  broadcastEvent('GUEST_CHECKIN', existingUser);
  res.json({ success: true, token: 'jwt_axionix_secret_token_' + Date.now(), user: existingUser });
});

app.post('/api/auth/disconnect', (req, res) => {
  const { phone, userId } = req.body;
  const cleanPhone = (phone || '').replace(/\D/g, '');
  const user = connectedUsers.find(u => u.id === userId || u.phone === phone || (u.phone && u.phone.replace(/\D/g, '') === cleanPhone));
  if (user) {
    user.status = 'Disconnected';
    broadcastEvent('GUEST_DISCONNECT', user);
    return res.json({ success: true, message: 'User disconnected successfully', user });
  }
  res.status(404).json({ success: false, message: 'User not found' });
});

app.get('/api/auth/connected-users', (req, res) => {
  res.json({ success: true, users: connectedUsers });
});

app.post('/api/auth/visit-store', (req, res) => {
  const { phone, storeName } = req.body;
  const user = connectedUsers.find(u => u.phone === phone || u.name === phone);
  if (user) {
    if (!user.visitedStores.includes(storeName)) {
      user.visitedStores.push(storeName);
    }
  }

  const brand = brands.find(b => b.name === storeName);
  if (brand) {
    brand.visitorsToday += 1;
  }

  const log = {
    id: 'act-' + Date.now(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    userName: user ? user.name : 'Shopper',
    action: 'visited',
    detail: `Browsed ${storeName}`,
    storeName: storeName,
    badgeType: 'blue'
  };
  activityLogs.unshift(log);

  broadcastEvent('STORE_VISIT', { user, storeName, visitorsToday: brand ? brand.visitorsToday : 0 });
  res.json({ success: true, visitorsToday: brand ? brand.visitorsToday : 0 });
});

// 3. Brands & Store Directory Routes
app.get('/api/brands', (req, res) => {
  res.json({ success: true, brands: brands });
});

// 4. Coupons & Redemptions Routes
app.get('/api/coupons', (req, res) => {
  res.json({ success: true, coupons: coupons });
});

app.get('/api/auth/coupon-redemptions', (req, res) => {
  res.json({ success: true, redemptions: couponRedemptions });
});

app.post('/api/auth/apply-coupon', (req, res) => {
  const { couponCode, customerName, customerPhone, storeName, savingsAmount } = req.body;
  const cpn = coupons.find(c => c.code.toUpperCase() === (couponCode || '').toUpperCase());

  const cleanP = (customerPhone || '').replace(/\D/g, '');
  const existingRedemption = couponRedemptions.find(r =>
    (r.couponCode || '').toUpperCase() === (couponCode || '').toUpperCase() &&
    ((r.customerPhone && r.customerPhone.replace(/\D/g, '') === cleanP) || r.customerName === customerName)
  );

  if (existingRedemption) {
    return res.json({ success: true, redemption: existingRedemption, duplicate: true });
  }

  if (cpn) {
    cpn.redeemedCount += 1;
  }

  const redemption = {
    id: 'rdm-' + Date.now(),
    couponId: cpn ? cpn.id : 'cpn-custom',
    couponCode: couponCode || 'PROMO',
    customerName: customerName && customerName.trim() ? customerName : 'Reynold Ricky',
    customerPhone: customerPhone || '+91 98987 65432',
    redeemedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    storeName: storeName || (cpn ? cpn.storeName : 'Concierge Store'),
    discountApplied: cpn ? cpn.discount : 'Promo Discount',
    savingsAmount: savingsAmount ? `₹${Number(savingsAmount).toLocaleString()} Saved` : '₹1,500 Saved',
    channel: 'WiFi Captive Portal',
    orderNumber: '#AX-' + Math.floor(1000 + Math.random() * 9000),
    vipStatus: true
  };

  couponRedemptions.unshift(redemption);
  broadcastEvent('COUPON_REDEEMED', redemption);
  res.json({ success: true, redemption });
});


// 5. Orders & POS Transactions Routes
app.get('/api/orders', (req, res) => {
  res.json({ success: true, orders: orders });
});

app.post('/api/orders', (req, res) => {
  const { storeName, customerName, customerPhone, items, totalAmount, paymentMethod, appliedCoupon } = req.body;
  const newOrder = {
    id: 'ORD-' + (orders.length + 1091),
    orderNumber: '#AX-' + (orders.length + 1091),
    customerName: customerName && customerName.trim() ? customerName : 'Reynold Ricky',
    customerPhone: customerPhone || '+91 98987 65432',
    storeName: storeName || 'Grand Mall Concierge',
    storeCategory: 'Fashion',
    itemsCount: items ? items.reduce((a, b) => a + (b.quantity || 1), 0) : 1,
    itemsList: items ? items.map(i => `${i.name} (x${i.quantity || 1})`) : ['Concierge Item'],
    items: items || [],
    totalAmount: Number(totalAmount) || 1200,
    appliedCoupon: appliedCoupon || null,
    orderType: 'Store Pickup',
    paymentMethod: paymentMethod || 'AXIONIX Verified POS',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    status: 'Completed'
  };

  orders.unshift(newOrder);

  if (appliedCoupon) {
    const couponRedemption = {
      id: 'rdm-' + Date.now(),
      couponId: 'cpn-' + appliedCoupon,
      couponCode: appliedCoupon,
      customerName: customerName && customerName.trim() ? customerName : 'Reynold Ricky',
      customerPhone: customerPhone || '+91 98987 65432',
      redeemedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      storeName: storeName,
      discountApplied: 'Applied at Checkout',
      savingsAmount: `₹${req.body.discountAmount ? Number(req.body.discountAmount).toLocaleString() : '1,500'} Saved`,
      channel: 'WiFi Captive Portal',
      orderNumber: newOrder.orderNumber,
      vipStatus: true
    };
    couponRedemptions.unshift(couponRedemption);
    broadcastEvent('COUPON_REDEEMED', couponRedemption);
  }

  const brand = brands.find(b => b.name === storeName);
  if (brand) {
    brand.revenueToday += newOrder.totalAmount;
    brand.ordersCount += 1;
  }

  const log = {
    id: 'act-' + Date.now(),
    timestamp: newOrder.timestamp,
    userName: newOrder.customerName,
    action: 'ordered',
    detail: `Order ${newOrder.orderNumber} at ${storeName} (₹${newOrder.totalAmount.toLocaleString()})`,
    storeName: storeName,
    badgeType: 'purple'
  };
  activityLogs.unshift(log);

  broadcastEvent('NEW_ORDER', newOrder);
  res.json({ success: true, order: newOrder });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (order) {
    order.status = req.body.status;
    broadcastEvent('ORDER_STATUS_UPDATE', order);
    return res.json({ success: true, order });
  }
  res.status(404).json({ success: false, message: 'Order not found' });
});

// 6. VIP Reservations Routes
app.get('/api/reservations', (req, res) => {
  res.json({ success: true, reservations: reservations });
});

app.post('/api/reservations', (req, res) => {
  const { storeName, guestName, guestPhone, partySize, timeSlot, specialNotes } = req.body;
  const newRes = {
    id: 'RES-' + (reservations.length + 303),
    refCode: 'RES-' + Math.floor(1000 + Math.random() * 9000),
    guestName: guestName || 'yoshi',
    guestPhone: guestPhone || '+91 84950 93170',
    storeName: storeName || 'Starbucks Reserve',
    partySize: Number(partySize) || 2,
    timeSlot: timeSlot || '17:00 PM',
    date: new Date().toISOString().split('T')[0],
    status: 'Confirmed',
    specialNotes: specialNotes || 'VIP Fitting Suite'
  };

  reservations.unshift(newRes);

  const brand = brands.find(b => b.name === storeName);
  if (brand) {
    brand.reservationsCount += 1;
  }

  broadcastEvent('NEW_RESERVATION', newRes);
  res.json({ success: true, reservation: newRes });
});

// 7. Feature 02 — Phone OTP Auth Routes
app.post('/api/auth/send-otp', (req, res) => {
  const { phone, name } = req.body;
  if (!phone) return res.status(400).json({ success: false, message: 'Phone number required' });
  
  const otp = '123456'; // Simulated 6-digit SMS OTP
  otpSessions[phone] = {
    otp,
    expiresAt: Date.now() + 30 * 60 * 1000,
    name: name || 'Mall Guest'
  };

  res.json({ success: true, message: 'OTP sent via SMS', phone, otpHint: '123456' });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { phone, otp, name } = req.body;
  const session = otpSessions[phone];

  if (otp !== '123456' && (!session || session.otp !== otp)) {
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP code' });
  }

  delete otpSessions[phone];

  let user = connectedUsers.find(u => u.phone === phone);
  if (!user) {
    user = {
      id: 'usr-' + Date.now(),
      name: name || (session ? session.name : 'Mall Guest'),
      phone,
      macAddress: 'A4:C3:F0:' + Math.floor(10 + Math.random() * 89) + ':99:A1',
      ipAddress: '192.168.10.' + Math.floor(100 + Math.random() * 150),
      connectionTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sessionDuration: '1 min',
      visitedStores: ['Grand Mall Atrium'],
      dataUsed: '12 MB',
      status: 'Active',
      vipStatus: false,
      zone: 'Central Atrium',
      deviceType: 'Mobile'
    };
    connectedUsers.unshift(user);
    broadcastEvent('USER_CONNECTED', user);
  }

  // Ensure Loyalty Account exists
  if (!loyaltyAccounts[phone]) {
    loyaltyAccounts[phone] = {
      userId: user.id,
      name: user.name,
      pointsBalance: 500,
      tier: 'Bronze',
      lifetimePoints: 500
    };
  }

  // Ensure Wallet exists
  if (!mallWallets[phone]) {
    mallWallets[phone] = {
      phone,
      name: user.name,
      balance: 1000,
      familyMembers: [],
      transactions: [{ id: 'tx-' + Date.now(), amount: 1000, type: 'credit', reference: 'Welcome Bonus', timestamp: 'Just now' }]
    };
  }

  res.json({
    success: true,
    token: 'axionix-jwt-session-' + Date.now(),
    user,
    loyalty: loyaltyAccounts[phone],
    wallet: mallWallets[phone]
  });
});

// 8. Feature 03 — Loyalty Points & Tier Routes
app.get('/api/loyalty/:phone', (req, res) => {
  const account = loyaltyAccounts[req.params.phone] || { pointsBalance: 0, tier: 'Bronze', lifetimePoints: 0 };
  res.json({ success: true, loyalty: account });
});

app.post('/api/loyalty/earn', (req, res) => {
  const { phone, amountSpent, isMallPay } = req.body;
  let account = loyaltyAccounts[phone];
  if (!account) {
    account = { userId: 'usr-' + Date.now(), name: 'Customer', pointsBalance: 0, tier: 'Bronze', lifetimePoints: 0 };
    loyaltyAccounts[phone] = account;
  }

  const multiplier = isMallPay ? 2 : 1;
  const pointsEarned = Math.floor((Number(amountSpent) || 0) / 10) * multiplier;
  account.pointsBalance += pointsEarned;
  account.lifetimePoints += pointsEarned;

  // Tier calculation
  const oldTier = account.tier;
  if (account.lifetimePoints >= 15000) account.tier = 'Platinum';
  else if (account.lifetimePoints >= 5000) account.tier = 'Gold';
  else if (account.lifetimePoints >= 1000) account.tier = 'Silver';
  else account.tier = 'Bronze';

  if (oldTier !== account.tier) {
    broadcastEvent('TIER_UPGRADE', { phone, oldTier, newTier: account.tier, name: account.name });
  }

  res.json({ success: true, pointsEarned, loyalty: account });
});

app.post('/api/loyalty/redeem', (req, res) => {
  const { phone, pointsToRedeem } = req.body;
  const account = loyaltyAccounts[phone];
  if (!account || account.pointsBalance < pointsToRedeem) {
    return res.status(400).json({ success: false, message: 'Insufficient loyalty points' });
  }

  const discountAmount = Math.floor(pointsToRedeem / 10); // 500 pts = ₹50 discount
  account.pointsBalance -= pointsToRedeem;

  res.json({ success: true, discountAmount, remainingPoints: account.pointsBalance });
});

// 9. Feature 06 — QR Scanner & Wayfinder Routes
app.get('/api/qr/:type/:id', (req, res) => {
  const { type, id } = req.params;
  if (type === 'store') {
    const store = brands.find(b => b.id === id || b.name.toLowerCase().includes(id.toLowerCase()));
    return res.json({ success: true, type: 'store', data: store || brands[0] });
  }
  if (type === 'coupon') {
    const cpn = coupons.find(c => c.id === id || c.code === id);
    return res.json({ success: true, type: 'coupon', data: cpn || coupons[0] });
  }
  if (type === 'wayfinder') {
    return res.json({ success: true, type: 'wayfinder', zone: 'Central Atrium', mapUrl: '/wayfinder' });
  }
  res.json({ success: true, type: 'product', data: { id, name: 'Featured Item', price: 2990 } });
});

app.post('/api/qr/scan', (req, res) => {
  const { type, id, userName } = req.body;
  const log = {
    id: 'act-' + Date.now(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    userName: userName || 'Mall Guest',
    action: 'scanned_qr',
    detail: `Scanned ${type.toUpperCase()} QR code [${id}]`,
    storeName: 'Wayfinder Station',
    badgeType: 'emerald'
  };
  activityLogs.unshift(log);
  broadcastEvent('QR_SCAN', log);
  res.json({ success: true, log });
});

// 10. Feature 07 — Digital Receipts Routes
app.post('/api/receipts/send-email', (req, res) => {
  const { order, email } = req.body;
  const log = {
    id: 'aud-' + Date.now(),
    admin_id: 'adm-001',
    admin_name: 'System Auto',
    action: 'EMAIL_RECEIPT_SENT',
    resource_type: 'order',
    resource_id: order?.id || 'ORD-GENERIC',
    details: `Digital HTML receipt sent to ${email || order?.customerEmail || 'guest@axionix.mall'}`,
    created_at: new Date().toISOString()
  };
  adminAuditLogs.unshift(log);
  res.json({ success: true, message: `Receipt sent to ${email || 'customer email'}` });
});

app.post('/api/receipts/send-sms', (req, res) => {
  const { phone, message } = req.body;
  res.json({ success: true, message: `SMS sent to ${phone}` });
});

// 11. Feature 08 — Advanced Reservation Management Routes
app.get('/api/reservations/availability', (req, res) => {
  const { store, date } = req.query;
  const slots = [
    { time: '11:00 AM', available: true, remainingTables: 5 },
    { time: '13:00 PM', available: true, remainingTables: 3 },
    { time: '15:00 PM', available: true, remainingTables: 8 },
    { time: '17:00 PM', available: true, remainingTables: 2 },
    { time: '19:00 PM', available: false, remainingTables: 0 },
    { time: '21:00 PM', available: true, remainingTables: 6 }
  ];
  res.json({ success: true, store, date: date || 'Today', slots });
});

app.post('/api/reservations/:id/no-show', (req, res) => {
  const resv = reservations.find(r => r.id === req.params.id);
  if (resv) {
    resv.status = 'No-show';
    broadcastEvent('RESERVATION_NO_SHOW', resv);
    return res.json({ success: true, reservation: resv });
  }
  res.status(404).json({ success: false, message: 'Reservation not found' });
});

app.post('/api/reservations/waitlist', (req, res) => {
  const { storeName, guestName, guestPhone, partySize, timeSlot } = req.body;
  const item = { id: 'wt-' + Date.now(), storeName, guestName, guestPhone, partySize, timeSlot, createdAt: new Date().toISOString() };
  reservationWaitlist.push(item);
  res.json({ success: true, waitlist: item, position: reservationWaitlist.length });
});

// 12. Feature 09 — Push Notifications Routes
app.get('/api/notifications', (req, res) => {
  res.json({ success: true, notifications: pushNotifications });
});

app.post('/api/notifications/broadcast', (req, res) => {
  const { title, message, category, severity, targetZone } = req.body;
  const notif = {
    id: 'notif-' + Date.now(),
    title: title || 'Mall Announcement',
    message: message || 'Welcome to AXIONIX Smart Mall',
    category: category || 'General',
    severity: severity || 'info',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    zone: targetZone || 'All Zones',
    read: false
  };
  pushNotifications.unshift(notif);
  broadcastEvent('PUSH_NOTIFICATION', notif);
  res.json({ success: true, notification: notif });
});

app.post('/api/notifications/geo-trigger', (req, res) => {
  const { zoneName, userPhone } = req.body;
  const notif = {
    id: 'notif-' + Date.now(),
    title: `Welcome to ${zoneName}`,
    message: `Exclusive offer available in ${zoneName}! Check store directory for discounts.`,
    category: 'GeoPush',
    severity: 'info',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    zone: zoneName,
    read: false
  };
  pushNotifications.unshift(notif);
  broadcastEvent('PUSH_NOTIFICATION', notif);
  res.json({ success: true, notification: notif });
});

// 13. Feature 10 — Admin Audit Log Routes
app.get('/api/audit-logs', (req, res) => {
  res.json({ success: true, auditLogs: adminAuditLogs });
});

app.post('/api/audit-logs', (req, res) => {
  const { admin_id, admin_name, action, resource_type, resource_id, details } = req.body;
  const log = {
    id: 'aud-' + Date.now(),
    admin_id: admin_id || 'adm-001',
    admin_name: admin_name || 'Super Admin',
    action: action || 'ADMIN_ACTION',
    resource_type: resource_type || 'system',
    resource_id: resource_id || 'sys-0',
    details: details || 'Performed admin operation',
    created_at: new Date().toISOString()
  };
  adminAuditLogs.unshift(log);
  res.json({ success: true, log });
});

// 14. Feature 11 — Integrated Mall Pay Wallet Routes
app.get('/api/wallets/:phone', (req, res) => {
  const wallet = mallWallets[req.params.phone] || { phone: req.params.phone, balance: 0, familyMembers: [], transactions: [] };
  res.json({ success: true, wallet });
});

app.post('/api/wallets/topup', (req, res) => {
  const { phone, amount, paymentMethod } = req.body;
  let wallet = mallWallets[phone];
  if (!wallet) {
    wallet = { phone, name: 'Customer', balance: 0, familyMembers: [], transactions: [] };
    mallWallets[phone] = wallet;
  }
  const topupAmount = Number(amount) || 1000;
  wallet.balance += topupAmount;
  const tx = { id: 'tx-' + Date.now(), amount: topupAmount, type: 'credit', reference: paymentMethod || 'UPI Top-Up', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
  wallet.transactions.unshift(tx);
  res.json({ success: true, balance: wallet.balance, transaction: tx });
});

app.post('/api/wallets/pay', (req, res) => {
  const { phone, amount, storeName } = req.body;
  const wallet = mallWallets[phone];
  const payAmount = Number(amount) || 0;

  if (!wallet || wallet.balance < payAmount) {
    return res.status(400).json({ success: false, message: 'Insufficient Mall Pay wallet balance' });
  }

  wallet.balance -= payAmount;
  const tx = { id: 'tx-' + Date.now(), amount: payAmount, type: 'debit', reference: `Order at ${storeName || 'Mall Store'}`, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
  wallet.transactions.unshift(tx);

  // Mall Pay grants 2x Loyalty Points!
  let loyalty = loyaltyAccounts[phone];
  if (loyalty) {
    const pointsEarned = Math.floor(payAmount / 10) * 2;
    loyalty.pointsBalance += pointsEarned;
    loyalty.lifetimePoints += pointsEarned;
  }

  res.json({ success: true, remainingBalance: wallet.balance, transaction: tx });
});

app.post('/api/wallets/family', (req, res) => {
  const { primaryPhone, familyPhone } = req.body;
  const wallet = mallWallets[primaryPhone];
  if (wallet) {
    wallet.familyMembers.push(familyPhone);
    return res.json({ success: true, familyMembers: wallet.familyMembers });
  }
  res.status(404).json({ success: false, message: 'Primary wallet not found' });
});

// 15. Feature 12 — Inventory Management Routes
app.patch('/api/products/:id/stock', (req, res) => {
  const { id } = req.params;
  const { quantity, operation, storeName } = req.body;
  let updatedItem = null;

  brands.forEach(b => {
    b.items?.forEach(item => {
      if (item.id === id) {
        if (operation === 'set') item.stock = quantity;
        else if (operation === 'add') item.stock = (item.stock || 20) + quantity;
        else item.stock = Math.max(0, (item.stock || 20) - quantity);
        updatedItem = item;

        if ((item.stock || 20) < 5) {
          broadcastEvent('STOCK_ALERT', { storeName: b.name, item: item.name, currentStock: item.stock });
        }
      }
    });
  });

  res.json({ success: true, item: updatedItem || { id, stock: quantity } });
});

app.post('/api/inventory/reorder', (req, res) => {
  const { storeName, itemName, quantity } = req.body;
  const notif = {
    id: 'notif-' + Date.now(),
    title: `Restock Request — ${storeName}`,
    message: `Requested ${quantity || 50} units of ${itemName}`,
    category: 'Inventory',
    severity: 'warning',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    zone: 'Inventory Control',
    read: false
  };
  pushNotifications.unshift(notif);
  broadcastEvent('RESTOCK_REQUEST', notif);
  res.json({ success: true, message: 'Restock task dispatched to admin queue' });
});

// 16. Feature 13 — Customer Segmentation & Campaigns Routes
app.get('/api/customer-segments', (req, res) => {
  const segments = [
    { id: 'seg-1', name: 'High Spenders (>₹50,000)', count: 42, avgSpend: '₹145,000', description: 'VIP customers with high transaction totals' },
    { id: 'seg-2', name: 'Food Lovers', count: 128, avgSpend: '₹1,450', description: '>60% store visits in Food category' },
    { id: 'seg-3', name: 'Luxury Browsers', count: 85, avgSpend: '₹0', description: 'Visited 2+ luxury boutiques without purchasing' },
    { id: 'seg-4', name: 'First-Time Visitors', count: 210, avgSpend: '₹3,200', description: 'First WiFi connection session today' },
    { id: 'seg-5', name: 'Churned VIPs', count: 18, avgSpend: '₹88,000', description: 'VIP status last month, absent for 30+ days' }
  ];
  res.json({ success: true, segments });
});

app.post('/api/campaigns/target-broadcast', (req, res) => {
  const { segmentName, couponCode, message } = req.body;
  const notif = {
    id: 'notif-' + Date.now(),
    title: `Exclusive Segment Perk — ${segmentName}`,
    message: message || `Use coupon code ${couponCode} for special discount!`,
    category: 'Campaign',
    severity: 'info',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    zone: 'All Mall',
    read: false
  };
  pushNotifications.unshift(notif);
  broadcastEvent('SEGMENT_CAMPAIGN', notif);
  res.json({ success: true, notification: notif });
});

// 17. Feature 14 — Multi-Mall Management Routes
app.get('/api/malls', (req, res) => {
  res.json({ success: true, malls });
});

app.post('/api/malls/clone-store', (req, res) => {
  const { sourceStoreId, targetMallId } = req.body;
  const store = brands.find(b => b.id === sourceStoreId);
  if (store) {
    const cloned = { ...store, id: 'cln-' + Date.now(), mall_id: targetMallId };
    return res.json({ success: true, clonedStore: cloned });
  }
  res.status(404).json({ success: false, message: 'Source store not found' });
});

// 18. Feature 15 — CCTV / Sensors Integration Routes
app.get('/api/sensors', (req, res) => {
  res.json({ success: true, zones: mallZones, sensors: sensorNodes });
});

app.post('/api/sensors/footfall', (req, res) => {
  const { zone_id, count, direction } = req.body;
  const zone = mallZones.find(z => z.id === zone_id);
  if (zone) {
    if (direction === 'in') zone.count += count || 1;
    else zone.count = Math.max(0, zone.count - (count || 1));

    if (zone.count > zone.capacity) {
      broadcastEvent('OCCUPANCY_ALERT', { zone_name: zone.zone_name, count: zone.count, capacity: zone.capacity });
    }
  }
  const event = { id: 'evt-' + Date.now(), zone_id, count, direction, recorded_at: new Date().toISOString() };
  sensorEvents.unshift(event);
  broadcastEvent('SENSOR_EVENT', event);
  res.json({ success: true, zone, event });
});

app.get('/api/sensors/analytics', (req, res) => {
  const history7Days = [
    { day: 'Mon', footfall: 14200, avgDwellMins: 45 },
    { day: 'Tue', footfall: 15800, avgDwellMins: 48 },
    { day: 'Wed', footfall: 16400, avgDwellMins: 52 },
    { day: 'Thu', footfall: 17100, avgDwellMins: 50 },
    { day: 'Fri', footfall: 22400, avgDwellMins: 68 },
    { day: 'Sat', footfall: 31200, avgDwellMins: 84 },
    { day: 'Sun', footfall: 28900, avgDwellMins: 79 }
  ];
  res.json({ success: true, history: history7Days });
});

// 7. Admin Metrics Routes
app.get('/api/admin/metrics', (req, res) => {
  const { comparison } = req.query;
  let multiplier = 1;
  if (comparison === 'yesterday') multiplier = 0.92;
  if (comparison === 'last_week') multiplier = 0.84;

  const brandRev = brands.reduce((acc, b) => acc + b.revenueToday, 0);
  const orderRev = orders.reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);
  const totalRevenue = Math.round((brandRev + orderRev) * multiplier);
  const storeVisits = Math.round(brands.reduce((acc, b) => acc + b.visitorsToday, 0) * multiplier);
  const totalFootfall = storeVisits;
  const activeUsers = connectedUsers.filter(u => u.status === 'Active').length;
  const totalUsers = connectedUsers.length;
  const totalOrders = orders.length;
  const totalReservations = reservations.length;
  const totalRedemptions = couponRedemptions.length;

  res.json({
    success: true,
    totalRevenue,
    totalFootfall,
    storeVisits,
    activeUsers,
    totalUsers,
    activeStores: brands.length,
    totalOrders,
    totalReservations,
    totalRedemptions,
    comparison: comparison || 'today',
    revenueSparkline: [620000, 810000, 990000, 1150000, 1310000, 1410000, totalRevenue]
  });
});

app.get('/api/admin/backup/export', (req, res) => {
  res.json({
    exportTimestamp: new Date().toISOString(),
    brands,
    connectedUsers,
    orders,
    reservations,
    coupons,
    couponRedemptions,
    activityLogs
  });
});

// Initialize Live Data Hydration from Supabase
async function hydrateBackendFromSupabase() {
  try {
    const { data: supaBrands } = await supabase.from('brands').select('*');
    if (supaBrands && supaBrands.length > 0) {
      supaBrands.forEach(sb => {
        const match = brands.find(b => b.name.toLowerCase() === sb.name.toLowerCase() || b.id === sb.id);
        if (match) {
          match.id = sb.id;
          match.name = sb.name;
          match.category = sb.category || match.category;
          match.floor = sb.floor || match.floor;
          match.zone = sb.zone || match.zone;
          match.status = sb.status || match.status;
          match.openHours = sb.open_hours || match.openHours;
          match.rating = sb.rating || match.rating;
          match.visitorsToday = match.visitorsToday || 0;
          match.ordersCount = match.ordersCount || 0;
          match.revenueToday = match.revenueToday || 0;
          match.reservationsCount = match.reservationsCount || 0;
        } else {
          brands.push({
            id: sb.id,
            name: sb.name,
            category: sb.category || 'General',
            floor: sb.floor || 'Ground Floor',
            zone: sb.zone || 'Central Atrium',
            visitorsToday: 0,
            ordersCount: 0,
            reservationsCount: 0,
            conversionRate: 0,
            revenueToday: 0,
            status: sb.status || 'open',
            manager: 'Store Manager',
            phone: '+91 80 4930 1000',
            openHours: sb.open_hours || '10:00 AM - 10:00 PM',
            rating: sb.rating || 4.9,
            logo: '🛍️',
            items: []
          });
        }
      });
    }

    const { data: supaOrders } = await supabase.from('orders').select('*, order_items(*, products(*))').order('created_at', { ascending: false });
    if (supaOrders && supaOrders.length > 0) {
      const mappedOrders = supaOrders.map(o => ({
        id: o.id,
        orderNumber: o.order_number || `#AX-${o.id.slice(0, 4).toUpperCase()}`,
        customerName: o.customer_name || 'Mall Guest',
        customerPhone: o.customer_phone || '+91 98000 00000',
        storeName: o.store_name || 'Mall Store',
        storeCategory: 'Fashion',
        itemsCount: o.order_items?.length || 1,
        itemsList: o.order_items?.map(i => `${i.products?.name || 'Item'} (x${i.quantity || 1})`) || ['Store Purchase'],
        totalAmount: Number(o.total_amount) || Number(o.subtotal) || 0,
        orderType: o.order_type || 'Store Pickup',
        paymentMethod: o.payment_method || 'Credit Card',
        timestamp: o.created_at ? new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
        status: o.status || 'Completed'
      }));
      orders.unshift(...mappedOrders);
    }

    const { data: supaRes } = await supabase.from('reservations').select('*').order('created_at', { ascending: false });
    if (supaRes && supaRes.length > 0) {
      const mappedRes = supaRes.map(r => ({
        id: r.id,
        refCode: r.ref_code || `RES-${r.id.slice(0, 4).toUpperCase()}`,
        guestName: r.guest_name || 'Guest User',
        guestPhone: r.guest_phone || '+91 98000 00000',
        storeName: 'Mall Store',
        partySize: Number(r.party_size) || 2,
        timeSlot: r.time_slot || '17:00 PM',
        date: r.created_at ? r.created_at.split('T')[0] : 'Today',
        status: r.status || 'Confirmed',
        specialNotes: r.notes || 'VIP Fitting Suite'
      }));
      reservations.unshift(...mappedRes);
    }
  } catch (err) {
    console.warn('[AXIONIX Backend] Supabase startup hydration note:', err.message);
  }
}

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`⚡ AXIONIX Backend Microservice listening on http://localhost:${PORT}`);
    hydrateBackendFromSupabase();
  });
} else {
  hydrateBackendFromSupabase();
}

export default app;
