import { chromium } from 'playwright';

const BASE = 'http://localhost:3000';

const CREDENTIALS = {
  customer: { email: 'rifky.zufari@mhs.itenas.ac.id', password: '1234' },
  owner: { email: 'owner@plizzeat.com', password: '1234' },
  admin: { email: 'admin@plizzeat.com', password: '1234' },
};

const ROUTES = {
  guestPublic: [
    '/', '/landing', '/menu', '/menu/prod-1', '/categories', '/categories/mentai',
    '/promotions', '/blog', '/blog/cara-mengukus-dimsum-yang-benar',
    '/about', '/contact', '/faq', '/login', '/register',
  ],
  guestProtected: [
    '/dashboard', '/cart', '/checkout', '/wishlist', '/profile',
    '/owner/dashboard', '/owner/analytics', '/admin/dashboard',
  ],
  customer: [
    '/dashboard', '/dashboard/profile', '/dashboard/orders', '/dashboard/wishlist',
    '/dashboard/reviews', '/dashboard/recommendations', '/dashboard/settings',
    '/cart', '/checkout', '/wishlist', '/profile', '/menu', '/menu/prod-1',
    '/categories', '/promotions', '/blog',
  ],
  owner: [
    '/owner/dashboard', '/owner/analytics', '/owner/reports', '/owner/inventory',
    '/owner/products', '/owner/orders', '/owner/customers', '/owner/admin-management',
    '/owner/promotions', '/owner/audit-logs', '/owner/settings', '/owner/profile',
  ],
  admin: [
    '/admin/dashboard', '/admin/reports', '/admin/products', '/admin/categories',
    '/admin/inventory', '/admin/orders', '/admin/promotions', '/admin/blog',
    '/admin/reviews', '/admin/customers', '/admin/profile',
  ],
};

async function checkPage(page, path, role) {
  const errors = [];
  const onConsole = (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  };
  const onPageError = (err) => errors.push(err.message);
  page.on('console', onConsole);
  page.on('pageerror', onPageError);

  try {
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(800);
    const state = await page.evaluate(() => {
      const root = document.getElementById('root');
      const main = document.querySelector('main');
      const spinner = document.querySelector('.animate-spin');
      return {
        path: location.pathname,
        url: location.href,
        rootLen: root?.innerHTML?.length || 0,
        mainLen: main?.innerText?.trim()?.length || 0,
        hasSpinner: !!spinner,
        title: document.title,
        snippet: (main?.innerText || '').slice(0, 100).replace(/\n/g, ' '),
      };
    });

    page.off('console', onConsole);
    page.off('pageerror', onPageError);

    const blank = state.rootLen < 100 || state.mainLen < 5;
    const stuck = state.hasSpinner;
    const fail = blank || stuck || errors.some(e => e.includes('Uncaught') || e.includes('TypeError') || e.includes('ReferenceError'));

    return {
      role,
      route: path,
      finalPath: state.path,
      status: fail ? 'FAIL' : 'OK',
      notes: fail
        ? [blank ? 'blank/empty main' : null, stuck ? 'spinner stuck' : null, ...errors.slice(0, 2)].filter(Boolean).join('; ')
        : state.finalPath !== path.replace(/\/$/, '') && path !== '/' ? `redirected to ${state.path}` : '',
    };
  } catch (e) {
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
    return { role, route: path, status: 'FAIL', notes: e.message };
  }
}

async function login(page, creds) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"], input[placeholder*="example"], input[name="email"]', creds.email).catch(async () => {
    const inputs = page.locator('input');
    await inputs.nth(0).fill(creds.email);
  });
  await page.fill('input[type="password"]', creds.password);
  await page.click('button:has-text("Masuk Akun")');
  await page.waitForTimeout(2000);
}

async function clearSession(page) {
  await page.goto(BASE);
  await page.evaluate(() => localStorage.clear());
}

async function runSuite(role, routes, page, doLogin) {
  await clearSession(page);
  if (doLogin) await login(page, CREDENTIALS[role]);
  const results = [];
  for (const route of routes) {
    results.push(await checkPage(page, route, role));
  }
  return results;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const all = [];

  all.push(...await runSuite('guest-public', ROUTES.guestPublic, page, false));
  all.push(...await runSuite('guest-protected', ROUTES.guestProtected, page, false));
  all.push(...await runSuite('customer', ROUTES.customer, page, true));
  all.push(...await runSuite('owner', ROUTES.owner, page, true));
  all.push(...await runSuite('admin', ROUTES.admin, page, true));

  await browser.close();

  const fails = all.filter(r => r.status === 'FAIL');
  console.log(JSON.stringify({ total: all.length, fails: fails.length, results: all }, null, 2));
  process.exit(fails.length > 0 ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
