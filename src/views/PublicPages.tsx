/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, ShieldCheck, Award, ThumbsUp, ChevronDown, ChevronUp, User, Lock, ArrowRight, Heart, Trash2, ShoppingCart } from 'lucide-react';
import { Product, CartItem } from '../types';
import OptimizedImage from '../components/OptimizedImage';
import { SITE_IMAGES } from '../constants/siteImages';
import { getProductDisplayPrice, getOriginalPrice, getDefaultVariantId } from '../utils/pricing';

// ==========================================
// 1. LANDING PAGE
// ==========================================
export function LandingPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Immersive Landing Hero */}
      <section className="relative h-[80vh] flex items-center justify-center bg-brand-dark text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <OptimizedImage
            src={SITE_IMAGES.hero}
            alt="Dimsum Plizzeat"
            width={800}
            priority
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent"></div>
        </div>

        <div className="relative z-10 text-center max-w-3xl px-4 space-y-6">
          <span className="bg-brand-orange text-white text-[11px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-md">
            🥟 Authentic Dimsum Bandung
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-white font-sans tracking-tight leading-tight">
            Sensasi Gurih Meleleh di Setiap Gigitan!
          </h1>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
            Dibuat dari 100% daging ayam & udang segar pilihan alami, dibungkus kulit tipis premium yang super lembut. Hangat, higienis, halal!
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
            <Link
              to="/menu"
              className="w-full sm:w-auto bg-brand-orange hover:bg-white hover:text-brand-orange text-white font-extrabold py-4 px-10 rounded-full transition-all duration-300 shadow-xl"
            >
              Cek Menu Katalog
            </Link>
            <Link
              to="/about"
              className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 px-8 rounded-full border border-gray-700 transition-all duration-300"
            >
              Pelajari Kisah Kami
            </Link>
          </div>
        </div>
      </section>

      {/* Feature highlight */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-gray-50/50 rounded-3xl my-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-black text-brand-dark tracking-tight">Kualifikasi Premium Plizzeat</h2>
          <p className="text-gray-500 text-sm mt-3">Komitmen kami menyajikan rasa dimsum otentik terbaik untuk wargi Bandung.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: <Award size={28} className="text-brand-orange" />, title: 'Bahan Segar Berkualitas', desc: 'Hanya menggunakan daging dada ayam segar & udang utuh kupas tanpa gajih tambahan untuk isi melimpah.' },
            { icon: <ShieldCheck size={28} className="text-brand-orange" />, title: 'Higenis & 100% Halal', desc: 'Seluruh tahap pengukusan, penggorengan, dan pengemasan diolah mengutamakan protokol kebersihan sanitasi ketat.' },
            { icon: <ThumbsUp size={28} className="text-brand-orange" />, title: 'Tanpa Pengawet Sintetis', desc: 'Aman dikonsumsi anak-anak dan keluarga tercinta karena bebas dari bahan pengawet kimiawi berbahaya.' }
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-orange-50 rounded-xl">{item.icon}</div>
              <h3 className="font-extrabold text-lg text-brand-dark font-sans">{item.title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ==========================================
// 2. ABOUT US
// ==========================================
export function AboutUs() {
  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <span className="text-brand-orange text-xs font-black uppercase tracking-wider block text-center mb-2">Kisah Dapur Otentik</span>
        <h1 className="text-3xl sm:text-5xl font-black text-brand-dark tracking-tight text-center mb-12">
          Tentang Plizzeat Bandung
        </h1>
        
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-100 space-y-8">
          <OptimizedImage
            src={SITE_IMAGES.kitchen}
            alt="Plizzeat Kitchen"
            width={700}
            className="w-full h-80 object-cover rounded-2xl shadow-inner"
          />

          <div className="prose max-w-none text-gray-600 text-sm leading-relaxed space-y-6">
            <p>
              Berawal dari kecintaan keluarga kami terhadap kuliner khas dimsum hangat, <strong>Plizzeat</strong> resmi didirikan di kawasan kuliner Babakan Tarogong, Bojongloa Kaler, Bandung. Kami berfokus menyajikan kudapan dimsum premium buatan tangan (artisan homemade) yang mengutamakan cita rasa daging asli.
            </p>
            <p>
              Nama <em>Plizzeat</em> terlahir dari ungkapan hangat &quot;Please Eat&quot;, mengajak seluruh pelanggan untuk berkumpul, beristirahat sejenak, dan menikmati kudapan sehat bernutrisi tinggi. Daging ayam segar dan udang diproses secara langsung setiap pagi untuk dipasarkan pada pukul 15:30 WIB tepat.
            </p>

            <blockquote className="border-l-4 border-brand-orange pl-4 text-brand-dark italic font-medium my-6">
              &quot;Kami tidak menjual tepung beraroma ayam, kami menyajikan daging ayam padat berbalut kulit tipis nan gurih.&quot; <br />
              <span className="text-xs text-brand-orange font-bold font-sans block mt-1">— Owner Plizzeat</span>
            </blockquote>

            <h3 className="text-brand-dark font-sans font-black text-lg">Keunggulan Gerai Babakan Irigasi:</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Penyajian hangat langsung dari panci kukusan (dine-in ready).</li>
              <li>Tersedia paket <strong>Frozen Dimsum</strong> awet alami untuk stok kulkas hingga 3 bulan.</li>
              <li>Saus rahasia asam manis pedas gurih racikan ibu pemilik resto.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. CONTACT US
// ==========================================
export function ContactUs() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-brand-orange text-xs font-black uppercase tracking-wider">Silakan Mampir</span>
          <h1 className="text-3xl sm:text-5xl font-black text-brand-dark tracking-tight mt-1.5">Hubungi Plizzeat</h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-3">Kami selalu siap melayani pesanan pesta, event, gosend, maupun dine-in hangat.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Information & Maps */}
          <div className="space-y-8 bg-gray-50 p-8 sm:p-10 rounded-3xl border border-gray-100">
            <h2 className="text-2xl font-black text-brand-dark tracking-tight">Info Kontak Gerai</h2>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-orange-50 text-brand-orange rounded-xl shrink-0">
                  <MapPin size={22} />
                </div>
                <div className="text-sm">
                  <h4 className="font-extrabold text-brand-dark">Alamat Lengkap</h4>
                  <p className="text-gray-600 mt-1">Jl. Babakan Irigasi No.280 197 D, Babakan Tarogong, Bojongloa Kaler, Bandung, Jawa Barat 40232</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="p-3 bg-orange-50 text-brand-orange rounded-xl shrink-0">
                  <Clock size={22} />
                </div>
                <div className="text-sm">
                  <h4 className="font-extrabold text-brand-dark">Jam Operasional</h4>
                  <p className="text-gray-600 mt-1">Setiap Hari: 15:30 WIB - 21:00 WIB</p>
                  <p className="text-gray-400 text-xs italic mt-0.5">Sangat disarankan pesan sore hari agar tidak kehabisan varian utama.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="p-3 bg-orange-50 text-brand-orange rounded-xl shrink-0">
                  <Phone size={22} />
                </div>
                <div className="text-sm">
                  <h4 className="font-extrabold text-brand-dark">Nomor WhatsApp</h4>
                  <p className="text-gray-600 mt-1">0857-0381-0695</p>
                  <a
                    href="https://wa.me/6285703810695"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-brand-orange hover:bg-brand-dark text-white font-extrabold text-xs py-2 px-4 rounded-lg mt-2 shadow-sm"
                  >
                    Kirim WA Sekarang
                  </a>
                </div>
              </div>
            </div>

            {/* Static Google maps image projection for Bandung area preview */}
            <div className="h-56 bg-slate-200 rounded-2xl overflow-hidden relative border border-gray-200 mt-6">
              <div className="absolute inset-0 bg-slate-800/10 flex items-center justify-center text-center p-4">
                <div className="bg-white/95 p-4 rounded-xl shadow-md max-w-xs space-y-1.5">
                  <span className="text-brand-orange text-[9px] font-black uppercase tracking-wider block">PLIZZEAT LOKASI</span>
                  <p className="text-brand-dark font-bold text-xs">Babakan Irigasi No.280, Bandung</p>
                  <a
                    href="https://goo.gl/maps/plizzeat"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-blue-600 font-extrabold hover:underline block"
                  >
                    Buka Google Maps
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Form */}
          <div className="bg-white p-8 sm:p-10 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-2xl font-black text-brand-dark tracking-tight">Kirim Masukan & Kritik</h2>
            
            {submitted ? (
              <div className="bg-green-50 text-green-700 text-xs p-5 rounded-2xl font-semibold border border-green-200">
                🌱 Terima kasih atas pesan Anda! Masukan Anda sangat berharga bagi peningkatan cita rasa sajian kami di Plizzeat.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Nama Anda</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3.5 rounded-xl focus:outline-none focus:border-brand-orange"
                    placeholder="Contoh: Rifky Zufari"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Alamat Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3.5 rounded-xl focus:outline-none focus:border-brand-orange"
                    placeholder="Contoh: rifky@gmail.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Isi Pesan/Kritik</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-xs p-4 rounded-xl focus:outline-none focus:border-brand-orange"
                    placeholder="Tuliskan kritikan gurih Anda di sini..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-orange hover:bg-brand-dark text-white font-extrabold text-xs py-4 rounded-xl transition-all duration-300"
                >
                  Kirim Tanggapan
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
// 4. FAQ
// ==========================================
export function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    { q: 'Apakah dimsum Plizzeat halal?', a: 'Ya, 100% Halal. Kami menggunakan daging dada ayam segar & udang kupas berkualitas harian dari supplier bersertifikat halal MUI. Kami sama sekali tidak mencampur alkohol kuliner (seperti angciu) maupun bumbu non-halal lainnya.' },
    { q: 'Berapa lama masa kedaluwarsa Frozen Dimsum Plizzeat?', a: 'Frozen Dimsum kami bertahan hingga 3 bulan jika disimpan di dalam freezer tertutup rapat pada suhu -18°C. Pada kulkas bawah (chiller) biasa bertahan 3-4 hari, dan 12 jam pada suhu ruangan terbuka.' },
    { q: 'Apakah bisa memesan untuk katering acara pernikahan/pesta?', a: 'Sangat bisa! Plizzeat melayani catering partai besar dengan harga spesial kuantitas grosir dan wadah steamer khusus. Silakan hubungi CS WhatsApp kami di 085703810695 minimal H-3 sebelum jadwal pelaksanaan acara Anda.' },
    { q: 'Bagaimana cara melakukan pembayaran di situs ini?', a: 'Sesuai konsep pemesanan kami, Anda tidak perlu memasukkan detail kartu kredit atau transfer di website ini. Cukup checkout pesanan Anda, konfirmasi detail lewat WhatsApp, lalu pembayaran dapat diselesaikan dengan COD tunai (penjemputan) maupun Direct Transfer Bank terverifikasi saat pesanan siap.' },
    { q: 'Di mana alamat lengkap gerai fisik Plizzeat?', a: 'Gerai fisik kami berlokasi di Jl. Babakan Irigasi No.280 197 D, Babakan Tarogong, Bojongloa Kaler, Bandung, Jawa Barat 40232. Jam buka 15:30 WIB s.d 21:00 WIB sore.' }
  ];

  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <span className="text-brand-orange text-xs font-black uppercase tracking-wider block">Pertanyaan Umum</span>
          <h1 className="text-3xl sm:text-5xl font-black text-brand-dark tracking-tight mt-1">FAQ Resto Plizzeat</h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-3">Butuh jawaban kilat? Cek daftar tanya jawab paling sering diajukan di bawah.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full text-left px-6 py-5 flex justify-between items-center bg-white hover:bg-orange-50/20 active:bg-orange-50/50"
                >
                  <span className="font-extrabold text-sm text-brand-dark tracking-tight">{faq.q}</span>
                  {isOpen ? <ChevronUp size={18} className="text-brand-orange" /> : <ChevronDown size={18} className="text-gray-400" />}
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 text-xs text-gray-500 leading-relaxed border-t border-gray-50 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. LOGIN
// ==========================================
interface LoginProps {
  onLoginSuccess: (usr: any, accessToken?: string, refreshToken?: string) => void;
}

export function Login({ onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  const stateMessage = location.state?.message;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (data.success) {
        onLoginSuccess(data.user, data.accessToken, data.refreshToken);
        const from = location.state?.from;
        const destination =
          data.user.role === 'owner'
            ? '/owner/analytics'
            : data.user.role === 'admin'
              ? '/admin/dashboard'
              : from && typeof from === 'object' && from.pathname
                ? from.pathname + (from.search || '')
                : '/dashboard';
        // Full navigation avoids SPA transition crash after login on large dashboard bundle
        window.location.replace(destination);
      } else {
        setError(data.error || 'Login gagal. Coba cek email atau password Anda kembali.');
      }
    } catch (err) {
      setError('Kesalahan koneksi ke server.');
    } finally {
      setLoading(false);
    }
  };

  const autofillUser = (role: 'customer' | 'owner' | 'admin') => {
    if (role === 'customer') {
      setEmail('rifky.zufari@mhs.itenas.ac.id');
    } else if (role === 'admin') {
      setEmail('admin@plizzeat.com');
    } else {
      setEmail('owner@plizzeat.com');
    }
    setPassword('1234');
  };

  return (
    <div className="bg-gray-50 min-h-screen py-20 flex justify-center items-center px-4">
      <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-gray-100 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-brand-orange uppercase tracking-widest">Akses Akun</span>
          <h1 className="text-2xl sm:text-3xl font-black text-brand-dark tracking-tight">Klub Dimsum Plizzeat</h1>
          <p className="text-gray-400 text-xs">Silakan login untuk memantau status pesanan dan mengakses dashboard.</p>
        </div>

        {stateMessage && (
          <div className="bg-orange-50 text-brand-orange text-xs p-4 rounded-xl border border-orange-200 font-bold">
            ℹ️ {stateMessage}
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 text-xs p-4 rounded-xl border border-red-200 font-semibold">
            ⚠️ {error}
          </div>
        )}

        {/* Demo Fast Login Tooltips */}
        <div className="bg-orange-50/70 rounded-xl p-4 border border-orange-100 space-y-2.5">
          <p className="text-[11px] font-bold text-orange-850">Akses Cepat Demo Pengguna:</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => autofillUser('customer')}
              className="bg-white p-2 rounded-lg text-[10px] font-bold text-gray-700 shadow-sm border border-orange-100 hover:bg-brand-orange hover:text-white"
            >
              Customer: Rifky
            </button>
            <button
              onClick={() => autofillUser('owner')}
              className="bg-white p-2 rounded-lg text-[10px] font-bold text-gray-700 shadow-sm border border-orange-100 hover:bg-brand-orange hover:text-white"
            >
              Owner Resto: Plizzeat
            </button>
            <button
              onClick={() => autofillUser('admin')}
              className="bg-white p-2 rounded-lg text-[10px] font-bold text-gray-700 shadow-sm border border-orange-100 hover:bg-brand-orange hover:text-white"
            >
              Admin: Plizzeat
            </button>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Alamat Email</label>
            <div className="relative">
              <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 text-xs pl-11 pr-4 py-3 rounded-xl focus:outline-none focus:border-brand-orange focus:bg-white"
                placeholder="Rifky@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Kata Sandi</label>
            <div className="relative">
              <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 text-xs pl-11 pr-4 py-3 rounded-xl focus:outline-none focus:border-brand-orange focus:bg-white"
                placeholder="••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-orange hover:bg-brand-dark disabled:bg-gray-400 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all duration-300"
          >
            {loading ? 'Menghubungkan...' : 'Masuk Akun'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-500">
          Belum punya akun?{' '}
          <Link to="/register" className="text-brand-orange font-bold hover:underline">
            Daftar Baru
          </Link>
        </p>
      </div>
    </div>
  );
}

// ==========================================
// 6. REGISTER
// ==========================================
interface RegisterProps {
  onRegisterSuccess?: (usr: any, accessToken?: string, refreshToken?: string) => void;
}

export function Register({ onRegisterSuccess }: RegisterProps) {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', password: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onRegisterSuccess?.(data.user, data.accessToken, data.refreshToken);
        setSuccess('Selamat! Akun Anda berhasil terdaftar. Mengalihkan ke dashboard...');
        setTimeout(() => navigate('/dashboard', { replace: true }), 800);
        setFormData({ name: '', phone: '', email: '', password: '' });
      } else {
        setError(data.error || 'Pendaftaran gagal.');
      }
    } catch (err) {
      setError('Gagal mendaftar, mohon coba lagi nanti.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-20 flex justify-center items-center px-4">
      <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-gray-100 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-brand-orange uppercase tracking-widest">Daftar Akun</span>
          <h1 className="text-2xl sm:text-3xl font-black text-brand-dark tracking-tight">Klub Member Plizzeat</h1>
          <p className="text-gray-400 text-xs">Bergabung bersama ribuan penikmat dimsum otentik Bandung.</p>
        </div>

        {success && (
          <div className="bg-green-50 text-green-700 text-xs p-5 rounded-xl border border-green-200">
            ✅ {success}
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 text-xs p-4 rounded-xl border border-red-200 font-semibold">
            ⚠️ {error}
          </div>
        )}

        {!success && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3 rounded-xl focus:outline-none focus:border-brand-orange focus:bg-white"
                placeholder="Rifky Zufari"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Nomor WhatsApp (HP)</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3 rounded-xl focus:outline-none focus:border-brand-orange focus:bg-white"
                placeholder="085703810695"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Alamat Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3 rounded-xl focus:outline-none focus:border-brand-orange focus:bg-white"
                placeholder="rifky.zufari@mhs.itenas.ac.id"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Kata Sandi</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3 rounded-xl focus:outline-none focus:border-brand-orange focus:bg-white"
                placeholder="•"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-dark hover:bg-brand-orange text-white font-extrabold text-xs py-3.5 rounded-xl transition-all duration-300 shadow disabled:opacity-60"
            >
              {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-gray-500">
          Sudah terdaftar?{' '}
          <Link to="/login" className="text-brand-orange font-bold hover:underline">
            Login di Sini
          </Link>
        </p>
      </div>
    </div>
  );
}

// ==========================================
// 7. PROFILE PAGE
// ==========================================
interface ProfileProps {
  user: any;
  onUpdateSuccess: (usr: any, accessToken?: string, refreshToken?: string) => void;
}

export function ProfilePage({ user, onUpdateSuccess }: ProfileProps) {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [pass, setPass] = useState('');
  const [success, setSuccess] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ name, phone, password: pass || undefined })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
        localStorage.setItem('plizzeat_user', JSON.stringify(data.user));
        onUpdateSuccess(data.user, data.accessToken, data.refreshToken);
        setPass('');
      } else {
        alert(data.error || 'Gagal memperbarui profil.');
      }
    } catch {
      alert('Kesalahan koneksi ke server.');
    }
  };

  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-black text-brand-dark tracking-tight mb-8">Informasi Akun Profile</h1>

        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
          {success && (
            <div className="bg-green-50 text-green-700 text-xs p-4 rounded-xl border border-green-200 font-semibold animate-pulse">
              🎉 Profil Anda berhasil diperbarui di server lokal!
            </div>
          )}

          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Nama Pengguna</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Nomor HP / WA</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Email (tidak dapat diubah)</label>
              <input
                type="email"
                readOnly
                value={email}
                className="w-full bg-gray-100 border border-gray-200 text-xs px-4 py-3 rounded-xl text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Ganti Password (Opsional)</label>
              <input
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="Ketik password baru jika ingin diubah"
                className="w-full bg-gray-50 border border-gray-200 text-xs px-4 py-3 rounded-xl focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="bg-brand-orange hover:bg-brand-dark text-white font-extrabold text-xs py-3.5 px-6 rounded-xl transition-all"
            >
              Simpan Perubahan
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 8. WISHLIST
// ==========================================
interface WishlistProps {
  wishlist: string[];
  products: Product[];
  onRemove: (id: string) => void;
  onAddToCart: (p: Product, variantId?: string) => void;
  onProductClick: (id: string) => void;
}

export function Wishlist({ wishlist, products, onRemove, onAddToCart, onProductClick }: WishlistProps) {
  const wishlistedItems = products.filter(p => wishlist.includes(p.id));

  return (
    <div className="bg-gray-50 py-16 min-h-[60vh]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-black text-brand-dark tracking-tight mb-8 flex items-center space-x-2">
          <Heart className="text-orange-600 fill-orange-600" size={28} />
          <span>Dimsum Favoritku</span>
        </h1>

        {wishlistedItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm space-y-4">
            <p className="text-gray-400 text-xs">Belum ada dimsum yang difavoritkan.</p>
            <Link
              to="/menu"
              className="bg-brand-orange hover:bg-brand-dark text-white font-extrabold text-xs py-3 px-6 rounded-xl transition-all inline-block"
            >
              Telusuri Menu Katalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistedItems.map((prod) => (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="h-40 rounded-xl overflow-hidden mb-4 bg-gray-100 relative">
                    <OptimizedImage src={prod.gallery[0]} alt={prod.name} width={400} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[10px] text-brand-orange uppercase font-bold tracking-wider">{prod.category}</span>
                  <h3
                    onClick={() => onProductClick(prod.id)}
                    className="font-extrabold text-sm text-brand-dark hover:text-brand-orange transition-colors mt-1 cursor-pointer"
                  >
                    {prod.name}
                  </h3>
                  <p className="text-brand-orange font-black text-xs mt-1.5">Rp {getProductDisplayPrice(prod).toLocaleString('id-ID')}</p>
                </div>

                <div className="flex space-x-2 mt-6 pt-3 border-t border-gray-50">
                  <button
                    onClick={() => onAddToCart(prod, getDefaultVariantId(prod))}
                    className="flex-1 bg-brand-orange/10 hover:bg-brand-orange hover:text-white text-brand-orange font-extrabold text-[11px] py-2.5 rounded-lg transition-all flex items-center justify-center space-x-1"
                  >
                    <ShoppingCart size={13} />
                    <span>Ke Cart</span>
                  </button>
                  <button
                    onClick={() => onRemove(prod.id)}
                    className="p-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 9. PROMOTIONS PAGE
// ==========================================
interface PromotionsProps {
  products: Product[];
  onAddToCart: (p: Product, variantId?: string) => void;
  onProductClick: (id: string) => void;
}

export function PromotionsPage({ products, onAddToCart, onProductClick }: PromotionsProps) {
  const promoProducts = products.filter(p => p.promoFlag);

  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
          <span className="bg-brand-orange text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
            🥟 Hemat & Kenyang gila
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-brand-dark tracking-tight font-sans">Promosi Hari Ini</h1>
          <p className="text-gray-500 text-xs sm:text-sm">Varian dimsum favorit pilihan kami diskon kilat terbatas hanya berlaku hari ini!</p>
        </div>

        {promoProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm max-w-sm mx-auto">
            <p className="text-gray-400 text-xs">Ups, belum ada promo aktif hari ini. Silakan kunjungi kembali nanti ya!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {promoProducts.map((prod) => {
              const promoPrice = getProductDisplayPrice(prod);
              const normalPrice = getOriginalPrice(prod);
              const discountPercent = Math.max(0, Math.round(((normalPrice - promoPrice) / normalPrice) * 100));
              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-3xl border border-orange-100 p-5 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="absolute top-4 left-4 z-10 bg-brand-orange text-white text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full uppercase">
                    DISKON {discountPercent}% OFF ⚡
                  </div>

                  <div>
                    <div className="h-48 rounded-2xl overflow-hidden mb-4 bg-gray-100">
                      <OptimizedImage src={prod.gallery[0]} alt={prod.name} width={400} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[10px] text-brand-orange uppercase font-bold tracking-wider">{prod.category}</span>
                    <h3
                      onClick={() => onProductClick(prod.id)}
                      className="font-black text-base text-brand-dark hover:text-brand-orange transition-colors mt-1 cursor-pointer truncate"
                    >
                      {prod.name}
                    </h3>
                    <p className="text-gray-400 text-xs mt-1.5 line-clamp-2">{prod.description}</p>
                    
                    <div className="flex items-baseline space-x-2.5 mt-3.5">
                      <span className="text-brand-orange font-black text-lg">Rp {promoPrice.toLocaleString('id-ID')}</span>
                      <span className="text-xs text-gray-400 line-through">Rp {normalPrice.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onAddToCart(prod, getDefaultVariantId(prod))}
                    className="w-full bg-brand-dark hover:bg-brand-orange text-white font-black text-xs py-3.5 rounded-xl transition-all mt-6"
                  >
                    Tambah Ke Keranjang
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
