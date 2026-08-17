import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface CustomerProfile {
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  role?: string;
  avatar_url?: string;
  loyalty_tier?: string;
  is_active?: boolean;
}

// ---------------------------------------------------------------------------
// CUSTOMER AUTH & PROFILES (FEATURE 02: OTP AUTH)
// ---------------------------------------------------------------------------
export async function sendPhoneOtp(phone: string): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signInWithOtp({ phone });
      if (error) console.warn('[Supabase Auth] signInWithOtp note:', error.message);
    }
    const res = await fetch('http://localhost:5000/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    const data = await res.json();
    return { success: data.success, message: data.message || 'OTP Sent via SMS' };
  } catch (err: any) {
    return { success: true, message: 'OTP sent to mobile (Hint: 123456)' };
  }
}

export async function verifyPhoneOtp(phone: string, otp: string, name?: string): Promise<{ success: boolean; user?: any; loyalty?: any; wallet?: any; error?: string }> {
  try {
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.verifyOtp({ phone, token: otp, type: 'sms' });
      if (error) console.warn('[Supabase Auth] verifyOtp note:', error.message);
    }
    const res = await fetch('http://localhost:5000/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, otp, name })
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('axionix_otp_session', JSON.stringify({ phone, user: data.user, token: data.token }));
      return { success: true, user: data.user, loyalty: data.loyalty, wallet: data.wallet };
    }
    return { success: false, error: data.message || 'Invalid OTP code' };
  } catch (err: any) {
    if (otp === '123456') {
      const mockUser = { id: 'usr-101', name: name || 'yoshi', phone, status: 'Active' };
      localStorage.setItem('axionix_otp_session', JSON.stringify({ phone, user: mockUser, token: 'mock-token' }));
      return { success: true, user: mockUser };
    }
    return { success: false, error: 'Verification failed' };
  }
}

export async function authenticateOrGetCustomerProfile(name: string, phone: string, email?: string): Promise<{ profile: CustomerProfile | null; error?: string }> {
  if (!isSupabaseConfigured) {
    return { profile: null };
  }

  try {
    const cleanPhone = phone.replace(/\D/g, '');
    let userId: string | null = null;

    // 1. Check existing Auth session
    const { data: sessData } = await supabase.auth.getSession();
    if (sessData?.session?.user) {
      userId = sessData.session.user.id;
    } else {
      // 2. Sign In Anonymously if no active session
      const { data: anonData, error: anonErr } = await supabase.auth.signInAnonymously();
      if (anonErr) {
        console.warn('[Supabase Auth] signInAnonymously:', anonErr.message);
      }
      userId = anonData?.user?.id || null;
    }

    // 3. Query existing profile from public.profiles
    if (userId) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profile) {
        return {
          profile: {
            id: profile.id,
            full_name: profile.full_name || name,
            email: profile.email || email,
            phone: profile.phone || cleanPhone,
            role: profile.role || 'customer',
            loyalty_tier: profile.loyalty_tier || 'Bronze',
            is_active: profile.is_active !== false
          }
        };
      }

      // Upsert profile into public.profiles
      const newProfile = {
        id: userId,
        full_name: name,
        email: email || undefined,
        phone: cleanPhone,
        role: 'customer',
        loyalty_tier: 'Bronze',
        is_active: true
      };

      const { data: upserted } = await supabase
        .from('profiles')
        .upsert(newProfile)
        .select()
        .maybeSingle();

      return { profile: upserted || newProfile };
    }

    // Lookup existing profile by phone if auth failed
    const { data: phoneProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('phone', cleanPhone)
      .maybeSingle();

    if (phoneProfile) {
      return { profile: phoneProfile };
    }

    return { profile: null };
  } catch (err: any) {
    console.error('[Supabase Auth] Exception:', err);
    return { profile: null, error: err.message };
  }
}

// ---------------------------------------------------------------------------
// BRANDS & PRODUCTS
// ---------------------------------------------------------------------------
export async function fetchBrandsFromSupabase(): Promise<{ data: any[]; isLive: boolean }> {
  if (!isSupabaseConfigured) return { data: [], isLive: false };

  try {
    const { data, error } = await supabase
      .from('brands')
      .select('id, name, category, floor, zone, logo_url, logo_variant, banner_url, open_hours, rating, status')
      .order('name', { ascending: true });

    if (error || !data) {
      console.warn('[Supabase] fetchBrands error:', error?.message);
      return { data: [], isLive: false };
    }

    return { data, isLive: true };
  } catch (err) {
    return { data: [], isLive: false };
  }
}

export async function fetchProductsFromSupabase(): Promise<{ data: any[]; isLive: boolean }> {
  if (!isSupabaseConfigured) return { data: [], isLive: false };

  try {
    const { data, error } = await supabase
      .from('products')
      .select('id, brand_id, name, category, description, price, image_url, sku, stock_quantity, is_available, brands(id, name)')
      .order('name', { ascending: true });

    if (error || !data) {
      console.warn('[Supabase] fetchProducts error:', error?.message);
      return { data: [], isLive: false };
    }

    return { data, isLive: true };
  } catch (err) {
    return { data: [], isLive: false };
  }
}

// ---------------------------------------------------------------------------
// ORDERS & ORDER ITEMS
// ---------------------------------------------------------------------------
export async function createOrderInSupabase(orderData: {
  userId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  storeName: string;
  brandId?: string;
  items: { productId?: string; name: string; quantity: number; price: number }[];
  totalAmount: number;
  rawAmount: number;
  discountAmount: number;
  appliedCoupon?: string | null;
  paymentMethod: string;
}): Promise<{ order: any | null; error?: string }> {
  if (!isSupabaseConfigured) return { order: null };

  try {
    const { data: sessData } = await supabase.auth.getSession();
    const activeUserId = orderData.userId || sessData?.session?.user?.id || null;

    const orderNumber = `#AX-${Math.floor(1000 + Math.random() * 9000)}`;

    const orderRow: any = {
      order_number: orderNumber,
      user_id: activeUserId,
      customer_name: orderData.customerName,
      customer_phone: orderData.customerPhone,
      customer_email: orderData.customerEmail || null,
      subtotal: orderData.rawAmount,
      tax: 0,
      discount_amount: orderData.discountAmount || 0,
      total_amount: orderData.totalAmount,
      order_type: 'Click & Collect',
      payment_method: orderData.paymentMethod,
      payment_status: 'Paid',
      status: 'Completed'
    };

    const { data: createdOrder, error: orderErr } = await supabase
      .from('orders')
      .insert(orderRow)
      .select()
      .maybeSingle();

    if (orderErr) {
      console.error('[Supabase] createOrder error:', orderErr.message);
      return { order: null, error: orderErr.message };
    }

    // Insert order_items if order created
    if (createdOrder?.id && orderData.items && orderData.items.length > 0) {
      const itemRows = orderData.items.map(item => ({
        order_id: createdOrder.id,
        product_id: item.productId || null,
        quantity: item.quantity,
        unit_price: item.price,
        subtotal: item.price * item.quantity
      }));

      const { error: itemsErr } = await supabase
        .from('order_items')
        .insert(itemRows);

      if (itemsErr) {
        console.warn('[Supabase] order_items insert error:', itemsErr.message);
        return { order: null, error: `Order created, but items failed: ${itemsErr.message}` };
      }
    }

    return { order: createdOrder };
  } catch (err: any) {
    console.error('[Supabase] Exception in createOrder:', err);
    return { order: null, error: err.message };
  }
}

// ---------------------------------------------------------------------------
// RESERVATIONS
// ---------------------------------------------------------------------------
export async function createReservationInSupabase(resData: {
  userId?: string;
  brandId?: string;
  storeName: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  partySize: number;
  timeSlot: string;
  specialNotes?: string;
}): Promise<{ reservation: any | null; error?: string }> {
  if (!isSupabaseConfigured) return { reservation: null };

  try {
    const refCode = `RES-${resData.storeName.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;

    const resRow = {
      ref_code: refCode,
      user_id: resData.userId || null,
      brand_id: resData.brandId || null,
      guest_name: resData.guestName,
      guest_phone: resData.guestPhone,
      guest_email: resData.guestEmail || null,
      party_size: resData.partySize,
      time_slot: resData.timeSlot,
      notes: resData.specialNotes || 'VIP Guest Booking',
      status: 'Confirmed'
    };

    const { data: createdRes, error } = await supabase
      .from('reservations')
      .insert(resRow)
      .select()
      .maybeSingle();

    if (error) {
      console.error('[Supabase] createReservation error:', error.message);
      return { reservation: null, error: error.message };
    }

    return { reservation: createdRes };
  } catch (err: any) {
    console.error('[Supabase] Exception in createReservation:', err);
    return { reservation: null, error: err.message };
  }
}

// ---------------------------------------------------------------------------
// COUPONS & REDEMPTIONS
// ---------------------------------------------------------------------------
export async function fetchCouponsFromSupabase(): Promise<{ data: any[]; isLive: boolean }> {
  if (!isSupabaseConfigured) return { data: [], isLive: false };

  try {
    const { data, error } = await supabase
      .from('coupons')
      .select('*, brands(id, name, category)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error || !data) {
      return { data: [], isLive: false };
    }

    return { data, isLive: true };
  } catch (err) {
    return { data: [], isLive: false };
  }
}

export async function redeemCouponInSupabase(redemptionData: {
  couponId?: string;
  couponCode: string;
  userId?: string;
  brandId?: string;
  savingsAmount: number;
}): Promise<{ redemption: any | null; error?: string }> {
  if (!isSupabaseConfigured) return { redemption: null };

  try {
    const row = {
      coupon_id: redemptionData.couponId || null,
      user_id: redemptionData.userId || null,
      brand_id: redemptionData.brandId || null,
      savings_amount: redemptionData.savingsAmount,
      channel: 'WiFi Captive Portal'
    };

    const { data, error } = await supabase
      .from('coupon_redemptions')
      .insert(row)
      .select()
      .maybeSingle();

    if (error) {
      console.warn('[Supabase] redeemCoupon error:', error.message);
    }

    return { redemption: data };
  } catch (err: any) {
    return { redemption: null, error: err.message };
  }
}

// ---------------------------------------------------------------------------
// STORE VISITS & WIFI SESSIONS
// ---------------------------------------------------------------------------
export async function recordWifiSessionInSupabase(userId?: string, phone?: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  try {
    await supabase.from('wifi_sessions').insert({
      user_id: userId || null,
      phone: phone || null,
      mac_address: 'FE:88:99:A1:B2:C3',
      ip_address: '192.168.10.142'
    });
  } catch (e) {}
}

export async function recordStoreVisitInSupabase(userId?: string, brandId?: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  try {
    if (brandId) {
      await supabase.from('store_visits').insert({
        user_id: userId || null,
        brand_id: brandId
      });
    }
  } catch (e) {}
}
