/**
 * Full route audit: login per role, visit all routes, detect blank pages, spinners, JS errors.
 * Run: node scripts/full-route-audit.mjs
 * Requires dev server at localhost:3000
 */
import { chromium } from 'playwright';
import { writeFileSync } from 'fs';

const BASE = 'http://localhost:3000';

const CREDENTIALS = {
  customer: { email: 'rifky.zufari@mhs.itenas.ac.id', password: '1234' },
  owner: { email: 'owner@plizzeat.com', password: '1234' },
  admin: { email: 'admin@plizzeat.com', password: '1234' },
};

const ROUTES = {
  'Tamu (public)': [
    '/', '/landing', '/menu', '/menu/prod-1', '/categories', '/categories/mentai',
    '/promotions', '/blog', '/blog/cara-mengukus-dimsum-yang-benar',
    '/about', '/contact', '/faq', '/login', '/register',
  ],
  'Tamu (protected - expect redirect)': [
    '/dashboard', '/cart', '/checkout', '/wishlist', '/profile',
    '/owner/dashboard', '/owner/analytics', '/admin/dashboard',
  ],
  Customer: [
    '/dashboard', '/dashboard/profile', '/dashboard/orders', '/dashboard/wishlist',
    '/dashboard/reviews', '/dashboard/recommendations', '/dashboard/settings',
    '/cart', '/checkout', '/wishlist', '/profile', '/menu', '/menu/prod-1',
    '/categories', '/promotions', '/blog',
  ],
  Owner: [
    '/owner/dashboard', '/owner/analytics', '/owner/reports', '/owner/inventory',
    '/owner/products', '/owner/orders', '/owner/customers', '/owner/admin-management',
    '/owner/promotions', '/owner/audit-logs', '/owner/settings', '/owner/profile',
  ],
  Admin: [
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
  const onPageError = (err) => errors.push(`PAGEERROR: ${err.message}`);
  page.on('console', onConsole);
  page.on('pageerror', onPageError);

  const start = Date.now();
  try {
    const resp = await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1200);

    const state = await page.evaluate(() => {
      const root = document.getElementById('root');
      const main = document.querySelector('main');
      const spinner = document.querySelector('.animate-spin');
      const errText = document.body?.innerText?.match(/Something went wrong|Error|Cannot read|undefined is not/i)?.[0];
      return {
        path: location.pathname,
        url: location.href,
        rootLen: root?.innerHTML?.length || 0,
        mainLen: main?.innerText?.trim()?.length || 0,
        hasSpinner: !!spinner,
        errText: errText || null,
        snippet: (main?.innerText || '').slice(0, 120).replace(/\n/g, ' '),
      };
    });

    const loadMs = Date.now() - start;
    page.off('console', onConsole);
    page.off('pageerror', onPageError);

    const criticalErrors = errors.filter(e =>
      /Uncaught|TypeError|ReferenceError|is not a function|Cannot read propert/i.test(e)
    );
    const blank = state.rootLen < 100 || state.mainLen < 5;
    const stuck = state.hasSpinner && state.mainLen < 50;
    const slow = loadMs > 8000;
    const fail = blank || stuck || criticalErrors.length > 0 || !!state.errText;

    let status = 'OK';
    const notes = [];
    if (fail) status = 'FAIL';
    else if (slow) { status = 'SLOW'; notes.push(`load ${loadMs}ms`); }

    if (blank) notes.push('blank/empty main');
    if (stuck) notes.push('spinner stuck');
    if (state.errText) notes.push(`UI error: ${state.errText}`);
    if (criticalErrors.length) notes.push(...criticalErrors.slice(0, 3));
    if (state.path !== path && path !== '/') notes.push(`redirected to ${state.path}`);

    return {
      role, route: path, finalPath: state.path, status, loadMs,
      httpStatus: resp?.status(),
      notes: notes.join('; ') || '',
      snippet: state.snippet,
    };
  } catch (e) {
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
    return { role, route: path, status: 'FAIL', loadMs: Date.now() - start, notes: e.message };
  }
}

async function login(page, creds) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  const emailInput = page.locator('input[type="email"]').first();
  const passInput = page.locator('input[type="password"]').first();
  await emailInput.fill(creds.email);
  await passInput.fill(creds.password);
  await page.click('button:has-text("Masuk Akun")');
  await page.waitForTimeout(2500);
  const url = page.url();
  if (url.includes('/login')) throw new Error(`Login failed for ${creds.email} - still on login page`);
}

async function clearSession(page) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}

async function runSuite(roleLabel, routes, page, creds) {
  await clearSession(page);
  if (creds) await login(page, creds);
  const results = [];
  for (const route of routes) {
    results.push(await checkPage(page, route, roleLabel));
    process.stdout.write('.');
  }
  return results;
}

async function main() {
  console.log('Starting full route audit...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const all = [];

  all.push(...await runSuite('Tamu (public)', ROUTES['Tamu (public)'], page, null));
  all.push(...await runSuite('Tamu (protected)', ROUTES['Tamu (protected - expect redirect)'], page, null));
  all.push(...await runSuite('Customer', ROUTES.Customer, page, CREDENTIALS.customer));
  all.push(...await runSuite('Owner', ROUTES.Owner, page, CREDENTIALS.owner));
  all.push(...await runSuite('Admin', ROUTES.Admin, page, CREDENTIALS.admin));

  await browser.close();
  console.log('\nDone.');

  const fails = all.filter(r => r.status === 'FAIL');
  const slow = all.filter(r => r.status === 'SLOW');
  const report = { total: all.length, fails: fails.length, slow: slow.length, results: all };
  writeFileSync('route-audit-report.json', JSON.stringify(report, null, 2));

  console.log(`\n=== SUMMARY: ${all.length} routes, ${fails.length} FAIL, ${slow.length} SLOW ===\n`);
  for (const r of fails) {
    console.log(`[FAIL] [${r.role}] ${r.route} -> ${r.finalPath || '?'} | ${r.notes}`);
  }
  for (const r of slow) {
    console.log(`[SLOW] [${r.role}] ${r.route} | ${r.loadMs}ms | ${r.notes}`);
  }
  if (fails.length === 0 && slow.length === 0) {
    console.log('All routes passed!');
  }
  process.exit(fails.length > 0 ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
