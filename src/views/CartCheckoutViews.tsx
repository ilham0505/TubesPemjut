/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, Notebook, Phone, User, CheckCircle2, Copy, FileText, Calendar, CheckSquare, RefreshCw } from 'lucide-react';
import { CartItem, Order } from '../types';
import { getOrderTotalPrice } from '../utils/pricing';
import OptimizedImage from '../components/OptimizedImage';

// ==========================================
// 1. SHOPPING CART VIEW
// ==========================================
interface CartProps {
  cart: CartItem[];
  onUpdateQty: (productId: string, diff: number, variantId?: string) => void;
  onRemoveItem: (productId: string, variantId?: string) => void;
  onClearCart: () => void;
  onRestoreDraft?: (items: CartItem[]) => void;
  user?: any;
}

// ==========================================
// AESTHETIC VISUAL STEPPER COMPONENT
// ==========================================
export function Stepper({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  return (
    <div className="max-w-lg mx-auto mb-10 select-none">
      <div className="flex items-center justify-between relative">
        {/* Progress tracks */}
        <div className="absolute left-1 right-1 top-1/2 -translate-y-1/2 h-1 bg-gray-200/80 rounded-full"></div>
        <div 
          className="absolute left-1 top-1/2 -translate-y-1/2 h-1 bg-brand-orange rounded-full transition-all duration-500 ease-out"
          style={{ width: currentStep === 1 ? '10%' : currentStep === 2 ? '50%' : '100%' }}
        ></div>

        {/* Step 1: Cart */}
        <div className="flex flex-col items-center relative z-10">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all duration-300 ${
            currentStep >= 1 
              ? 'bg-brand-orange text-white shadow-md shadow-orange-500/15 ring-4 ring-orange-100' 
              : 'bg-white text-gray-400 border border-gray-200'
          }`}>
            1
          </div>
          <span className={`text-[10px] font-black uppercase mt-2.5 tracking-wider ${
            currentStep >= 1 ? 'text-brand-orange/90' : 'text-gray-400'
          }`}>
            Pesan Makanan
          </span>
        </div>

        {/* Step 2: Information */}
        <div className="flex flex-col items-center relative z-10">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all duration-300 ${
            currentStep >= 2 
              ? 'bg-brand-orange text-white shadow-md shadow-orange-500/15 ring-4 ring-orange-100' 
              : 'bg-white text-gray-400 border border-gray-200'
          }`}>
            2
          </div>
          <span className={`text-[10px] font-black uppercase mt-2.5 tracking-wider ${
            currentStep >= 2 ? 'text-brand-orange/90' : 'text-gray-400'
          }`}>
            Cek Biodata
          </span>
        </div>

        {/* Step 3: Complete */}
        <div className="flex flex-col items-center relative z-10">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all duration-300 ${
            currentStep >= 3 
              ? 'bg-brand-orange text-white shadow-md shadow-orange-500/15 ring-4 ring-orange-100' 
              : 'bg-white text-gray-400 border border-gray-200'
          }`}>
            3
          </div>
          <span className={`text-[10px] font-black uppercase mt-2.5 tracking-wider ${
            currentStep >= 3 ? 'text-brand-orange/90' : 'text-gray-400'
          }`}>
            Invoice & WA
          </span>
        </div>
      </div>
    </div>
  );
}

export function Cart({ cart, onUpdateQty, onRemoveItem, onClearCart, onRestoreDraft, user }: CartProps) {
  const navigate = useNavigate();

  const subTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const [draftSaved, setDraftSaved] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);

  useEffect(() => {
    if (cart.length === 0) {
      const saved = localStorage.getItem('saved_cart_draft');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setDraftRestored(true);
          }
        } catch { /* ignore */ }
      }
    }
  }, []);

  const handleSaveDraft = () => {
    localStorage.setItem('saved_cart_draft', JSON.stringify(cart));
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 2500);
  };

  return (
    <div className="bg-gray-50/50 py-12 sm:py-16 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Progress Stepper for visual guidance */}
        <Stepper currentStep={1} />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-4 border-b border-gray-100 gap-4">
          <h1 className="text-2xl sm:text-3xl font-black text-brand-dark tracking-tight flex items-center space-x-3">
            <ShoppingCart size={28} className="text-brand-orange" />
            <span>Keranjang Belanjaku</span>
          </h1>
          <span className="text-xs font-bold text-gray-505 bg-gray-100 px-3 py-1.5 rounded-full">
            {cart.reduce((sum, item) => sum + item.quantity, 0)} Porsi Dimsum
          </span>
        </div>

        {draftSaved && (
          <div className="bg-green-50 text-green-700 text-xs p-4 rounded-xl border border-green-200 mb-6 font-bold flex items-center space-x-2 animate-pulse">
            <span>📋</span>
            <span>Draft keranjang belanja berhasil disimpan! Kamu dapat menutup tab dan membukanya kembali nanti tanpa kehilangan item.</span>
          </div>
        )}

        {draftRestored && cart.length === 0 && (
          <div className="bg-blue-50 text-blue-700 text-xs p-4 rounded-xl border border-blue-200 mb-6 font-bold flex justify-between items-center">
            <span>📋 Draft keranjang tersimpan ditemukan.</span>
            <button
              onClick={() => {
                const saved = localStorage.getItem('saved_cart_draft');
                if (saved && onRestoreDraft) {
                  onRestoreDraft(JSON.parse(saved));
                  setDraftRestored(false);
                }
              }}
              className="bg-brand-orange text-white px-3 py-1.5 rounded-lg text-[10px]"
            >
              Pulihkan Draft
            </button>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-gray-200/60 shadow-xl space-y-5">
            <p className="text-gray-400 text-sm">Keranjang belanjamu kosong melompong. Silakan isi dengan aneka dimsum premium terlezat terlebih dahulu.</p>
            <Link
              to="/menu"
              className="bg-brand-orange hover:bg-brand-dark text-white font-extrabold text-xs py-3.5 px-7 rounded-xl transition-all duration-300 inline-block shadow-md shadow-orange-500/10 hover:scale-105"
            >
              Lihat Menu Dimsum Hangat
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Basket Items List */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.variantId || 'orig'}-${idx}`}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm flex items-center justify-between gap-4 hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                      <OptimizedImage src={item.image} alt={item.name} width={120} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-xs sm:text-sm text-brand-dark truncate leading-tight">
                        {item.name}
                      </h4>
                      {item.variantName && (
                        <span className="text-[9px] font-black uppercase text-brand-orange bg-orange-50/70 border border-orange-100/35 px-2 py-0.5 rounded mt-1.5 inline-block">
                          Varian: {item.variantName}
                        </span>
                      )}
                      <p className="text-brand-orange font-extrabold text-xs sm:text-sm mt-1">
                        Rp {item.price.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center space-x-3 shrink-0">
                    <div className="flex items-center space-x-2.5 bg-gray-50/80 p-1.5 rounded-xl border border-gray-100">
                      <button
                        onClick={() => onUpdateQty(item.productId, -1, item.variantId)}
                        className="w-7 h-7 flex items-center justify-center bg-white text-gray-500 hover:text-brand-orange hover:bg-orange-50 font-bold rounded-lg border border-gray-100 transition-all select-none shadow-xs"
                      >
                        -
                      </button>
                      <span className="text-xs font-black text-brand-dark w-5 text-center">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQty(item.productId, 1, item.variantId)}
                        className="w-7 h-7 flex items-center justify-center bg-white text-gray-500 hover:text-brand-orange hover:bg-orange-50 font-bold rounded-lg border border-gray-100 transition-all select-none shadow-xs"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.productId, item.variantId)}
                      className="p-2 text-gray-405 hover:text-red-500 hover:bg-red-50/70 rounded-xl transition-all shrink-0"
                      title="Hapus Item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Utility actions */}
              <div className="flex justify-between items-center text-xs text-gray-500 pt-2 px-1">
                <button
                  onClick={handleSaveDraft}
                  className="hover:text-brand-orange font-extrabold transition-colors cursor-pointer flex items-center space-x-1"
                >
                  <span>💾</span>
                  <span>Simpan Draft Keranjang</span>
                </button>
                <button
                  onClick={onClearCart}
                  className="hover:text-red-500 font-extrabold transition-colors cursor-pointer flex items-center space-x-1"
                >
                  <span>🗑️</span>
                  <span>Bersihkan Semua</span>
                </button>
              </div>
            </div>

            {/* Price Calculations & Checkout CTA */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
              <div>
                <span className="text-[10px] font-black uppercase text-brand-orange bg-orange-50 px-2 py-0.5 rounded tracking-wide">
                  PLIZZEAT SERVICE
                </span>
                <h3 className="font-extrabold text-base text-brand-dark tracking-tight mt-1.5">Ringkasan Pesanan</h3>
              </div>
              
              <div className="space-y-4 text-xs">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal Belanja</span>
                  <span className="font-bold text-gray-800">Rp {subTotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-gray-500 pb-3 border-b border-gray-100">
                  <span>Biaya Administrasi</span>
                  <span className="text-green-600 font-bold">Gratis Rp 0</span>
                </div>
                <div className="flex justify-between font-black text-sm text-brand-dark pt-1">
                  <span>Total Bayar</span>
                  <span className="text-brand-orange text-base">Rp {subTotal.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Dimsum trust lock */}
              <div className="bg-gray-50/80 rounded-2xl p-4.5 border border-gray-100 space-y-1.5 text-[11px] text-gray-505 leading-relaxed">
                <p className="font-bold text-brand-dark flex items-center space-x-1">
                  <span>🍃</span>
                  <span>Jaminan Rasa Premium</span>
                </p>
                <p>
                  Sajian diproses segar buatan tangan harian, dijamin 100% Halal, Lezat, &amp; tanpa campuran bahan pengawet kimiawi.
                </p>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-brand-orange hover:bg-brand-dark hover:scale-[1.01] text-white font-extrabold text-xs py-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 shadow-md shadow-orange-500/10 cursor-pointer"
              >
                <span>Lanjut Ke Biodata Checkout</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 2. CHECKOUT FLOW VIEW
// ==========================================
interface CheckoutProps {
  cart: CartItem[];
  user: any;
  onOrderCompleted: (ord: Order) => void;
}

export function Checkout({ cart, user, onOrderCompleted }: CheckoutProps) {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderResult, setOrderResult] = useState<any>(null);
  const [copiedInvoice, setCopiedInvoice] = useState(false);

  const [checkoutError, setCheckoutError] = useState('');
  const navigate = useNavigate();
  const submittingRef = useRef(false);

  useEffect(() => {
    if (cart.length === 0 && !orderResult) {
      navigate('/cart', { replace: true });
    }
  }, [cart, orderResult, navigate]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedInvoice(true);
    setTimeout(() => setCopiedInvoice(false), 2000);
  };

  const subTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const redirectToWhatsApp = (waUrl: string) => {
    window.location.href = waUrl;

    window.setTimeout(() => {
      const link = document.createElement('a');
      link.href = waUrl;
      link.target = '_self';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }, 250);
  };

  const generateInvoicePDF = async (order: Order) => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    
    // Set default text settings
    doc.setTextColor(24, 24, 27); // Dark zinc/charcoal
    
    // Header Plizzeat Business Info
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59); // deep slate
    doc.text('PLIZZEAT DIMSUM BANDUNG', 14, 20);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139); // secondary grey
    doc.text('Artisan Handcrafted and Premium Authentic Dimsum', 14, 25);
    doc.text('Jl. Babakan Irigasi No.280, Babakan Tarogong, Bojongloa Kaler, Bandung, Jawa Barat 40232', 14, 29);
    doc.text('WhatsApp CS: +62 857-0381-0695 | Website: plizzeat-bandung.com', 14, 33);
    
    // Horizontal divider
    doc.setLineWidth(0.5);
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.line(14, 38, 196, 38);
    
    // Title
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(249, 115, 22); // Orange brand color
    doc.text('FAKTUR PEMBELIAN (INVOICE)', 14, 48);
    
    // Metadata Left Column
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105); // slate-600
    
    doc.text(`No. Invoice: ${order.invoiceNumber}`, 14, 56);
    doc.text(`No. Order (ID): ${order.id}`, 14, 61);
    
    const formattedDateStr = new Date(order.createdAt).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.text(`Tanggal Order: ${formattedDateStr}`, 14, 66);
    doc.text(`Status Pesanan: ${order.status === 'Waiting Confirmation' ? 'Menunggu Konfirmasi' : order.status}`, 14, 71);
    
    // Customer Details Right Column
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Detail Penerima / Pelanggan:', 120, 56);
    
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Nama: ${order.customerName}`, 120, 61);
    doc.text(`Nomor Telepon: ${order.customerPhone}`, 120, 66);
    if (order.customerNotes) {
      const splitNotesPrev = doc.splitTextToSize(`Catatan: ${order.customerNotes}`, 70);
      doc.text(splitNotesPrev, 120, 71);
    }
    
    // Line before table header
    doc.line(14, 82, 196, 82);
    
    // Table Headers
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('ID', 14, 88);
    doc.text('Nama Item & Varian Porsi', 24, 88);
    doc.text('Jumlah', 110, 88);
    doc.text('Harga Satuan', 135, 88);
    doc.text('Subtotal', 170, 88);
    
    doc.line(14, 91, 196, 91);
    
    // Table Rows list
    let currentY = 98;
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    
    order.items.forEach((item, index) => {
      doc.text(String(index + 1), 14, currentY);
      
      const pName = `${item.name} [Varian: ${item.variantName || 'Original'}]`;
      const splitItemName = doc.splitTextToSize(pName, 80);
      doc.text(splitItemName, 24, currentY);
      
      doc.text(String(item.quantity) + 'x', 110, currentY);
      doc.text(`Rp ${item.price.toLocaleString('id-ID')}`, 135, currentY);
      doc.text(`Rp ${(item.price * item.quantity).toLocaleString('id-ID')}`, 170, currentY);
      
      currentY += (splitItemName.length * 5) + 3;
    });
    
    // Line after item list
    doc.line(14, currentY, 196, currentY);
    currentY += 8;
    
    // Grand Total price
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text('Total Pembayaran (Grand Total):', 110, currentY);
    doc.setTextColor(249, 115, 22); // brand orange
    doc.text(`Rp ${getOrderTotalPrice(order).toLocaleString('id-ID')}`, 170, currentY);
    
    currentY += 14;
    
    // Notes block
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text('Catatan Tambahan Pesanan:', 14, currentY);
    
    currentY += 5;
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    const splitNotesMain = doc.splitTextToSize(order.customerNotes || "Tanpa catatan tambahan", 182);
    doc.text(splitNotesMain, 14, currentY);
    
    currentY += (splitNotesMain.length * 5) + 12;
    
    // Thank you message
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text('Matur nuhun parantos balanja di Plizzeat Dimsum Bandung!', 14, currentY);
    doc.text('Sajian dimsum kami diproses segar buatan tangan harian, dijamin 100% Halal, Lezat & Tanpa Bahan Pengawet.', 14, currentY + 4);
    
    // Save invoice
    doc.save(`Invoice_${order.invoiceNumber}.pdf`);
  };

  const handleCheckoutForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    if (submittingRef.current || loading) return;
    if (user && user.role !== 'customer') {
      setCheckoutError('Hanya akun pelanggan (Customer) yang dapat membuat pesanan.');
      return;
    }
    setCheckoutError('');
    submittingRef.current = true;
    setLoading(true);

    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          customerName: name,
          customerPhone: phone,
          customerNotes: notes,
          items: cart
        })
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setOrderResult(data);
        onOrderCompleted(data.order);
        localStorage.removeItem('saved_cart_draft');

        try {
          await generateInvoicePDF(data.order);
        } catch (pdfErr) {
          console.error('PDF generation error:', pdfErr);
        }

        // Auto: setelah PDF dibuat, langsung redirect ke WhatsApp
        const message = formatWhatsAppMessage(data.order);
        const waUrl = data.waLink || `https://wa.me/6285703810695?text=${encodeURIComponent(message)}`;

        window.setTimeout(() => {
          redirectToWhatsApp(waUrl);
        }, 2500);

      } else {
        setCheckoutError(data.error || 'Pemesanan gagal. Silakan coba lagi.');
      }
    } catch (err: any) {
      console.error(err);
      setCheckoutError('Kesalahan koneksi ke server. Silakan coba lagi.');
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  const formatWhatsAppMessage = (order: Order): string => {
    let itemsText = "";
    order.items.forEach((item: any) => {
      itemsText += `- *${item.name}* [${item.variantName || 'Original'}] (x${item.quantity}) = Rp ${(item.price * item.quantity).toLocaleString('id-ID')}\n`;
    });

    return `*YTH. PLIZZEAT DIMSUM RESTAURANT* 🥟\n` +
           `Halo, saya ingin menindaklanjuti pesanan dimsum hangat saya:\n\n` +
           `==========================\n` +
           `🧾 *INVOICE:* ${order.invoiceNumber}\n` +
           `🧑 *Pelanggan:* ${order.customerName}\n` +
           `📞 *Nomor HP:* ${order.customerPhone}\n` +
           `📝 *Catatan:* ${order.customerNotes || '-'}\n` +
           `==========================\n\n` +
           `*Rincian Pesanan:* \n${itemsText}\n` +
           `💰 *TOTAL PEMBAYARAN:* *Rp ${getOrderTotalPrice(order).toLocaleString('id-ID')}*\n\n` +
           `Mohon dikonfirmasi pesanannya agar segera dikukus/dikirim oleh kurir. Terima kasih banyak! 🙏✨`;
  };

  return (
    <div className="bg-gray-50/50 py-12 sm:py-16 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Unified Stepper matching current order checkout state */}
        <Stepper currentStep={orderResult ? 3 : 2} />
        
        {/* Order success panel */}
        {orderResult ? (
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-2xl p-6 sm:p-10 space-y-8 animate-fade-in text-left relative overflow-hidden">
            
            {/* Top decorative receipt color bar */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-400 via-brand-orange to-amber-500"></div>
            
            {/* Header Success Message */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-100 pb-6 gap-4 pt-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-50 text-green-500 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-green-105">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-green-100">
                    PESANAN BERHASIL DISIMPAN!
                  </span>
                  <h1 className="text-xl sm:text-2xl font-black text-brand-dark tracking-tight mt-1.5">Invoice Sukses Dibuat!</h1>
                </div>
              </div>
              
              {/* Responsive Invoice Info capsule with Clipboard copying */}
              <div className="bg-orange-50 border border-orange-100 rounded-2xl p-3 sm:px-4 sm:py-3 text-right shrink-0 flex items-center space-x-3 shadow-inner">
                <div className="text-right">
                  <p className="text-[9px] text-gray-400 font-extrabold uppercase tracking-wider">No. Invoice</p>
                  <p className="text-xs sm:text-sm font-black text-brand-dark font-mono">{orderResult.order.invoiceNumber}</p>
                </div>
                <button 
                  onClick={() => copyToClipboard(orderResult.order.invoiceNumber)}
                  className="p-2 bg-white hover:bg-orange-50 hover:scale-105 text-brand-orange border border-orange-200/60 rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
                  title="Salin Nomor Invoice"
                >
                  {copiedInvoice ? (
                    <span className="text-[10px] font-black text-green-600">Disalin!</span>
                  ) : (
                    <Copy size={13} />
                  )}
                </button>
              </div>
            </div>

            {/* Main Metadata & Invoice columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              
              {/* Order Information & Status */}
              <div className="space-y-4">
                <h3 className="font-extrabold text-xs text-brand-dark uppercase tracking-widest pb-2 border-b border-gray-100 flex items-center space-x-2">
                  <span className="w-1.5 h-3 bg-brand-orange rounded-full"></span>
                  <Calendar size={13} className="text-brand-orange" />
                  <span>Informasi Penerima & Kirim</span>
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center py-2 bg-gray-50/80 px-3 rounded-xl border border-gray-100/50">
                    <span className="text-gray-400 font-medium">ID Pesanan (Order ID)</span>
                    <strong className="text-gray-800 font-mono font-bold text-[11px] bg-gray-100 px-2 py-0.5 rounded">{orderResult.order.id}</strong>
                  </div>
                  <div className="flex justify-between items-center py-2 bg-gray-50/80 px-3 rounded-xl border border-gray-100/50">
                    <span className="text-gray-400 font-medium">Tanggal Order</span>
                    <strong className="text-gray-700">
                      {new Date(orderResult.order.createdAt).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center py-2 bg-gray-50/80 px-3 rounded-xl border border-gray-100/50">
                    <span className="text-gray-400 font-medium">Status Pesanan</span>
                    <span className="bg-amber-50 text-amber-750 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border border-amber-200 shadow-3xs">
                      🛡️ {orderResult.order.status === 'Waiting Confirmation' ? 'Menunggu Konfirmasi' : orderResult.order.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 bg-gray-50/80 px-3 rounded-xl border border-gray-100/50">
                    <span className="text-gray-400 font-medium">Nama Penerima</span>
                    <strong className="text-brand-dark">{orderResult.order.customerName}</strong>
                  </div>
                  <div className="flex justify-between items-center py-2 bg-gray-50/80 px-3 rounded-xl border border-gray-100/50">
                    <span className="text-gray-400 font-medium">Nomor Telepon</span>
                    <strong className="text-brand-dark">{orderResult.order.customerPhone}</strong>
                  </div>
                </div>

                {orderResult.order.customerNotes && (
                  <div className="bg-orange-50/40 border border-brand-orange/10 rounded-2xl p-4.5 space-y-1.5 mt-3">
                    <h4 className="text-xs font-black text-brand-orange flex items-center space-x-1">
                      <span>📝</span>
                      <span>Catatan Khusus Pembeli:</span>
                    </h4>
                    <p className="text-[11px] text-gray-600 leading-relaxed italic">
                      "{orderResult.order.customerNotes}"
                    </p>
                  </div>
                )}
              </div>

              {/* Order Summary & Products list */}
              <div className="space-y-4">
                <h3 className="font-extrabold text-xs text-brand-dark uppercase tracking-widest pb-2 border-b border-gray-100 flex items-center space-x-2">
                  <span className="w-1.5 h-3 bg-brand-orange rounded-full"></span>
                  <ShoppingCart size={13} className="text-brand-orange" />
                  <span>Rincian Item Pembelian</span>
                </h3>

                    <div className="border border-gray-100 rounded-2xl divide-y divide-gray-100 overflow-hidden bg-white max-h-48 overflow-y-auto shadow-inner will-change-contents">
                  {orderResult.order.items.map((item: any, idx: number) => (
                    <div key={idx} className="p-3 flex items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors">
                      <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                          <OptimizedImage src={item.image} alt={item.name} width={120} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-extrabold text-xs text-brand-dark truncate leading-tight">{item.name}</p>
                          <span className="text-[9px] font-black uppercase text-brand-orange bg-orange-50 px-1.5 py-0.5 rounded mt-1 inline-block">
                            {item.variantName || 'Original'}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0 text-xs">
                        <p className="text-gray-400 text-[10px]">{item.quantity} porsi x Rp {item.price.toLocaleString('id-ID')}</p>
                        <p className="font-black text-brand-dark mt-0.5">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total amount container */}
                <div className="bg-brand-dark text-white rounded-2xl p-5 flex items-center justify-between shadow-xl">
                  <div className="space-y-0.5">
                    <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider">Total Pembayaran</p>
                    <p className="text-[11px] text-green-400 font-bold font-sans">Sudah Tersimpan Aman</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-brand-orange">Rp {getOrderTotalPrice(orderResult.order).toLocaleString('id-ID')}</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Instruction Callout */}
            <div className="bg-amber-50/60 border border-amber-200/70 rounded-2xl p-4.5 flex items-start space-x-3 text-xs text-amber-805 leading-relaxed font-semibold shadow-xs">
              <span className="text-base shrink-0">💡</span>
              <p>
                Asisten Pembelian: Setelah pesanan diselesaikan, sistem akan otomatis <strong className="text-brand-orange">membuat & mengunduh invoice</strong> lalu <strong className="text-green-600">langsung mengarahkan ke WhatsApp</strong>.
              </p>
            </div>


            {/* Explicit Actions Segment conforming strictly to prompt */}
            <div className="border-t border-gray-100 pt-7 flex flex-col sm:flex-row justify-between items-center gap-4">
              
              {/* Back to history option */}
              <Link
                to="/dashboard"
                className="order-3 sm:order-1 text-xs text-gray-550 hover:text-brand-orange font-bold transition-colors flex items-center space-x-1.5 py-2 px-1 cursor-pointer bg-gray-50 hover:bg-gray-100 px-4 py-2.5 rounded-xl border border-gray-100"
              >
                <span>← Masuk ke Riwayat Pesanan</span>
              </Link>

              {/* The two distinct required buttons */}
              <div className="order-2 w-full sm:w-auto flex flex-col sm:flex-row gap-3">
                <div className="w-full sm:w-auto">
                  <div className="w-full bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs text-gray-600 font-semibold">
                    Sistem sedang mengunduh struk dan mengarahkan ke WhatsApp...
                  </div>
                </div>
              </div>

            </div>

          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start text-left">
            
            {/* Form details input */}
            <form onSubmit={handleCheckoutForm} className="lg:col-span-3 bg-white p-6 sm:p-8 rounded-3xl border border-gray-150 shadow-xl space-y-6">
              {checkoutError && (
                <div className="bg-red-50 text-red-600 text-xs p-4 rounded-xl border border-red-200 font-semibold">
                  {checkoutError}
                </div>
              )}
              <div>
                <h2 className="text-xl font-black text-brand-dark tracking-tight pb-3 border-b border-gray-100 flex items-center space-x-2">
                  <User size={18} className="text-brand-orange" />
                  <span>Biodata Penerima (Pembeli)</span>
                </h2>
                <p className="text-[11px] text-gray-400 mt-2">Masukan biodata yang sesuai untuk kelancaran pengantaran dimsum hangat Anda.</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-gray-750 uppercase tracking-wider flex items-center space-x-1">
                  <span>Nama Lengkap Penerima</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">👤</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:ring-4 focus:ring-orange-100 text-xs pl-11 pr-4 py-3.5 rounded-xl focus:outline-none focus:border-brand-orange transition-all"
                    placeholder="Contoh: Rifky Zufari"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-gray-750 uppercase tracking-wider flex items-center space-x-1">
                  <span>Nomor Telepon / WhatsApp</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">📞</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:ring-4 focus:ring-orange-100 text-xs pl-11 pr-4 py-3.5 rounded-xl focus:outline-none focus:border-brand-orange transition-all"
                    placeholder="Contoh: 085703810695"
                  />
                </div>
                <span className="text-[10px] text-gray-405 block">CS kami akan menghubungi nomor ini untuk konfirmasi pesanan dan lokasi.</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-gray-750 uppercase tracking-wider">Catatan Tambahan (Opsional)</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:ring-4 focus:ring-orange-100 text-xs p-4 rounded-xl focus:outline-none focus:border-brand-orange transition-all"
                  placeholder="Misal: Tambah saus sambal extra pedas / porsi beku frozen aja kak..."
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading || cart.length === 0}
                className="w-full bg-brand-orange hover:bg-brand-dark hover:scale-[1.01] active:scale-95 disabled:bg-gray-450 text-white font-black text-xs py-4 rounded-xl transition-all shadow-lg shadow-orange-500/10 cursor-pointer mt-6 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="animate-spin text-white" size={14} />
                    <span>Sedang Memproses Invoice...</span>
                  </>
                ) : (
                  <>
                    <FileText size={14} />
                    <span>Selesaikan &amp; Buat Invoice</span>
                  </>
                )}
              </button>
            </form>

            {/* Receipt Summary Breakdown */}
            <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-150 shadow-xl space-y-6">
              <div>
                <h3 className="font-extrabold text-base text-brand-dark tracking-tight pb-3 border-b border-gray-100 flex items-center space-x-1.5">
                  <ShoppingCart size={16} className="text-brand-orange" />
                  <span>Rincian Keranjang</span>
                </h3>
              </div>
              
              <div className="space-y-4 max-h-56 overflow-y-auto pr-1">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs items-start bg-gray-50/50 p-2.5 rounded-lg border border-gray-100/50">
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-brand-dark truncate">{item.name}</p>
                      <span className="text-[10px] text-gray-400 font-semibold">{item.variantName || 'Original'} (x{item.quantity})</span>
                    </div>
                    <span className="font-black text-brand-orange shrink-0">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-150 pt-5 space-y-3 text-xs">
                <div className="flex justify-between text-gray-500 font-semibold">
                  <span>Subtotal</span>
                  <span>Rp {subTotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-gray-500 font-semibold">
                  <span>Biaya Administrasi</span>
                  <span className="text-green-600">Gratis Rp 0</span>
                </div>
                <div className="flex justify-between font-black text-brand-dark pt-2.5 border-t border-gray-50 items-center">
                  <span>Grand Total</span>
                  <span className="text-brand-orange text-base">Rp {subTotal.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Secure transaction badge */}
              <div className="flex items-center space-x-2 text-[10px] text-gray-400 bg-gray-50 p-3 rounded-xl border border-gray-100 justify-center">
                <span>🛡️</span>
                <span className="font-semibold uppercase tracking-wider">Database Secured &amp; Verified</span>
              </div>
            </div>

          </div>
        )}



      </div>
    </div>
  );
}

// ==========================================
// 3. ORDER HISTORY LOGS
// ==========================================
interface HistoryProps {
  orders: Order[];
}

export function OrderHistory({ orders }: HistoryProps) {
  const getStatusColor = (val: string) => {
    switch (val) {
      case 'Completed': return 'bg-green-105 text-green-700 border-green-200 bg-green-50';
      case 'Cancelled': return 'bg-red-50 text-red-650 border-red-200 bg-red-50';
      case 'Waiting Confirmation': return 'bg-amber-50 text-amber-700 border-amber-200 bg-amber-50';
      default: return 'bg-blue-50 text-blue-700 border-blue-200 bg-blue-50';
    }
  };

  return (
    <div className="bg-gray-50 py-12 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-black text-brand-dark tracking-tight mb-8">Riwayat Pemesanan Dimsum</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100 space-y-4">
            <p className="text-gray-400 text-xs">Belum ada riwayat pesanan.</p>
            <Link to="/menu" className="bg-brand-orange text-white text-xs font-bold py-2.5 px-5 rounded-lg inline-block">Mulai Belanja</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4"
              >
                {/* Upper info row */}
                <div className="flex flex-wrap justify-between items-center gap-3 border-b border-gray-50 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-bold">{new Date(ord.createdAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    <h3 className="font-black text-sm text-brand-dark tracking-tight">{ord.invoiceNumber}</h3>
                  </div>

                  <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full border ${getStatusColor(ord.status)}`}>
                    🛡️ {ord.status}
                  </span>
                </div>

                {/* Products breakdown */}
                <div className="space-y-3">
                  {ord.items.map((it, i) => (
                    <div key={i} className="flex justify-between items-center text-xs text-gray-500">
                      <span>• {it.name} [{it.variantName || 'Original'}] (x{it.quantity})</span>
                      <span className="font-bold text-gray-800">Rp {(it.price * it.quantity).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>

                {/* Extra pricing information & notes */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-gray-50 text-xs">
                  <span className="text-gray-450 truncate max-w-sm block">📝 Catatan: <em className="text-gray-600 font-medium">{ord.customerNotes}</em></span>
                  <div className="flex space-x-2 items-center">
                    <span className="text-gray-500 font-bold">Total Porsi Bayar:</span>
                    <strong className="text-brand-orange text-sm font-black">Rp {getOrderTotalPrice(ord).toLocaleString('id-ID')}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
