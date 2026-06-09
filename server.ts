/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure database folders exist
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
  fs.mkdirSync(path.join(process.cwd(), 'data'), { recursive: true });
}

// Interfaces for our DB
interface DbSchema {
  products: any[];
  categories: any[];
  orders: any[];
  blogs: any[];
  reviews: any[];
  materials: any[];
  movements: any[];
  customers: any[];
  auditLogs?: any[];
  systemSettings?: any;
}

// Initial Seed Data
const INITIAL_DB: DbSchema = {
  products: [
    {
      id: "prod-1",
      name: "Small Mentai Dimsum (Isi 3)",
      description: "Sajian Mentai Dimsum porsi kecil isi 3 pcs dengan racikan saus mentai gurih khas Plizzeat yang dibakar (torch) wangi asap.",
      price: 15000,
      category: "mentai",
      gallery: [
        "/images/Plizzeat 1.jpg",
        "/images/Plizzeat 2.jpg",
        "/images/Plizzeat 3.jpg"
      ],
      stock: 40,
      status: "active",
      bestsellerFlag: false,
      promoFlag: false,
      variants: [
        { id: "v-1-1", name: "Original", price: 15000, stock: 20 },
        { id: "v-1-2", name: "Mozzarella", price: 18000, stock: 10 },
        { id: "v-1-3", name: "Original + Chili Oil", price: 16000, stock: 5 },
        { id: "v-1-4", name: "Mozzarella + Chili Oil", price: 19000, stock: 5 }
      ]
    },
    {
      id: "prod-2",
      name: "Regular Mentai Dimsum (Isi 6)",
      description: "Sajian Mentai Dimsum porsi sedang isi 6 pcs dengan racikan saus mentai gurih khas Plizzeat yang dibakar (torch) wangi asap.",
      price: 29000,
      category: "mentai",
      gallery: [
        "/images/Plizzeat 4.jpg",
        "/images/Plizzeat 5.jpg",
        "/images/Plizzeat 6.jpg"
      ],
      stock: 30,
      status: "active",
      bestsellerFlag: true,
      promoFlag: false,
      variants: [
        { id: "v-2-1", name: "Original", price: 29000, stock: 15 },
        { id: "v-2-2", name: "Mozzarella", price: 32000, stock: 10 },
        { id: "v-2-3", name: "Original + Chili Oil", price: 30000, stock: 5 },
        { id: "v-2-4", name: "Mozzarella + Chili Oil", price: 33000, stock: 5 }
      ]
    },
    {
      id: "prod-3",
      name: "Large Mentai Dimsum (Isi 16)",
      description: "Sajian Mentai Dimsum porsi besar isi 16 pcs dengan racikan saus mentai gurih khas Plizzeat yang dibakar (torch) wangi asap.",
      price: 75000,
      category: "mentai",
      gallery: [
        "/images/Plizzeat 7.jpg",
        "/images/Plizzeat 8.jpg",
        "/images/Plizzeat 9.jpg"
      ],
      stock: 15,
      status: "active",
      bestsellerFlag: false,
      promoFlag: false,
      variants: [
        { id: "v-3-1", name: "Original", price: 75000, stock: 5 },
        { id: "v-3-2", name: "Mozzarella", price: 80000, stock: 5 },
        { id: "v-3-3", name: "Original + Chili Oil", price: 76000, stock: 3 },
        { id: "v-3-4", name: "Mozzarella + Chili Oil", price: 81000, stock: 2 }
      ]
    },
    {
      id: "prod-4",
      name: "Small Lava Dimsum (Isi 3)",
      description: "Sajian Lava Dimsum pedas porsi kecil isi 3 pcs dengan saus lava merah membara yang gurih manis pedas nendang.",
      price: 15000,
      category: "lava",
      gallery: [
        "/images/Plizzeat 10.jpg",
        "/images/Plizzeat 11.jpg",
        "/images/Plizzeat 12.jpg"
      ],
      stock: 40,
      status: "active",
      bestsellerFlag: false,
      promoFlag: false,
      variants: [
        { id: "v-4-1", name: "Original", price: 15000, stock: 20 },
        { id: "v-4-2", name: "Mozzarella", price: 18000, stock: 10 },
        { id: "v-4-3", name: "Original + Chili Oil", price: 16000, stock: 5 },
        { id: "v-4-4", name: "Mozzarella + Chili Oil", price: 19000, stock: 5 }
      ]
    },
    {
      id: "prod-5",
      name: "Regular Lava Dimsum (Isi 6)",
      description: "Sajian Lava Dimsum pedas porsi sedang isi 6 pcs dengan saus lava merah membara yang gurih manis pedas nendang.",
      price: 29000,
      category: "lava",
      gallery: [
        "/images/Plizzeat 13.jpg",
        "/images/Plizzeat 14.jpg",
        "/images/Plizzeat 15.jpg"
      ],
      stock: 30,
      status: "active",
      bestsellerFlag: true,
      promoFlag: false,
      variants: [
        { id: "v-5-1", name: "Original", price: 29000, stock: 15 },
        { id: "v-5-2", name: "Mozzarella", price: 32000, stock: 10 },
        { id: "v-5-3", name: "Original + Chili Oil", price: 30000, stock: 5 },
        { id: "v-5-4", name: "Mozzarella + Chili Oil", price: 33000, stock: 5 }
      ]
    },
    {
      id: "prod-6",
      name: "Large Lava Dimsum (Isi 16)",
      description: "Sajian Lava Dimsum pedas porsi besar isi 16 pcs dengan saus lava merah membara yang gurih manis pedas nendang.",
      price: 75000,
      category: "lava",
      gallery: [
        "/images/Plizzeat 16.jpg",
        "/images/Plizzeat 17.jpg",
        "/images/Plizzeat 18.jpg"
      ],
      stock: 15,
      status: "active",
      bestsellerFlag: false,
      promoFlag: false,
      variants: [
        { id: "v-6-1", name: "Original", price: 75000, stock: 5 },
        { id: "v-6-2", name: "Mozzarella", price: 80000, stock: 5 },
        { id: "v-6-3", name: "Original + Chili Oil", price: 76000, stock: 3 },
        { id: "v-6-4", name: "Mozzarella + Chili Oil", price: 81000, stock: 2 }
      ]
    },
    {
      id: "prod-7",
      name: "Regular Mentai Mix Lava (Isi 6)",
      description: "Perpaduan unik rasa gurih dari saus mentai panggang dengan saus lava pedas membara, isi 6 pcs dimsum premium.",
      price: 29000,
      category: "mix-lava",
      gallery: [
        "/images/Plizzeat 19.jpg",
        "/images/Plizzeat 20.jpg",
        "/images/Plizzeat 21.jpg"
      ],
      stock: 30,
      status: "active",
      bestsellerFlag: false,
      promoFlag: false,
      variants: [
        { id: "v-7-1", name: "Original", price: 29000, stock: 15 },
        { id: "v-7-2", name: "Mozzarella", price: 32000, stock: 10 },
        { id: "v-7-3", name: "Original + Chili Oil", price: 30000, stock: 5 },
        { id: "v-7-4", name: "Mozzarella + Chili Oil", price: 33000, stock: 5 }
      ]
    },
    {
      id: "prod-8",
      name: "Large Mentai Mix Lava (Isi 16)",
      description: "Perpaduan unik rasa gurih dari saus mentai panggang dengan saus lava pedas membara, isi 16 pcs dimsum premium. Catatan: Untuk kemasan box size Large dikenakan biaya Rp 5.000 / box.",
      price: 75000,
      category: "mix-lava",
      gallery: [
        "/images/Plizzeat 22.jpg",
        "/images/Plizzeat 23.jpg",
        "/images/Plizzeat 24.jpg"
      ],
      stock: 15,
      status: "active",
      bestsellerFlag: false,
      promoFlag: false,
      variants: [
        { id: "v-8-1", name: "Original", price: 75000, stock: 5 },
        { id: "v-8-2", name: "Mozzarella", price: 80000, stock: 5 },
        { id: "v-8-3", name: "Original + Chili Oil", price: 76000, stock: 3 },
        { id: "v-8-4", name: "Mozzarella + Chili Oil", price: 81000, stock: 2 }
      ]
    },
    {
      id: "prod-9",
      name: "Siomay Dimsum (Isi 4)",
      description: "Siomay kukus hangat isi 4 pcs dengan kandungan 98% daging ayam premium murni khas Plizzeat, super gurih melimpah.",
      price: 15000,
      category: "original",
      gallery: [
        "/images/Plizzeat 25.jpg",
        "/images/Plizzeat 26.jpg",
        "/images/Plizzeat 27.jpg"
      ],
      stock: 40,
      status: "active",
      bestsellerFlag: true,
      promoFlag: false,
      variants: [
        { id: "v-9-1", name: "Original", price: 15000, stock: 40 }
      ]
    },
    {
      id: "prod-10",
      name: "Birthday Treat Dimsum Large",
      description: "Paket kado ulang tahun spesial! Isi 16 pcs Dimsum Large (Mentai / Lava / Mix) dengan hiasan topper dan lilin cantik.",
      price: 80000,
      category: "birthday",
      gallery: [
        "/images/Plizzeat 28.jpg",
        "/images/Plizzeat 29.jpg",
        "/images/Plizzeat 30.jpg"
      ],
      stock: 10,
      status: "active",
      bestsellerFlag: false,
      promoFlag: false,
      variants: [
        { id: "v-10-1", name: "Original", price: 80000, stock: 5 },
        { id: "v-10-2", name: "Mozzarella", price: 85000, stock: 3 },
        { id: "v-10-3", name: "Original + Chili Oil", price: 81000, stock: 1 },
        { id: "v-10-4", name: "Mozzarella + Chili Oil", price: 86000, stock: 1 }
      ]
    }
  ],
  categories: [
    { id: "cat-1", name: "Mentai Dimsum", slug: "mentai", image: "/images/Plizzeat 1.jpg" },
    { id: "cat-2", name: "Lava Dimsum", slug: "lava", image: "/images/Plizzeat 10.jpg" },
    { id: "cat-3", name: "Mentai Mix Lava", slug: "mix-lava", image: "/images/Plizzeat 19.jpg" },
    { id: "cat-4", name: "Original Dimsum", slug: "original", image: "/images/Plizzeat 25.jpg" },
    { id: "cat-5", name: "Birthday Treat", slug: "birthday", image: "/images/Plizzeat 28.jpg" }
  ],
  orders: [
    {
      id: "ord-1",
      invoiceNumber: "INV-2026-0001",
      customerName: "Rifky Zufari",
      customerEmail: "rifky.zufari@mhs.itenas.ac.id",
      customerPhone: "085799998888",
      customerNotes: "Minta tambahin saus merah extra pedas ya kak",
      items: [
        { productId: "prod-9", variantId: "v-9-1", name: "Siomay Dimsum (Isi 4)", variantName: "Original", price: 15000, quantity: 2, image: "/images/Plizzeat 25.jpg" }
      ],
      totalPrice: 30000,
      status: "Completed",
      createdAt: "2026-06-05T15:30:00Z"
    }
  ],
  blogs: [
    {
      id: "blog-1",
      slug: "cara-mengukus-dimsum-yang-benar",
      title: "Cara Mengukus Dimsum yang Benar Agar Kulit Tetap Lembut dan Kenyal",
      excerpt: "Banyak orang mengeluh kulit dimsum mereka mengeras saat dikukus di rumah. Simak 5 rahasia chef Plizzeat untuk hasil maksimal.",
      content: "Mengukus dimsum terlihat sepele, namun ada teknik khusus agar kulit kembang tahu atau kulit gandum transparan tidak mengering atau pecah. \n\n1. **Gunakan Daun Pisang atau Kol**: Alasi kukusan bambu dengan daun pisang berlubang atau lembaran kol agar uap panas bersirkulasi lancar dan dimsum tidak lengket.\n\n2. **Olesi Minyak Tipis**: Sebelum menata dimsum, sapukan minyak bawang putih tipis pada alas kulit dimsum.\n\n3. **Uap Harus Panas Maksimal**: Pastikan air di kukusan sudah mendidih hebat dan menghasilkan uap tebal sebelum dimsum dimasukkan.\n\n4. **Durasi Tepat**: Jangan overcook! Dimsum matang dalam 8-10 menit. Hakau hanya perlu 6-7 menit.\n\nIkuti terus blog Plizzeat Bandung untuk tips kuliner premium lainnya!",
      featuredImage: "/images/Plizzeat 3.jpg",
      author: "Chef Plizzeat",
      category: "Dapur Tips",
      tags: ["dimsum", "mengukus", "tips masak", "plizzeat"],
      createdAt: "2026-06-01T10:00:00Z",
      seoTitle: "Cara Mengukus Dimsum yang Benar dan Lembut - Plizzeat",
      seoDescription: "Temukan tips profesional cara mengukus dimsum agar kulit tetap lembut, transparan, kenyal, dan tidak lengket ala Plizzeat Bandung."
    },
    {
      id: "blog-2",
      slug: "tips-menyimpan-frozen-dimsum",
      title: "Tips Menyimpan Frozen Dimsum Agar Bertahan Hingga 3 Bulan Tanpa Pengawet",
      excerpt: "Frozen dimsum Plizzeat dibuat tanpa pengawet sintetik. Ini metode penyimpanan freezer yang wajib Anda tahu.",
      content: "Menyimpan makanan beku (frozen food) tanpa merusak cita rasanya membutuhkan trik tersendiri. Terutama untuk dimsum premium Plizzeat yang murni menggunakan bahan segar.\n\n1. **Deep Freeze Segera**: Jangan diamkan dimsum di suhu ruang terlalu lama setelah dibeli. Segera masukkan freezer dengan suhu minimal -18°C.\n\n2. **Wadah Kedap Udara (Vakum)**: Kurangi kontak dengan udara untuk menghindari 'freezer burn' yang menyebabkan daging menjadi kering.\n\n3. **Jangan Membekukan Ulang**: Ambil porsi secukupnya yang ingin dimakan, lalu kukus langsung. Hindari mencairkan lalu memasukkan kembali sisa dimsum ke freezer karena bakteri dapat bermultiplikasi silih berganti.\n\nKunjungi gerai kami di Babakan Irigasi No.280 Bandung untuk menyetok persediaan frozen food Anda!",
      featuredImage: "/images/Plizzeat 6.jpg",
      author: "Quality Control",
      category: "Daftar Sehat",
      tags: ["frozen dimsum", "freezer tips", "bandung kuliner"],
      createdAt: "2026-06-03T11:20:00Z",
      seoTitle: "Cara Menyimpan Dimsum Beku Awet Alami - Plizzeat",
      seoDescription: "Penasaran bagaimana menyimpan frozen dimsum buatan rumah awet hingga 3 bulan tanpa bahan pengawet kimia? Pelajari caranya di sini."
    }
  ],
  reviews: [
    { id: "rev-1", productId: "prod-9", customerName: "Fajar Santosa", rating: 5, comment: "Gila kenyalnya pas banget, rasa ayamnya gurih premium no kaleng-kaleng. Selalu langganan di Babakan Irigasi!", createdAt: "2026-06-05T12:00:00Z" }
  ],
  materials: [
    { id: "mat-1", name: "Daging Dada Ayam Giling", stock: 15.5, unit: "kg", lowStockAlert: 5.0 },
    { id: "mat-2", name: "Udang Segar Kupas", stock: 8.2, unit: "kg", lowStockAlert: 3.0 },
    { id: "mat-3", name: "Kulit Pangsit/Siomay Premium", stock: 1200, unit: "pcs", lowStockAlert: 300 },
    { id: "mat-4", name: "Tepung Tapioka Halus", stock: 25.0, unit: "kg", lowStockAlert: 10.0 },
    { id: "mat-5", name: "Keju Mozzarella Block", stock: 4.5, unit: "kg", lowStockAlert: 1.5 }
  ],
  movements: [
    { id: "mov-1", materialId: "mat-1", type: "in", quantity: 20, notes: "Kiriman dari supplier ayam potong segar", createdAt: "2026-06-05T07:00:00Z" }
  ],
  customers: [
    { name: "Owner Plizzeat", phone: "085703810695", email: "owner@plizzeat.com", role: "owner", password: "1234", wishlist: [], draftOrders: [] },
    { name: "Admin Plizzeat", phone: "081122223333", email: "admin@plizzeat.com", role: "admin", password: "1234", wishlist: [], draftOrders: [] },
    { name: "Rifky Zufari", phone: "085799998888", email: "rifky.zufari@mhs.itenas.ac.id", role: "customer", password: "1234", wishlist: ["prod-9"], draftOrders: [] }
  ]
};

// Database Reader/Writer helpers
function readDb(): DbSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2));
      return INITIAL_DB;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    
    let dirty = false;
    if (!parsed.auditLogs) {
      parsed.auditLogs = [];
      dirty = true;
    }
    if (!parsed.systemSettings) {
      parsed.systemSettings = {
        id: "settings-1",
        siteName: "Plizzeat Dimsum",
        description: "Dimsum Premium No. 1 di Bandung",
        maintenanceMode: false,
        orderDirectWA: true,
        waNumber: "085703810695"
      };
      dirty = true;
    }
    for (const order of parsed.orders || []) {
      if ((order.totalPrice == null || Number.isNaN(order.totalPrice)) && Array.isArray(order.items)) {
        order.totalPrice = order.items.reduce(
          (sum: number, item: any) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
          0
        );
        dirty = true;
      }
    }
    if (dirty) {
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2));
    }
    return parsed;
  } catch (error) {
    console.error("Error reading database file. Reverting to initial memory state.");
    return INITIAL_DB;
  }
}

function writeDb(db: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error("Error writing database file:", error);
  }
}

function sanitizeUser(user: any) {
  const { password, ...safe } = user;
  return safe;
}

function getNextOrderId(db: DbSchema): string {
  const maxNum = db.orders.reduce((max, o) => {
    const match = String(o.id).match(/^ord-(\d+)$/);
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);
  return `ord-${maxNum + 1}`;
}

function getNextInvoiceNumber(db: DbSchema): string {
  const year = new Date().getFullYear();
  const maxSeq = db.orders.reduce((max, o) => {
    const match = String(o.invoiceNumber).match(new RegExp(`^INV-${year}-(\\d+)$`));
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);
  return `INV-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

function resolveItemPrice(product: any, variantId?: string): number {
  let base = product.price;
  if (variantId && product.variants?.length) {
    const variant = product.variants.find((v: any) => v.id === variantId);
    if (variant) base = variant.price;
  }
  if (!product.promoFlag) return base;
  if (product.promoPrice != null) return product.promoPrice;
  return Math.round(base * 0.85);
}

function getAvailableStock(product: any, variantId?: string): number {
  if (variantId && product.variants?.length) {
    const variant = product.variants.find((v: any) => v.id === variantId);
    return variant ? variant.stock : 0;
  }
  return product.stock;
}

function getMaterialMultiplier(itemName: string, type: 'chicken' | 'cheese'): number {
  const name = itemName.toLowerCase();
  if (type === 'chicken') {
    if (name.includes('small')) return 0.03;
    if (name.includes('regular')) return 0.06;
    if (name.includes('large') || name.includes('birthday')) return 0.16;
    return 0.05;
  }
  if (name.includes('small')) return 0.01;
  if (name.includes('regular')) return 0.02;
  if (name.includes('large') || name.includes('birthday')) return 0.05;
  return 0.02;
}

function adjustInventoryForOrder(db: DbSchema, items: any[], invoiceNumber: string, direction: 'deduct' | 'restore') {
  items.forEach((item: any) => {
    const targetProd = db.products.find(p => p.id === item.productId);
    if (targetProd) {
      if (item.variantId) {
        const variant = targetProd.variants?.find((v: any) => v.id === item.variantId);
        if (variant) {
          variant.stock = direction === 'deduct'
            ? Math.max(0, variant.stock - item.quantity)
            : variant.stock + item.quantity;
        }
      } else {
        targetProd.stock = direction === 'deduct'
          ? Math.max(0, targetProd.stock - item.quantity)
          : targetProd.stock + item.quantity;
      }
    }

    const chicken = db.materials.find(m => m.id === 'mat-1');
    if (chicken) {
      const qty = getMaterialMultiplier(item.name, 'chicken') * item.quantity;
      chicken.stock = parseFloat(
        (direction === 'deduct' ? chicken.stock - qty : chicken.stock + qty).toFixed(2)
      );
      db.movements.push({
        id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        materialId: 'mat-1',
        type: direction === 'deduct' ? 'out' : 'in',
        quantity: qty,
        notes: direction === 'deduct'
          ? `Produksi ${item.name} order ${invoiceNumber}`
          : `Pembatalan stok ${item.name} order ${invoiceNumber}`,
        createdAt: new Date().toISOString()
      });
    }

    if (item.variantName?.toLowerCase().includes('mozzarella')) {
      const cheese = db.materials.find(m => m.id === 'mat-5');
      if (cheese) {
        const qty = getMaterialMultiplier(item.name, 'cheese') * item.quantity;
        cheese.stock = parseFloat(
          (direction === 'deduct' ? cheese.stock - qty : cheese.stock + qty).toFixed(2)
        );
        db.movements.push({
          id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          materialId: 'mat-5',
          type: direction === 'deduct' ? 'out' : 'in',
          quantity: qty,
          notes: direction === 'deduct'
            ? `Keju Mozzarella untuk ${item.name} order ${invoiceNumber}`
            : `Pembatalan keju ${item.name} order ${invoiceNumber}`,
          createdAt: new Date().toISOString()
        });
      }
    }
  });
}

const ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  'Draft': ['Waiting Confirmation', 'Cancelled'],
  'Waiting Confirmation': ['Confirmed', 'Cancelled'],
  'Confirmed': ['Processing', 'Cancelled'],
  'Processing': ['Ready For Pickup', 'Cancelled'],
  'Ready For Pickup': ['Completed', 'Cancelled'],
  'Completed': [],
  'Cancelled': []
};

// Password Hashing Helper
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Audit Logging Helper
function logAudit(req: any, action: string, details: string) {
  try {
    const db = readDb();
    if (!db.auditLogs) db.auditLogs = [];
    
    let email = 'visitor';
    let name = 'Visitor';
    let role = 'visitor';
    
    if (req && req.user) {
      email = req.user.email || 'unknown';
      name = req.user.name || 'Unknown';
      role = req.user.role || 'customer';
    } else if (req && req.body && req.body.email) {
      email = req.body.email;
      name = req.body.name || email.split('@')[0];
      role = req.body.role || 'customer';
    }

    const log = {
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: email,
      userName: name,
      userRole: role,
      action,
      details,
      timestamp: new Date().toISOString(),
      ip: (req && (req.ip || req.headers?.['x-forwarded-for'])) || '127.0.0.1'
    };
    db.auditLogs.unshift(log);
    writeDb(db);
  } catch (error) {
    console.error("Gagal melakukan pencatatan audit log:", error);
  }
}

const app = express();
app.use(express.json());
app.use(
  '/images',
  express.static(path.join(process.cwd(), 'images'), {
    maxAge: '7d',
    etag: true,
    lastModified: true,
  })
);

// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET || 'plizzeat_secret_auth_token_key_abc123';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'plizzeat_refresh_auth_token_key_def456';

function issueAuthTokens(user: { name: string; phone: string; email: string; role?: string }) {
  const userRole = user.role || 'customer';
  const accessToken = jwt.sign(
    { name: user.name, phone: user.phone, email: user.email, role: userRole },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
  const refreshToken = jwt.sign({ email: user.email }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return {
    accessToken,
    refreshToken,
    user: { name: user.name, phone: user.phone, email: user.email, role: userRole }
  };
}

// Middleware to authenticate JWT Access Token
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: "Silakan masuk terlebih dahulu untuk melanjutkan." });
  }
  
  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(401).json({ error: "Sesi Anda telah kedaluwarsa. Silakan masuk kembali.", tokenExpired: true });
    }
    req.user = decoded;
    next();
  });
}

// Middleware to restrict access based on roles
function requireRole(allowedRoles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized access" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Akses ditolak: Peran Anda tidak memiliki izin untuk rute ini." });
    }
    next();
  };
}

// Simple logging middleware
app.use((req, res, next) => {
  console.log(`[API REQUEST] ${req.method} ${req.url}`);
  next();
});

// --- API ROUTES ---

// 1. Auth & Admin Setup
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDb();
  
  // Find matching customer/admin/owner record
  const foundUser = db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());
  
  if (foundUser) {
    const userPassword = foundUser.password || hashPassword("1234");
    const hashedPass = hashPassword(password);
    const isPassValid = userPassword === hashedPass || userPassword === password;
    
    if (!isPassValid) {
      logAudit(req, 'LOGIN_FAILED', `Wrong password attempt for email: ${email}`);
      return res.status(400).json({ error: "Kata sandi yang Anda masukkan salah." });
    }

    // Upgrade plaintext or missing password to hashed if needed
    if (foundUser.password !== hashedPass) {
      foundUser.password = hashedPass;
      writeDb(db);
    }
    
    const tokens = issueAuthTokens(foundUser);
    logAudit({ user: { email: foundUser.email, name: foundUser.name, role: tokens.user.role } }, 'LOGIN_SUCCESS', `User login successfully`);
    res.json({ success: true, ...tokens });
  } else {
    logAudit(req, 'LOGIN_FAILED', `Unknown email attempt: ${email}`);
    return res.status(401).json({ error: "Email tidak terdaftar. Silakan daftar akun terlebih dahulu." });
  }
});

// Register
app.post('/api/auth/register', (req, res) => {
  const { name, phone, email, password } = req.body;
  const db = readDb();
  
  const existing = db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    logAudit(req, 'REGISTER_FAILED', `Email already in-use: ${email}`);
    return res.status(400).json({ error: "Email sudah terdaftar." });
  }

  const hashedPasswordStr = hashPassword(password || '1234');
  const newCust = { name, phone, email, role: 'customer', password: hashedPasswordStr, wishlist: [], draftOrders: [] };
  db.customers.push(newCust);
  writeDb(db);

  logAudit({ user: { email, name, role: 'customer' } }, 'REGISTER_SUCCESS', `Successfully registered regular customer account`);

  const tokens = issueAuthTokens(newCust);
  res.json({ success: true, ...tokens });
});

// Update authenticated user profile
app.put('/api/auth/profile', authenticateToken, (req: any, res) => {
  const { name, phone, password } = req.body;
  const db = readDb();
  const idx = db.customers.findIndex(c => c.email.toLowerCase() === req.user.email.toLowerCase());
  if (idx === -1) return res.status(404).json({ error: "Pengguna tidak ditemukan." });

  if (name) db.customers[idx].name = name;
  if (phone) db.customers[idx].phone = phone;
  if (password) db.customers[idx].password = hashPassword(password);
  writeDb(db);

  const tokens = issueAuthTokens(db.customers[idx]);
  res.json({ success: true, ...tokens });
});

// Refresh Access Token
app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: "Refresh token wajib dikirim." });
  }
  
  jwt.verify(refreshToken, JWT_REFRESH_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: "Refresh token kedaluwarsa atau tidak valid.", tokenExpired: true });
    }
    
    const db = readDb();
    const foundUser = db.customers.find(c => c.email.toLowerCase() === decoded.email.toLowerCase());
    
    if (!foundUser) {
      return res.status(403).json({ error: "Pengguna tidak ditemukan." });
    }
    
    const accessToken = jwt.sign(
      { name: foundUser.name, phone: foundUser.phone, email: foundUser.email, role: foundUser.role || 'customer' },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
    
    res.json({
      success: true,
      accessToken,
      user: {
        name: foundUser.name,
        phone: foundUser.phone,
        email: foundUser.email,
        role: foundUser.role || 'customer'
      }
    });
  });
});

// Logout (Revoke credentials proxy)
app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: "Berhasil keluar sesi secara aman." });
});

// Get customer wishlist from DB (customer-specific)
app.get('/api/wishlist', authenticateToken, (req: any, res) => {
  const db = readDb();
  const foundUser = db.customers.find(c => c.email.toLowerCase() === req.user.email.toLowerCase());
  if (!foundUser) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
  res.json(foundUser.wishlist || []);
});

// Add/Remove from customer wishlist in DB (customer-specific)
app.post('/api/wishlist', authenticateToken, (req: any, res) => {
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: "productId wajib diisi." });
  
  const db = readDb();
  const idx = db.customers.findIndex(c => c.email.toLowerCase() === req.user.email.toLowerCase());
  if (idx === -1) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
  
  let wishlist = db.customers[idx].wishlist || [];
  if (wishlist.includes(productId)) {
    wishlist = wishlist.filter((id: string) => id !== productId);
  } else {
    wishlist.push(productId);
  }
  
  db.customers[idx].wishlist = wishlist;
  writeDb(db);
  res.json({ success: true, wishlist });
});

// Get Draft Orders
app.get('/api/drafts', authenticateToken, (req: any, res) => {
  const db = readDb();
  const foundUser = db.customers.find(c => c.email.toLowerCase() === req.user.email.toLowerCase());
  if (!foundUser) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
  res.json(foundUser.draftOrders || []);
});

// Save Draft Order
app.post('/api/drafts', authenticateToken, (req: any, res) => {
  const { items, notes } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ error: "Keranjang belanja kosong." });
  }
  
  const db = readDb();
  const idx = db.customers.findIndex(c => c.email.toLowerCase() === req.user.email.toLowerCase());
  if (idx === -1) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
  
  const newDraft = {
    id: `draft-${Date.now()}`,
    items,
    notes: notes || "Draft pemesanan",
    createdAt: new Date().toISOString()
  };
  
  if (!db.customers[idx].draftOrders) db.customers[idx].draftOrders = [];
  db.customers[idx].draftOrders.push(newDraft);
  writeDb(db);
  
  res.status(201).json({ success: true, drafts: db.customers[idx].draftOrders });
});

// Delete Draft Order
app.delete('/api/drafts/:id', authenticateToken, (req: any, res) => {
  const db = readDb();
  const idx = db.customers.findIndex(c => c.email.toLowerCase() === req.user.email.toLowerCase());
  if (idx === -1) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
  
  let drafts = db.customers[idx].draftOrders || [];
  drafts = drafts.filter((d: any) => d.id !== req.params.id);
  db.customers[idx].draftOrders = drafts;
  writeDb(db);
  
  res.json({ success: true, drafts });
});

// List administrators (Owner only capability)
app.get('/api/owner/admins', authenticateToken, requireRole(['owner']), (req, res) => {
  const db = readDb();
  const admins = db.customers
    .filter(c => c.role === 'admin' || c.role === 'owner')
    .map(sanitizeUser);
  res.json(admins);
});

// Add Administrator Account (Owner only capability)
app.post('/api/owner/admins', authenticateToken, requireRole(['owner']), (req, res) => {
  const { name, email, phone, password } = req.body;
  const db = readDb();
  
  const existing = db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "Email sudah terdaftar." });
  }
  
  const hashedPasswordStr = hashPassword(password || '1234');
  const newAdmin = { name, phone, email, role: 'admin', password: hashedPasswordStr, wishlist: [], draftOrders: [] };
  db.customers.push(newAdmin);
  writeDb(db);
  
  logAudit(req, 'CREATE_ADMIN', `Created admin account: ${email}`);
  res.status(201).json({ success: true, user: sanitizeUser(newAdmin) });
});

// List all registered customers (Owner & Admin)
app.get('/api/owner/customers', authenticateToken, requireRole(['owner', 'admin']), (req, res) => {
  const db = readDb();
  const regularCustomers = db.customers
    .filter(c => c.role === 'customer' || !c.role)
    .map(sanitizeUser);
  res.json(regularCustomers);
});

// Get system audit logs (Owner only capability)
app.get('/api/owner/audit-logs', authenticateToken, requireRole(['owner']), (req, res) => {
  const db = readDb();
  res.json(db.auditLogs || []);
});

// Get system settings (Publicly readable)
app.get('/api/settings', (req, res) => {
  const db = readDb();
  res.json(db.systemSettings || {
    id: "settings-1",
    siteName: "Plizzeat Dimsum",
    description: "Dimsum Premium No. 1 di Bandung",
    maintenanceMode: false,
    orderDirectWA: true,
    waNumber: "085703810695"
  });
});

// Update system settings (Owner only)
app.put('/api/settings', authenticateToken, requireRole(['owner']), (req, res) => {
  const db = readDb();
  db.systemSettings = { ...db.systemSettings, ...req.body };
  writeDb(db);
  
  logAudit(req, 'UPDATE_SETTINGS', `Updated system settings: ${JSON.stringify(req.body)}`);
  res.json(db.systemSettings);
});

// 2. Products Operations (Write routes require admin/owner, read is public)
app.get('/api/products', (req, res) => {
  const db = readDb();
  res.json(db.products);
});

app.post('/api/products', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const db = readDb();
  const maxProdNum = db.products.reduce((max, p) => {
    const n = parseInt(String(p.id).replace('prod-', ''), 10);
    return Number.isNaN(n) ? max : Math.max(max, n);
  }, 0);
  const newId = `prod-${maxProdNum + 1}`;
  const newProd = { id: newId, ...req.body };
  db.products.push(newProd);
  writeDb(db);
  res.status(201).json(newProd);
});

app.put('/api/products/:id', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx !== -1) {
    db.products[idx] = { ...db.products[idx], ...req.body };
    writeDb(db);
    res.json(db.products[idx]);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

app.delete('/api/products/:id', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx !== -1) {
    const deleted = db.products.splice(idx, 1);
    writeDb(db);
    res.json(deleted[0]);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

// Categories
app.get('/api/categories', (req, res) => {
  const db = readDb();
  res.json(db.categories);
});

// 3. Orders & Billing Processing (GET filters to own orders unless admin/owner)
function normalizeOrder(order: any) {
  if ((order.totalPrice == null || Number.isNaN(order.totalPrice)) && Array.isArray(order.items)) {
    order.totalPrice = order.items.reduce(
      (sum: number, item: any) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
      0
    );
  }
  return order;
}

app.get('/api/orders', authenticateToken, (req: any, res) => {
  const db = readDb();

  if (req.user.role === 'admin' || req.user.role === 'owner') {
    res.json([...db.orders].map(normalizeOrder).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  } else {
    const customerOrders = db.orders.filter(o => o.customerEmail === req.user.email);
    res.json(customerOrders.map(normalizeOrder).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }
});

// Create Order (Requires customer authentication)
app.post('/api/orders', authenticateToken, requireRole(['customer']), (req: any, res) => {
  const { customerName, customerPhone, customerNotes, items } = req.body;
  const db = readDb();

  if (db.systemSettings?.maintenanceMode) {
    return res.status(503).json({ error: "Sistem sedang dalam mode pemeliharaan. Pemesanan sementara ditutup." });
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Keranjang pesanan kosong." });
  }

  const normalizedItems: any[] = [];
  let computedTotal = 0;

  for (const item of items) {
    const targetProd = db.products.find(p => p.id === item.productId);
    if (!targetProd || targetProd.status !== 'active') {
      return res.status(400).json({ error: `Produk "${item.name || item.productId}" tidak tersedia.` });
    }

    const unitPrice = resolveItemPrice(targetProd, item.variantId);
    const availableStock = getAvailableStock(targetProd, item.variantId);
    const qty = Number(item.quantity) || 0;

    if (qty <= 0) {
      return res.status(400).json({ error: `Jumlah pesanan tidak valid untuk ${targetProd.name}.` });
    }
    if (qty > availableStock) {
      return res.status(400).json({
        error: `Stok ${targetProd.name}${item.variantName ? ` (${item.variantName})` : ''} tidak mencukupi. Tersedia: ${availableStock}`
      });
    }

    const lineTotal = unitPrice * qty;
    computedTotal += lineTotal;
    normalizedItems.push({
      productId: item.productId,
      variantId: item.variantId,
      name: targetProd.name,
      variantName: item.variantName || (item.variantId
        ? targetProd.variants?.find((v: any) => v.id === item.variantId)?.name
        : undefined),
      price: unitPrice,
      quantity: qty,
      image: item.image || targetProd.gallery?.[0]
    });
  }

  const invoiceNumber = getNextInvoiceNumber(db);
  const newOrder = {
    id: getNextOrderId(db),
    invoiceNumber,
    customerName: (customerName && String(customerName).trim()) || req.user.name,
    customerPhone: customerPhone || req.user.phone,
    customerEmail: req.user.email,
    customerNotes: customerNotes || "Tanpa catatan tambahan",
    items: normalizedItems,
    totalPrice: computedTotal,
    status: 'Waiting Confirmation',
    createdAt: new Date().toISOString()
  };

  adjustInventoryForOrder(db, normalizedItems, invoiceNumber, 'deduct');
  db.orders.push(newOrder);
  writeDb(db);

  let orderDetailsText = "";
  normalizedItems.forEach((item: any) => {
    orderDetailsText += `- *${item.name}* [${item.variantName || 'Original'}] (x${item.quantity}) = Rp ${(item.price * item.quantity).toLocaleString('id-ID')}\n`;
  });

  const rawMessage =
`*YTH. PLIZZEAT DIMSUM RESTAURANT* 🥟
Halo, saya ingin memesan dimsum lezat berikut:

==========================
🧾 *INVOICE:* ${invoiceNumber}
🧑 *Pelanggan:* ${newOrder.customerName}
📞 *Kontak:* ${newOrder.customerPhone}
📝 *Catatan:* ${newOrder.customerNotes}
==========================

*Rincian Pesanan:*
${orderDetailsText}
💰 *TOTAL BAYAR:* *Rp ${computedTotal.toLocaleString('id-ID')}*

Mohon konfirmasi pesanan dan instruksi penjemputan/pengiriman. Matur nuhun! 🙏`;

  const waNumber = (db.systemSettings?.waNumber || '085703810695').replace(/\D/g, '');
  const waIntl = waNumber.startsWith('62') ? waNumber : `62${waNumber.replace(/^0/, '')}`;
  const waLink = db.systemSettings?.orderDirectWA !== false
    ? `https://wa.me/${waIntl}?text=${encodeURIComponent(rawMessage)}`
    : null;

  res.status(201).json({
    success: true,
    order: newOrder,
    waLink
  });
});

// Update Order status — Admin only (Owner hanya monitoring, tidak boleh ubah status)
const ADMIN_SETTABLE_ORDER_STATUSES = new Set(['Waiting Confirmation', 'Confirmed', 'Processing', 'Ready For Pickup', 'Completed', 'Cancelled']);

app.put('/api/orders/:id', authenticateToken, requireRole(['admin']), (req, res) => {
  const { status } = req.body;
  const db = readDb();
  const idx = db.orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const currentStatus = db.orders[idx].status;
  if (currentStatus === status) {
    return res.json(db.orders[idx]);
  }

  if (currentStatus === 'Completed' || currentStatus === 'Cancelled') {
    return res.status(400).json({
      error: `Pesanan berstatus "${currentStatus}" tidak dapat diubah lagi.`
    });
  }

  if (!ADMIN_SETTABLE_ORDER_STATUSES.has(status)) {
    return res.status(400).json({
      error: `Status "${status}" tidak valid. Admin hanya dapat mengatur: Confirmed, Processing, Completed, Cancelled.`
    });
  }

  if (status === 'Cancelled' && currentStatus !== 'Cancelled') {
    adjustInventoryForOrder(db, db.orders[idx].items, db.orders[idx].invoiceNumber, 'restore');
  }

  db.orders[idx].status = status;
  writeDb(db);
  res.json(db.orders[idx]);
});

// 4. Inventory Core API & Movement Alerts (Admin/Owner only)
app.get('/api/materials', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const db = readDb();
  res.json(db.materials);
});

app.put('/api/materials/:id', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const { stock, lowStockAlert } = req.body;
  const db = readDb();
  const idx = db.materials.findIndex(m => m.id === req.params.id);
  if (idx !== -1) {
    const original = db.materials[idx].stock;
    db.materials[idx].stock = stock;
    if (lowStockAlert !== undefined) db.materials[idx].lowStockAlert = lowStockAlert;
    
    const diff = stock - original;
    if (diff !== 0) {
      db.movements.push({
        id: `mov-${db.movements.length + 1}`,
        materialId: req.params.id,
        type: diff > 0 ? 'in' : 'out',
        quantity: Math.abs(diff),
        notes: `Penyesuaian manual stock oleh Admin`,
        createdAt: new Date().toISOString()
      });
    }

    writeDb(db);
    res.json(db.materials[idx]);
  } else {
    res.status(404).json({ error: "Material not found" });
  }
});

app.get('/api/movements', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const db = readDb();
  res.json(db.movements);
});

// 5. Blog Endpoints (Write routes require admin/owner, read is public)
app.get('/api/blogs', (req, res) => {
  const db = readDb();
  res.json(db.blogs);
});

app.post('/api/blogs', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const db = readDb();
  const newBlog = {
    id: `blog-${db.blogs.reduce((max, b) => {
      const n = parseInt(String(b.id).replace('blog-', ''), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0) + 1}`,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db.blogs.push(newBlog);
  writeDb(db);
  res.status(201).json(newBlog);
});

app.put('/api/blogs/:id', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const db = readDb();
  const idx = db.blogs.findIndex(b => b.id === req.params.id);
  if (idx !== -1) {
    db.blogs[idx] = { ...db.blogs[idx], ...req.body };
    writeDb(db);
    res.json(db.blogs[idx]);
  } else {
    res.status(404).json({ error: "Blog not found" });
  }
});

app.delete('/api/blogs/:id', authenticateToken, requireRole(['admin', 'owner']), (req, res) => {
  const db = readDb();
  const idx = db.blogs.findIndex(b => b.id === req.params.id);
  if (idx !== -1) {
    const deleted = db.blogs.splice(idx, 1);
    writeDb(db);
    res.json(deleted[0]);
  } else {
    res.status(404).json({ error: "Blog not found" });
  }
});

// 6. Reviews (POST requires login AND verified completed order)
app.get('/api/reviews', (req, res) => {
  const db = readDb();
  res.json(db.reviews);
});

app.post('/api/reviews', authenticateToken, (req: any, res: any) => {
  const { productId, rating, comment } = req.body;
  if (!productId || rating === undefined || !comment) {
    return res.status(400).json({ error: "productId, rating, dan comment wajib diisi." });
  }
  
  const db = readDb();
  
  const orderBelongsToUser = (o: any) =>
    o.customerEmail === req.user.email ||
    o.customerPhone === req.user.phone ||
    o.customerName === req.user.name;

  const hasCompletedPurchase = db.orders.some(o =>
    orderBelongsToUser(o) &&
    o.status === 'Completed' &&
    o.items.some((it: any) => it.productId === productId)
  );

  if (!hasCompletedPurchase) {
    return res.status(403).json({
      error: "Anda hanya dapat memberikan ulasan untuk produk yang sudah pernah Anda beli (status: Completed)."
    });
  }

  const duplicateReview = db.reviews.some(r =>
    r.productId === productId &&
    (r.customerEmail === req.user.email || r.customerName === req.user.name)
  );
  if (duplicateReview) {
    return res.status(400).json({ error: "Anda sudah memberikan ulasan untuk produk ini." });
  }

  const maxRevNum = db.reviews.reduce((max, r) => {
    const n = parseInt(String(r.id).replace('rev-', ''), 10);
    return Number.isNaN(n) ? max : Math.max(max, n);
  }, 0);
  const newRev = {
    id: `rev-${maxRevNum + 1}`,
    productId,
    customerName: req.user.name,
    customerEmail: req.user.email,
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString()
  };
  
  db.reviews.push(newRev);
  writeDb(db);
  res.status(201).json(newRev);
});

// 7. Intelligent Gemini-Assisted Food pairing or Rule-based FAQ Bot
app.post('/api/chatbot', async (req, res) => {
  const { text } = req.body;
  const userQuery = text.toLowerCase();
  
  // Try rule based matching mapping answers
  let botReply = "";

  if (userQuery.includes('menu') || userQuery.includes('makan') || userQuery.includes('dimsum')) {
    botReply = "Menu best seller kami di Plizzeat adalah Siomay Ayam Premium (Rp 18.000), Hakau Udang Crystal (Rp 23.000) dengan udang utuh kenyal, dan Lumpia Kulit Tahu Sektor 280 (Rp 19.000). Kami juga memiliki Platter Dimsum Mentai Party seharga Rp 29.000 (harga promo)!";
  } else if (userQuery.includes('harga') || userQuery.includes('price')) {
    botReply = "Harga dimsum kami sangat bersahabat, berkisar dari Rp 16.000 untuk Bakpao Pasir Emas Salted Egg hingga Rp 35.000 untuk Platter Pesta (Promo Rp 29.000). Tiap dimsum premium kami diolah segar tanpa pengawet sintetik.";
  } else if (userQuery.includes('jam') || userQuery.includes('buka') || userQuery.includes('jam berapa') || userQuery.includes('operasional')) {
    botReply = "Plizzeat Bandung buka setiap hari mulai pukul 15:30 WIB sore sampai pukul 21:00 WIB malam. Sangat cocok untuk camilan sore hari maupun makan malam hangat bersama keluarga!";
  } else if (userQuery.includes('lokasi') || userQuery.includes('alamat') || userQuery.includes('dimana')) {
    botReply = "Kami berlokasi di Jl. Babakan Irigasi No.280 197 D, Babakan Tarogong, Bojongloa Kaler, Bandung, Jawa Barat (Dekat Sektor Babakan). Silakan kunjungi gerai kami untuk dine-in hangat!";
  } else if (userQuery.includes('promosi') || userQuery.includes('promo') || userQuery.includes('diskon')) {
    botReply = "Saat ini kami mengadakan promo potongan harga untuk *Siomay Udang Babakan* (dari Rp 21.000 jadi Rp 19.000) dan *Bakpao Pasir Emas Salted Egg* (dari Rp 16.000 jadi Rp 14.000). Jangan lewatkan juga Platter Mentai Party hanya Rp 29.000!";
  } else if (userQuery.includes('cara') || userQuery.includes('pesan') || userQuery.includes('order') || userQuery.includes('bayar')) {
    botReply = "Mudah sekali! 🥟 Cukup pilih dimsum favorit Anda ke keranjang belanja, masuk ke halaman Cart, isi biodata nama dan WhatsApp Anda, klik Checkout, lalu sistem akan membuatkan invoice pesanan dan mengarahkan Anda langsung menghubungi WhatsApp kami untuk verifikasi & instruksi penjemputan/pengiriman.";
  } else {
    // Lazy initialize Gemini if available, fallback to beautiful general assistant reply otherwise
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });
        const prompt = `Anda adalah chatbot pintar bernama Plizzy, asisten robot restoran Dimsum "Plizzeat" di Bandung.
Alamat: Jl. Babakan Irigasi No.280 Bandung.
WhatsApp: 085703810695.
Buka: 15:30 - 21:00 WIB.
Pertanyaan pengguna: "${text}"
Berikan respon yang hangat, informatif, singkat, santun khas Sunda/Indonesia, dan yakinkan mereka untuk membeli dimsum kita yang lezat!`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt
        });

        if (response.text) {
          botReply = response.text;
        }
      } catch (e: any) {
        console.error("Gemini API error:", e.message);
        botReply = "Sampurasun! Saya Plizzy dari Dimsum Plizzeat. Kami berlokasi di Babakan Irigasi No.280, Bandung, menyajikan dimsum hangat premium seperti Siomay Ayam, Hakau Udang, & Dimsum Mentai. Ingin tanya-tanya seputar menu, jam operasional, atau cara memesan? Silakan sebutkan kata kuncinya!";
      }
    } else {
      botReply = "Sampurusun! Saya Plizzy dari Dimsum Plizzeat Bandung. Kami menyajikan dimsum premium hangat dari pukul 15:30 s.d 21:00 WIB. Anda dapat berkunjung langsung ke Jl. Babakan Irigasi No.280 atau memesan online melalui website ini dengan checkout langsung ke WhatsApp CS kami. Ada yang ingin ditanyakan seputar Menu, Promo, Alamat, atau Cara memesan?";
    }
  }

  res.json({ reply: botReply });
});


// Add Vite Integration Core
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { maxAge: '1d', etag: true }));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[PLIZZEAT BACKEND ENGINE] Server live on http://localhost:${PORT}`);
  });
}

startServer();
