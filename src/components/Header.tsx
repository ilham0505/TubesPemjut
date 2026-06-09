/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Heart, User, Menu, X, ChefHat } from 'lucide-react';
import { CartItem, UserProfile } from '../types';

interface HeaderProps {
  cart: CartItem[];
  wishlist: string[];
  user: any;
  onLogout: () => void;
}

export default function Header({ cart, wishlist, user, onLogout }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const requireLogin = (message: string, path: string) => {
    if (user) {
      navigate(path);
    } else {
      navigate('/login', { state: { from: location, message } });
    }
  };

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: 'Kategori', path: '/categories' },
    { name: 'Promo', path: '/promotions' },
    { name: 'Blog', path: '/blog' },
    { name: 'Tentang Kami', path: '/about' },
    { name: 'Kontak', path: '/contact' },
    { name: 'FAQ', path: '/faq' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="bg-brand-orange text-white p-2.5 rounded-xl shadow-md flex items-center justify-center">
              <ChefHat size={24} className="animate-pulse" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-brand-dark font-sans leading-none block">
                PLIZZ<span className="text-brand-orange">EAT</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-gray-400 block mt-0.5">
                Dimsum Bandung
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1 bg-gray-50/70 p-1.5 rounded-full border border-gray-100/80">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-xs font-bold px-3.5 py-2 rounded-full transition-all duration-200 ${
                    isActive
                      ? 'bg-amber-50 text-brand-orange shadow-xs'
                      : 'text-gray-600 hover:text-brand-orange hover:bg-white'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className="hidden lg:flex items-center space-x-5">
            {/* Wishlist */}
            <button
              type="button"
              onClick={() => requireLogin('Silakan login terlebih dahulu untuk mengakses wishlist.', '/wishlist')}
              className="relative p-2 text-gray-600 hover:text-brand-orange transition-colors"
            >
              <Heart size={20} />
              {user && wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[9px] font-black rounded-full w-4.5 h-4.5 flex items-center justify-center border border-white animate-pulse">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              type="button"
              onClick={() => requireLogin('Silakan login sebagai pelanggan untuk mengakses keranjang belanja.', '/cart')}
              className="relative p-2 text-gray-600 hover:text-brand-orange transition-colors"
            >
              <ShoppingBag size={20} />
              {user && totalCartItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[9px] font-black rounded-full w-4.5 h-4.5 flex items-center justify-center border border-white">
                  {totalCartItems}
                </span>
              )}
            </button>

            {/* Profile / Actions */}
            {user ? (
              <div className="flex items-center space-x-2.5 bg-gray-50 py-1 px-2.5 rounded-full border border-gray-100 shadow-xs">
                <div className="w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center text-[11px] font-black shadow-sm uppercase shrink-0">
                  {user.name.substring(0, 2)}
                </div>
                <div className="text-left leading-none shrink-0 pr-1">
                  <span className="font-bold text-gray-800 text-xs block max-w-[80px] truncate mb-0.5">{user.name}</span>
                  {user.role === 'owner' ? (
                    <span className="inline-flex items-center text-[8.5px] bg-amber-50 text-amber-600 border border-amber-200/50 py-0.5 px-2 rounded-full font-extrabold uppercase tracking-widest leading-none">
                      Owner 👑
                    </span>
                  ) : user.role === 'admin' ? (
                    <span className="inline-flex items-center text-[8.5px] bg-blue-50 text-blue-600 border border-blue-200/50 py-0.5 px-2 rounded-full font-extrabold uppercase tracking-widest leading-none">
                      Admin ⚡
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[8.5px] bg-emerald-50 text-emerald-600 border border-emerald-200/50 py-0.5 px-2 rounded-full font-extrabold uppercase tracking-widest leading-none">
                      Customer 🟢
                    </span>
                  )}
                </div>
                <div className="h-4 w-px bg-gray-200"></div>
                <Link
                  to={user.role === 'owner' ? '/owner/dashboard' : user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                  className="text-[11px] font-extrabold text-gray-700 hover:text-brand-orange transition-colors px-1"
                >
                  Dasbor
                </Link>
                <button
                  onClick={onLogout}
                  className="text-[11px] font-extrabold text-red-500 hover:text-red-700 cursor-pointer bg-red-50 hover:bg-red-100/70 p-1.5 rounded-full transition-all"
                  title="Keluar Akun"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                {/* Guest Indicator */}
                <div className="inline-flex items-center space-x-1.5 bg-gray-50 border border-gray-150 py-1.5 px-3 rounded-full text-gray-500 font-extrabold text-[9px] uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-pulse"></span>
                  <span>Tamu</span>
                </div>
                <Link
                  id="header-login-btn"
                  to="/login"
                  className="flex items-center space-x-1.5 bg-brand-dark hover:bg-brand-orange text-white font-extrabold text-xs py-2.5 px-4.5 rounded-full transition-all duration-300 shadow-xs"
                >
                  <User size={13} />
                  <span>Masuk Resto</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="flex items-center space-x-4 lg:hidden">
            <button
              type="button"
              onClick={() => requireLogin('Silakan login sebagai pelanggan untuk mengakses keranjang belanja.', '/cart')}
              className="relative p-2 text-gray-600"
            >
              <ShoppingBag size={22} />
              {user && totalCartItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-orange text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                  {totalCartItems}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-700 hover:text-brand-orange focus:outline-none animate-fade-in"
            >
              {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 py-5 px-6 space-y-4.5 shadow-inner">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-extrabold text-gray-700 hover:text-brand-orange transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <div className="h-px bg-gray-100 my-2"></div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                requireLogin('Silakan login terlebih dahulu untuk mengakses wishlist.', '/wishlist');
              }}
              className="text-sm font-extrabold text-gray-700 hover:text-brand-orange flex items-center space-x-2 w-full text-left"
            >
              <Heart size={16} />
              <span>Wishlist{user ? ` (${wishlist.length})` : ''}</span>
            </button>
          </nav>
          
          <div className="pt-2">
            {user ? (
              <div className="space-y-3.5 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-brand-orange text-white flex items-center justify-center text-sm font-black shadow-sm uppercase">
                    {user.name.substring(0, 2)}
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-gray-800">{user.name}</h4>
                    <span className="inline-flex items-center text-[10px] bg-brand-orange/10 text-brand-orange py-0.5 px-2 rounded-full font-bold uppercase tracking-wider mt-0.5">
                      {user.role} Status 🟢
                    </span>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <Link
                    to={user.role === 'owner' ? '/owner/dashboard' : user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center bg-brand-orange hover:bg-brand-dark hover:text-white text-white text-xs font-extrabold py-3 rounded-xl transition-all"
                  >
                    Masuk Dasbor
                  </Link>
                  <button
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 bg-red-50 text-red-600 text-xs font-extrabold py-3 rounded-xl hover:bg-red-100 transition-all"
                  >
                    Keluar Akun
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <span className="text-[10px] text-gray-500 font-extrabold uppercase tracking-wide">Status Sesi Saat Ini</span>
                  <span className="inline-flex items-center text-[9px] bg-gray-200/60 text-gray-600 py-0.5 px-2 rounded-full font-bold uppercase tracking-widest">
                    Belum Login
                  </span>
                </div>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center bg-brand-dark hover:bg-brand-orange text-white text-xs font-extrabold py-3.5 px-4 rounded-xl transition-all shadow-md"
                >
                  Masuk Akun / Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
