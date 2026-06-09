/**
 * End-to-end order flow test: login → add order → verify response → list orders
 */
const BASE = 'http://localhost:3000';

async function login(email, password) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Login failed: ${data.error}`);
  return data;
}

async function main() {
  const issues = [];
  const products = await (await fetch(`${BASE}/api/products`)).json();
  const prod = products.find((p) => p.status === 'active' && p.variants?.length);
  if (!prod) throw new Error('No active product with variants');

  const variant = prod.variants[0];
  const auth = await login('rifky.zufari@mhs.itenas.ac.id', '1234');

  const cartItem = {
    productId: prod.id,
    variantId: variant.id,
    name: prod.name,
    variantName: variant.name,
    price: variant.price,
    quantity: 1,
    image: prod.gallery[0],
  };

  const postRes = await fetch(`${BASE}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${auth.accessToken}`,
    },
    body: JSON.stringify({
      customerName: 'Flow Test',
      customerPhone: '08111111111',
      customerNotes: 'Automated flow test',
      items: [cartItem],
    }),
  });
  const postData = await postRes.json();

  if (!postRes.ok || !postData.success) {
    issues.push(`POST /api/orders failed: ${postData.error || postRes.status}`);
  } else {
    if (postData.order.totalPrice == null) issues.push('New order missing totalPrice');
    if (!postData.order.invoiceNumber) issues.push('New order missing invoiceNumber');
    if (!Array.isArray(postData.order.items) || postData.order.items.length === 0) {
      issues.push('New order has no items');
    }
    const serverPrice = postData.order.items[0].price;
    const expected = prod.promoFlag
      ? (prod.promoPrice != null ? prod.promoPrice : Math.round(variant.price * 0.85))
      : variant.price;
    if (serverPrice !== expected) {
      issues.push(`Price mismatch: server=${serverPrice} expected=${expected}`);
    }
  }

  const listRes = await fetch(`${BASE}/api/orders`, {
    headers: { Authorization: `Bearer ${auth.accessToken}` },
  });
  const orders = await listRes.json();
  const missingTotal = orders.filter((o) => o.totalPrice == null);
  if (missingTotal.length) {
    issues.push(`${missingTotal.length} orders in GET /api/orders still missing totalPrice`);
  }

  const guestRes = await fetch(`${BASE}/api/orders`, { method: 'POST', body: '{}' });
  if (guestRes.status !== 401) issues.push(`Guest POST should be 401, got ${guestRes.status}`);

  console.log(JSON.stringify({ ok: issues.length === 0, issues, latestOrder: postData.order?.invoiceNumber }, null, 2));
  process.exit(issues.length ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
