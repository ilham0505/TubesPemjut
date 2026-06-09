/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { 
  LayoutDashboard, TrendingUp, ShoppingBag, Users, Layers, AlertCircle, Plus, 
  Edit2, Trash2, CheckCircle2, RefreshCw, Eye, BookOpen, Warehouse, History,
  Shield, Settings, User, FileText, ClipboardList, Tag, MessageSquare, Star,
  Heart, ThumbsUp, HelpCircle, Save, Check, Filter, Calendar,
  Search, ChevronLeft, ChevronRight, X, ExternalLink, Clock, MessageCircle
} from 'lucide-react';
import { Product, Order, BlogPost, RawMaterial, InventoryMovement, ProductReview } from '../types';
import { SITE_IMAGES } from '../constants/siteImages';
import { getAdminSelectableStatuses, getOrderStatusStyle, ORDER_STATUS_LABELS } from '../constants/orderStatus';
import { getDefaultVariantId, getOrderTotalPrice } from '../utils/pricing';

interface DashboardViewsProps {
  user: any;
  products: Product[];
  orders: Order[];
  blogs: BlogPost[];
  reviews?: ProductReview[];
  materials: RawMaterial[];
  movements: InventoryMovement[];
  onAddProduct: (p: any) => void;
  onUpdateProduct: (id: string, updated: any) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus?: (id: string, status: string) => void;
  onUpdateMaterial: (id: string, updated: any) => void;
  onAddBlog: (b: any) => void;
  onUpdateBlog: (id: string, updated: any) => void;
  onDeleteBlog: (id: string) => void;
  tab?: string; // Optional URL sub-route sync
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('plizzeat_accessToken') || '';
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
};

const CUSTOMER_ROUTE_MAP: Record<string, string> = {
  dashboard: '/dashboard',
  profile: '/dashboard/profile',
  orders: '/dashboard/orders',
  wishlist: '/dashboard/wishlist',
  reviews: '/dashboard/reviews',
  recommendations: '/dashboard/recommendations',
  settings: '/dashboard/settings',
};

const getInvoiceOrders = (orders: Order[]) =>
  orders
    .filter(o => o.invoiceNumber)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

function InvoiceReportsPanel({ orders }: { orders: Order[] }) {
  const invoiceOrders = getInvoiceOrders(orders);
  const completedOrders = invoiceOrders.filter(o => o.status === 'Completed');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + getOrderTotalPrice(o), 0);

  const handleExportCSV = () => {
    const headers = ['Invoice', 'Tanggal', 'Pelanggan', 'Total Menu', 'Status', 'Gross Revenue'];
    const rows = invoiceOrders.map(ord => [
      ord.invoiceNumber,
      new Date(ord.createdAt).toLocaleDateString('id-ID'),
      ord.customerName,
      String(ord.items.length),
      ord.status,
      String(getOrderTotalPrice(ord))
    ]);
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-invoice-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Invoice</p>
          <h3 className="font-extrabold text-xl text-brand-dark mt-1">{invoiceOrders.length} Invoice</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Nilai Invoice (Selesai)</p>
          <h3 className="font-extrabold text-xl text-emerald-600 mt-1">Rp {totalRevenue.toLocaleString('id-ID')}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b pb-3">
          <h3 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider">Laporan Semua Invoice Penjualan</h3>
          <button
            onClick={handleExportCSV}
            className="bg-brand-orange text-white text-xs font-bold px-4 py-2 rounded-xl"
          >
            Export ke CSV
          </button>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 font-bold uppercase text-[9px] border-b">
                <th className="p-4">Invoice</th>
                <th className="p-4">Tanggal Pembelian</th>
                <th className="p-4">Pelanggan</th>
                <th className="p-4">Total Menu</th>
                <th className="p-4">Status</th>
                <th className="p-4">Gross Revenue</th>
              </tr>
            </thead>
            <tbody>
              {invoiceOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-400">Belum ada invoice tercatat.</td>
                </tr>
              ) : (
                invoiceOrders.map((ord) => (
                  <tr key={ord.id} className="border-b hover:bg-gray-50 font-sans">
                    <td className="p-4 font-black text-brand-dark">{ord.invoiceNumber}</td>
                    <td className="p-4 text-gray-500">{new Date(ord.createdAt).toLocaleDateString('id-ID')}</td>
                    <td className="p-4 text-gray-700 font-bold">{ord.customerName}</td>
                    <td className="p-4 text-gray-500">{ord.items.length} item</td>
                    <td className="p-4">
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${getOrderStatusStyle(ord.status)}`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold text-emerald-600">Rp {getOrderTotalPrice(ord).toLocaleString('id-ID')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/**
 * =========================================================================
 * 1. OWNER DASHBOARD WORKSPACE (Business analytics, reports, settings, admins, audits)
 * =========================================================================
 */
export function OwnerDashboard({
  user,
  products,
  orders,
  blogs,
  materials,
  movements,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateMaterial,
  onAddBlog,
  onDeleteBlog,
  tab = 'dashboard'
}: DashboardViewsProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { tab: routeTab } = useParams<{ tab?: string }>();
  const urlTab = new URLSearchParams(location.search).get('tab');
  const resolvedTab = routeTab || urlTab || tab || 'dashboard';
  const [activeMenu, setActiveMenu] = useState(resolvedTab);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [registeredAdmins, setRegisteredAdmins] = useState<any[]>([]);
  const [registeredCustomers, setRegisteredCustomers] = useState<any[]>([]);
  const [sysSettings, setSysSettings] = useState<any>({
    siteName: "Plizzeat Dimsum",
    description: "Dimsum Premium No. 1 di Bandung",
    maintenanceMode: false,
    orderDirectWA: true,
    waNumber: "085703810695"
  });

  const [newAdminForm, setNewAdminForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [adminMsg, setAdminMsg] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');
  const [activePromoFilter, setActivePromoFilter] = useState<'all' | 'promo' | 'bestseller'>('all');

  useEffect(() => {
    setActiveMenu(resolvedTab);
  }, [resolvedTab]);

  const handleOwnerMenuClick = (menuId: string) => {
    setActiveMenu(menuId);
    navigate(`/owner/${menuId}`);
  };

  // Fetch Owner Specific API records
  useEffect(() => {
    if (activeMenu === 'audit-logs') {
      fetch('/api/owner/audit-logs', { headers: getAuthHeaders() })
        .then(r => r.json())
        .then(data => setAuditLogs(Array.isArray(data) ? data : []))
        .catch(err => console.error(err));
    }
    if (activeMenu === 'admin-management') {
      fetch('/api/owner/admins', { headers: getAuthHeaders() })
        .then(r => r.json())
        .then(data => setRegisteredAdmins(Array.isArray(data) ? data : []))
        .catch(err => console.error(err));
    }
    if (activeMenu === 'customers') {
      fetch('/api/owner/customers', { headers: getAuthHeaders() })
        .then(r => r.json())
        .then(data => {
          setRegisteredCustomers(Array.isArray(data) ? data : []);
        })
        .catch(err => console.error(err));
    }
  }, [activeMenu]);

  // Load settings
  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(data => setSysSettings(data))
      .catch(err => console.error(err));
  }, []);

  // Update Settings Handler
  const handleSaveSettings = () => {
    setSettingsMsg('');
    fetch('/api/settings', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(sysSettings)
    })
      .then(async (r) => {
        const data = await r.json();
        if (r.ok) {
          setSysSettings(data);
          setSettingsMsg('Pengaturan sistem berhasil diperbarui secara permanen! ✅');
        } else {
          setSettingsMsg(data.error || 'Gagal memperbarui pengaturan sistem. ❌');
        }
      })
      .catch(() => setSettingsMsg('Gagal memperbarui pengaturan sistem. ❌'));
  };

  // Add Admin Handler
  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg('');
    fetch('/api/owner/admins', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newAdminForm)
    })
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          setAdminMsg(`Error: ${data.error} ❌`);
        } else {
          setAdminMsg('Akun Admin berhasil didaftarkan secara aman! ✅');
          setNewAdminForm({ name: '', email: '', phone: '', password: '' });
          // reload admins
          fetch('/api/owner/admins', { headers: getAuthHeaders() })
            .then(r => r.json())
            .then(list => setRegisteredAdmins(Array.isArray(list) ? list : []));
        }
      })
      .catch(() => setAdminMsg('Gagal mendaftarkan admin baru.'));
  };

  // Analytics Math
  const completedOrders = orders.filter(o => o.status === 'Completed');
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const dailyRev = completedOrders
    .filter(o => new Date(o.createdAt) >= startOfDay)
    .reduce((sum, o) => sum + getOrderTotalPrice(o), 0);
  const monthlyRev = completedOrders
    .filter(o => new Date(o.createdAt) >= startOfMonth)
    .reduce((sum, o) => sum + getOrderTotalPrice(o), 0);
  const yearlyRev = completedOrders
    .filter(o => new Date(o.createdAt) >= startOfYear)
    .reduce((sum, o) => sum + getOrderTotalPrice(o), 0);
  const totalOrdersCount = orders.length;
  const customerGrowth = 15; // Mock growth indicator percentage
  
  // Best-selling vs worst-selling
  const getSellingPerformance = () => {
    const counts: { [key: string]: { name: string; quantity: number; photo: string } } = {};
    completedOrders.forEach(order => {
      order.items.forEach(item => {
        if (!counts[item.productId]) {
          const prodObj = products.find(p => p.id === item.productId);
          counts[item.productId] = { 
            name: item.name, 
            quantity: 0, 
            photo: prodObj?.gallery?.[0] || SITE_IMAGES.fallback
          };
        }
        counts[item.productId].quantity += item.quantity;
      });
    });
    return Object.values(counts).sort((a, b) => b.quantity - a.quantity);
  };
  const sellingPerformance = getSellingPerformance();
  const bestSellers = sellingPerformance.slice(0, 3);
  
  // Worst selling represents active products with little execution
  const activeProducts = products.filter(p => p.status === 'active');
  const worstSellers = activeProducts
    .map(p => {
      const soldItem = sellingPerformance.find(s => s.name === p.name);
      return { name: p.name, quantity: soldItem ? soldItem.quantity : 0, photo: p.gallery[0] };
    })
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 3);

  // Raw low stock count
  const lowStockAlertsCount = materials.filter(m => m.stock <= m.lowStockAlert).length;

  // Promotion performance calculates orders containing promo items
  const promoProducts = products.filter(p => p.promoFlag);
  const promoOrdersCount = completedOrders.filter(o => 
    o.items.some(it => {
      const pObj = products.find(p => p.id === it.productId);
      return pObj?.promoFlag;
    })
  ).length;

  // Owner Sidebar Navigation Menus
  const menus = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { id: 'analytics', label: 'Analytics', icon: <TrendingUp size={16} /> },
    { id: 'reports', label: 'Reports', icon: <FileText size={16} /> },
    { id: 'inventory', label: 'Inventory', icon: <Warehouse size={16} /> },
    { id: 'products', label: 'Products', icon: <Layers size={16} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={16} /> },
    { id: 'customers', label: 'Customers', icon: <Users size={16} /> },
    { id: 'admin-management', label: 'Admin Management', icon: <Shield size={16} /> },
    { id: 'promotions', label: 'Promotions', icon: <Tag size={16} /> },
    { id: 'audit-logs', label: 'Audit Logs', icon: <ClipboardList size={16} /> },
    { id: 'settings', label: 'System Settings', icon: <Settings size={16} /> },
    { id: 'profile', label: 'Profile', icon: <User size={16} /> }
  ];

  return (
    <div className="bg-gray-50 min-h-screen flex">
      {/* Sidebar Panel Layout */}
      <aside className="w-64 bg-brand-dark text-white flex flex-col shrink-0 border-r border-gray-800">
        <div className="p-6 border-b border-gray-800 flex items-center space-x-2">
          <div className="bg-brand-orange text-white p-1.5 rounded-lg">🥟</div>
          <div>
            <h2 className="font-extrabold text-sm tracking-tight">Plizzeat Hub</h2>
            <span className="text-[10px] text-gray-400 font-bold block bg-brand-orange/20 text-brand-orange px-2 py-0.5 rounded mt-0.5 uppercase tracking-wider">ROLE: OWNER</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menus.map(m => (
            <button
              key={m.id}
              onClick={() => handleOwnerMenuClick(m.id)}
              className={`w-full flex items-center space-x-3 text-xs font-bold px-4 py-3 rounded-xl transition-all ${
                activeMenu === m.id
                  ? 'bg-brand-orange text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800 text-xs text-gray-500">
          <p>Login as Owner:</p>
          <p className="font-bold text-white truncate">{user.email}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 sm:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
          
          <div className="flex justify-between items-center pb-4 border-b border-gray-200">
            <div>
              <span className="text-[10px] text-brand-orange font-black uppercase tracking-widest block">ADMINISTRATOR PORTAL</span>
              <h1 className="text-2xl font-black text-brand-dark tracking-tight">{menus.find(m => m.id === activeMenu)?.label} Panel</h1>
            </div>
            <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full flex items-center space-x-1.5 border border-emerald-100">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
              <span>Sistem Owner Aktif</span>
            </span>
          </div>

          {/* Tab Content switch routers */}
          
          {/* ======================= OWNER TAB: DASHBOARD ======================= */}
          {activeMenu === 'dashboard' && (
            <div className="space-y-8">
              {/* Core Requested Widgets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Daily Revenue', val: `Rp ${dailyRev.toLocaleString('id-ID')}`, icon: <TrendingUp className="text-emerald-500" /> },
                  { label: 'Monthly Revenue', val: `Rp ${monthlyRev.toLocaleString('id-ID')}`, icon: <Calendar className="text-blue-500" /> },
                  { label: 'Yearly Revenue', val: `Rp ${yearlyRev.toLocaleString('id-ID')}`, icon: <Layers className="text-indigo-500" /> },
                  { label: 'Total Orders', val: `${totalOrdersCount} Transaksi`, icon: <ShoppingBag className="text-brand-orange" /> }
                ].map((kpi, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-gray-105 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-gray-400">
                      <span className="text-[11px] font-bold uppercase tracking-wider">{kpi.label}</span>
                      <div className="p-2 bg-gray-50 rounded-lg">{kpi.icon}</div>
                    </div>
                    <h3 className="font-extrabold text-xl text-brand-dark tracking-tight">{kpi.val}</h3>
                  </div>
                ))}
              </div>

              {/* Customer growth overlay with SVG interactive line */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider">Pertumbuhan Pelanggan & Omset</h3>
                    <p className="text-gray-400 text-xs mt-0.5">Analisis visual omset katering mingguan dari Babakan Tarogong Bandung.</p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 text-xs font-bold py-1 px-3 rounded-full">+{customerGrowth}% Member Baru</span>
                </div>

                <div className="h-48 w-full relative pt-2">
                  <svg className="w-full h-full" viewBox="0 0 600 150" preserveAspectRatio="none">
                    <path
                      d="M 10,130 Q 150,90 280,60 T 580,30"
                      fill="none"
                      stroke="#FF6321"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <circle cx="280" cy="60" r="6" fill="#0f172a" />
                    <circle cx="580" cy="30" r="6" fill="#FF6321" />
                  </svg>
                  <div className="flex justify-between text-[10px] text-gray-400 font-bold px-4 mt-2">
                    <span>Minggu 1</span>
                    <span>Minggu 2</span>
                    <span>Minggu 3</span>
                    <span>Minggu 4 (Kini)</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Inventory Alert Widget */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                  <h4 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider flex items-center space-x-2">
                    <Warehouse className="text-brand-orange" size={16} />
                    <span>Inventory Warnings</span>
                  </h4>
                  {lowStockAlertsCount > 0 ? (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start space-x-2">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" />
                      <div>
                        <p className="font-bold">Peringatan: {lowStockAlertsCount} Bahan Baku kritis!</p>
                        <p className="text-[11px] mt-0.5">Stok berada di bawah batas minimum produksi terpusat.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-xs text-green-700">
                      Stok bahan baku dapur terpusat berada dalam kondisi aman pangan.
                    </div>
                  )}
                </div>

                {/* Performance Widget summary */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                  <h4 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider flex items-center space-x-2">
                    <Tag className="text-brand-orange" size={16} />
                    <span>Promotion Performance</span>
                  </h4>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Vektor Promo Aktif:</span>
                    <strong className="text-brand-dark">{promoProducts.length} Menu</strong>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Total Transaksi via Promo:</span>
                    <strong className="text-brand-dark">{promoOrdersCount} Invoice</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: ANALYTICS ======================= */}
          {activeMenu === 'analytics' && (
            <div className="space-y-8">
              {/* Product performance grids - best-selling and worst-selling */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* BEST-SELLING PRODUCTS */}
                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
                  <h3 className="font-black text-sm text-green-700 uppercase tracking-wider border-b pb-2 flex items-center space-x-2">
                    <TrendingUp size={16} />
                    <span>🔥 Best-Selling Dimsum Menu</span>
                  </h3>
                  {bestSellers.length === 0 ? (
                    <p className="text-gray-400 text-xs py-4">Belum ada menu terjual dari pesanan completed.</p>
                  ) : (
                    <div className="space-y-4">
                      {bestSellers.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs border-b border-gray-50 pb-2">
                          <div className="flex items-center space-x-3">
                            <img src={item.photo} alt={item.name} referrerPolicy="no-referrer" className="w-10 h-10 rounded-lg object-cover" />
                            <span className="font-bold text-gray-800">{item.name}</span>
                          </div>
                          <span className="bg-green-50 text-green-700 font-extrabold px-3 py-1 rounded text-[10px]">{item.quantity} Terjual</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* WORST-SELLING PRODUCTS */}
                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
                  <h3 className="font-black text-sm text-rose-700 uppercase tracking-wider border-b pb-2 flex items-center space-x-2">
                    <AlertCircle size={16} />
                    <span>⚠️ Worst-Selling Dimsum Menu (Lambat)</span>
                  </h3>
                  <div className="space-y-4">
                    {worstSellers.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs border-b border-gray-50 pb-2">
                        <div className="flex items-center space-x-3">
                          <img src={item.photo} alt={item.name} referrerPolicy="no-referrer" className="w-10 h-10 rounded-lg object-cover" />
                          <span className="font-bold text-gray-800">{item.name}</span>
                        </div>
                        <span className="bg-rose-50 text-rose-700 font-extrabold px-3 py-1 rounded text-[10px]">{item.quantity} Terjual</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-gray-400 italic">Disarankan untuk memicu promo diskon / bestseller pada menu-menu lambat jual di atas.</p>
                </div>
              </div>

              {/* Promotion Analysis breakdown */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200">
                <h3 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider mb-4">Grafik Konversi Vektor Promosi</h3>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-100 text-gray-500 font-bold uppercase text-[10px] border-b">
                        <th className="p-4">Nama Produk Promo</th>
                        <th className="p-4">Harga Dasar</th>
                        <th className="p-4">Diberi Label</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.filter(p => p.promoFlag || p.bestsellerFlag).map((p, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-bold text-gray-800">{p.name}</td>
                          <td className="p-4 font-mono">Rp {p.price.toLocaleString('id-ID')}</td>
                          <td className="p-4">
                            <span className="bg-orange-50 text-brand-orange px-2 py-0.5 rounded text-[9px] font-bold mr-1">
                              {p.promoFlag ? 'PROMO' : 'BESTSELLER'}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="bg-green-50 text-green-700 text-[9px] px-2 py-0.5 rounded font-black uppercase">LIVE DI WEBPAGE</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: REPORTS ======================= */}
          {activeMenu === 'reports' && <InvoiceReportsPanel orders={orders} />}

          {/* ======================= OWNER TAB: INVENTORY ======================= */}
          {activeMenu === 'inventory' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <div>
                  <h3 className="font-extrabold text-sm text-brand-dark uppercase">Pemantauan Stok Gudang Pusat</h3>
                  <p className="text-gray-400 text-xs">Bahan baku katering yang dikendalikan oleh tim operasional dapur.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {materials.map((m, idx) => {
                    const isLow = m.stock <= m.lowStockAlert;
                    return (
                      <div key={idx} className={`p-5 rounded-2xl border ${isLow ? 'bg-red-50/20 border-red-200' : 'bg-gray-50 border-gray-150'} space-y-3`}>
                        <div className="flex justify-between items-start">
                          <h4 className="font-bold text-xs text-brand-dark">{m.name}</h4>
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${isLow ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {isLow ? 'KRITIS' : 'AMAN'}
                          </span>
                        </div>
                        <div className="flex justify-between items-baseline">
                          <span className="text-lg font-black font-mono">{m.stock} {m.unit}</span>
                          <span className="text-[10px] text-gray-400 italic">Batas: {m.lowStockAlert} {m.unit}</span>
                        </div>
                        <button
                          onClick={() => {
                            const addVal = parseFloat(prompt(`Restock ${m.name} (masukkan angka):`) || '0');
                            if (addVal) onUpdateMaterial(m.id, { stock: parseFloat((m.stock + addVal).toFixed(2)) });
                          }}
                          className="w-full bg-brand-orange text-white text-[10px] font-bold py-2 rounded-lg hover:bg-brand-dark transition-all"
                        >
                          + Restock Bahan
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: PRODUCTS ======================= */}
          {activeMenu === 'products' && (
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-500 mb-4">Sebagai owner, Anda memiliki akses penuh untuk memantau semua status menu di sistem catalog.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((prod, idx) => (
                  <div key={idx} className="border border-gray-150 p-4 rounded-xl space-y-2 text-xs">
                    <img src={prod.gallery[0]} alt={prod.name} referrerPolicy="no-referrer" className="h-32 w-full object-cover rounded-md" />
                    <h4 className="font-bold text-brand-dark">{prod.name}</h4>
                    <p className="text-gray-400">Harga: Rp {prod.price.toLocaleString('id-ID')}</p>
                    <p className="text-gray-400">Status: <strong className="text-brand-orange">{prod.status}</strong></p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: ORDERS (monitoring only) ======================= */}
          {activeMenu === 'orders' && (
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">
                <h3 className="font-extrabold text-sm text-brand-dark uppercase">Monitoring Antrean Pemesanan</h3>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50 px-3 py-1 rounded-full border">
                  Mode Pantau — perubahan status hanya oleh Admin
                </span>
              </div>
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="text-gray-400 text-xs italic text-center py-8">Belum ada pesanan masuk.</p>
                ) : orders.map((ord) => (
                  <div key={ord.id} className="p-4 border rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="font-bold text-brand-dark font-mono">{ord.invoiceNumber}</p>
                      <p className="text-gray-500">Pelanggan: <strong>{ord.customerName}</strong> · {ord.customerPhone}</p>
                      <p className="text-gray-400">
                        {new Date(ord.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        {' · '}{ord.items.length} item · Rp {getOrderTotalPrice(ord).toLocaleString('id-ID')}
                      </p>
                      <p className="text-gray-400 truncate">Catatan: {ord.customerNotes || '-'}</p>
                    </div>
                    <span className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-lg shrink-0 ${getOrderStatusStyle(ord.status)}`}>
                      {ORDER_STATUS_LABELS[ord.status] || ord.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: CUSTOMERS ======================= */}
          {activeMenu === 'customers' && (
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-brand-dark uppercase">Data Alamat & Kontak Pelanggan</h3>
              
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-100 text-gray-500 font-bold uppercase text-[9px] border-b">
                      <th className="p-4">Nama Pelanggan</th>
                      <th className="p-4">WhatsApp / HP</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registeredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-4 text-center text-gray-400">Belum ada pelanggan terdaftar di sistem DB.</td>
                      </tr>
                    ) : (
                      registeredCustomers.map((c, i) => (
                        <tr key={i} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-bold text-gray-800">{c.name}</td>
                          <td className="p-4 font-mono font-medium">{c.phone}</td>
                          <td className="p-4 text-gray-500">{c.email}</td>
                          <td className="p-4">
                            <a 
                              href={`https://wa.me/62${c.phone.replace(/^0/, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-brand-orange hover:underline font-bold"
                            >
                              Hubungi WA
                            </a>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: ADMIN MANAGEMENT ======================= */}
          {activeMenu === 'admin-management' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Form: Add admin account */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-5">
                <h3 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider border-b pb-2">
                  Daftarkan Akun Admin Baru
                </h3>

                {adminMsg && (
                  <div className="p-3 bg-gray-50 text-brand-dark rounded-lg text-xs font-bold">
                    {adminMsg}
                  </div>
                )}

                <form onSubmit={handleCreateAdmin} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase">Nama Lengkap Admin</label>
                    <input
                      type="text"
                      required
                      value={newAdminForm.name}
                      onChange={e => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 p-2 text-xs mt-1 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase">Email Akun (Gunakan Login)</label>
                    <input
                      type="email"
                      required
                      value={newAdminForm.email}
                      onChange={e => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 p-2 text-xs mt-1 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase">No. WhatsApp</label>
                    <input
                      type="text"
                      required
                      value={newAdminForm.phone}
                      onChange={e => setNewAdminForm({ ...newAdminForm, phone: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 p-2 text-xs mt-1 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase">Kata Sandi (Akan Di-hash Secara Aman)</label>
                    <input
                      type="password"
                      required
                      value={newAdminForm.password}
                      onChange={e => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 p-2 text-xs mt-1 rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-brand-orange text-white text-xs font-bold py-2.5 rounded-lg hover:bg-brand-dark"
                  >
                    Mendaftarkan Akun Admin
                  </button>
                </form>
              </div>

              {/* Right List: Display current administrators */}
              <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider border-b pb-2">
                  Daftar Admin Aktif
                </h3>
                <div className="space-y-3">
                  {registeredAdmins.map((ad, idx) => (
                    <div key={idx} className="p-4 border rounded-xl flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-gray-800">{ad.name}</p>
                        <p className="text-gray-400 font-mono text-[10px]">{ad.email}</p>
                      </div>
                      <span className="bg-brand-orange text-white font-black px-2 py-0.5 rounded text-[9px] uppercase">
                        {ad.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: PROMOTIONS ======================= */}
          {activeMenu === 'promotions' && (
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4 text-xs">
              <h3 className="font-extrabold text-sm text-brand-dark uppercase">Manajemen Promosi Resto</h3>

              <div className="flex gap-2 border-b pb-4">
                <button
                  onClick={() => setActivePromoFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activePromoFilter === 'all' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  Semua Produk
                </button>
                <button
                  onClick={() => setActivePromoFilter('promo')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activePromoFilter === 'promo' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  ⚡ Promosi Aktif
                </button>
                <button
                  onClick={() => setActivePromoFilter('bestseller')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activePromoFilter === 'bestseller' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  🔥 Best Seller
                </button>
              </div>

              <div className="space-y-4">
                {products
                  .filter(p => {
                    if (activePromoFilter === 'promo') return p.promoFlag;
                    if (activePromoFilter === 'bestseller') return p.bestsellerFlag;
                    return true;
                  })
                  .map(p => (
                    <div key={p.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border">
                      <div>
                        <p className="font-bold text-gray-800">{p.name}</p>
                        <p className="text-[10px] text-gray-400">Harga: Rp {p.price.toLocaleString('id-ID')}</p>
                      </div>

                      <div className="flex gap-4">
                        <label className="flex items-center space-x-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={p.promoFlag}
                            onChange={(e) => onUpdateProduct(p.id, { ...p, promoFlag: e.target.checked })}
                            className="rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                          />
                          <span className="text-[10px] font-bold">Promo ⚡</span>
                        </label>

                        <label className="flex items-center space-x-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={p.bestsellerFlag}
                            onChange={(e) => onUpdateProduct(p.id, { ...p, bestsellerFlag: e.target.checked })}
                            className="rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                          />
                          <span className="text-[10px] font-bold">Best-Seller 🔥</span>
                        </label>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: AUDIT LOGS ======================= */}
          {activeMenu === 'audit-logs' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
              <div>
                <h3 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider">Secure Audit Trial Trace Log</h3>
                <p className="text-gray-400 text-xs mt-0.5">Semua data aksi krusial login, checkout, dan perubahan konfigurasi direkam secara ketat di server database.</p>
              </div>

              <div className="overflow-x-auto text-[10px] sm:text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-100 text-gray-500 font-bold uppercase text-[9px] border-b">
                      <th className="p-3">Waktu Log</th>
                      <th className="p-3">Pengguna</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Tindakan</th>
                      <th className="p-3">IP / Jaringan</th>
                      <th className="p-3">Catatan Detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-3 text-center text-gray-400">Belum ada jejak audit trial terekam hari ini.</td>
                      </tr>
                    ) : (
                      auditLogs.map((log, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="p-3 text-gray-400">{new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
                          <td className="p-3 font-bold text-gray-700">{log.userId}</td>
                          <td className="p-3 text-gray-500 uppercase font-bold text-[10px]">{log.userRole}</td>
                          <td className="p-3 font-mono font-bold text-brand-orange">{log.action}</td>
                          <td className="p-3 text-gray-400 font-mono">{log.ip}</td>
                          <td className="p-3 text-gray-500">{log.details}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: SYSTEM SETTINGS ======================= */}
          {activeMenu === 'settings' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
              <div>
                <h3 className="font-extrabold text-sm text-brand-dark uppercase tracking-wider">Konfigurasi Pengaturan Publik Website</h3>
                <p className="text-gray-400 text-xs mt-0.5">Atur detail operasional situs, mode pemeliharaan, serta nomor WhatsApp pemesanan.</p>
              </div>

              {settingsMsg && (
                <div className="p-4 bg-orange-50 text-brand-dark rounded-xl text-xs font-bold border border-orange-100">
                  {settingsMsg}
                </div>
              )}

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase">Nama Website Utama</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2.5 text-xs rounded-xl mt-1.5 focus:outline-none"
                      value={sysSettings.siteName}
                      onChange={e => setSysSettings({ ...sysSettings, siteName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase">WhatsApp Customer Service Utama</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2.5 text-xs rounded-xl mt-1.5 focus:outline-none"
                      value={sysSettings.waNumber}
                      onChange={e => setSysSettings({ ...sysSettings, waNumber: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase">Deskripsi / Brand Slogan</label>
                  <input
                    type="text"
                    className="w-full bg-gray-50 border border-gray-200 p-2.5 text-xs rounded-xl mt-1.5 focus:outline-none"
                    value={sysSettings.description}
                    onChange={e => setSysSettings({ ...sysSettings, description: e.target.value })}
                  />
                </div>

                <div className="flex gap-10 pt-4 border-t border-gray-50">
                  <label className="flex items-center space-x-2 text-xs font-bold text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sysSettings.orderDirectWA}
                      onChange={e => setSysSettings({ ...sysSettings, orderDirectWA: e.target.checked })}
                      className="rounded border-gray-300 text-brand-orange"
                    />
                    <span>Verifikasi Direct-Route WhatsApp On</span>
                  </label>

                  <label className="flex items-center space-x-2 text-xs font-bold text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sysSettings.maintenanceMode}
                      onChange={e => setSysSettings({ ...sysSettings, maintenanceMode: e.target.checked })}
                      className="rounded border-gray-300 text-brand-orange"
                    />
                    <span>Aktifkan Maintenance Mode 🚧</span>
                  </label>
                </div>

                <div className="pt-6">
                  <button
                    onClick={handleSaveSettings}
                    className="bg-brand-orange text-white text-xs font-black py-3 px-6 rounded-xl hover:bg-brand-dark transition-all flex items-center space-x-1"
                  >
                    <Save size={14} />
                    <span>Perbarui Pengaturan</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ======================= OWNER TAB: PROFILE ======================= */}
          {activeMenu === 'profile' && (
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4 text-xs text-gray-700">
              <h3 className="font-extrabold text-sm text-brand-dark uppercase">Profil Pemilik Bisnis</h3>
              <p>Nama: <strong className="text-brand-dark">{user.name}</strong></p>
              <p>Email: <strong>{user.email}</strong></p>
              <p>WhatsApp: <strong>{user.phone}</strong></p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}


/**
 * =========================================================================
 * 2. ADMIN DASHBOARD WORKSPACE (Daily business orders, products, blog, lists)
 * =========================================================================
 */
export function AdminDashboard({
  user,
  products,
  orders,
  blogs,
  reviews = [],
  materials,
  movements,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateMaterial,
  onAddBlog,
  onDeleteBlog,
  tab = 'dashboard'
}: DashboardViewsProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { tab: routeTab } = useParams<{ tab?: string }>();
  const urlTab = new URLSearchParams(location.search).get('tab');
  const resolvedTab = routeTab || urlTab || tab || 'dashboard';
  const [activeMenu, setActiveMenu] = useState(resolvedTab);
  const [registeredCustomers, setRegisteredCustomers] = useState<any[]>([]);

  // States for Admin Product CRUD Modal/Form
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 15000,
    category: 'mentai',
    stock: 20,
    status: 'active' as 'active' | 'inactive',
    bestsellerFlag: false,
    promoFlag: false,
    gallery: [] as string[],
    variants: [] as any[]
  });

  const [activePromoFilter, setActivePromoFilter] = useState<'all' | 'promo' | 'bestseller'>('all');

  // States for Admin Order Filters & Scalable Pagination
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<string>('newest');
  
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, selectedCustomer, sortOption, pageSize]);

  // Filtered and sorted orders memo
  const filteredAndSortedOrders = useMemo(() => {
    let list = [...orders];

    // 1. Filter by search query text
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter(o => 
        o.customerName.toLowerCase().includes(q) || 
        (o.invoiceNumber && o.invoiceNumber.toLowerCase().includes(q)) ||
        o.customerPhone.includes(q)
      );
    }

    // 2. Filter by selected customer (pinning)
    if (selectedCustomer) {
      list = list.filter(o => o.customerName === selectedCustomer);
    }

    // 3. Filter by status
    if (statusFilter !== 'All') {
      list = list.filter(o => o.status === statusFilter);
    }

    // 4. Sort logic
    list.sort((a, b) => {
      if (sortOption === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortOption === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortOption === 'total-desc') {
        return getOrderTotalPrice(b) - getOrderTotalPrice(a);
      } else if (sortOption === 'total-asc') {
        return getOrderTotalPrice(a) - getOrderTotalPrice(b);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return list;
  }, [orders, selectedCustomer, statusFilter, searchQuery, sortOption]);

  // Pagination calculation
  const totalItems = filteredAndSortedOrders.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const pagedOrders = useMemo(() => {
    return filteredAndSortedOrders.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSortedOrders, startIndex, pageSize]);



  // Selected Order Detail
  const selectedOrder = useMemo(() => {
    if (!selectedOrderId) return null;
    return orders.find(o => o.id === selectedOrderId) || null;
  }, [orders, selectedOrderId]);

  // Other orders of the selected customer
  const customerOtherOrders = useMemo(() => {
    if (!selectedOrder) return [];
    return orders.filter(o => o.customerName === selectedOrder.customerName && o.id !== selectedOrder.id);
  }, [orders, selectedOrder]);

  useEffect(() => {
    setActiveMenu(resolvedTab);
  }, [resolvedTab]);

  useEffect(() => {
    if (activeMenu === 'customers') {
      fetch('/api/owner/customers', { headers: getAuthHeaders() })
        .then(r => r.json())
        .then(data => setRegisteredCustomers(Array.isArray(data) ? data : []))
        .catch(err => console.error(err));
    }
  }, [activeMenu]);

  const handleAdminMenuClick = (menuId: string) => {
    setActiveMenu(menuId);
    navigate(`/admin/${menuId}`);
  };

  // Handle Edit click
  const handleEditProductClick = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      category: prod.category,
      stock: prod.stock,
      status: prod.status,
      bestsellerFlag: prod.bestsellerFlag,
      promoFlag: prod.promoFlag,
      gallery: prod.gallery || [],
      variants: prod.variants || []
    });
    setIsProductModalOpen(true);
  };

  const handleCreateProductClick = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      description: '',
      price: 18000,
      category: 'mentai',
      stock: 40,
      status: 'active',
      bestsellerFlag: false,
      promoFlag: false,
      gallery: ['/images/Plizzeat 1.jpg'],
      variants: [{ id: `v-${Date.now()}-1`, name: 'Original', price: 18000, stock: 20 }]
    });
    setIsProductModalOpen(true);
  };

  const handleProductFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      onUpdateProduct(editingProduct.id, productForm);
    } else {
      onAddProduct(productForm);
    }
    setIsProductModalOpen(false);
  };

  // KPIs
  const pendingOrdersCount = orders.filter(o => o.status === 'Waiting Confirmation').length;
  const processingOrdersCount = orders.filter(o => o.status === 'Processing' || o.status === 'Confirmed').length;
  const completedOrdersCount = orders.filter(o => o.status === 'Completed').length;
  const lowStockProductsCount = products.filter(p => p.stock <= 5).length;
  const activePromoCount = products.filter(p => p.promoFlag || p.bestsellerFlag).length;

  const menus = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { id: 'reports', label: 'Reports', icon: <FileText size={16} /> },
    { id: 'products', label: 'Products', icon: <Layers size={16} /> },
    { id: 'categories', label: 'Categories', icon: <Filter size={16} /> },
    { id: 'inventory', label: 'Inventory', icon: <Warehouse size={16} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={16} /> },
    { id: 'promotions', label: 'Promotions', icon: <Tag size={16} /> },
    { id: 'blog', label: 'Blog', icon: <BookOpen size={16} /> },
    { id: 'reviews', label: 'Reviews', icon: <MessageSquare size={16} /> },
    { id: 'customers', label: 'Customers', icon: <Users size={16} /> },
    { id: 'profile', label: 'Profile', icon: <User size={16} /> }
  ];

  return (
    <div className="bg-gray-50 min-h-screen flex">
      {/* Sidebar Panel Layout */}
      <aside className="w-64 bg-[#111827] text-white flex flex-col shrink-0 border-r border-gray-800">
        <div className="p-6 border-b border-gray-800 flex items-center space-x-2">
          <div className="bg-orange-500 text-white p-1.5 rounded-lg">🥟</div>
          <div>
            <h2 className="font-extrabold text-sm tracking-tight">Dimsum Admin</h2>
            <span className="text-[10px] text-gray-400 font-bold block bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded mt-0.5 uppercase tracking-wider">ROLE: ADMIN</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menus.map(m => (
            <button
              key={m.id}
              onClick={() => handleAdminMenuClick(m.id)}
              className={`w-full flex items-center space-x-3 text-xs font-bold px-4 py-3 rounded-xl transition-all ${
                activeMenu === m.id
                  ? 'bg-orange-500 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800 text-xs text-gray-500">
          <p>Logged in Admin:</p>
          <p className="font-bold text-white truncate">{user.email}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 sm:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
          
          <div className="flex justify-between items-center pb-4 border-b border-gray-200">
            <div>
              <span className="text-[10px] text-orange-500 font-black uppercase tracking-widest block">OPERATIONAL DESK</span>
              <h1 className="text-2xl font-black text-brand-dark tracking-tight">{menus.find(m => m.id === activeMenu)?.label} Desk</h1>
            </div>
          </div>

          {/* TAB: DASHBOARD */}
          {activeMenu === 'dashboard' && (
            <div className="space-y-8">
              {/* Widgets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Pending Orders', val: `${pendingOrdersCount} Pesanan`, icon: <AlertCircle className="text-amber-500" /> },
                  { label: 'Processing Orders', val: `${processingOrdersCount} Batch`, icon: <RefreshCw className="text-blue-500 animate-spin" /> },
                  { label: 'Completed Orders', val: `${completedOrdersCount} Pesanan`, icon: <CheckCircle2 className="text-emerald-500" /> },
                  { label: 'Low Stock Products', val: `${lowStockProductsCount} Menu`, icon: <Warehouse className="text-rose-500" /> }
                ].map((kpi, i) => (
                  <div key={i} className="bg-white p-5 rounded-2xl border shadow-sm flex justify-between items-center">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{kpi.label}</span>
                      <h3 className="font-extrabold text-lg text-brand-dark">{kpi.val}</h3>
                    </div>
                    <div className="p-2.5 bg-gray-50 rounded-xl">{kpi.icon}</div>
                  </div>
                ))}
              </div>

              {/* Warnings and Promos */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4 text-xs">
                  <h4 className="font-extrabold text-sm text-brand-dark uppercase flex items-center space-x-2">
                    <Tag size={16} className="text-orange-500" />
                    <span>Promosi & Tagging Aktif ({activePromoCount})</span>
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {products.filter(p => p.promoFlag || p.bestsellerFlag).map((p, idx) => (
                      <div key={idx} className="flex justify-between border-b pb-1">
                        <span>{p.name}</span>
                        <span className="font-bold text-orange-500 text-[10px]">
                          {p.promoFlag ? 'Diskon ⚡' : 'Best-seller 🔥'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4 text-xs">
                  <h4 className="font-extrabold text-sm text-brand-dark uppercase flex items-center space-x-2">
                    <Warehouse size={16} className="text-orange-500" />
                    <span>Prakiraan Stok Habis Bahan Baku</span>
                  </h4>
                  <div className="space-y-2">
                    {materials.map((m, idx) => {
                      const isLow = m.stock <= m.lowStockAlert;
                      return (
                        <div key={idx} className="flex justify-between border-b pb-1">
                          <span>{m.name}</span>
                          <span className={`font-mono font-bold ${isLow ? 'text-red-500' : 'text-green-600'}`}>
                            {m.stock} {m.unit} {isLow ? '⚠️' : '✅'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: REPORTS */}
          {activeMenu === 'reports' && <InvoiceReportsPanel orders={orders} />}

          {/* TAB: PRODUCTS */}
          {activeMenu === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-sm text-brand-dark uppercase">Katalog menu</h3>
                <button
                  onClick={handleCreateProductClick}
                  className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center space-x-1"
                >
                  <Plus size={14} />
                  <span>Tambah Produk</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((prod) => (
                  <div key={prod.id} className="bg-white rounded-2xl p-4 border shadow-sm flex flex-col justify-between text-xs">
                    <div>
                      <div className="h-32 rounded-lg overflow-hidden bg-gray-50 mb-3">
                        <img src={prod.gallery[0]} alt={prod.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                      <h4 className="font-bold text-brand-dark">{prod.name}</h4>
                      <p className="text-gray-400 mt-1">Harga: Rp {prod.price.toLocaleString('id-ID')}</p>
                      <p className="text-gray-400">Stok: {prod.stock}</p>
                    </div>

                    <div className="flex gap-2 mt-4 pt-3 border-t">
                      <button
                        onClick={() => handleEditProductClick(prod)}
                        className="flex-1 bg-gray-100 hover:bg-orange-500 hover:text-white p-2 rounded-lg font-bold text-[11px] transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Hapus ${prod.name}?`)) onDeleteProduct(prod.id);
                        }}
                        className="bg-red-50 text-red-600 px-3 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: CATEGORIES */}
          {activeMenu === 'categories' && (
            <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4 text-xs">
              <h3 className="font-extrabold text-sm text-brand-dark uppercase">Kategori Menu Resto</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {['mentai', 'lava', 'mix-lava', 'original', 'birthday'].map((cat, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 text-center rounded-xl border border-gray-100 font-bold uppercase">
                    🥟 {cat}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: INVENTORY */}
          {activeMenu === 'inventory' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border shadow-sm overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-100 uppercase text-[10px] font-bold">
                      <th className="p-4">Bahan Baku</th>
                      <th className="p-4">Stok Dapur</th>
                      <th className="p-4">Aman Minimum</th>
                      <th className="p-4">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {materials.map((m) => {
                      const isLow = m.stock <= m.lowStockAlert;
                      return (
                        <tr key={m.id} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-bold">{m.name}</td>
                          <td className="p-4 font-mono font-bold">{m.stock} {m.unit}</td>
                          <td className="p-4 text-gray-500">{m.lowStockAlert} {m.unit}</td>
                          <td className="p-4">
                            <button
                              onClick={() => {
                                const addAmount = parseFloat(prompt(`Tambah stock (Satuan: ${m.unit}):`) || '0');
                                if (addAmount) onUpdateMaterial(m.id, { stock: parseFloat((m.stock + addAmount).toFixed(2)) });
                              }}
                              className="bg-orange-500 text-white text-[10px] font-bold px-3 py-1.5 rounded hover:bg-brand-dark"
                            >
                              + Restock
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: ORDERS (Admin) — Master list + Detail panel (scalable) */}
          {/* TAB: ORDERS (Admin) — Master list + Detail panel (scalable) */}
          {activeMenu === 'orders' && (() => {
            // Calculate KPIs for orders
            const kpis = {
              total: orders.length,
              pending: orders.filter(o => o.status === 'Waiting Confirmation').length,
              active: orders.filter(o => o.status === 'Confirmed' || o.status === 'Processing' || o.status === 'Ready For Pickup').length,
              completed: orders.filter(o => o.status === 'Completed').length,
              cancelled: orders.filter(o => o.status === 'Cancelled').length
            };

            const getWhatsAppPrefilledLink = (ord: Order) => {
              let orderDetailsText = "";
              (ord.items || []).forEach((item: any) => {
                orderDetailsText += `- ${item.name} [${item.variantName || 'Original'}] (x${item.quantity})\n`;
              });

              const rawMessage =
`Halo Kak *${ord.customerName}*,

Saya dari *Plizzeat Dimsum* 🥟 ingin mengonfirmasi pesanan Kakak dengan nomor invoice *${ord.invoiceNumber}*.

*Rincian Pesanan:*
${orderDetailsText}
💰 *Total Bayar:* *Rp ${getOrderTotalPrice(ord).toLocaleString('id-ID')}*
Status saat ini: *${ORDER_STATUS_LABELS[ord.status] || ord.status}*

Apakah rincian di atas sudah sesuai? Terima kasih! 🙏`;

              const waNumber = (ord.customerPhone || '').replace(/\D/g, '');
              const waIntl = waNumber.startsWith('62') ? waNumber : `62${waNumber.replace(/^0/, '')}`;
              return `https://wa.me/${waIntl}?text=${encodeURIComponent(rawMessage)}`;
            };

            const pageEndIndex = Math.min(startIndex + pageSize, totalItems);

            return (
              <div className="space-y-6">
                {/* KPI Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    { label: 'Total Pesanan', val: `${kpis.total} Invoice`, icon: <ShoppingBag className="text-gray-500" size={16} />, bg: 'bg-white border-gray-200' },
                    { 
                      label: 'Menunggu Konfirmasi', 
                      val: `${kpis.pending} Baru`, 
                      icon: <AlertCircle className="text-amber-500" size={16} />, 
                      bg: 'bg-amber-50/50 border-amber-100', 
                      badge: kpis.pending > 0 ? (
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                        </span>
                      ) : null
                    },
                    { label: 'Proses Dapur', val: `${kpis.active} Aktif`, icon: <RefreshCw className="text-blue-500 animate-spin" size={16} style={{ animationDuration: '4s' }} />, bg: 'bg-blue-50/50 border-blue-100' },
                    { label: 'Selesai', val: `${kpis.completed} Selesai`, icon: <CheckCircle2 className="text-emerald-500" size={16} />, bg: 'bg-emerald-50/50 border-emerald-100' },
                    { label: 'Dibatalkan', val: `${kpis.cancelled} Batal`, icon: <X className="text-rose-500" size={16} />, bg: 'bg-rose-50/50 border-rose-100' }
                  ].map((kpi, i) => (
                    <div key={i} className={`p-4 rounded-2xl border shadow-sm flex flex-col justify-between ${kpi.bg} transition-all hover:translate-y-[-2px] duration-200`}>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">{kpi.label}</span>
                        <div className="flex items-center space-x-1.5">
                          {kpi.badge}
                          <div className="p-1.5 bg-white rounded-lg shadow-sm">{kpi.icon}</div>
                        </div>
                      </div>
                      <h3 className="font-extrabold text-lg text-brand-dark mt-2">{kpi.val}</h3>
                    </div>
                  ))}
                </div>

                {/* Filter Bar */}
                <div className="bg-white rounded-3xl border border-gray-200/60 shadow-sm p-5 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left Controls: Search, Status, Sort */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
                      {/* Search Input */}
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cari invoice, nama, HP..."
                          className="w-full bg-gray-50/80 border border-gray-200 pl-10 pr-4 py-2 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-bold transition-all placeholder:text-gray-400"
                        />
                        {searchQuery && (
                          <button 
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      {/* Status Dropdown */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase whitespace-nowrap">Status</span>
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="bg-gray-50 border border-gray-200 text-xs py-2 px-3 rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all cursor-pointer"
                        >
                          <option value="All">Semua Status</option>
                          <option value="Waiting Confirmation">Menunggu Konfirmasi</option>
                          <option value="Confirmed">Dikonfirmasi</option>
                          <option value="Processing">Diproses</option>
                          <option value="Ready For Pickup">Siap Diambil</option>
                          <option value="Completed">Selesai</option>
                          <option value="Cancelled">Dibatalkan</option>
                        </select>
                      </div>

                      {/* Sort Dropdown */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase whitespace-nowrap">Urutan</span>
                        <select
                          value={sortOption}
                          onChange={(e) => setSortOption(e.target.value)}
                          className="bg-gray-50 border border-gray-200 text-xs py-2 px-3 rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all cursor-pointer"
                        >
                          <option value="newest">Terbaru</option>
                          <option value="oldest">Terlama</option>
                          <option value="total-desc">Total Tertinggi</option>
                          <option value="total-asc">Total Terendah</option>
                        </select>
                      </div>
                    </div>

                    {/* Right Controls: Customer Select & Reset */}
                    <div className="flex items-center gap-3 justify-between sm:justify-start">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase whitespace-nowrap">Customer</span>
                        <select
                          value={selectedCustomer || ''}
                          onChange={(e) => setSelectedCustomer(e.target.value || null)}
                          className="bg-gray-50 border border-gray-200 text-xs py-2 px-3 rounded-xl font-bold max-w-[200px] truncate focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all cursor-pointer"
                        >
                          <option value="">Semua Pelanggan</option>
                          {Array.from(new Set(orders.map(o => o.customerName))).map(name => (
                            <option key={name} value={name}>{name}</option>
                          ))}
                        </select>
                      </div>

                      {(searchQuery || statusFilter !== 'All' || selectedCustomer || sortOption !== 'newest') && (
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('All');
                            setSelectedCustomer(null);
                            setSortOption('newest');
                          }}
                          className="text-[10px] font-black text-rose-500 hover:text-rose-600 bg-rose-50 hover:bg-rose-100/80 px-3 py-2 rounded-xl transition-all cursor-pointer"
                        >
                          Reset Filter
                        </button>
                      )}
                    </div>
                  </div>


                </div>

                {/* Master / Detail split panel */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  
                  {/* LEFT: MASTER LIST (5/12 width) */}
                  <div className="bg-white rounded-3xl border border-gray-200/60 shadow-sm overflow-hidden xl:col-span-5 flex flex-col">
                    {/* List Header */}
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Daftar Invoice</p>
                        <p className="text-xs font-black text-brand-dark">
                          {filteredAndSortedOrders.length} Pesanan {selectedCustomer ? `oleh ${selectedCustomer}` : ''}
                        </p>
                      </div>
                      <span className="text-[9px] font-black uppercase px-2.5 py-1 rounded-xl bg-orange-100 text-brand-orange border border-orange-200 shadow-sm">
                        Hal. {currentPage} / {totalPages}
                      </span>
                    </div>

                    {/* List Content */}
                    <div className="p-4 space-y-3 max-h-[620px] overflow-y-auto min-h-[400px]">
                      {pagedOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                          <span className="text-4xl">🔎</span>
                          <div className="space-y-1">
                            <p className="text-xs font-black text-brand-dark">Tidak ada pesanan ditemukan</p>
                            <p className="text-[10px] text-gray-400 max-w-[200px]">Cobalah mengubah filter pencarian atau status Anda.</p>
                          </div>
                        </div>
                      ) : (
                        pagedOrders.map((ord) => {
                          const isSelected = selectedOrderId === ord.id;
                          const total = getOrderTotalPrice(ord);
                          return (
                            <button
                              key={ord.id}
                              onClick={() => {
                                setSelectedOrderId(ord.id);
                              }}
                              className={`w-full text-left p-4 border rounded-2xl transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-2 relative group hover:-translate-y-[2px] ${
                                isSelected 
                                  ? 'bg-gradient-to-r from-orange-50/60 to-orange-50/10 border-orange-300 ring-2 ring-orange-200/30 shadow-sm' 
                                  : 'bg-white border-gray-200/80 hover:bg-gray-50 hover:border-gray-300 hover:shadow-md'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-xs font-extrabold text-brand-dark tracking-wide group-hover:text-orange-500 transition-colors">
                                  #{ord.invoiceNumber}
                                </span>
                                <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border shadow-sm ${getOrderStatusStyle(ord.status)}`}>
                                  {ORDER_STATUS_LABELS[ord.status] || ord.status}
                                </span>
                              </div>

                              <div className="space-y-0.5">
                                <div className="flex items-center text-[11px] text-gray-700 font-extrabold">
                                  <span className="truncate">{ord.customerName}</span>
                                </div>
                                <p className="text-[10px] text-gray-400 font-semibold">{ord.customerPhone}</p>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-gray-100/60">
                                <span className="text-[9px] text-gray-400 font-bold flex items-center">
                                  <Clock size={10} className="mr-1 text-gray-400" />
                                  {new Date(ord.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <div className="flex items-center space-x-1">
                                  <span className="text-[9px] text-gray-400 font-bold bg-gray-100 px-1.5 py-0.5 rounded mr-1">
                                    {ord.items?.length || 0} item
                                  </span>
                                  <span className="text-xs font-black text-brand-dark">
                                    Rp {total.toLocaleString('id-ID')}
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* List Footer: Pagination Controls */}
                    {totalItems > 0 && (
                      <div className="p-4 border-t border-gray-100 bg-gray-50/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                        {/* Left: Size and stats */}
                        <div className="flex items-center space-x-3 text-[10px] text-gray-400 font-bold">
                          <span>
                            Menampilkan {startIndex + 1}-{pageEndIndex} dari {totalItems}
                          </span>
                          <div className="flex items-center space-x-1.5">
                            <span>Baris:</span>
                            <select
                              value={pageSize}
                              onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setCurrentPage(1);
                              }}
                              className="bg-white border border-gray-200 py-1 px-1.5 rounded focus:outline-none cursor-pointer"
                            >
                              <option value={10}>10</option>
                              <option value={25}>25</option>
                              <option value={50}>50</option>
                            </select>
                          </div>
                        </div>

                        {/* Right: Page Navigation buttons */}
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-1.5 rounded bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                          >
                            <ChevronLeft size={14} />
                          </button>
                          
                          {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                            .filter(page => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                            .map((page, index, array) => {
                              const showEllipsis = index > 0 && page - array[index - 1] > 1;
                              return (
                                <React.Fragment key={page}>
                                  {showEllipsis && <span className="text-gray-400 px-1 font-bold text-[10px]">...</span>}
                                  <button
                                    onClick={() => setCurrentPage(page)}
                                    className={`px-2.5 py-1 text-[10px] font-black rounded transition-all cursor-pointer ${
                                      currentPage === page
                                        ? 'bg-orange-500 text-white'
                                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                                  >
                                    {page}
                                  </button>
                                </React.Fragment>
                              );
                            })
                          }

                          <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-1.5 rounded bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                          >
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT: DETAILS PANEL (7/12 width) */}
                  <div className="bg-white rounded-3xl border border-gray-200/60 shadow-sm xl:col-span-7 overflow-hidden flex flex-col min-h-[400px]">
                    
                    {!selectedOrder ? (
                      /* EMPTY STATE */
                      <div className="flex-1 flex flex-col items-center justify-center p-8 py-24 text-center space-y-4">
                        <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center text-orange-500 animate-bounce" style={{ animationDuration: '3s' }}>
                          <ClipboardList size={32} />
                        </div>
                        <div className="space-y-1.5 max-w-sm">
                          <h3 className="font-extrabold text-sm text-brand-dark uppercase tracking-wide">Rincian Pesanan</h3>
                          <p className="text-xs text-gray-400">
                            Pilih pesanan dari daftar invoice di sebelah kiri untuk melihat rincian produk, catatan pelanggan, riwayat pembelian, dan mengelola alur status.
                          </p>
                        </div>
                      </div>
                    ) : (
                      /* ORDER DETAILS PRESENT */
                      <div className="flex-1 flex flex-col justify-between">
                        {/* Header */}
                        <div className="p-5 border-b border-gray-100 bg-gray-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <span className="text-[10px] text-orange-500 font-black uppercase tracking-widest block">DETAIL INVOICE</span>
                            <h2 className="text-base font-extrabold text-brand-dark flex items-center">
                              #{selectedOrder.invoiceNumber}
                              <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border shadow-sm ml-2.5 ${getOrderStatusStyle(selectedOrder.status)}`}>
                                {ORDER_STATUS_LABELS[selectedOrder.status] || selectedOrder.status}
                              </span>
                            </h2>
                            <p className="text-[10px] text-gray-400 font-bold flex items-center">
                              <Calendar size={10} className="mr-1" />
                              {new Date(selectedOrder.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>

                          {/* Direct WhatsApp chat */}
                          <a
                            href={getWhatsAppPrefilledLink(selectedOrder)}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center space-x-1.5 transition-all shadow-sm hover:shadow-md cursor-pointer hover:scale-[1.02]"
                          >
                            <MessageCircle size={14} />
                            <span>Hubungi via WA</span>
                          </a>
                        </div>

                        {/* Content details scroll */}
                        <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto">
                          
                          {/* 1. Workflow Actions (Allowed status updates) */}
                          <div className="bg-gray-50/70 border border-gray-200/80 p-4 rounded-2xl space-y-3">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Alur Kerja (Workflow Status)</p>
                            
                            {selectedOrder.status === 'Completed' || selectedOrder.status === 'Cancelled' ? (
                              <div className="p-3 bg-white border border-gray-150 rounded-xl flex items-center space-x-2 text-xs font-bold text-gray-500">
                                <span>🔒</span>
                                <span>
                                  {selectedOrder.status === 'Completed' 
                                    ? 'Pesanan telah selesai diproses sepenuhnya. Status terkunci.' 
                                    : 'Pesanan telah dibatalkan dan stok bahan baku dikembalikan.'}
                                </span>
                              </div>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                {/* Waiting Confirmation -> Confirmed */}
                                {selectedOrder.status === 'Waiting Confirmation' && (
                                  <button
                                    onClick={() => onUpdateOrderStatus?.(selectedOrder.id, 'Confirmed')}
                                    className="flex-1 min-w-[140px] bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm hover:-translate-y-0.5 cursor-pointer"
                                  >
                                    ✅ Konfirmasi Pesanan
                                  </button>
                                )}

                                {/* Confirmed -> Processing */}
                                {selectedOrder.status === 'Confirmed' && (
                                  <button
                                    onClick={() => onUpdateOrderStatus?.(selectedOrder.id, 'Processing')}
                                    className="flex-1 min-w-[140px] bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm hover:-translate-y-0.5 cursor-pointer"
                                  >
                                    🔥 Mulai Masak (Proses Dapur)
                                  </button>
                                )}

                                {/* Processing -> Ready For Pickup */}
                                {selectedOrder.status === 'Processing' && (
                                  <button
                                    onClick={() => onUpdateOrderStatus?.(selectedOrder.id, 'Ready For Pickup')}
                                    className="flex-1 min-w-[140px] bg-teal-600 hover:bg-teal-700 text-white font-black text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm hover:-translate-y-0.5 cursor-pointer"
                                  >
                                    🥟 Siap Diambil Customer
                                  </button>
                                )}

                                {/* Ready For Pickup -> Completed */}
                                {selectedOrder.status === 'Ready For Pickup' && (
                                  <button
                                    onClick={() => onUpdateOrderStatus?.(selectedOrder.id, 'Completed')}
                                    className="flex-1 min-w-[140px] bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm hover:-translate-y-0.5 cursor-pointer"
                                  >
                                    🏁 Selesaikan Pesanan (Selesai)
                                  </button>
                                )}

                                {/* Allowed to Cancel from any active state */}
                                <button
                                  onClick={() => {
                                    if (confirm(`Apakah Anda yakin ingin membatalkan pesanan #${selectedOrder.invoiceNumber}? Stok bahan baku otomatis dikembalikan.`)) {
                                      onUpdateOrderStatus?.(selectedOrder.id, 'Cancelled');
                                    }
                                  }}
                                  className="bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 hover:border-rose-300 font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm cursor-pointer"
                                >
                                  ❌ Batalkan Pesanan
                                </button>
                              </div>
                            )}
                          </div>

                          {/* 2. Customer Info Card */}
                          <div className="bg-white border border-gray-150 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between items-start">
                            <div className="flex gap-3">
                              <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center font-black text-sm uppercase shrink-0">
                                {selectedOrder.customerName.slice(0, 2)}
                              </div>
                              <div className="space-y-0.5 text-xs">
                                <p className="font-extrabold text-brand-dark">{selectedOrder.customerName}</p>
                                <p className="text-gray-400">HP: <strong className="text-gray-650 font-semibold">{selectedOrder.customerPhone}</strong></p>
                                {selectedOrder.customerEmail && (
                                  <p className="text-gray-400">Email: <span className="text-gray-650">{selectedOrder.customerEmail}</span></p>
                                )}
                              </div>
                            </div>

                            {/* Notes */}
                            {selectedOrder.customerNotes && selectedOrder.customerNotes !== "Tanpa catatan tambahan" && (
                              <div className="w-full sm:max-w-xs bg-amber-50 border border-amber-100 p-3 rounded-xl text-[11px] text-amber-900 font-medium">
                                <span className="font-extrabold text-[9px] text-amber-700 uppercase tracking-wide block mb-0.5">Catatan Pembeli:</span>
                                "{selectedOrder.customerNotes}"
                              </div>
                            )}
                          </div>

                          {/* 3. Ordered items list */}
                          <div className="space-y-3">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Rincian Menu Yang Dipesan</p>
                            
                            <div className="border border-gray-150 rounded-2xl overflow-hidden shadow-sm">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="bg-gray-50 border-b border-gray-100 uppercase text-[9px] font-black text-gray-400">
                                    <th className="p-3">Menu</th>
                                    <th className="p-3 text-center">Harga</th>
                                    <th className="p-3 text-center">Qty</th>
                                    <th className="p-3 text-right">Subtotal</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {selectedOrder.items?.map((item: any, idx: number) => {
                                    return (
                                      <tr key={idx} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                                        <td className="p-3">
                                          <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 border shrink-0">
                                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="space-y-0.5">
                                              <p className="font-extrabold text-brand-dark text-[11px]">{item.name}</p>
                                              <span className="text-[9px] font-black uppercase bg-orange-50 text-orange-500 border border-orange-100 px-2 py-0.5 rounded-full inline-block">
                                                {item.variantName || 'Original'}
                                              </span>
                                            </div>
                                          </div>
                                        </td>
                                        <td className="p-3 text-center text-gray-500 font-semibold">
                                          Rp {item.price.toLocaleString('id-ID')}
                                        </td>
                                        <td className="p-3 text-center">
                                          <span className="bg-gray-150 text-gray-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                            x{item.quantity}
                                          </span>
                                        </td>
                                        <td className="p-3 text-right font-bold text-brand-dark">
                                          Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* 4. Customer Purchase history */}
                          {customerOtherOrders.length > 0 && (
                            <div className="pt-4 border-t border-gray-100 space-y-2">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                                Riwayat Invoice Lainnya ({customerOtherOrders.length})
                              </p>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto">
                                {customerOtherOrders.map(otherOrd => (
                                  <button
                                    key={otherOrd.id}
                                    onClick={() => setSelectedOrderId(otherOrd.id)}
                                    className="p-2.5 border border-gray-150 hover:border-orange-200 rounded-xl text-left bg-gray-50/30 hover:bg-orange-50/10 transition-colors flex items-center justify-between cursor-pointer"
                                  >
                                    <div className="text-[10px]">
                                      <p className="font-mono font-bold text-gray-700">#{otherOrd.invoiceNumber}</p>
                                      <p className="text-gray-400 font-semibold">
                                        {new Date(otherOrd.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}
                                      </p>
                                    </div>
                                    <div className="text-right text-[10px] space-y-0.5">
                                      <p className="font-black text-gray-700">Rp {getOrderTotalPrice(otherOrd).toLocaleString('id-ID')}</p>
                                      <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full inline-block ${getOrderStatusStyle(otherOrd.status)}`}>
                                        {ORDER_STATUS_LABELS[otherOrd.status] || otherOrd.status}
                                      </span>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                        </div>

                        {/* Footer Summary pricing info */}
                        <div className="p-5 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
                          <div className="text-xs">
                            <p className="text-gray-400 font-bold">Ringkasan Pembayaran</p>
                            <p className="text-[10px] text-gray-500 font-semibold">{selectedOrder.items?.length || 0} item keranjang belanja</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">TOTAL DIBAYAR</span>
                            <span className="text-lg font-black text-brand-dark">
                              Rp {getOrderTotalPrice(selectedOrder).toLocaleString('id-ID')}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            );
          })()}



          {/* TAB: PROMOTIONS */}
          {activeMenu === 'promotions' && (
            <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4 text-xs">
              <h3 className="font-extrabold text-sm text-brand-dark uppercase">Manajemen Promosi Resto</h3>
              
              <div className="flex gap-2 border-b pb-4">
                <button 
                  onClick={() => setActivePromoFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activePromoFilter === 'all' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  Semua Produk
                </button>
                <button 
                  onClick={() => setActivePromoFilter('promo')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activePromoFilter === 'promo' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  ⚡ Promosi Aktif
                </button>
                <button 
                  onClick={() => setActivePromoFilter('bestseller')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activePromoFilter === 'bestseller' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  🔥 Best Seller
                </button>
              </div>

              <div className="space-y-4">
                {products
                  .filter(p => {
                    if (activePromoFilter === 'promo') return p.promoFlag;
                    if (activePromoFilter === 'bestseller') return p.bestsellerFlag;
                    return true;
                  })
                  .map(p => (
                    <div key={p.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border">
                      <div>
                        <p className="font-bold text-gray-800">{p.name}</p>
                        <p className="text-[10px] text-gray-400">Harga: Rp {p.price.toLocaleString('id-ID')}</p>
                      </div>

                      <div className="flex gap-4">
                        <label className="flex items-center space-x-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={p.promoFlag} 
                            onChange={(e) => onUpdateProduct(p.id, { ...p, promoFlag: e.target.checked })}
                            className="rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                          />
                          <span className="text-[10px] font-bold">Promo ⚡</span>
                        </label>

                        <label className="flex items-center space-x-1 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={p.bestsellerFlag} 
                            onChange={(e) => onUpdateProduct(p.id, { ...p, bestsellerFlag: e.target.checked })}
                            className="rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                          />
                          <span className="text-[10px] font-bold">Best-Seller 🔥</span>
                        </label>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB: BLOG */}
          {activeMenu === 'blog' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-sm text-brand-dark uppercase">Katalog Artikel SEO</h3>
                <button
                  onClick={() => {
                    const title = prompt("Masukkan Judul Artikel:");
                    if (title) {
                      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                      onAddBlog({
                        slug,
                        title,
                        excerpt: "Artikel tips resep makanan dimsum premium",
                        content: "Artikel lengkap resep rahasia dimsum premium",
                        featuredImage: SITE_IMAGES.fallback,
                        author: "Operational Admin Team",
                        category: "Rahasia Dapur",
                        tags: ["dimsum", "catering"],
                        seoTitle: `${title} - Plizzeat`,
                        seoDescription: `Baca selengkapnya tentang ${title}`
                      });
                    }
                  }}
                  className="bg-orange-500 text-white text-xs font-bold py-2 px-4 rounded-xl"
                >
                  + Tulis Artikel
                </button>
              </div>

              <div className="bg-white rounded-3xl border shadow-sm overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-100 font-bold text-[10px]">
                      <th className="p-4">Judul Artikel</th>
                      <th className="p-4">URL Slug</th>
                      <th className="p-4">Kategori</th>
                      <th className="p-4">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blogs.map(b => (
                      <tr key={b.id} className="border-b hover:bg-gray-50">
                        <td className="p-4 font-bold">{b.title}</td>
                        <td className="p-4 font-mono text-gray-400">/blog/{b.slug}</td>
                        <td className="p-4">{b.category}</td>
                        <td className="p-4">
                          <button
                            onClick={() => {
                              if (confirm(`Hapus artikel ${b.title}?`)) onDeleteBlog(b.id);
                            }}
                            className="text-red-500 hover:text-red-700 font-bold"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: REVIEWS */}
          {activeMenu === 'reviews' && (
            <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4 text-xs">
              <h3 className="font-extrabold text-sm text-brand-dark uppercase">Daftar Ulasan & Rating Pelanggan</h3>
              <p className="text-gray-400">Ulasan dari pelanggan yang telah menyelesaikan pembelian (status Completed).</p>

              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-gray-400 py-4">Belum ada ulasan pelanggan.</p>
                ) : (
                  reviews.map(rev => {
                    const prod = products.find(p => p.id === rev.productId);
                    return (
                      <div key={rev.id} className="p-4 border rounded-xl space-y-2">
                        <p className="font-black text-brand-dark">{prod?.name || rev.productId}</p>
                        <div className="pl-3 border-l-2 border-orange-500 space-y-1">
                          <div className="flex items-center space-x-1 text-amber-500 font-bold">
                            <Star size={12} fill="#f59e0b" />
                            <span>{rev.rating}/5</span>
                          </div>
                          <p className="text-gray-500 italic">&quot;{rev.comment}&quot; — {rev.customerName}</p>
                          <p className="text-[10px] text-gray-400">{new Date(rev.createdAt).toLocaleDateString('id-ID')}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB: CUSTOMERS */}
          {activeMenu === 'customers' && (
            <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4 text-xs">
              <h3 className="font-extrabold text-sm text-brand-dark uppercase">Member Klub Pelanggan Registered</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-100 text-gray-500 font-bold uppercase text-[9px] border-b">
                      <th className="p-4">Nama</th>
                      <th className="p-4">HP / WA</th>
                      <th className="p-4">Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registeredCustomers.length === 0 ? (
                      <tr><td colSpan={3} className="p-4 text-center text-gray-400">Belum ada data pelanggan.</td></tr>
                    ) : (
                      registeredCustomers.map((c, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-bold">{c.name}</td>
                          <td className="p-4">{c.phone}</td>
                          <td className="p-4">{c.email}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: PROFILE */}
          {activeMenu === 'profile' && (
            <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4 text-xs">
              <h3 className="font-extrabold text-sm text-brand-dark uppercase">Profil Admin Operasional</h3>
              <p>Email Login: <strong>{user.email}</strong></p>
              <p>Otoritas: <strong>ADMIN LEVEL 1</strong></p>
            </div>
          )}

        </div>
      </main>

      {/* ==========================================
          MODAL: PRODUCT FORM MODAL FOR ADMIN CRUD
          ========================================== */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl text-xs relative max-h-[85vh] overflow-y-auto">
            <h3 className="text-base font-black text-brand-dark mb-4 border-b pb-2">
              {editingProduct ? 'Ubah Menu' : 'Tambah Menu Baru'}
            </h3>

            <form onSubmit={handleProductFormSubmit} className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500">Nama Produk</label>
                <input 
                  type="text" 
                  required 
                  value={productForm.name} 
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full bg-gray-50 border p-2 rounded-lg mt-1" 
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500">Kategori</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full bg-gray-50 border p-2 rounded-lg mt-1 focus:outline-none"
                >
                  <option value="mentai">Mentai Dimsum</option>
                  <option value="lava">Lava Dimsum</option>
                  <option value="mix-lava">Mentai Mix Lava</option>
                  <option value="original">Original Dimsum</option>
                  <option value="birthday">Birthday Treat</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-500">Deskripsi Resep</label>
                <textarea 
                  rows={2} 
                  required 
                  value={productForm.description} 
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full bg-gray-50 border p-2 rounded-lg mt-1" 
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-500">Harga (Rp)</label>
                  <input 
                    type="number" 
                    required 
                    value={productForm.price} 
                    onChange={(e) => setProductForm({ ...productForm, price: parseInt(e.target.value) })}
                    className="w-full bg-gray-50 border p-2 rounded-lg mt-1" 
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-500">Ketersediaan Stok</label>
                  <input 
                    type="number" 
                    required 
                    value={productForm.stock} 
                    onChange={(e) => setProductForm({ ...productForm, stock: parseInt(e.target.value) })}
                    className="w-full bg-gray-50 border p-2 rounded-lg mt-1" 
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-2">
                <label className="flex items-center space-x-1 cursor-pointer font-bold text-gray-700">
                  <input 
                    type="checkbox" 
                    checked={productForm.promoFlag} 
                    onChange={(e) => setProductForm({ ...productForm, promoFlag: e.target.checked })}
                    className="rounded text-orange-500" 
                  />
                  <span>Tandai Promo</span>
                </label>

                <label className="flex items-center space-x-1 cursor-pointer font-bold text-gray-700">
                  <input 
                    type="checkbox" 
                    checked={productForm.bestsellerFlag} 
                    onChange={(e) => setProductForm({ ...productForm, bestsellerFlag: e.target.checked })}
                    className="rounded text-orange-500" 
                  />
                  <span>Tag Best-seller</span>
                </label>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <button type="button" onClick={() => setIsProductModalOpen(false)} className="flex-1 bg-gray-100 p-2.5 rounded-lg font-bold">Batal</button>
                <button type="submit" className="flex-1 bg-orange-500 text-white p-2.5 rounded-lg font-extrabold shadow">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}


/**
 * =========================================================================
 * 3. CUSTOMER DASHBOARD WORKSPACE (My orders, wishlist, reviews, settings)
 * =========================================================================
 */
export function CustomerDashboardPage({
  user,
  products,
  orders,
  onUpdateOrderStatus,
  onAddToCart,
  onToggleWishlist,
  tab = 'dashboard',
  onUpdateSuccess
}: {
  user: any;
  products: Product[];
  orders: Order[];
  onUpdateOrderStatus?: (id: string, status: string) => void;
  onAddToCart?: (p: Product, variantId?: string) => void;
  onToggleWishlist?: (id: string) => void;
  tab?: string;
  onUpdateSuccess?: (usr: any, accessToken?: string, refreshToken?: string) => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { tab: routeTab } = useParams<{ tab?: string }>();
  const urlTab = new URLSearchParams(location.search).get('tab');
  const resolvedTab = routeTab || urlTab || tab || 'dashboard';
  const [activeMenu, setActiveMenu] = useState(resolvedTab);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);

  const customerOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [orders]
  );

  // Profile Form States
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  useEffect(() => {
    setActiveMenu(resolvedTab);
  }, [resolvedTab]);

  const handleCustomerMenuClick = (menuId: string) => {
    setActiveMenu(menuId);
    const path = CUSTOMER_ROUTE_MAP[menuId] || `/dashboard/${menuId}`;
    navigate(path);
  };

  // Read context values
  useEffect(() => {
    // Wishlist
    fetch('/api/wishlist', { headers: getAuthHeaders() })
      .then(r => r.json())
      .then(ids => {
        if (Array.isArray(ids)) {
          const matched = products.filter(p => ids.includes(p.id));
          setWishlistProducts(matched);
        }
      })
      .catch(err => console.error(err));

    // Reviews list
    fetch('/api/reviews')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setReviewsList(data.filter(rev =>
            (rev as any).customerEmail === user.email || rev.customerName === user.name
          ));
        }
      })
      .catch(err => console.error(err));
  }, [products, user.name]);

  // Recommended products based on bestseller / promo tags
  const recommendedList = products.filter(p => p.bestsellerFlag || p.promoFlag).slice(0, 3);

  // Recently viewed
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  useEffect(() => {
    const list = localStorage.getItem('plizzeat_recently_viewed');
    if (list) {
      try {
        const ids = JSON.parse(list);
        if (Array.isArray(ids)) {
          setRecentlyViewed(products.filter(p => ids.includes(p.id)).slice(0, 2));
        }
      } catch (err) {
        console.error(err);
      }
    }
  }, [products]);

  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccessMsg('');

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ name: profileName, phone: profilePhone, password: profilePassword || undefined })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('plizzeat_user', JSON.stringify(data.user));
        onUpdateSuccess?.(data.user, data.accessToken, data.refreshToken);
        setProfilePassword('');
        setProfileSuccessMsg('Profil Anda berhasil diperbarui! 🎉');
      } else {
        setProfileSuccessMsg(data.error || 'Gagal memperbarui profil.');
      }
    } catch {
      setProfileSuccessMsg('Kesalahan koneksi ke server.');
    } finally {
      setProfileSaving(false);
      setTimeout(() => setProfileSuccessMsg(''), 5000);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Invoice ID disalin ke clipboard!');
  };

  const getStatusStep = (status: string) => {
    const st = status.toLowerCase();
    if (st.includes('cancel')) return 0;
    if (st.includes('pending') || st.includes('confirmation') || st.includes('wait')) return 1;
    if (st.includes('confirm') || st.includes('process') || st.includes('dapur') || st.includes('cook')) return 2;
    if (st.includes('ready') || st.includes('pickup') || st.includes('ship') || st.includes('deliver') || st.includes('kirim')) return 3;
    if (st.includes('complete') || st.includes('selesai') || st.includes('done')) return 4;
    return 1;
  };

  const menus = [
    { id: 'dashboard', label: 'Ringkasan', icon: <LayoutDashboard size={15} /> },
    { id: 'profile', label: 'Profil Saya', icon: <User size={15} /> },
    { id: 'orders', label: 'Riwayat Pesanan', icon: <History size={15} /> },
    { id: 'wishlist', label: 'Favorit & Bookmarks', icon: <Heart size={15} /> },
    { id: 'reviews', label: 'Ulasan Produk', icon: <MessageSquare size={15} /> },
    { id: 'recommendations', label: 'Rekomendasi Menu', icon: <ThumbsUp size={15} /> },
    { id: 'settings', label: 'Pengaturan Akun', icon: <Settings size={15} /> }
  ];

  return (
    <div className="bg-gray-50/50 min-h-screen border-t border-gray-100 flex flex-col md:flex-row">
      
      {/* Dynamic User Sidebar Panel */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200/80 flex flex-col shrink-0">
        
        {/* Member Profile Card inside sidebar */}
        <div className="p-6 border-b border-gray-100 text-left bg-gradient-to-b from-gray-50/50 to-white">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-orange to-amber-500 text-white font-black flex items-center justify-center shadow-md shadow-orange-500/10 text-lg uppercase">
              {user.name ? user.name.slice(0, 2) : 'ME'}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[9px] font-black tracking-widest text-brand-orange bg-orange-50 border border-orange-100/55 px-2 py-0.5 rounded-full uppercase inline-block">
                ★ MEMBER PREMIUM
              </span>
              <p className="font-extrabold text-xs text-brand-dark truncate mt-1">
                {user.name}
              </p>
              <p className="text-[10px] text-gray-400 font-semibold truncate">
                {user.email}
              </p>
            </div>
          </div>
        </div>

        {/* Workspace Vertical Nav Menu */}
        <nav className="flex-1 p-4 space-y-1.5">
          {menus.map(m => (
            <button
              key={m.id}
              onClick={() => handleCustomerMenuClick(m.id)}
              className={`w-full flex items-center justify-between text-xs font-black px-4 py-3 rounded-2xl transition-all cursor-pointer ${
                activeMenu === m.id
                  ? 'bg-brand-dark/95 text-white shadow-md shadow-slate-900/10 translate-x-1'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-brand-orange'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className={activeMenu === m.id ? 'text-brand-orange' : 'text-gray-400'}>
                  {m.icon}
                </span>
                <span>{m.label}</span>
              </div>
              {activeMenu === m.id && (
                <span className="w-1.5 h-1.5 bg-brand-orange rounded-full"></span>
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer Info */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/60 text-left text-[11px] text-gray-400 font-semibold space-y-0.5">
          <p>Sesi Dimatangkan: <span className="text-gray-700 font-bold">Aktif</span></p>
          <p className="font-mono text-[10px]">ID: PLLZ-{user.id || 'CUST'}</p>
        </div>
      </aside>

      {/* Workspace Panel Content Area */}
      <main className="flex-1 p-6 sm:p-10 text-left">
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
          
          {/* Header Title Accent */}
          <div className="pb-5 border-b border-gray-150 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-[10px] text-brand-orange font-black uppercase tracking-widest">Dashboard Konsumen</p>
              <h1 className="text-2xl sm:text-3xl font-black text-brand-dark tracking-tight mt-1 capitalize">
                {menus.find(m => m.id === activeMenu)?.label}
              </h1>
            </div>
            <div className="flex items-center space-x-2 bg-white px-4.5 py-2 rounded-xl border border-gray-100 shadow-3xs text-xs font-bold text-gray-500 shrink-0">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
              <span>Klub Anggota Plizzeat</span>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* TAB: DASHBOARD (OVERVIEW)                                                 */}
          {/* ========================================================================= */}
          {activeMenu === 'dashboard' && (
            <div className="space-y-8">
              
              {/* Premium Welcome Banner */}
              <div className="relative bg-brand-dark text-white rounded-3xl p-6 sm:p-8 overflow-hidden shadow-xl border border-slate-800">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/15 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl"></div>
                
                <div className="relative space-y-3.5 max-w-xl">
                  <span className="bg-brand-orange text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full border border-orange-400/20">
                    🥟 SPECIAL MEMBER SPACE
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                    Selamat Datang Kembali, {user.name}!
                  </h2>
                  <p className="text-xs text-gray-300 leading-relaxed font-semibold">
                    Keanggotaan Anda memberi akses khusus ke promo rahasia, diskon kuantitas katering dimsum, prioritas masak di dapur, dan pelacakan order otomatis ke CS Bandung.
                  </p>
                </div>
              </div>

              {/* Functional Dashboard Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  {
                    label: 'Total Belanja Anda',
                    val: `${customerOrders.length} Transaksi`,
                    desc: 'Semua pesanan terekam di DB',
                    color: 'text-indigo-600',
                    bg: 'bg-indigo-50/50 border-indigo-100',
                    icon: <History size={18} className="text-indigo-600" />
                  },
                  {
                    label: 'Favorit Dimsum',
                    val: `${wishlistProducts.length} Resep`,
                    desc: 'Menu impian tersimpan aman',
                    color: 'text-rose-600',
                    bg: 'bg-rose-50/50 border-rose-100',
                    icon: <Heart size={18} className="text-rose-600" />
                  },
                  {
                    label: 'Ulasan Review',
                    val: `${reviewsList.length} Opini`,
                    desc: 'Kritik membangun rasa terbaik',
                    color: 'text-emerald-700',
                    bg: 'bg-emerald-50/50 border-emerald-100',
                    icon: <MessageSquare size={18} className="text-emerald-700" />
                  }
                ].map((k, idx) => (
                  <div key={idx} className={`p-5 rounded-2xl border ${k.bg} shadow-3xs flex items-start justify-between gap-2`}>
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest block">{k.label}</span>
                      <strong className="text-base sm:text-lg text-brand-dark tracking-tight block font-black">{k.val}</strong>
                      <span className="text-[10px] text-gray-405 block">{k.desc}</span>
                    </div>
                    <div className="p-3 bg-white rounded-xl shadow-xs shrink-0 border border-slate-100">{k.icon}</div>
                  </div>
                ))}
              </div>

              {/* Dynamic Highlights Panel */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                
                {/* Recent Order Status Tracking receipt */}
                <div className="lg:col-span-3 bg-white p-6 rounded-3xl border border-gray-150 shadow-md space-y-5">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <h3 className="font-extrabold text-xs text-brand-dark uppercase tracking-widest flex items-center space-x-2">
                      <span className="w-1.5 h-3 bg-brand-orange rounded-full"></span>
                      <span>Pesanan Terbaru Anda</span>
                    </h3>
                    <button 
                      onClick={() => handleCustomerMenuClick('orders')}
                      className="text-[10px] text-brand-orange hover:underline font-black uppercase cursor-pointer"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  {customerOrders.length === 0 ? (
                    <div className="py-8 text-center space-y-4">
                      <p className="text-gray-400 text-xs italic">Belum ada pemesanan dimsum terekam di akun Anda.</p>
                      <button
                        onClick={() => window.location.href = '/menu'}
                        className="bg-brand-orange hover:bg-brand-dark text-white font-black text-xs py-2.5 px-6 rounded-xl shadow-sm cursor-pointer transition-all inline-block hover:scale-105"
                      >
                        Pesan Dimsum Sekarang 🥟
                      </button>
                    </div>
                  ) : (
                    customerOrders.slice(0, 1).map((ord, idx) => {
                      const step = getStatusStep(ord.status);
                      return (
                        <div key={idx} className="space-y-5">
                          {/* Receipt identity header */}
                          <div className="p-4 bg-gray-50/80 rounded-2xl border border-gray-100 text-xs space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-400 font-semibold">Nomor Invoice</span>
                              <strong className="font-mono text-brand-dark">{ord.invoiceNumber}</strong>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-400 font-semibold">Tanggal Order</span>
                              <strong className="text-gray-700">
                                {new Date(ord.createdAt).toLocaleDateString('id-ID', {
                                  day: '2-digit', month: 'long', year: 'numeric'
                                })}
                              </strong>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-gray-200/50">
                              <span className="text-brand-orange font-bold uppercase tracking-wider text-[10px]">Total Bayar</span>
                              <strong className="text-brand-dark font-black font-mono">Rp {getOrderTotalPrice(ord).toLocaleString('id-ID')}</strong>
                            </div>
                          </div>

                          {/* Horizontal mini tracking stepper */}
                          <div className="space-y-2 pt-1">
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-wider">Status Pengantaran:</p>
                            <div className="grid grid-cols-4 gap-1 text-[9px] text-center font-bold">
                              {[
                                { n: 'Diterima', active: step >= 1 },
                                { n: 'Dapur', active: step >= 2 },
                                { n: 'Kirim', active: step >= 3 },
                                { n: 'Selesai', active: step >= 4 }
                              ].map((st, i) => (
                                <div key={i} className="space-y-1.5">
                                  <div className={`h-1.5 rounded-full ${st.active ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                                  <span className={st.active ? 'text-green-600 font-black' : 'text-gray-400'}>{st.n}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Quick chat verification option */}
                          <div className="pt-3 border-t border-gray-50 flex justify-end">
                            <a
                              href={`https://wa.me/6285703810695?text=Halo%20Plizzeat%2C%20saya%20sudah%20order%20dengan%20 invoice%20${ord.invoiceNumber}.%20Mohon%20pengerjaan%20secepatnya.%20Matur%20nuhun!`}
                              target="_blank"
                              rel="noreferrer"
                              className="bg-green-500 hover:bg-green-600 hover:scale-103 active:scale-97 text-white text-[11px] font-black px-4 py-2.5 rounded-xl flex items-center justify-center space-x-1.5 shadow-md shadow-green-500/10 cursor-pointer transition-all"
                            >
                              <span>Konfirmasi Otomatis ke WA 🥟</span>
                            </a>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Recently Viewed Grid */}
                <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-150 shadow-md space-y-4">
                  <h3 className="font-extrabold text-xs text-brand-dark uppercase tracking-widest flex items-center space-x-2 border-b pb-3">
                    <Eye size={13} className="text-brand-orange" />
                    <span>Terakhir Dilihat</span>
                  </h3>

                  {recentlyViewed.length === 0 ? (
                    <div className="py-12 text-center text-gray-400 text-xs italic">
                      Menu yang diklik detailnya akan muncul di riwayat ini.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentlyViewed.map(item => (
                        <div key={item.id} className="p-2.5 bg-gray-50/50 rounded-xl border border-gray-100 flex items-center space-x-3 text-xs hover:bg-gray-50 transition-colors">
                          <img src={item.gallery[0]} alt={item.name} className="w-11 h-11 rounded-lg object-cover bg-gray-100 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-brand-dark truncate">{item.name}</p>
                            <p className="text-[10px] text-brand-orange font-black mt-0.5">Rp {item.price.toLocaleString('id-ID')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Aesthetic safety badge */}
                  <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 text-[10px] text-amber-800 leading-relaxed font-semibold">
                    💡 <span className="font-extrabold text-amber-900">Tips Hemat:</span> Favoritkan menu incaran Anda agar mendapat update diskon paling perdana di WhatsApp!
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: PROFILE (EDIT PROFILE INFORMATION)                                   */}
          {/* ========================================================================= */}
          {activeMenu === 'profile' && (
            <div className="space-y-8">
              
              {/* Profile virtual ID card decoration */}
              <div className="bg-gradient-to-tr from-brand-dark to-slate-800 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-700/80 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-full bg-brand-orange/10 transform skew-x-12"></div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <span className="text-[8px] font-black tracking-widest text-brand-orange bg-orange-500/10 border border-brand-orange/20 px-2.5 py-1 rounded-full uppercase">
                      KARTU IDENTITAS ANGGOTA
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">{user.name}</h2>
                    <p className="text-[10px] text-slate-300 font-mono tracking-wider font-semibold">Registered: {user.email}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="bg-brand-orange text-white text-[10px] font-black px-4.5 py-2 rounded-xl uppercase tracking-wider block shadow">
                      VERIFIED PREMIUM
                    </span>
                  </div>
                </div>
              </div>

              {/* Editable profile form */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-150 shadow-md">
                <div className="border-b border-gray-100 pb-4 mb-6">
                  <h3 className="text-lg font-black text-brand-dark tracking-tight">Koreksi Informasi Pribadi</h3>
                  <p className="text-[11px] text-gray-400 mt-1">Lakukan penyesuaian detail kontak untuk menunjang pengerjaan katering dimsum hangat Anda.</p>
                </div>

                {profileSuccessMsg && (
                  <div className="bg-green-50 text-green-700 text-xs p-4 rounded-xl border border-green-200 font-bold mb-6 animate-pulse flex items-center space-x-2">
                    <span>✔️</span>
                    <div>{profileSuccessMsg}</div>
                  </div>
                )}

                <form onSubmit={handleUpdateProfileSubmit} className="space-y-5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-black text-gray-700 uppercase tracking-wider">Nama Lengkap Pengguna</label>
                      <input
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:ring-4 focus:ring-orange-100 text-xs px-4 py-3.5 rounded-xl focus:outline-none transition-all font-bold text-gray-800"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-black text-gray-700 uppercase tracking-wider">Kontak Telp / WhatsApp</label>
                      <input
                        type="text"
                        required
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:ring-4 focus:ring-orange-100 text-xs px-4 py-3.5 rounded-xl focus:outline-none transition-all font-bold text-gray-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-black text-gray-700 uppercase tracking-wider">Email (tidak dapat diubah)</label>
                    <input
                      type="email"
                      readOnly
                      value={profileEmail}
                      className="w-full bg-gray-100 border border-gray-200 text-xs px-4 py-3.5 rounded-xl text-gray-500 cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-black text-gray-700 uppercase tracking-wider">Ganti Sandi Akun (Opsional)</label>
                    <input
                      type="password"
                      value={profilePassword}
                      onChange={(e) => setProfilePassword(e.target.value)}
                      placeholder="Masukan sandi baru jika ingin diubah"
                      className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:ring-4 focus:ring-orange-100 text-xs px-4 py-3.5 rounded-xl focus:outline-none transition-all"
                    />
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex justify-end">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="bg-brand-orange hover:bg-brand-dark disabled:bg-gray-400 text-white font-black text-xs py-3.5 px-7 rounded-xl shadow-lg shadow-orange-500/10 cursor-pointer hover:scale-102 active:scale-98 transition-all flex items-center space-x-1.5"
                    >
                      {profileSaving ? (
                        <>
                          <RefreshCw size={14} className="animate-spin" />
                          <span>Menyimpan Perubahan...</span>
                        </>
                      ) : (
                        <>
                          <Check size={14} />
                          <span>Simpan Perubahan Akun</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: ORDERS (FULL ORDER RECORD HISTORY WITH INDIVIDUAL STATUS STEPPERS)  */}
          {/* ========================================================================= */}
          {activeMenu === 'orders' && (
            <div className="space-y-6">
              
              {customerOrders.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-150 shadow-sm max-w-md mx-auto space-y-4">
                  <p className="text-gray-400 text-xs italic">Anda belum memiliki berkas transaksi pembelian sama sekali.</p>
                  <button
                    onClick={() => window.location.href = '/menu'}
                    className="bg-brand-orange hover:bg-brand-dark text-white font-black text-xs py-3 px-6 rounded-xl transition-all shadow cursor-pointer"
                  >
                    Mulai Belanja Sekarang
                  </button>
                </div>
              ) : (
                customerOrders.map((ord, idx) => {
                  const step = getStatusStep(ord.status);
                  return (
                    <div key={idx} className="bg-white rounded-3xl border border-gray-150 p-6 shadow-md hover:shadow-lg transition-all space-y-5 text-xs text-left relative overflow-hidden">
                      
                      {/* Brand accent */}
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-brand-orange"></div>

                      {/* Header Invoice Metatags */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-3.5 gap-4">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] text-gray-400 font-extrabold font-mono uppercase bg-gray-100 px-2 py-0.5 rounded">Invoice ID</span>
                            <button 
                              onClick={() => copyToClipboard(ord.invoiceNumber)} 
                              className="text-[9px] text-blue-600 hover:underline font-bold"
                              title="Salin Invoice"
                            >
                              (Salin)
                            </button>
                          </div>
                          <p className="text-sm font-black text-brand-dark font-mono mt-1">{ord.invoiceNumber}</p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-[10px] text-gray-400 font-extrabold uppercase">Rilis Transaksi</p>
                          <p className="text-gray-600 font-bold mt-1">
                            {new Date(ord.createdAt).toLocaleDateString('id-ID', {
                              day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                            })} WIB
                          </p>
                        </div>
                      </div>

                      {/* Timeline status tracker stepper */}
                      <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-gray-400 font-black uppercase tracking-wider block">Pelacakan Alur Status:</span>
                          <span className="bg-orange-50 text-brand-orange text-[9px] font-black px-2 py-0.5 rounded border border-orange-100 uppercase tracking-wider">
                            🛡️ {ord.status === 'Waiting Confirmation' ? 'Menunggu Konfirmasi' : ord.status}
                          </span>
                        </div>
                        
                        {/* Interactive circles and bars line */}
                        <div className="relative pt-2 pb-1">
                          {/* Background connector bar */}
                          <div className="absolute top-[17px] left-[12%] right-[12%] h-1.5 bg-gray-200 -translate-y-1/2"></div>
                          {/* Completed connector bar */}
                          <div 
                            className="absolute top-[17px] left-[12%] h-1.5 bg-green-500 -translate-y-1/2 transition-all duration-500"
                            style={{ width: `${(step - 1) * 25.5 + (step === 4 ? 4.5 : 0)}%` }}
                          ></div>

                          <div className="relative flex justify-between items-center">
                            {[
                              { label: 'Diterima', d: 'Sistem mencatat' },
                              { label: 'Proses Dapur', d: 'Sedang dikukus' },
                              { label: 'Pengiriman', d: 'Kurir meluncur' },
                              { label: 'Selesai', d: 'Sudah disantap' }
                            ].map((nd, i) => {
                              const active = step >= (i + 1);
                              return (
                                <div key={i} className="flex flex-col items-center w-[18%]">
                                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black z-10 select-none shadow transition-all ${
                                    active ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400 border border-gray-200'
                                  }`}>
                                    {active ? '✓' : i + 1}
                                  </div>
                                  <p className={`font-black text-[9px] uppercase tracking-wider mt-2.5 text-center ${
                                    active ? 'text-green-600' : 'text-gray-400'
                                  }`}>
                                    {nd.label}
                                  </p>
                                  <span className="text-[8px] text-gray-400 text-center scale-95 origin-top hidden sm:inline-block">
                                    {nd.d}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Items Rincian Pembelian */}
                      <div className="space-y-2">
                        <p className="text-[10px] text-brand-dark uppercase tracking-widest font-black">Item Pembelian:</p>
                        <div className="overflow-hidden bg-gray-50/30 border border-gray-100 rounded-2xl divide-y divide-gray-100">
                          {ord.items.map((it, i) => (
                            <div key={i} className="p-3 flex items-center justify-between text-xs hover:bg-gray-50 transition-colors">
                              <div className="min-w-0 pr-3">
                                <p className="font-extrabold text-brand-dark truncate">{it.name}</p>
                                <p className="text-[9px] font-black text-brand-orange uppercase tracking-wider mt-0.5 bg-orange-50 px-1.5 py-0.5 rounded inline-block">
                                  {it.variantName || 'Original'}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-gray-405 text-[10px]">{it.quantity} porsi x Rp {it.price.toLocaleString('id-ID')}</p>
                                <p className="font-bold text-gray-800 mt-0.5">Rp {(it.price * it.quantity).toLocaleString('id-ID')}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Footer Totals & CTA Actions */}
                      <div className="border-t border-gray-100 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="space-y-0.5">
                          <p className="text-[10px] text-gray-400 font-black uppercase">Grand Total Pembayaran</p>
                          <strong className="text-base sm:text-lg text-brand-orange font-black font-mono">
                            Rp {getOrderTotalPrice(ord).toLocaleString('id-ID')}
                          </strong>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-2">
                          <a
                            href={`https://wa.me/6285703810695?text=Halo%20Dimsum%20Plizzeat%20Bandung%2C%20saya%20sudah%20melakukan%20pembayaran%20untuk%20pesanan%20dengan%20invoice%20${ord.invoiceNumber}.%20Mohon%20dikirim%20dalam%20keadaan%20hangat%20terbaik!`}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-green-500 hover:bg-green-600 hover:scale-[1.02] text-white py-3 px-5 rounded-xl font-black shadow transition-all cursor-pointer text-center text-[11px] active:scale-97 flex items-center justify-center space-x-1.5"
                          >
                            <span>Hubungi Kurir &amp; CS (Direct WA)</span>
                          </a>
                        </div>
                      </div>

                    </div>
                  );
                })
              )}

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: WISHLIST (STUNNING PRODUCT GRID IN BOOKMARKS TABS WITH CART DIRECTLY) */}
          {/* ========================================================================= */}
          {activeMenu === 'wishlist' && (
            <div className="space-y-6 text-xs text-left">
              
              {wishlistProducts.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-150 shadow-sm max-w-sm mx-auto space-y-4">
                  <p className="text-gray-450 text-xs italic">Belum ada varian dimsum terekam di daftar bookmarks Anda.</p>
                  <button
                    onClick={() => window.location.href = '/menu'}
                    className="bg-brand-orange text-white text-xs font-black py-2.5 px-6 rounded-xl shadow cursor-pointer hover:scale-103"
                  >
                    Telusuri Menu Katalog
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistProducts.map(p => (
                    <div key={p.id} className="bg-white rounded-2xl border border-gray-150 p-4 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all flex flex-col justify-between">
                      <div>
                        {/* Image Frame */}
                        <div className="h-36 rounded-xl overflow-hidden mb-3 bg-gray-50 relative">
                          <img src={p.gallery[0]} alt={p.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          <span className="absolute top-2.5 left-2.5 bg-brand-orange text-white text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider shadow-sm">
                            {p.category}
                          </span>
                        </div>
                        
                        {/* Details content */}
                        <h4 className="font-extrabold text-brand-dark text-xs hover:text-brand-orange transition-colors truncate">
                          {p.name}
                        </h4>
                        <p className="text-[10px] text-gray-400 font-semibold line-clamp-1 mt-0.5">
                          {p.description || 'Varian dimsum hangat gurih bergizi'}
                        </p>
                        <p className="text-brand-orange font-black text-xs mt-2">
                          Rp {p.price.toLocaleString('id-ID')}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 mt-4 pt-3 border-t border-gray-50">
                        <button
                          onClick={() => onAddToCart && onAddToCart(p, getDefaultVariantId(p))}
                          className="flex-1 bg-brand-orange/10 hover:bg-brand-orange hover:text-white text-brand-orange font-black text-[10px] py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1"
                        >
                          <span>+ Keranjang</span>
                        </button>
                        <button
                          onClick={async () => {
                            if (onToggleWishlist) {
                              await onToggleWishlist(p.id);
                              setWishlistProducts((prev) => prev.filter((item) => item.id !== p.id));
                            }
                          }}
                          className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
                          title="Hapus dari Bookmark"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: REVIEWS (SPEECH BUBBLE STYLE AND POLISHED LAYOUT)                    */}
          {/* ========================================================================= */}
          {activeMenu === 'reviews' && (
            <div className="space-y-6">
              
              <div className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-4.5 text-xs text-amber-800 leading-relaxed font-semibold">
                ⚠️ <span className="font-black text-amber-900">Kebijakan Rasa & Ulasan:</span> Kami berkomitmen tinggi terhadap kualitas layanan. Ulasan jujur Anda membantu katering terpusat kami untuk senantiasa menyajikan rasa autentik dimsum premium asli Bandung.
              </div>

              {reviewsList.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-150 shadow-sm max-w-sm mx-auto">
                  <p className="text-gray-400 text-xs italic">Anda belum mempublikasi ulasan produk dimsum di aplikasi kami.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                  {reviewsList.map((rev, i) => (
                    <div key={i} className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm space-y-3 focus:outline-none hover:shadow relative overflow-hidden text-left flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                          <span className="font-extrabold flex items-center space-x-1 text-amber-500">
                            <Star size={13} fill="#f59e0b" className="text-amber-500" />
                            <span>{rev.rating} / 5</span>
                          </span>
                          <span className="text-gray-400 text-[10px]">
                            {new Date(rev.createdAt || Date.now()).toLocaleDateString('id-ID')}
                          </span>
                        </div>
                        <p className="text-gray-700 italic leading-relaxed pt-2.5 font-medium">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>

                      {/* Accent brand */}
                      <div className="pt-3.5 mt-3 border-t border-gray-50 flex items-center justify-between text-gray-400 text-[9px] uppercase font-bold">
                        <span>Dimsum Flavor</span>
                        <span className="text-green-600">Verified Buyer</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: RECOMMENDATIONS (IMMEDIATE BUY OR CHECK OPTIONS)                    */}
          {/* ========================================================================= */}
          {activeMenu === 'recommendations' && (
            <div className="space-y-6 text-xs text-left">
              <p className="text-gray-500 font-semibold">Berdasarkan volume katering mingguan dan kepuasan lidah pelanggan, menu terpopuler berikut sangat kami rekomendasikan:</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                {recommendedList.map(rec => (
                  <div key={rec.id} className="bg-white border border-gray-150 p-4.5 rounded-2xl shadow-sm text-center space-y-3.5 hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="h-28 w-full object-cover rounded-xl overflow-hidden bg-gray-50">
                        <img src={rec.gallery[0]} alt={rec.name} className="h-full w-full object-cover" />
                      </div>
                      <p className="font-extrabold text-brand-dark truncate mt-3">{rec.name}</p>
                      <p className="text-brand-orange font-black font-mono mt-1">Rp {rec.price.toLocaleString('id-ID')}</p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-gray-50">
                      <button
                        onClick={() => onAddToCart && onAddToCart(rec, getDefaultVariantId(rec))}
                        className="w-full bg-brand-orange hover:bg-brand-dark text-white font-black py-2.5 rounded-xl transition-all shadow-xs cursor-pointer text-[10px]"
                      >
                        Beli Langsung 🥟
                      </button>
                      <button
                        onClick={() => window.location.href = `/menu/${rec.id}`}
                        className="w-full bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold py-2 rounded-xl transition-all text-[10px]"
                      >
                        Lihat Deskripsi
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: SETTINGS (ACCOUNT PREFERENCES AND NOTIFICATION TOGGLES)               */}
          {/* ========================================================================= */}
          {activeMenu === 'settings' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-150 shadow-md space-y-6 text-xs text-left">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="font-black text-sm text-brand-dark uppercase tracking-wider">Prefrensi & Layanan Kontak</h3>
                <p className="text-gray-400 text-[11px] mt-0.5">Konfigurasikan bagaimana sistem cerdas kami menghubungkan Anda dengan dapur Bandung.</p>
              </div>

              <div className="space-y-4 pt-1">
                {[
                  { title: 'Aktifkan Pengiriman WA Receipt', active: true, desc: 'Anda akan menerima berkas PDF Invoice instan dalam bentuk pesan chat WhatsApp langsung saat transaksi tersimpan.' },
                  { title: 'Informasi Promo Kilat Terbuka', active: true, desc: 'Izinkan sistem katering Plizzeat mengirim pemberitahuan menu katering terbatas hemat 45% setiap akhir pekan.' },
                  { title: 'Ingat Detail Checklist Form Pembelian', active: true, desc: 'Sistem browser akan menyimpan biodata pengantaran secara lokal untuk mempercepat checkout berikutnya.' }
                ].map((option, idx) => (
                  <label key={idx} className="flex items-start space-x-3.5 p-3.5 bg-gray-50/50 rounded-2xl border border-gray-100 cursor-pointer select-none hover:bg-gray-50 transition-all">
                    <input 
                      type="checkbox" 
                      defaultChecked={option.active} 
                      className="rounded text-brand-orange focus:ring-brand-orange mt-0.5 w-4 h-4 cursor-pointer" 
                    />
                    <div>
                      <span className="font-extrabold text-brand-dark block text-xs">{option.title}</span>
                      <span className="text-[10px] text-gray-400 mt-1 block leading-relaxed font-semibold">{option.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}


/**
 * =========================================================================
 * 4. ROUTER SELECTOR (Direct routing to correct role dashboard to avoid overlapping)
 * =========================================================================
 */
export function CustomerDashboardSelector({
  user,
  products,
  orders,
  blogs,
  materials,
  movements,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateMaterial,
  onAddBlog,
  onDeleteBlog,
  onAddToCart,
  onToggleWishlist,
  onUpdateSuccess
}: DashboardViewsProps & {
  onAddToCart?: (p: Product, variantId?: string) => void;
  onToggleWishlist?: (id: string) => void;
  onUpdateSuccess?: (usr: any, accessToken?: string, refreshToken?: string) => void;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'owner') {
      navigate('/owner/dashboard', { replace: true });
    } else if (user?.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [user, navigate]);

  if (user?.role === 'owner' || user?.role === 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <RefreshCw className="animate-spin text-brand-orange mx-auto" size={32} />
          <p className="text-sm font-bold text-gray-500">Mengarahkan Anda ke halaman lingkungan kerja {user.role?.toUpperCase()}...</p>
        </div>
      </div>
    );
  }

  return (
    <CustomerDashboardPage 
      user={user} 
      products={products} 
      orders={orders} 
      onUpdateOrderStatus={onUpdateOrderStatus}
      onAddToCart={onAddToCart}
      onToggleWishlist={onToggleWishlist}
      onUpdateSuccess={onUpdateSuccess}
    />
  );
}


/**
 * =========================================================================
 * 5. BACKWARD COMPATIBLE CORE PANEL SWITCH BOARD
 * =========================================================================
 */
export function DashboardPanel({
  user,
  products,
  orders,
  blogs,
  materials,
  movements,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateMaterial,
  onAddBlog,
  onDeleteBlog
}: DashboardViewsProps) {
  if (user?.role === 'owner') {
    return (
      <OwnerDashboard
        user={user}
        products={products}
        orders={orders}
        blogs={blogs}
        materials={materials}
        movements={movements}
        onAddProduct={onAddProduct}
        onUpdateProduct={onUpdateProduct}
        onDeleteProduct={onDeleteProduct}
        onUpdateOrderStatus={onUpdateOrderStatus}
        onUpdateMaterial={onUpdateMaterial}
        onAddBlog={onAddBlog}
        onUpdateBlog={() => {}}
        onDeleteBlog={onDeleteBlog}
      />
    );
  }

  if (user?.role === 'admin') {
    return (
      <AdminDashboard
        user={user}
        products={products}
        orders={orders}
        blogs={blogs}
        materials={materials}
        movements={movements}
        onAddProduct={onAddProduct}
        onUpdateProduct={onUpdateProduct}
        onDeleteProduct={onDeleteProduct}
        onUpdateOrderStatus={onUpdateOrderStatus}
        onUpdateMaterial={onUpdateMaterial}
        onAddBlog={onAddBlog}
        onUpdateBlog={() => {}}
        onDeleteBlog={onDeleteBlog}
      />
    );
  }

  return (
    <CustomerDashboardPage 
      user={user} 
      products={products} 
      orders={orders} 
      onUpdateOrderStatus={onUpdateOrderStatus}
    />
  );
}
