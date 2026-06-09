/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Phone, Clock, MapPin, ChefHat, ExternalLink } from 'lucide-react';

export default function Footer() {
  const categories = [
    { name: 'Mentai Dimsum', path: '/categories/mentai' },
    { name: 'Lava Dimsum', path: '/categories/lava' },
    { name: 'Mentai Mix Lava', path: '/categories/mix-lava' },
    { name: 'Original Dimsum', path: '/categories/original' },
    { name: 'Birthday Treat', path: '/categories/birthday' },
  ];

  const quickLinks = [
    { name: 'Menu Katalog', path: '/menu' },
    { name: 'Daftar Promo', path: '/promotions' },
    { name: 'Blog Kuliner', path: '/blog' },
    { name: 'Tentang Kami', path: '/about' },
    { name: 'Kontak Resto', path: '/contact' },
    { name: 'FAQ Bot', path: '/faq' },
  ];

  return (
    <footer className="bg-brand-dark text-white border-t-8 border-brand-orange">
      {/* Top Banner section */}
      <div className="bg-brand-orange text-white py-4 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center relative z-10">
          <span className="font-extrabold text-sm sm:text-base tracking-tight mb-2 sm:mb-0 block">
            🥟 LAPAR SORE ATAU MALAM HARI DI KOTA BANDUNG?
          </span>
          <a
            href="https://wa.me/6285703810695"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-brand-orange font-black text-xs px-5 py-2.5 rounded-full hover:bg-brand-dark hover:text-white transition-all shadow-md flex items-center space-x-1.5"
          >
            <Phone size={14} />
            <span>Pesan Instan via WhatsApp</span>
          </a>
        </div>
        <div className="absolute top-0 right-0 left-0 bottom-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1),transparent)] pointer-events-none"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          
          {/* Brand Info */}
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <div className="bg-brand-orange text-white p-2.5 rounded-xl flex items-center justify-center">
                <ChefHat size={22} />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight font-sans">
                  PLIZZ<span className="text-brand-orange">EAT</span>
                </span>
                <span className="text-[9px] uppercase font-bold tracking-widest text-gray-400 block mt-0.5 leading-none">
                  Dimsum Resto Bandung
                </span>
              </div>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed max-w-sm">
              Menghidangkan aneka dimsum premium buatan sendiri hangat-hangat gurih, diolah murni dari ayam dan udang segar berkualitas tanpa bahan pengawet sintetik. Kulit lembut, isi melimpah!
            </p>
            <div className="flex space-x-3">
              <a
                href="https://www.instagram.com/plizzeat"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-800 hover:bg-brand-orange p-3 rounded-full text-white transition-colors duration-200"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://wa.me/6285703810695"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-800 hover:bg-brand-orange p-3 rounded-full text-white transition-colors duration-200"
              >
                <Phone size={18} />
              </a>
            </div>
          </div>

          {/* Quick Page Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-brand-orange mb-6 border-l-4 border-brand-orange pl-3">
              Navigasi Resto
            </h4>
            <ul className="space-y-3.5 text-xs text-gray-400">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link to={link.path} className="hover:text-white transition-colors flex items-center space-x-1">
                    <span>•</span>
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Category Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-brand-orange mb-6 border-l-4 border-brand-orange pl-3">
              Kategori Dimsum
            </h4>
            <ul className="space-y-3.5 text-xs text-gray-400">
              {categories.map((cat) => (
                <li key={cat.name}>
                  <Link to={cat.path} className="hover:text-white transition-colors flex items-center space-x-1">
                    <span>🥟</span>
                    <span>{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Operational Hours & Location */}
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-brand-orange mb-4 border-l-4 border-brand-orange pl-3">
                Operasional
              </h4>
              <div className="flex items-start space-x-3 text-xs text-gray-400 mt-3">
                <Clock size={16} className="text-brand-orange shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-300">Setiap Hari</p>
                  <p>15:30 WIB s/d 21:00 WIB</p>
                  <p className="text-[10px] text-gray-500 italic mt-0.5">Sangat pas untuk camilan sore hari & malam</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-brand-orange mb-4 border-l-4 border-brand-orange pl-3">
                Lokasi Gerai
              </h4>
              <div className="flex items-start space-x-3 text-xs text-gray-400 mt-3">
                <MapPin size={16} className="text-brand-orange shrink-0 mt-0.5" />
                <div>
                  <p>Jl. Babakan Irigasi No.280 197 D,</p>
                  <p>Babakan Tarogong, Bojongloa Kaler,</p>
                  <p>Bandung, Jawa Barat, 40232</p>
                  <a
                    href="https://goo.gl/maps/plizzeat"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-xs text-brand-orange font-bold mt-2 hover:underline"
                  >
                    <span>Petunjuk Arah</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>

        <hr className="border-slate-800 my-12" />

        {/* Footer Bottom copyright and sitemap mapping info */}
        <div className="flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>© 2026 Plizzeat Dimsum Bandung. All Rights Reserved. Made for Food Lovers.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link to="/robots.txt" className="hover:text-white transition-colors">Robots.txt</Link>
            <Link to="/sitemap.xml" className="hover:text-white transition-colors">Sitemap</Link>
            <span className="text-gray-700">|</span>
            <span className="text-gray-500">Owner Kontak: 0857-0381-0695</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
