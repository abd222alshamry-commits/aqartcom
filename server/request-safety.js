'use strict';

// Request primitives are intentionally dependency-free so authorization and
// validation can be covered by a fast security regression suite.
function parseCookieHeader(header) {
  const cookies = Object.create(null);
  for (const part of String(header || '').split(';')) {
    const index = part.indexOf('=');
    if (index <= 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!key || Object.hasOwn(cookies, key)) continue;
    try { cookies[key] = decodeURIComponent(value); }
    catch (_error) { /* A malformed cookie must not crash login or the API. */ }
  }
  return cookies;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}

function commissionRate(value) {
  // An invalid or omitted amount must never silently overwrite the platform
  // revenue share with zero. Respect the database NUMERIC(6,3) scale.
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null;
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  const raw = String(value).trim();
  if (!/^(?:\d{1,3})(?:\.\d{1,3})?$/.test(raw)) return null;
  const rate = Number(raw);
  return Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : null;
}

function canAccessBooking(user, bookingUserId) {
  if (!user) return false;
  return user.role === 'admin' && user.admin_permissions == null ||
    bookingUserId != null && String(user.id) === String(bookingUserId);
}

// Do not expose internal financial identifiers, access tokens or request hashes.
const safeBookingFields = Object.freeze([
  'id', 'booking_code', 'hotel_id', 'room_id', 'hotel_name', 'room_name',
  'guest_name', 'guest_email', 'guest_phone', 'check_in', 'check_out',
  'adults', 'children', 'rooms_count', 'nights', 'unit_price', 'subtotal',
  'service_fee', 'total', 'currency', 'payment_method', 'payment_status',
  'status', 'approval_status', 'cancellation_deadline', 'special_requests',
  'created_at', 'updated_at'
]);
function safeBooking(booking) {
  return Object.fromEntries(safeBookingFields.filter(key => Object.hasOwn(booking || {}, key)).map(key => [key, booking[key]]));
}
module.exports = {parseCookieHeader, escapeHtml, commissionRate, canAccessBooking, safeBooking};
