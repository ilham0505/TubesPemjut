/**
 * One-off route health check via CDP-connected browser.
 * Run: node scripts/browser-route-check.mjs
 * Requires dev server at localhost:3000
 */
import http from 'http';

const BASE = 'http://localhost:3000';

async function login(email, password) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Login failed for ${email}: ${data.error || res.status}`);
  return data;
}

const guestPublic = [
  '/', '/landing', '/menu', '/menu/prod-1', '/categories', '/categories/mentai',
  '/promotions', '/blog', '/blog/cara-mengukus-dimsum-yang-benar',
  '/about', '/contact', '/faq', '/login', '/register',
];
const guestProtected = [
  '/dashboard', '/cart', '/checkout', '/wishlist', '/profile',
  '/owner/dashboard', '/owner/analytics', '/admin/dashboard',
];
const customerRoutes = [
  '/dashboard', '/dashboard/profile', '/dashboard/orders', '/dashboard/wishlist',
  '/dashboard/reviews', '/dashboard/recommendations', '/dashboard/settings',
  '/cart', '/checkout', '/wishlist', '/profile', '/menu', '/menu/prod-1',
];
const ownerRoutes = [
  '/owner/dashboard', '/owner/analytics', '/owner/reports', '/owner/inventory',
  '/owner/products', '/owner/orders', '/owner/customers', '/owner/admin-management',
  '/owner/promotions', '/owner/audit-logs', '/owner/settings', '/owner/profile',
];
const adminRoutes = [
  '/admin/dashboard', '/admin/reports', '/admin/products', '/admin/categories',
  '/admin/inventory', '/admin/orders', '/admin/promotions', '/admin/blog',
  '/admin/reviews', '/admin/customers', '/admin/profile',
];

async function fetchHtml(path, auth) {
  const headers = auth?.accessToken ? { Authorization: `Bearer ${auth.accessToken}` } : {};
  const res = await fetch(`${BASE}${path}`, { headers, redirect: 'manual' });
  const loc = res.headers.get('location');
  const text = await res.text();
  const hasRoot = text.includes('id="root"');
  const hasVite = text.includes('/@vite') || text.includes('/assets/');
  return { status: res.status, redirect: loc, hasRoot, hasVite, len: text.length };
}

async function main() {
  console.log('=== API Login checks ===');
  for (const [role, creds] of [
    ['customer', { email: 'rifky.zufari@mhs.itenas.ac.id', password: '1234' }],
    ['owner', { email: 'owner@plizzeat.com', password: '1234' }],
    ['admin', { email: 'admin@plizzeat.com', password: '1234' }],
  ]) {
    try {
      const data = await login(creds.email, creds.password);
      console.log(`OK ${role}: ${data.user?.name} (${data.user?.role})`);
    } catch (e) {
      console.error(`FAIL ${role}:`, e.message);
    }
  }

  console.log('\n=== Static HTML shell checks (SPA - does not catch runtime errors) ===');
  for (const p of guestPublic) {
    const r = await fetchHtml(p);
    console.log(`GUEST PUBLIC ${p} -> ${r.status} len=${r.len}`);
  }
}

main().catch(console.error);
