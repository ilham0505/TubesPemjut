/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ProductVariant {
  id: string;
  name: string; // e.g., 'Original', 'Pedas', 'Keju'
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  gallery: string[];
  stock: number;
  status: 'active' | 'inactive';
  bestsellerFlag: boolean;
  promoFlag: boolean;
  promoPrice?: number;
  variants: ProductVariant[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
}

export interface CartItem {
  productId: string;
  variantId?: string; // Optional variant ID if selected
  name: string;
  variantName?: string; // e.g., 'Pedas'
  price: number;
  quantity: number;
  image: string;
}

export type OrderStatus =
  | 'Draft'
  | 'Waiting Confirmation'
  | 'Confirmed'
  | 'Processing'
  | 'Ready For Pickup'
  | 'Completed'
  | 'Cancelled';

export interface Order {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerNotes: string;
  items: CartItem[];
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  address?: string;
  wishlist: string[]; // List of product IDs
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  featuredImage: string;
  author: string;
  category: string;
  tags: string[];
  createdAt: string;
  seoTitle: string;
  seoDescription: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  customerName: string;
  customerEmail?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RawMaterial {
  id: string;
  name: string;
  stock: number;
  unit: string; // e.g., 'kg', 'pcs', 'gr'
  lowStockAlert: number;
}

export interface InventoryMovement {
  id: string;
  materialId?: string;
  productId?: string;
  type: 'in' | 'out';
  quantity: number;
  notes: string;
  createdAt: string;
}

export interface Message {
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}
