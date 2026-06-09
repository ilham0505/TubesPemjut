/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Heart, ShoppingBag, Plus, Minus, Star, MessageSquare } from 'lucide-react';
import { Product, CartItem, Category, ProductReview } from '../types';
import RecommendationPanel from '../components/RecommendationPanel';
import OptimizedImage from '../components/OptimizedImage';
import { SITE_IMAGES } from '../constants/siteImages';
import { getProductDisplayPrice, getOriginalPrice, isProductOnPromo, getDefaultVariantId } from '../utils/pricing';

// ==========================================
// 0. CATEGORIES INDEX
// ==========================================
interface CategoriesIndexProps {
  categories: Category[];
}

export function CategoriesIndex({ categories }: CategoriesIndexProps) {
  return (
    <div className="bg-gray-50 py-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <span className="text-brand-orange text-xs font-black uppercase tracking-wider">Album Kategori</span>
          <h1 className="text-3xl sm:text-4xl font-black text-brand-dark tracking-tight">Pilih Kategori Dimsum</h1>
          <p className="text-gray-400 text-xs sm:text-sm max-w-xl mx-auto">
            Jelajahi koleksi dimsum premium Plizzeat berdasarkan kategori favorit Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="group bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="h-40 overflow-hidden">
                <OptimizedImage
                  src={cat.image}
                  alt={cat.name}
                  width={400}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-1">
                <h3 className="font-black text-brand-dark text-sm">{cat.name}</h3>
                <p className="text-[11px] text-gray-400">Lihat semua menu {cat.name} →</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link to="/menu" className="text-brand-orange font-bold text-xs hover:underline">
            Atau lihat seluruh katalog menu →
          </Link>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 1. PRODUCT CATALOG
// ==========================================
interface CatalogProps {
  products: Product[];
  categories: Category[];
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (p: Product, variantId?: string) => void;
  onProductClick: (id: string) => void;
}

export function ProductCatalog({
  products,
  categories,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onProductClick
}: CatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const filteredProducts = products.filter((prod) => {
    const matchesCategory = selectedCategory === 'semua' || prod.category === selectedCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'lowest') return getProductDisplayPrice(a) - getProductDisplayPrice(b);
    if (sortBy === 'highest') return getProductDisplayPrice(b) - getProductDisplayPrice(a);
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return 0; // Default status quo
  });

  return (
    <div className="bg-gray-50 py-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner */}
        <div className="bg-brand-dark rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden mb-12 shadow">
          <div className="relative z-10 max-w-xl space-y-4">
            <span className="text-brand-orange text-xs font-black uppercase tracking-wider block">Menu Sajian Kami</span>
            <h1 className="text-3xl sm:text-5xl font-black font-sans tracking-tight">Katalog Dimsum Istimewa</h1>
            <p className="text-gray-300 text-xs sm:text-sm">Selamat datang di menu asli Plizzeat Bandung. Pilih dimsum kukus transparan garing atau gorengan renyah saus mentai.</p>
          </div>
          <div className="absolute right-0 bottom-0 top-0 opacity-15 hidden md:block w-1/2">
            <OptimizedImage src={SITE_IMAGES.catalogBanner} alt="Cooking Dimsum" width={600} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <div className="relative w-full md:max-w-md">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari Siomay Ayam, Hakau, Mentai..."
              className="w-full bg-gray-50 border border-gray-100 text-xs pl-11 pr-4 py-3 rounded-xl focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div className="flex w-full md:w-auto items-center gap-3">
            <SlidersHorizontal size={15} className="text-gray-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 md:flex-none bg-gray-50 border border-gray-100 text-xs p-3 rounded-xl focus:outline-none"
            >
              <option value="default">Urutan Standar</option>
              <option value="lowest">Harga Terendah</option>
              <option value="highest">Harga Tertinggi</option>
              <option value="name">Urut Abjad (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Category Rails */}
        <div className="flex gap-2.5 overflow-x-auto pb-4 scrollbar-none mb-8">
          <button
            onClick={() => setSelectedCategory('semua')}
            className={`text-xs font-bold px-5 py-3 rounded-xl border transition-colors shrink-0 cursor-pointer ${
              selectedCategory === 'semua'
                ? 'bg-brand-orange text-white border-brand-orange shadow-md shadow-orange-500/10'
                : 'bg-white text-gray-700 border-gray-100 hover:border-brand-orange hover:text-brand-orange'
            }`}
          >
            Semua Menu 🥟
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`text-xs font-bold px-5 py-3 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-brand-orange text-white border-brand-orange shadow-md shadow-orange-500/10'
                  : 'bg-white text-gray-700 border-gray-100 hover:border-brand-orange hover:text-brand-orange'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Cards Grid */}
        {sortedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100 max-w-sm mx-auto">
            <p className="text-gray-400 text-xs">Menu tidak ditemukan. Coba ketik kata kunci lainnya.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedProducts.map((prod) => {
              const isWishlisted = wishlist.includes(prod.id);
              const hasPromo = isProductOnPromo(prod);
              const displayPrice = getProductDisplayPrice(prod);
              const originalPrice = getOriginalPrice(prod);

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 relative group"
                >
                  <button
                    onClick={() => onToggleWishlist(prod.id)}
                    className="absolute top-3 right-3 z-10 bg-white/90 text-gray-400 hover:text-red-500 p-2.5 rounded-full shadow-sm"
                  >
                    <Heart size={16} fill={isWishlisted ? '#FF6321' : 'none'} className={isWishlisted ? 'text-brand-orange border-none' : ''} />
                  </button>

                  <div className="cursor-pointer" onClick={() => onProductClick(prod.id)}>
                    <div className="h-44 rounded-xl overflow-hidden mb-4 bg-gray-100">
                      <OptimizedImage
                        src={prod.gallery[0] || SITE_IMAGES.fallback}
                        alt={prod.name}
                        width={400}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-brand-orange uppercase font-extrabold tracking-wider">{prod.category}</span>
                      <h3 className="font-extrabold text-sm text-brand-dark tracking-tight leading-snug group-hover:text-brand-orange transition-colors duration-200">
                        {prod.name}
                      </h3>
                      <p className="text-gray-400 text-[11px] leading-relaxed line-clamp-2">{prod.description}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                    <div>
                      {hasPromo ? (
                        <div className="flex flex-col">
                          <span className="text-brand-orange font-black text-sm">Rp {displayPrice.toLocaleString('id-ID')}</span>
                          <span className="text-[10px] text-gray-400 line-through">Rp {originalPrice.toLocaleString('id-ID')}</span>
                        </div>
                      ) : (
                        <span className="text-brand-orange font-black text-sm">Rp {displayPrice.toLocaleString('id-ID')}</span>
                      )}
                    </div>

                    <button
                      onClick={() => onAddToCart(prod, getDefaultVariantId(prod))}
                      className="bg-brand-orange hover:bg-brand-dark text-white text-[11px] font-bold py-2 px-3.5 rounded-lg transition-colors flex items-center space-x-1"
                    >
                      <Plus size={12} />
                      <span>Keranjang</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}

// ==========================================
// 2. PRODUCT DETAIL PAGE
// ==========================================
interface DetailProps {
  products: Product[];
  wishlist: string[];
  reviews: ProductReview[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (p: Product, variantId?: string) => void;
  onProductClick: (id: string) => void;
  onAddReview: (productId: string, name: string, rating: number, comment: string) => Promise<{ ok: boolean; error?: string }>;
}

export function ProductDetail({
  products,
  wishlist,
  reviews,
  onToggleWishlist,
  onAddToCart,
  onProductClick,
  onAddReview
}: DetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const prod = products.find((p) => p.id === id);

  // States
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [qty, setQty] = useState(1);
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revName, setRevName] = useState('');
  const [revSubmitted, setRevSubmitted] = useState(false);
  const [revError, setRevError] = useState('');

  useEffect(() => {
    if (prod) {
      setSelectedImage(prod.gallery[0]);
      if (prod.variants && prod.variants.length > 0) {
        setSelectedVariant(prod.variants[0]);
      } else {
        setSelectedVariant(null);
      }
      setQty(1);
      setRevSubmitted(false);
      setRevComment('');
    }
  }, [prod, id]);

  if (!prod) {
    return (
      <div className="py-24 text-center">
        <p className="text-gray-400 text-xs">Dimsum tidak terdaftar di sistem.</p>
        <Link to="/menu" className="text-brand-orange font-bold text-xs hover:underline mt-4 block">Kembali Ke Menu</Link>
      </div>
    );
  }

  // Calculate prices depending on selected Variant
  const variantBasePrice = selectedVariant ? selectedVariant.price : undefined;
  const hasPromo = isProductOnPromo(prod);
  const originalPrice = getOriginalPrice(prod, variantBasePrice);
  const displayPrice = getProductDisplayPrice(prod, variantBasePrice);
  const displayStock = selectedVariant ? selectedVariant.stock : prod.stock;

  const handleAddToCartWithVariant = () => {
    // We add to cart 'qty' times
    for (let i = 0; i < qty; i++) {
      onAddToCart(prod, selectedVariant?.id);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName || !revComment) return;
    setRevError('');
    const result = await onAddReview(prod.id, revName, revRating, revComment);
    if (result.ok) {
      setRevSubmitted(true);
      setRevComment('');
    } else {
      setRevError(result.error || 'Gagal mengirim ulasan.');
    }
  };

  const isWishlisted = wishlist.includes(prod.id);
  const productReviews = reviews.filter((r) => r.productId === prod.id);

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <div className="text-xs text-gray-400 flex items-center space-x-1 mb-8">
          <Link to="/" className="hover:text-brand-orange">Home</Link>
          <span>/</span>
          <Link to="/menu" className="hover:text-brand-orange">Menu</Link>
          <span>/</span>
          <span className="text-gray-500 font-semibold">{prod.name}</span>
        </div>

        {/* Product specs panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm mb-12">
          {/* Images Gallery */}
          <div className="space-y-4">
            <div className="h-96 rounded-2xl overflow-hidden bg-gray-100">
              <OptimizedImage src={selectedImage || prod.gallery[0]} alt={prod.name} width={600} priority className="w-full h-full object-cover" />
            </div>
            {prod.gallery.length > 1 && (
              <div className="flex space-x-3">
                {prod.gallery.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`w-20 h-20 rounded-xl overflow-hidden bg-gray-100 border-2 transition-all ${
                      selectedImage === img ? 'border-brand-orange ring-2 ring-orange-100' : 'border-transparent'
                    }`}
                  >
                    <OptimizedImage src={img} alt="Dimsum gallery thumb" width={80} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details specs */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-orange-50 px-3 py-1 rounded-full">
                  🥟 {prod.category}
                </span>

                <button
                  onClick={() => onToggleWishlist(prod.id)}
                  className="bg-gray-50 hover:bg-orange-50/50 p-2.5 rounded-full border border-gray-100 text-gray-400 hover:text-red-500"
                >
                  <Heart size={18} fill={isWishlisted ? '#FF6321' : 'none'} className={isWishlisted ? 'text-brand-orange' : ''} />
                </button>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-brand-dark tracking-tight mt-3">
                {prod.name}
              </h1>

              {/* Pricing section with variants update */}
              <div className="flex items-baseline space-x-3 mt-4">
                <span className="text-brand-orange text-2xl font-black">
                  Rp {displayPrice?.toLocaleString('id-ID')}
                </span>
                {hasPromo && (
                  <span className="text-sm text-gray-400 line-through">
                    Rp {originalPrice.toLocaleString('id-ID')}
                  </span>
                )}
              </div>

              <p className="text-gray-500 text-xs sm:text-sm mt-4 leading-relaxed">
                {prod.description}
              </p>

              {/* VARIANTS SELECTOR */}
              {prod.variants && prod.variants.length > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-50">
                  <h4 className="text-xs font-bold text-gray-700 uppercase mb-3">Pilih Varian Dimsum:</h4>
                  <div className="flex flex-wrap gap-2.5">
                    {prod.variants.map((variant) => {
                      const isActive = selectedVariant?.id === variant.id;
                      return (
                        <button
                          key={variant.id}
                          onClick={() => {
                            setSelectedVariant(variant);
                            setQty(1); // reset quantity to prevent stock overflow
                          }}
                          className={`text-xs font-bold px-4 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-brand-orange text-white border-brand-orange shadow-md'
                              : 'bg-white text-gray-700 border-gray-100 hover:border-brand-orange'
                          }`}
                        >
                          {variant.name} (Rp {variant.price.toLocaleString('id-ID')})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stocks validation */}
              <div className="mt-5 text-xs font-bold text-gray-500">
                <span>Ketersediaan Stok: </span>
                <span className={displayStock > 5 ? 'text-green-600' : 'text-red-500'}>
                  {displayStock > 0 ? `${displayStock} Porsi Ready` : 'Habis Terjual 🔒'}
                </span>
              </div>
            </div>

            {/* Quantity select & Checkout basket builder */}
            {displayStock > 0 ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 border-t border-gray-50">
                <div className="flex items-center justify-between border border-gray-100 rounded-xl px-4 py-3 bg-gray-50 shrink-0 w-full sm:w-auto">
                  <span className="text-xs font-bold text-gray-500 uppercase mr-3 hidden sm:inline">Porsi</span>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setQty(Math.max(1, qty - 1))}
                      className="text-gray-500 hover:text-brand-orange p-1"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="text-sm font-black text-brand-dark w-4 text-center">{qty}</span>
                    <button
                      onClick={() => setQty(Math.min(displayStock, qty + 1))}
                      className="text-gray-500 hover:text-brand-orange p-1"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCartWithVariant}
                  className="flex-1 bg-brand-orange hover:bg-brand-dark text-white font-black text-xs py-4 px-6 rounded-xl transition-all duration-300 shadow-md shadow-orange-500/10 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <ShoppingBag size={15} />
                  <span>Tambah Ke Keranjang Belanja</span>
                </button>
              </div>
            ) : (
              <div className="bg-red-50 text-red-500 text-xs p-4 rounded-xl border border-red-100 font-semibold text-center">
                Maaf, slot batch produksi varian dimsum segar ini sedang kosong. CS kami mengolah porsi segar baru segera!
              </div>
            )}

          </div>
        </div>

        {/* Dynamic score recommendations panel */}
        <div className="my-12">
          <RecommendationPanel
            allProducts={products}
            cart={[]}
            wishlist={wishlist}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            onProductClick={onProductClick}
          />
        </div>

        {/* Reviews tab section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm mt-12">
          {/* List existing reviews */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-lg font-black text-brand-dark flex items-center space-x-2 pb-4 border-b border-gray-50">
              <Star className="text-amber-400 fill-amber-400" size={20} />
              <span>Ulasan Pembeli ({productReviews.length})</span>
            </h3>

            {productReviews.length === 0 ? (
              <p className="text-gray-400 text-xs">Belum ada ulasan untuk dimsum lezat ini. Jadilah yang pertama memberikan ulasan!</p>
            ) : (
              <div className="space-y-4">
                {productReviews.map((rev) => (
                  <div key={rev.id} className="border-b border-gray-50 pb-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-extrabold text-xs text-brand-dark">{rev.customerName}</h4>
                      <span className="text-[10px] text-gray-400">{new Date(rev.createdAt).toLocaleDateString('id-ID')}</span>
                    </div>
                    <div className="flex text-amber-400 space-x-0.5 my-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={11} className="fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-gray-500 text-xs italic">&quot;{rev.comment}&quot;</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add direct review form */}
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-5 h-fit">
            <h4 className="text-sm font-black text-brand-dark">Tulis Ulasan Kuliner</h4>
            
            {revSubmitted ? (
              <div className="bg-green-100/50 text-green-700 text-xs p-4 rounded-xl font-bold border border-green-200">
                Ulasan berhasil ditambahkan! Matur nuhun telah mendukung Plizzeat Bandung. 🙏
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {revError && (
                  <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl border border-red-200 font-semibold">
                    {revError}
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Nama Panggilan</label>
                  <input
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-brand-orange"
                    placeholder="Contoh: Rifky Z."
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Rating Bintang</label>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(parseInt(e.target.value))}
                    className="w-full bg-white border border-gray-200 text-xs p-2.5 rounded-xl focus:outline-none"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5 - Luar Biasa Lezat)</option>
                    <option value={4}>⭐⭐⭐⭐ (4 - Sangat Enak)</option>
                    <option value={3}>⭐⭐⭐ (3 - Standar Cukup)</option>
                    <option value={2}>⭐⭐ (2 - Kurang Kenyal)</option>
                    <option value={1}>⭐ (1 - Dingin/Kurang Asin)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Komentar/Saran</label>
                  <textarea
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    className="w-full bg-white border border-gray-200 text-xs p-3 rounded-xl focus:outline-none focus:border-brand-orange"
                    placeholder="Isi ulasan rasa gurih dimsum..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-orange hover:bg-brand-dark text-white font-bold text-[11px] py-3 rounded-xl transition-all"
                >
                  Kirim Ulasan
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// ==========================================
// 3. SPECIAL CATEGORY FILTER PAGE
// ==========================================
interface CategoryPageProps {
  products: Product[];
  categories: Category[];
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (p: Product, variantId?: string) => void;
  onProductClick: (id: string) => void;
}

export function CategoryPage({
  products,
  categories,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onProductClick
}: CategoryPageProps) {
  const { slug } = useParams<{ slug: string }>();
  
  // Find current active category
  const activeCat = categories.find((c) => c.slug === slug);
  const filteredProducts = products.filter((p) => p.category === slug);

  return (
    <div className="bg-gray-50 py-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Category Header */}
        <div className="bg-brand-dark rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden mb-12 shadow flex flex-col md:flex-row items-center justify-between">
          <div className="relative z-10 max-w-xl space-y-4 text-center md:text-left">
            <span className="text-brand-orange text-xs font-black uppercase tracking-wider block">Kilas Kategori</span>
            <h1 className="text-3xl sm:text-5xl font-black font-sans tracking-tight">Kategori: {activeCat?.name || slug}</h1>
            <p className="text-gray-300 text-xs sm:text-sm">Menampilkan ragam camilan premium terlezat se-Bandung dalam kategori ini.</p>
            <Link to="/categories" className="text-brand-orange hover:underline text-xs font-bold block mt-3">← Kembali ke Daftar Kategori</Link>
          </div>
          {activeCat?.image && (
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-brand-orange/40 mt-6 md:mt-0 shadow-lg">
              <OptimizedImage src={activeCat.image} alt={activeCat.name} width={160} className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Category Products Map */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100 max-w-sm mx-auto">
            <p className="text-gray-400 text-xs">Ups, belum ada produk ditambahkan dalam kategori ini.</p>
            <Link to="/menu" className="bg-brand-orange hover:bg-brand-dark text-white font-bold text-xs py-2.5 px-5 rounded-xl transition-all mt-4 inline-block">Mampir Ke Menu Katalog</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((prod) => {
              const isWishlisted = wishlist.includes(prod.id);
              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 relative group"
                >
                  <button
                    onClick={() => onToggleWishlist(prod.id)}
                    className="absolute top-3 right-3 z-10 bg-white/90 text-gray-400 hover:text-red-500 p-2.5 rounded-full shadow-sm shadow-orange-500/5"
                  >
                    <Heart size={16} fill={isWishlisted ? '#FF6321' : 'none'} className={isWishlisted ? 'text-brand-orange border-none' : ''} />
                  </button>

                  <div className="cursor-pointer" onClick={() => onProductClick(prod.id)}>
                    <div className="h-44 rounded-xl overflow-hidden mb-4 bg-gray-100">
                      <OptimizedImage src={prod.gallery[0]} alt={prod.name} width={400} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-brand-orange uppercase font-extrabold tracking-wider">{prod.category}</span>
                      <h3 className="font-extrabold text-sm text-brand-dark tracking-tight leading-snug group-hover:text-brand-orange transition-colors">
                        {prod.name}
                      </h3>
                      <p className="text-gray-400 text-[11px] leading-relaxed line-clamp-2">{prod.description}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-brand-orange font-black text-sm">Rp {getProductDisplayPrice(prod).toLocaleString('id-ID')}</span>
                    <button
                      onClick={() => onAddToCart(prod, getDefaultVariantId(prod))}
                      className="bg-brand-orange hover:bg-brand-dark text-white text-[11px] font-bold py-2 px-3.5 rounded-lg transition-colors"
                    >
                      + Keranjang
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
