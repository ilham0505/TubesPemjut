/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';

// Types
import { Product, Category, CartItem, Order, BlogPost, ProductReview, RawMaterial, InventoryMovement } from './types';
import { getProductDisplayPrice } from './utils/pricing';

// Shared Components (ringan — tetap di bundle awal)
import Header from './components/Header';
import Footer from './components/Footer';
import PageLoader from './components/PageLoader';
import { OwnerDashboard, AdminDashboard, CustomerDashboardPage } from './views/DashboardViews';

// Page Views — lazy load agar bundle awal lebih kecil
const HomepageView = lazy(() => import('./views/HomepageView'));
const LandingPage = lazy(() => import('./views/PublicPages').then(m => ({ default: m.LandingPage })));
const AboutUs = lazy(() => import('./views/PublicPages').then(m => ({ default: m.AboutUs })));
const ContactUs = lazy(() => import('./views/PublicPages').then(m => ({ default: m.ContactUs })));
const FAQ = lazy(() => import('./views/PublicPages').then(m => ({ default: m.FAQ })));
const Login = lazy(() => import('./views/PublicPages').then(m => ({ default: m.Login })));
const Register = lazy(() => import('./views/PublicPages').then(m => ({ default: m.Register })));
const ProfilePage = lazy(() => import('./views/PublicPages').then(m => ({ default: m.ProfilePage })));
const Wishlist = lazy(() => import('./views/PublicPages').then(m => ({ default: m.Wishlist })));
const PromotionsPage = lazy(() => import('./views/PublicPages').then(m => ({ default: m.PromotionsPage })));

const ProductCatalog = lazy(() => import('./views/CatalogViews').then(m => ({ default: m.ProductCatalog })));
const ProductDetail = lazy(() => import('./views/CatalogViews').then(m => ({ default: m.ProductDetail })));
const CategoryPage = lazy(() => import('./views/CatalogViews').then(m => ({ default: m.CategoryPage })));
const CategoriesIndex = lazy(() => import('./views/CatalogViews').then(m => ({ default: m.CategoriesIndex })));

const Cart = lazy(() => import('./views/CartCheckoutViews').then(m => ({ default: m.Cart })));
const Checkout = lazy(() => import('./views/CartCheckoutViews').then(m => ({ default: m.Checkout })));

const BlogPage = lazy(() => import('./views/BlogViews').then(m => ({ default: m.BlogPage })));
const BlogDetail = lazy(() => import('./views/BlogViews').then(m => ({ default: m.BlogDetail })));

const Chatbot = lazy(() => import('./components/Chatbot'));

export default function App() {
  // Master states
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);

  // Local/Session synced states
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('plizzeat_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('plizzeat_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<any>(() => {
    const saved = localStorage.getItem('plizzeat_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Sink cart and wishlist to storage
  useEffect(() => {
    localStorage.setItem('plizzeat_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('plizzeat_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const refreshAccessToken = async (): Promise<string | null> => {
    const refreshToken = localStorage.getItem('plizzeat_refreshToken');
    if (!refreshToken) return null;
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      const data = await res.json();
      if (res.ok && data.accessToken) {
        localStorage.setItem('plizzeat_accessToken', data.accessToken);
        if (data.user) {
          setUser(data.user);
          localStorage.setItem('plizzeat_user', JSON.stringify(data.user));
        }
        return data.accessToken;
      }
    } catch (e) {
      console.error('Token refresh failed:', e);
    }
    return null;
  };

  const buildHeaders = (t?: string | null) => (t ? { 'Authorization': `Bearer ${t}` } : {});

  const safeJsonFetch = async (url: string, initHeaders?: any, fallback: any = []) => {
    try {
      let res = await fetch(url, { headers: initHeaders });
      if (res.status === 401) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          res = await fetch(url, { headers: buildHeaders(newToken) });
        }
      }
      if (!res.ok) return fallback;
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await res.json();
      }
      return fallback;
    } catch (e) {
      console.error(`Error fetching ${url}:`, e);
      return fallback;
    }
  };

  const fetchUserData = async () => {
    const token = localStorage.getItem('plizzeat_accessToken');
    if (!token || !user) {
      setOrders([]);
      setMaterials([]);
      setMovements([]);
      return;
    }
    const oData = await safeJsonFetch('/api/orders', { 'Authorization': `Bearer ${token}` }, []);
    setOrders(Array.isArray(oData) ? oData : []);

    const isPrivileged = user.role === 'owner' || user.role === 'admin';
    if (isPrivileged) {
      const [mData, movData] = await Promise.all([
        safeJsonFetch('/api/materials', { 'Authorization': `Bearer ${token}` }, []),
        safeJsonFetch('/api/movements', { 'Authorization': `Bearer ${token}` }, [])
      ]);
      setMaterials(Array.isArray(mData) ? mData : []);
      setMovements(Array.isArray(movData) ? movData : []);
    } else {
      setMaterials([]);
      setMovements([]);
    }
  };

  const fetchAllData = async () => {
    try {
      const [pData, cData, bData, rData] = await Promise.all([
        safeJsonFetch('/api/products', {}, []),
        safeJsonFetch('/api/categories', {}, []),
        safeJsonFetch('/api/blogs', {}, []),
        safeJsonFetch('/api/reviews', {}, [])
      ]);
      setProducts(Array.isArray(pData) ? pData : []);
      setCategories(Array.isArray(cData) ? cData : []);
      setBlogs(Array.isArray(bData) ? bData : []);
      setReviews(Array.isArray(rData) ? rData : []);
      await fetchUserData();
    } catch (err) {
      console.error("Gagal melakukan sinkronisasi server backend:", err);
    }
  };

  // Muat data kritis dulu (produk & kategori), sisanya ditunda agar halaman cepat tampil
  useEffect(() => {
    (async () => {
      const [pData, cData] = await Promise.all([
        safeJsonFetch('/api/products', {}, []),
        safeJsonFetch('/api/categories', {}, [])
      ]);
      setProducts(Array.isArray(pData) ? pData : []);
      setCategories(Array.isArray(cData) ? cData : []);
    })();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      Promise.all([
        safeJsonFetch('/api/blogs', {}, []),
        safeJsonFetch('/api/reviews', {}, [])
      ]).then(([bData, rData]) => {
        setBlogs(Array.isArray(bData) ? bData : []);
        setReviews(Array.isArray(rData) ? rData : []);
      });
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    fetchUserData();
  }, [user?.email]);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('plizzeat_accessToken');
    if (!token) return;
    fetch('/api/wishlist', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(data => {
        if (Array.isArray(data)) setWishlist(data);
      })
      .catch(() => {});
  }, [user?.email]);


  // --- ACTIONS ---

  // Auth logins
  const handleLoginSuccess = (loggedInUser: any, accessToken?: string, refreshToken?: string) => {
    setUser(loggedInUser);
    localStorage.setItem('plizzeat_user', JSON.stringify(loggedInUser));
    if (accessToken) {
      localStorage.setItem('plizzeat_accessToken', accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('plizzeat_refreshToken', refreshToken);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCart([]);
    setWishlist([]);
    localStorage.removeItem('plizzeat_user');
    localStorage.removeItem('plizzeat_accessToken');
    localStorage.removeItem('plizzeat_refreshToken');
    localStorage.removeItem('plizzeat_cart');
    localStorage.removeItem('plizzeat_wishlist');
  };

  // Click to navigate details helper
  const navigateWithDetail = (navigateFn: any, id: string) => {
    navigateFn(`/menu/${id}`);
  };

  // Cart Management
  const handleAddToCart = (product: Product, variantId?: string) => {
    if (user && user.role !== 'customer') {
      alert(`Mohon maaf, hanya akun dengan peran Pelanggan (Customer) yang dapat memesan dimsum. Peran Anda saat ini: ${user.role === 'owner' ? 'Owner / Pemilik' : 'Admin'}.`);
      return;
    }
    const maxStock = getProductStock(product.id, variantId);
    if (maxStock <= 0) {
      alert(`Maaf, stok ${product.name} sedang habis.`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.variantId === variantId
      );
      const currentQty = existing?.quantity ?? 0;
      if (currentQty >= maxStock) {
        alert(`Stok ${product.name} tidak mencukupi. Tersedia: ${maxStock}`);
        return prev;
      }

      let selectedVariantName = '';
      let variantPrice: number | undefined;

      if (variantId && product.variants) {
        const matchingVariant = product.variants.find((v) => v.id === variantId);
        if (matchingVariant) {
          selectedVariantName = matchingVariant.name;
          variantPrice = matchingVariant.price;
        }
      }

      const selectedPrice = getProductDisplayPrice(product, variantPrice);

      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.variantId === variantId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            variantId,
            name: product.name,
            variantName: selectedVariantName,
            price: selectedPrice,
            quantity: 1,
            image: product.gallery[0]
          }
        ];
      }
    });
  };

  const getProductStock = (productId: string, variantId?: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return 0;
    if (variantId && product.variants?.length) {
      return product.variants.find(v => v.id === variantId)?.stock ?? 0;
    }
    return product.stock;
  };

  const handleUpdateCartQty = (productId: string, diff: number, variantId?: string) => {
    setCart((prev) => {
      const target = prev.find((item) => item.productId === productId && item.variantId === variantId);
      if (target && diff < 0 && target.quantity <= 1) {
        return prev.filter((item) => !(item.productId === productId && item.variantId === variantId));
      }
      return prev
        .map((item) => {
          if (item.productId === productId && item.variantId === variantId) {
            const maxStock = getProductStock(productId, variantId);
            const nextQty = Math.min(Math.max(1, item.quantity + diff), maxStock);
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveCartItem = (productId: string, variantId?: string) => {
    setCart((prev) => prev.filter((item) => !(item.productId === productId && item.variantId === variantId)));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleOrderCompleted = (newOrder: Order) => {
    setCart([]);
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === newOrder.id);
      return exists ? prev : [newOrder, ...prev];
    });
    fetchAllData();
  };

  // Wishlist Management (synced with server)
  const handleToggleWishlist = async (id: string) => {
    let token = localStorage.getItem('plizzeat_accessToken');
    if (!token) {
      token = await refreshAccessToken();
      if (!token) return;
    }
    const postWishlist = (t: string) =>
      fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${t}`
        },
        body: JSON.stringify({ productId: id })
      });
    try {
      let res = await postWishlist(token);
      if (res.status === 401) {
        const newToken = await refreshAccessToken();
        if (newToken) res = await postWishlist(newToken);
      }
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.wishlist)) setWishlist(data.wishlist);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Reviews submission
  const handleAddReview = async (productId: string, _name: string, rating: number, comment: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ productId, rating, comment })
      });
      const data = await res.json();
      if (res.ok) {
        fetchAllData();
        return { ok: true };
      }
      return { ok: false, error: data.error || 'Gagal mengirim ulasan.' };
    } catch (err) {
      console.error(err);
      return { ok: false, error: 'Kesalahan koneksi ke server.' };
    }
  };

  // Products Admin Updates
  const handleAddProduct = async (prodForm: any) => {
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(prodForm)
      });
      if (res.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProduct = async (id: string, updatedForm: any) => {
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(updatedForm)
      });
      if (res.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch(`/api/products/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': token ? `Bearer ${token}` : ''
        }
      });
      if (res.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Orders Admin Updates
  const handleUpdateOrderStatus = async (id: string, nextStatus: string) => {
    if (user?.role !== 'admin') {
      alert('Hanya Admin yang dapat mengubah status pesanan. Owner hanya dapat memantau.');
      return;
    }
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchAllData();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Gagal mengubah status pesanan.');
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
      alert('Kesalahan koneksi saat mengubah status pesanan.');
    }
  };

  // Raw materials stock updates
  const handleUpdateMaterial = async (id: string, paramBody: any) => {
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch(`/api/materials/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(paramBody)
      });
      if (res.ok) {
        fetchAllData();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Gagal memperbarui stok bahan baku.');
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
      alert('Kesalahan koneksi saat memperbarui stok bahan baku.');
    }
  };

  // Blogs CRUD
  const handleAddBlog = async (blogForm: any) => {
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(blogForm)
      });
      if (res.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateBlog = async (id: string, updatedForm: any) => {
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch(`/api/blogs/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(updatedForm)
      });
      if (res.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    try {
      const token = localStorage.getItem('plizzeat_accessToken');
      const res = await fetch(`/api/blogs/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': token ? `Bearer ${token}` : ''
        }
      });
      if (res.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Router sub-wrapper to hold useNavigate hook
  function InsideRouter() {
    const navigate = useNavigate();
    const location = useLocation();

    const requireAuth = <T,>(action: () => T): T | undefined => {
      if (!user) {
        navigate('/login', { 
          state: { 
            from: location, 
            message: "Silakan masuk atau daftar terlebih dahulu untuk melakukan pemesanan dimsum." 
          } 
        });
        return undefined;
      }
      return action();
    };

    const handleAddReviewAuth = async (
      pId: string,
      name: string,
      rat: number,
      com: string
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!user) {
        navigate('/login', {
          state: {
            from: location,
            message: 'Silakan masuk terlebih dahulu untuk memberikan ulasan.'
          }
        });
        return { ok: false, error: 'Silakan login terlebih dahulu.' };
      }
      return handleAddReview(pId, name, rat, com);
    };

    // Protected Route component guard
    function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
      if (!user) {
        return <Navigate to="/login" state={{ from: location, message: "Akses dibatasi. Silakan login ke akun Anda terlebih dahulu." }} replace />;
      }
      if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" state={{ message: "Akses ditolak: Peran Anda tidak diizinkan." }} replace />;
      }
      return <>{children}</>;
    }

    const ownerDashboardEl = (
      <ProtectedRoute allowedRoles={['owner']}>
        <OwnerDashboard
          user={user}
          products={products}
          orders={orders}
          blogs={blogs}
          reviews={reviews}
          materials={materials}
          movements={movements}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateMaterial={handleUpdateMaterial}
          onAddBlog={handleAddBlog}
          onUpdateBlog={handleUpdateBlog}
          onDeleteBlog={handleDeleteBlog}
        />
      </ProtectedRoute>
    );

    const adminDashboardEl = (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminDashboard
          user={user}
          products={products}
          orders={orders}
          blogs={blogs}
          reviews={reviews}
          materials={materials}
          movements={movements}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onUpdateMaterial={handleUpdateMaterial}
          onAddBlog={handleAddBlog}
          onUpdateBlog={handleUpdateBlog}
          onDeleteBlog={handleDeleteBlog}
        />
      </ProtectedRoute>
    );

    const customerDashboardEl = (
      <ProtectedRoute allowedRoles={['customer']}>
        <CustomerDashboardPage
          user={user}
          products={products}
          orders={orders}
          onAddToCart={(p, v) => requireAuth(() => handleAddToCart(p, v))}
          onToggleWishlist={(id) => requireAuth(() => handleToggleWishlist(id))}
          onUpdateSuccess={handleLoginSuccess}
        />
      </ProtectedRoute>
    );

    return (
      <div className="flex flex-col min-h-screen">
        {/* Nav Header */}
        <Header cart={cart} wishlist={wishlist} user={user} onLogout={handleLogout} />

        {/* Global Page Switch */}
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* 1. Homepage */}
            <Route
              path="/"
              element={
                <HomepageView
                  products={products}
                  categories={categories}
                  wishlist={wishlist}
                  onToggleWishlist={(id) => requireAuth(() => handleToggleWishlist(id))}
                  onAddToCart={(p, v) => requireAuth(() => handleAddToCart(p, v))}
                  onProductClick={(id) => navigateWithDetail(navigate, id)}
                />
              }
            />

            {/* 2. Landing Page */}
            <Route path="/landing" element={<LandingPage />} />

            {/* 3. Product Catalog */}
            <Route
              path="/menu"
              element={
                <ProductCatalog
                  products={products}
                  categories={categories}
                  wishlist={wishlist}
                  onToggleWishlist={(id) => requireAuth(() => handleToggleWishlist(id))}
                  onAddToCart={(p, v) => requireAuth(() => handleAddToCart(p, v))}
                  onProductClick={(id) => navigateWithDetail(navigate, id)}
                />
              }
            />

            {/* 4. Product Detail */}
            <Route
              path="/menu/:id"
              element={
                <ProductDetail
                  products={products}
                  wishlist={wishlist}
                  reviews={reviews}
                  onToggleWishlist={(id) => requireAuth(() => handleToggleWishlist(id))}
                  onAddToCart={(p, v) => requireAuth(() => handleAddToCart(p, v))}
                  onProductClick={(id) => navigateWithDetail(navigate, id)}
                  onAddReview={handleAddReviewAuth}
                />
              }
            />

            {/* 5. Categories index (must be before :slug route) */}
            <Route
              path="/categories"
              element={
                <CategoriesIndex categories={categories} />
              }
            />

            {/* 6. Category filter Page */}
            <Route
              path="/categories/:slug"
              element={
                <CategoryPage
                  products={products}
                  categories={categories}
                  wishlist={wishlist}
                  onToggleWishlist={(id) => requireAuth(() => handleToggleWishlist(id))}
                  onAddToCart={(p, v) => requireAuth(() => handleAddToCart(p, v))}
                  onProductClick={(id) => navigateWithDetail(navigate, id)}
                />
              }
            />

            {/* 7. Promotions Page */}
            <Route
              path="/promotions"
              element={
                <PromotionsPage
                  products={products}
                  onAddToCart={(p, v) => requireAuth(() => handleAddToCart(p, v))}
                  onProductClick={(id) => navigateWithDetail(navigate, id)}
                />
              }
            />

            {/* 8. Blog catalogue page */}
            <Route
              path="/blog"
              element={
                <BlogPage
                  blogs={blogs}
                  onBlogClick={(slug) => navigate(`/blog/${slug}`)}
                />
              }
            />

            {/* 9. Blog details reader */}
            <Route
              path="/blog/:slug"
              element={
                <BlogDetail blogs={blogs} />
              }
            />

            {/* 10. About Us page */}
            <Route path="/about" element={<AboutUs />} />

            {/* 11. Contact Us page */}
            <Route path="/contact" element={<ContactUs />} />

            {/* 12. FAQ page */}
            <Route path="/faq" element={<FAQ />} />

            {/* 13. Login */}
            <Route
              path="/login"
              element={
                user ? (
                  <Navigate to={
                    user.role === 'owner' ? '/owner/analytics'
                    : user.role === 'admin' ? '/admin/dashboard'
                    : '/dashboard'
                  } replace />
                ) : (
                  <Login onLoginSuccess={handleLoginSuccess} />
                )
              }
            />

            {/* 14. Register */}
            <Route
              path="/register"
              element={
                user ? (
                  <Navigate to={
                    user.role === 'owner' ? '/owner/analytics'
                    : user.role === 'admin' ? '/admin/dashboard'
                    : '/dashboard'
                  } replace />
                ) : (
                  <Register onRegisterSuccess={handleLoginSuccess} />
                )
              }
            />

            {/* 15. Customer Dashboard */}
            <Route path="/dashboard" element={customerDashboardEl} />
            <Route path="/dashboard/:tab" element={customerDashboardEl} />

            {/* OWNER ROUTES — dynamic tab */}
            <Route path="/owner/:tab" element={ownerDashboardEl} />
            <Route path="/owner" element={<Navigate to="/owner/dashboard" replace />} />

            {/* ADMIN ROUTES — dynamic tab */}
            <Route path="/admin/:tab" element={adminDashboardEl} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

            {/* Legacy customer routes → redirect */}
            <Route path="/orders" element={<Navigate to="/dashboard/orders" replace />} />
            <Route path="/reviews" element={<Navigate to="/dashboard/reviews" replace />} />

            {/* 16. Shopping Cart */}
            <Route
              path="/cart"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <Cart
                    cart={cart}
                    onUpdateQty={handleUpdateCartQty}
                    onRemoveItem={handleRemoveCartItem}
                    onClearCart={handleClearCart}
                    onRestoreDraft={(items) => setCart(items)}
                    user={user}
                  />
                </ProtectedRoute>
              }
            />

            {/* 17. Checkout details */}
            <Route
              path="/checkout"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <Checkout
                    cart={cart}
                    user={user}
                    onOrderCompleted={handleOrderCompleted}
                  />
                </ProtectedRoute>
              }
            />

            {/* 18. Wishlist bookmark */}
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <Wishlist
                    wishlist={wishlist}
                    products={products}
                    onRemove={handleToggleWishlist}
                    onAddToCart={handleAddToCart}
                    onProductClick={(id) => navigateWithDetail(navigate, id)}
                  />
                </ProtectedRoute>
              }
            />

            {/* 19. Profile page update */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <ProfilePage user={user} onUpdateSuccess={handleLoginSuccess} />
                </ProtectedRoute>
              }
            />

            {/* Redirect fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
        </main>

        {/* Global Footer info details */}
        <Footer />

        {/* Chatbot dimuat terpisah agar tidak membebani bundle awal */}
        <Suspense fallback={null}>
          <Chatbot />
        </Suspense>
      </div>
    );
  }

  return (
    <Router>
      <InsideRouter />
    </Router>
  );
}
