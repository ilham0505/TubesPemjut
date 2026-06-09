/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, Flame, Award, Heart, ShoppingBag, Clock, MapPin, Star, Sparkles, TrendingUp, Users } from 'lucide-react';
import { Product, Category } from '../types';
import OptimizedImage from '../components/OptimizedImage';
import { SITE_IMAGES } from '../constants/siteImages';
import { getDefaultVariantId, getProductDisplayPrice } from '../utils/pricing';

interface HomepageViewProps {
  products: Product[];
  categories: Category[];
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (p: Product, variantId?: string) => void;
  onProductClick: (id: string) => void;
}

export default function HomepageView({
  products,
  categories,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onProductClick
}: HomepageViewProps) {
  
  const bestsellerProducts = products.filter(p => p.bestsellerFlag);
  const featuredProducts = products.slice(0, 4);

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      <section className="relative bg-brand-dark text-white min-h-[85vh] flex items-center overflow-hidden">
        {/* Vector radial elements and premium dimsum image backdrops */}
        <div className="absolute inset-0 opacity-20">
          <OptimizedImage
            src={SITE_IMAGES.hero}
            alt="Plizzeat Dimsum"
            width={800}
            priority
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-dark via-brand-dark/80 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 sm:space-y-8 text-left max-w-xl">
            <div className="inline-flex items-center space-x-2 bg-slate-800/80 border border-slate-700 rounded-full py-1.5 px-4 text-xs font-black uppercase text-brand-orange">
              <Flame size={14} className="animate-pulse" />
              <span>DINE-IN READY & FROZEN STOCK AVAILABLE</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-sans font-black tracking-tight leading-tight">
              Dimsum Asli Bandung <br />
              <span className="text-brand-orange">Isi Daging Melimpah!</span>
            </h1>

            <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
              Mulai dari Siomay Ayam hangat, Hakau Udang Crystal transparan, hingga Platter Mentai Party yang gurih melimpah. Diolah segar harian murni tanpa bahan pengawet di Jl. Babakan Irigasi.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link
                to="/menu"
                className="w-full sm:w-auto text-center bg-brand-orange hover:bg-white hover:text-brand-orange text-white font-black text-xs py-4 px-10 rounded-xl transition-all duration-300 shadow-lg shadow-orange-500/10 cursor-pointer"
              >
                Pilihan Menu Cepat
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto text-center bg-slate-800/80 hover:bg-slate-700 text-white font-bold text-xs py-4 px-8 rounded-xl border border-gray-700 transition-all duration-300"
              >
                Hubungi WhatsApp Kami
              </Link>
            </div>
          </div>

          {/* Featured showcase plate */}
          <div className="relative hidden lg:block h-96 w-full max-w-md mx-auto">
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-orange/20 to-amber-500/20 rounded-full blur-3xl"></div>
            <OptimizedImage
              src={SITE_IMAGES.showcase}
              alt="Floating Dimsum Showcase"
              width={500}
              className="w-full h-full object-cover rounded-3xl shadow-2xl relative z-10 border border-slate-800"
            />
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES GRID */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-brand-orange text-xs font-black uppercase tracking-widest block mb-2">Album Klasifikasi Menu</span>
          <h2 className="text-3xl font-black text-brand-dark tracking-tight">Kategori Terpopuler</h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-3">Silakan jelajahi varian kreasi dimsum kami sesuai selera lidah Anda hari ini.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="bg-gray-50 hover:bg-orange-50/40 rounded-2xl p-5 border border-transparent hover:border-brand-orange/20 text-center transition-all duration-300 shadow-sm flex flex-col items-center space-y-4 group"
            >
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-transparent group-hover:border-brand-orange transition-all">
                <OptimizedImage src={cat.image} alt={cat.name} width={160} className="w-full h-full object-cover" />
              </div>
              <h4 className="font-extrabold text-xs text-brand-dark tracking-tight group-hover:text-brand-orange transition-colors">
                {cat.name}
              </h4>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. BRAND STORY (LITERAL BANDUNG STORY) */}
      <section className="py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="h-96 rounded-3xl overflow-hidden relative shadow border border-gray-150">
            <OptimizedImage
              src={SITE_IMAGES.brandStory}
              alt="Dapur Bandung Plizzeat"
              width={600}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/40 to-transparent"></div>
          </div>

          <div className="space-y-6 max-w-xl text-left">
            <span className="text-brand-orange text-xs font-black uppercase tracking-widest block leading-none">Cita Rasa Babakan Irigasi</span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black text-brand-dark tracking-tight">
              Dimsum Buatan Tangan Tanpa Kompromi
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
              Didirikan di Jl. Babakan Irigasi No.280, Bandung, Plizzeat menyajikan kemewahan rasa dimsum premium dengan harga kaki lima yang jujur. Kami tidak menggunakan gajih babi (lard), alkohol kencang, nori murahan, maupun bahan pengencer tepung babi yang beredar luas di pasaran.
            </p>
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
              Murni 100% daging giling kaya protein alami dengan bumbu segar warisan kelurga. Rasakan isian padat berpadu garingnya cincangan kulit udang kupas pada setiap suapan hakau kami.
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="bg-brand-dark hover:bg-brand-orange text-white font-extrabold text-xs py-3 px-6 rounded-xl transition-colors inline-block"
              >
                Pelajari Filosofi Dapur Kami
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BEST SELLER PRODUCTS CAROUSEL */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-16 gap-4">
          <div>
            <span className="text-brand-orange text-xs font-black uppercase tracking-widest block mb-2">Favorit Wargi Kuliner</span>
            <h2 className="text-3xl font-black text-brand-dark tracking-tight font-sans">Varian Best Seller 🔥</h2>
          </div>
          <Link to="/menu" className="text-xs text-brand-orange font-bold hover:underline">Lihat Semua Menu Katalog →</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {bestsellerProducts.slice(0, 3).map((prod) => {
            const isWishlisted = wishlist.includes(prod.id);
            return (
              <div
                key={prod.id}
                className="bg-white rounded-2xl p-4 border border-gray-150 shadow-sm flex flex-col justify-between hover:shadow-md transition-all relative group"
              >
                <button
                  onClick={() => onToggleWishlist(prod.id)}
                  className="absolute top-3 right-3 z-10 bg-white/90 text-gray-400 hover:text-red-500 p-2 rounded-full shadow-sm"
                >
                  <Heart size={15} fill={isWishlisted ? '#FF6321' : 'none'} className={isWishlisted ? 'text-brand-orange' : ''} />
                </button>

                <div className="cursor-pointer" onClick={() => onProductClick(prod.id)}>
                  <div className="h-44 rounded-xl overflow-hidden mb-4 bg-gray-100">
                    <OptimizedImage src={prod.gallery[0]} alt={prod.name} width={400} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <span className="text-[9px] text-brand-orange uppercase font-bold tracking-widest">{prod.category}</span>
                  <h4 className="font-extrabold text-sm text-brand-dark group-hover:text-brand-orange transition-colors duration-200 mt-1">{prod.name}</h4>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed line-clamp-2">{prod.description}</p>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-50 flex justify-between items-center">
                  <span className="text-brand-orange font-black text-sm">Rp {getProductDisplayPrice(prod).toLocaleString('id-ID')}</span>
                  <button
                    onClick={() => onAddToCart(prod, getDefaultVariantId(prod))}
                    className="bg-brand-dark hover:bg-brand-orange text-white text-[10px] font-bold py-2 px-3.5 rounded-lg transition-colors"
                  >
                    + Keranjang
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. WHY CHOOSE US & BUSINESS STATISTICS */}
      <section className="py-20 bg-brand-dark text-white rounded-3xl mx-4 sm:mx-8 px-6 sm:px-12 relative overflow-hidden my-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10 items-center">
          <div className="space-y-6">
            <span className="text-brand-orange text-xs font-black uppercase tracking-widest block mb-2">Unggul & Berkelas</span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black tracking-tight leading-snug">
              Mengapa Penikmat Kuliner Bandung Memilih Plizzeat?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 text-xs">
              {[
                { title: 'Fresh Homemade Every Day', desc: 'Diproduksi segar setiap pagi langsung diracik tanpa sisa simpanan freezer lama.' },
                { title: '100% Halal Alami', desc: 'Bahan-bahan halal bersertifikasi premium dari penjual terpercaya.' },
                { title: 'Daging Padat Kulit Lembut', desc: 'Rasio adonan giling murni mengutamakan kepuasan kunyahan daging gurih.' },
                { title: 'Konfirmasi Kilat WhatsApp', desc: 'Pembeli dipandu CS ramah, pengiriman GoSend/Grab instan aman.' }
              ].map((adv, i) => (
                <div key={i} className="space-y-1 bg-slate-800/50 p-4 rounded-xl border border-slate-700/55">
                  <h4 className="font-bold text-brand-orange">{adv.title}</h4>
                  <p className="text-gray-400 leading-relaxed font-semibold">{adv.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Core metrics counts and operational hours details */}
          <div className="space-y-8 max-w-sm lg:ml-auto">
            <div className="inline-block bg-brand-orange text-white p-4 rounded-3xl space-y-1">
              <h4 className="font-extrabold text-sm uppercase tracking-wider">Operational Hours:</h4>
              <p className="text-sm font-black">Setiap Hari: 15:30 WIB - 21:00 WIB</p>
              <div className="h-px bg-white/20 my-2"></div>
              <p className="text-[10px] text-orange-100 italic leading-snug font-medium">Buka khusus sore hari menjelang makan malam. Disarankan pesan lewat web duluan!</p>
            </div>

            <div className="grid grid-cols-2 gap-6 text-center lg:text-left">
              {[
                { count: '10k+', label: 'Porsi Terjual Bulanan' },
                { count: '4.9★', label: 'Rating Ulasan Pelanggan' }
              ].map((stat, i) => (
                <div key={i} className="space-y-1">
                  <h3 className="text-2xl sm:text-3.5xl font-black text-brand-orange">{stat.count}</h3>
                  <p className="text-xs text-gray-400 font-bold leading-none">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. INSTAGRAM PREVIEW */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-brand-orange text-xs font-black uppercase tracking-widest block mb-2">Ikuti Portofolio Instagram</span>
          <h2 className="text-3xl font-black text-brand-dark tracking-tight">Keseruan di @plizzeat 📸</h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-3">Mari jalin keakraban, tag momen dine-in dimsum hangat mu di Instagram kami untuk memperoleh merchandise menarik.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {SITE_IMAGES.instagram.map((url, i) => (
            <a
              key={i}
              href="https://www.instagram.com/plizzeat"
              target="_blank"
              rel="noopener noreferrer"
              className="h-60 rounded-2xl overflow-hidden relative group block shadow-sm border border-gray-150"
            >
              <OptimizedImage src={url} alt="Instagram post thumbnail" width={300} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-brand-orange/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="bg-white text-brand-orange text-[10px] font-black uppercase tracking-wider py-2 px-4 rounded-xl shadow">
                  Lihat Instagram
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 7. LOCATION CORE */}
      <section className="py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left">
            <span className="text-brand-orange text-xs font-black uppercase tracking-widest block">Lokasi & Navigasi</span>
            <h2 className="text-3xl font-black text-brand-dark tracking-tight">Kunjungi Gerai Kami di Bandung</h2>
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
              Bertempat di sentra kuliner Babakan Bandung yang ramai. Sangat mudah dijangkau armada ojek online maupun kendaraan roda empat. Nikmati hidangan dimsum kami langsung mengepul hangat dari panci pengukusan.
            </p>
            <div className="p-5 bg-white rounded-2xl border border-gray-100 flex items-start space-x-3 text-xs text-gray-500">
              <MapPin size={22} className="text-brand-orange shrink-0 mt-0.5" />
              <div>
                <h4 className="font-extrabold text-brand-dark text-sm">Alamat Gerai Fisik:</h4>
                <p className="mt-1">Jl. Babakan Irigasi No.280 197 D, Babakan Tarogong, Bojongloa Kaler, Bandung, Jawa Barat 40232</p>
                <a
                  href="https://goo.gl/maps/plizzeat"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-orange font-bold mt-2.5 inline-block hover:underline"
                >
                  Buka Link Maps &rarr;
                </a>
              </div>
            </div>
          </div>

          <div className="h-80 bg-slate-200 rounded-3xl overflow-hidden relative shadow-inner border border-gray-200">
            {/* Visual Bandung Area Map Representation */}
            <div className="absolute inset-0 bg-slate-800/10 flex items-center justify-center">
              <div className="bg-white p-5 rounded-2xl shadow-xl max-w-sm text-center space-y-1">
                <ChefHat className="text-brand-orange mx-auto mb-1" size={24} />
                <p className="text-brand-dark font-black text-xs">PLIZZEAT DIMSUM BANDUNG</p>
                <p className="text-[10px] text-gray-400">Jl. Babakan Irigasi No.280</p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
