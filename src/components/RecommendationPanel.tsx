/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, ArrowRight, Heart, ShoppingCart } from 'lucide-react';
import { Product, CartItem } from '../types';
import OptimizedImage from './OptimizedImage';
import { SITE_IMAGES } from '../constants/siteImages';
import { getProductDisplayPrice, getOriginalPrice, isProductOnPromo, getDefaultVariantId } from '../utils/pricing';

interface RecommendationPanelProps {
  allProducts: Product[];
  cart: CartItem[];
  wishlist: string[];
  onAddToCart: (p: Product, variantId?: string) => void;
  onToggleWishlist: (id: string) => void;
  onProductClick: (id: string) => void;
}

export default function RecommendationPanel({
  allProducts,
  cart,
  wishlist,
  onAddToCart,
  onToggleWishlist,
  onProductClick
}: RecommendationPanelProps) {
  
  // Scoring algorithm:
  // 1. If user has items in cart, recommend items with similar categories.
  // 2. Otherwise/Additionally show top Bestsellers that aren't already in the cart.
  const getRecommendations = (): Product[] => {
    if (allProducts.length === 0) return [];
    
    const cartProductIds = new Set(cart.map(item => item.productId));
    const cartCategories = new Set(
      allProducts
        .filter(p => cartProductIds.has(p.id))
        .map(p => p.category)
    );

    // Filter out products already in cart
    const pool = allProducts.filter(p => !cartProductIds.has(p.id));

    // Score products
    const scored = pool.map(product => {
      let score = 0;
      if (cartCategories.has(product.category)) score += 5; // Category match
      if (product.bestsellerFlag) score += 3; // Bestsellers
      if (product.promoFlag) score += 2; // Promotions

      return { product, score };
    });

    // Sort by score descend
    scored.sort((a, b) => b.score - a.score);

    // Return top 3
    return scored.map(item => item.product).slice(0, 3);
  };

  const recommendations = getRecommendations();

  if (recommendations.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-orange-50 to-amber-50/30 rounded-2xl p-6 sm:p-8 border border-orange-100">
      <div className="flex items-center space-x-2.5 mb-6">
        <div className="bg-brand-orange text-white p-2 rounded-xl">
          <Sparkles size={18} />
        </div>
        <div>
          <h3 className="font-sans font-black text-base text-brand-dark tracking-tight">Rekomendasi Spesial Plizzy</h3>
          <p className="text-gray-500 text-xs">Menu pasangan terbaik berdasarkan seleramu hari ini</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {recommendations.map((prod) => {
          const isWishlisted = wishlist.includes(prod.id);
          const hasPromo = isProductOnPromo(prod);
          const displayPrice = getProductDisplayPrice(prod);
          const originalPrice = getOriginalPrice(prod);

          return (
            <div
              key={prod.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-orange-50 flex flex-col justify-between hover:shadow-md transition-all duration-300 relative group"
            >
              <button
                onClick={() => onToggleWishlist(prod.id)}
                className="absolute top-3 right-3 z-10 bg-white/90 text-gray-400 hover:text-red-500 p-2 rounded-full shadow-sm hover:scale-105 transition-all"
              >
                <Heart size={15} fill={isWishlisted ? '#FF6321' : 'none'} className={isWishlisted ? 'text-brand-orange' : ''} />
              </button>

              <div className="cursor-pointer" onClick={() => onProductClick(prod.id)}>
                <div className="h-36 rounded-lg overflow-hidden mb-3.5 relative bg-gray-100">
                  <OptimizedImage
                    src={prod.gallery[0] || SITE_IMAGES.fallback}
                    alt={prod.name}
                    width={300}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {prod.bestsellerFlag && (
                    <span className="absolute bottom-2 left-2 bg-brand-dark text-white text-[9px] font-extrabold tracking-wider uppercase px-2 py-1 rounded-md">
                      BEST SELLER 🔥
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-orange">
                    {prod.category}
                  </span>
                  <h4 className="font-extrabold text-xs text-brand-dark tracking-tight hover:text-brand-orange transition-colors truncate">
                    {prod.name}
                  </h4>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-sm font-black text-brand-orange">
                      Rp {displayPrice?.toLocaleString('id-ID')}
                    </span>
                    {hasPromo && (
                      <span className="text-[10px] text-gray-400 line-through">
                        Rp {originalPrice.toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                <button
                  onClick={() => onProductClick(prod.id)}
                  className="text-[10px] font-bold text-gray-500 hover:text-brand-orange flex items-center space-x-0.5"
                >
                  <span>Detail</span>
                  <ArrowRight size={11} />
                </button>
                <button
                  onClick={() => onAddToCart(prod, getDefaultVariantId(prod))}
                  className="bg-brand-orange hover:bg-brand-dark text-white text-[10px] font-bold py-1.5 px-3 rounded-lg transition-colors flex items-center space-x-1"
                >
                  <ShoppingCart size={11} />
                  <span>Tambah</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
