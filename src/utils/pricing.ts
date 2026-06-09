import { Product, Order } from '../types';

/** Total harga order; hitung dari items jika totalPrice hilang di data lama. */
export function getOrderTotalPrice(order: Pick<Order, 'totalPrice' | 'items'>): number {
  if (order.totalPrice != null && !Number.isNaN(order.totalPrice)) {
    return order.totalPrice;
  }
  return (order.items || []).reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
}

export function getProductDisplayPrice(product: Product, variantPrice?: number): number {
  const base = variantPrice ?? product.price;
  if (!product.promoFlag) return base;
  if (product.promoPrice != null) return product.promoPrice;
  return Math.round(base * 0.85);
}

export function isProductOnPromo(product: Product): boolean {
  return !!product.promoFlag;
}

export function getOriginalPrice(product: Product, variantPrice?: number): number {
  return variantPrice ?? product.price;
}

export function getDefaultVariantId(product: Product): string | undefined {
  return product.variants?.length ? product.variants[0].id : undefined;
}
