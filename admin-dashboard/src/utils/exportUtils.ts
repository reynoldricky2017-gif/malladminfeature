import { Order, ConnectedUser, Store, Reservation, Coupon, Campaign, CouponRedemption } from '../types';

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadOrdersCSV(orders: Order[]) {
  const headers = ['Order Number', 'Customer Name', 'Phone', 'Store Tenant', 'Category', 'Order Type', 'Payment Method', 'Items Count', 'Total Amount (INR)', 'Timestamp', 'Status'];
  const rows = orders.map(o => [
    o.orderNumber,
    o.customerName,
    o.customerPhone,
    o.storeName,
    o.storeCategory,
    o.orderType,
    o.paymentMethod,
    o.itemsCount,
    o.totalAmount,
    o.timestamp,
    o.status
  ]);
  downloadCSV(`AXIONIX_Orders_Export_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
}

export function downloadOrderReceiptTXT(order: Order) {
  const content = `================================================
            AXIONIX DIGITAL MALL RECEIPT
================================================
Order ID:       ${order.orderNumber}
Date/Time:      ${order.timestamp}
Mall Property:  Phoenix Mall Bengaluru
------------------------------------------------
CUSTOMER DETAILS:
Name:           ${order.customerName}
Phone:          ${order.customerPhone}

STORE / TENANT DETAILS:
Store Name:     ${order.storeName}
Category:       ${order.storeCategory}
Order Type:     ${order.orderType}
Payment Mode:   ${order.paymentMethod}
Status:         ${order.status}
------------------------------------------------
PURCHASED ITEMS (${order.itemsCount}):
${order.itemsList.map(item => `  - ${item}`).join('\n')}
------------------------------------------------
TOTAL AMOUNT PAID: ₹${order.totalAmount.toLocaleString()}
================================================
        Thank you for shopping at AXIONIX!
================================================
`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Receipt_${order.orderNumber}.txt`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadUsersCSV(users: ConnectedUser[]) {
  const headers = ['User ID', 'Name', 'Phone', 'MAC Address', 'IP Address', 'Connection Time', 'Session Duration', 'Zone', 'Device Type', 'Data Used', 'Status', 'VIP Status', 'Visited Stores'];
  const rows = users.map(u => [
    u.id,
    u.name,
    u.phone,
    u.macAddress,
    u.ipAddress,
    u.connectionTime,
    u.sessionDuration,
    u.zone,
    u.deviceType,
    u.dataUsed,
    u.status,
    u.vipStatus ? 'VIP' : 'Standard',
    u.visitedStores.join('; ')
  ]);
  downloadCSV(`AXIONIX_Connected_Users_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
}

export function downloadStoresCSV(stores: Store[]) {
  const headers = ['Store ID', 'Store Name', 'Category', 'Floor', 'Zone', 'Manager', 'Phone', 'Open Hours', 'Visitors Today', 'Orders Count', 'Reservations Count', 'Conversion Rate (%)', 'Revenue Today (INR)', 'Status'];
  const rows = stores.map(s => [
    s.id,
    s.name,
    s.category,
    s.floor,
    s.zone,
    s.manager,
    s.phone,
    s.openHours,
    s.visitorsToday,
    s.ordersCount,
    s.reservationsCount,
    s.conversionRate,
    s.revenueToday,
    s.status
  ]);
  downloadCSV(`AXIONIX_Store_Directory_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
}

export function downloadReservationsCSV(reservations: Reservation[]) {
  const headers = ['Ref Code', 'Guest Name', 'Phone', 'Store Tenant', 'Party Size', 'Time Slot', 'Date', 'Status', 'Special Notes'];
  const rows = reservations.map(r => [
    r.refCode,
    r.guestName,
    r.guestPhone,
    r.storeName,
    r.partySize,
    r.timeSlot,
    r.date || 'Today',
    r.status,
    r.specialNotes || r.specialRequest || ''
  ]);
  downloadCSV(`AXIONIX_Reservations_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
}

export function downloadCouponsCSV(coupons: Coupon[]) {
  const headers = ['ID', 'Code', 'Title', 'Discount', 'Store Name', 'Category', 'Issued', 'Redeemed', 'Expiry Date', 'Target Segment', 'Status'];
  const rows = coupons.map(c => [
    c.id,
    c.code,
    c.title,
    c.discount,
    c.storeName,
    c.category,
    c.issuedCount,
    c.redeemedCount,
    c.expiryDate,
    c.targetSegment,
    c.status
  ]);
  downloadCSV(`AXIONIX_Coupons_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
}

export function downloadCampaignsCSV(campaigns: Campaign[]) {
  const headers = ['ID', 'Title', 'Type', 'Reach', 'Impressions', 'QR Scans', 'Coupons Redeemed', 'Revenue Generated (INR)', 'ROI (%)', 'Status', 'Start Date', 'End Date'];
  const rows = campaigns.map(c => [
    c.id,
    c.title,
    c.type,
    c.reach,
    c.impressions,
    c.qrScans,
    c.couponsRedeemed,
    c.revenueGenerated,
    c.roi,
    c.status,
    c.startDate,
    c.endDate
  ]);
  downloadCSV(`AXIONIX_Campaigns_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
}

export function downloadRedeemedCustomersCSV(couponCode: string, customers: CouponRedemption[]) {
  const headers = ['Redemption ID', 'Coupon Code', 'Customer Name', 'Phone', 'VIP Status', 'Redeemed At', 'Store Tenant', 'Discount', 'Savings Amount', 'Acquisition Channel', 'Order Number'];
  const rows = customers.map(c => [
    c.id,
    c.couponCode,
    c.customerName,
    c.customerPhone,
    c.vipStatus ? 'VIP Member' : 'Standard Guest',
    c.redeemedAt,
    c.storeName,
    c.discountApplied,
    c.savingsAmount,
    c.channel,
    c.orderNumber || 'N/A'
  ]);
  downloadCSV(`Redeemed_Customers_${couponCode}_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
}
