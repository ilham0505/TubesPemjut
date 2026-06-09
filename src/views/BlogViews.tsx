/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Search, Tag, Calendar, User, Eye, Bookmark, Share2 } from 'lucide-react';
import { BlogPost } from '../types';
import OptimizedImage from '../components/OptimizedImage';

// ==========================================
// 1. BLOG CATALOGUE (SEO OPTIMIZED)
// ==========================================
interface BlogPageProps {
  blogs: BlogPost[];
  onBlogClick: (slug: string) => void;
}

export function BlogPage({ blogs, onBlogClick }: BlogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Extract all unique tags
  const allTags = Array.from(new Set(blogs.flatMap((b) => b.tags)));
  const allCategories = Array.from(new Set(blogs.map((b) => b.category)));

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch = blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          blog.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !selectedTag || blog.tags.includes(selectedTag);
    const matchesCategory = !selectedCategory || blog.category === selectedCategory;

    return matchesSearch && matchesTag && matchesCategory;
  });

  return (
    <div className="bg-gray-50 py-12 min-h-screen">
      {/* Blog Structured Metadata Schema insertion simulation (SEO requirement) */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Blog",
          "name": "Plizzeat Bandung Dimsum Blog",
          "description": "Tips memasak, mengukus, dan mengolah sajian frozen dimsum bergizi alami khas Bandung.",
          "url": "https://plizzeat.com/blog"
        })}
      </script>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Section */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
          <span className="text-brand-orange text-xs font-black uppercase tracking-widest">Informasi & Edukasi Kuliner</span>
          <h1 className="text-3xl sm:text-5xl font-black text-brand-dark tracking-tight font-sans">Blog Memasak Dimsum</h1>
          <p className="text-gray-500 text-xs sm:text-sm">Pelajari rahasia chef profesional dalam mengukus dan menyajikan frozen dimsum agar tetap basah dan lembut tanpa bahan pemicu alergi.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Blogs Grid */}
          <div className="lg:col-span-3 space-y-8">
            {filteredBlogs.length === 0 ? (
              <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm max-w-sm mx-auto">
                <p className="text-gray-400 text-xs">Artikel blog memasak tidak ditemukan.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredBlogs.map((blog) => (
                  <article
                    key={blog.id}
                    className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Featured Image */}
                      <div className="h-52 overflow-hidden bg-gray-100 cursor-pointer" onClick={() => onBlogClick(blog.slug)}>
                        <OptimizedImage
                          src={blog.featuredImage}
                          alt={blog.title}
                          width={500}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      {/* Content Specs */}
                      <div className="p-6 space-y-3">
                        <div className="flex items-center space-x-2 text-[10px] text-brand-orange uppercase font-extrabold tracking-wider">
                          <span>{blog.category}</span>
                          <span>•</span>
                          <span className="text-gray-400 font-bold">{new Date(blog.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                        </div>

                        <h3
                          onClick={() => onBlogClick(blog.slug)}
                          className="font-black text-base text-brand-dark hover:text-brand-orange transition-colors cursor-pointer leading-snug line-clamp-2"
                        >
                          {blog.title}
                        </h3>

                        <p className="text-gray-500 text-xs leading-relaxed line-clamp-3">
                          {blog.excerpt}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Specs */}
                    <div className="px-6 pb-6 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-400 font-semibold">
                      <span className="flex items-center space-x-1">
                        <User size={13} className="text-brand-orange" />
                        <span>By {blog.author}</span>
                      </span>

                      <button
                        onClick={() => onBlogClick(blog.slug)}
                        className="text-brand-orange font-bold hover:underline flex items-center space-x-0.5"
                      >
                        Baca Selanjutnya →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar Filter Menu */}
          <div className="space-y-6">
            {/* Search filter widget */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <h4 className="text-xs font-black text-brand-dark uppercase tracking-wider">Cari Artikel</h4>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-100 border border-transparent text-xs pl-9 pr-3 py-2.5 rounded-lg focus:outline-none focus:bg-white focus:border-brand-orange"
                  placeholder="Ketik topik..."
                />
              </div>
            </div>

            {/* Categories filter widget */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <h4 className="text-xs font-black text-brand-dark uppercase tracking-wider">Kategori Topik</h4>
              <div className="flex flex-col space-y-2 text-xs">
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`text-left font-bold py-1 px-2.5 rounded ${
                    !selectedCategory ? 'bg-orange-50 text-brand-orange' : 'text-gray-600 hover:text-brand-orange'
                  }`}
                >
                  Semua Topik
                </button>
                {allCategories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedCategory(c)}
                    className={`text-left font-bold py-1 px-2.5 rounded ${
                      selectedCategory === c ? 'bg-orange-50 text-brand-orange' : 'text-gray-600 hover:text-brand-orange'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags cloud filter widget */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <h4 className="text-xs font-black text-brand-dark uppercase tracking-wider">Indeks Tags</h4>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedTag('')}
                  className={`text-[10px] font-bold px-2 py-1 rounded-md border ${
                    !selectedTag ? 'bg-brand-dark text-white border-brand-dark' : 'bg-gray-50 text-gray-600 border-gray-100 hover:border-brand-orange'
                  }`}
                >
                  Semua Tag
                </button>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`text-[10px] font-bold px-2 py-1 rounded-md border flex items-center space-x-1 ${
                      selectedTag === tag ? 'bg-brand-orange text-white border-brand-orange' : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-brand-orange'
                    }`}
                  >
                    <Tag size={9} />
                    <span>#{tag}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

// ==========================================
// 2. BLOG READING VIEW (COMPLETE ARTICLE VIEW)
// ==========================================
interface DetailBlogProps {
  blogs: BlogPost[];
}

export function BlogDetail({ blogs }: DetailBlogProps) {
  const { slug } = useParams<{ slug: string }>();
  const blog = blogs.find((b) => b.slug === slug);

  if (!blog) {
    return (
      <div className="py-24 text-center">
        <p className="text-gray-400 text-xs">Artikel blog tidak ditemukan.</p>
        <Link to="/blog" className="text-brand-orange font-bold text-xs hover:underline mt-4 block">Kembali Ke Artikel</Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-12 min-h-screen">
      {/* Blog Article structured data mapping - SEO Structured Data requirements */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": blog.title,
          "image": blog.featuredImage,
          "genre": blog.category,
          "author": {
            "@type": "Person",
            "name": blog.author
          },
          "datePublished": blog.createdAt,
          "description": blog.excerpt
        })}
      </script>

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Navigation Breadcrumb */}
        <div className="text-xs text-gray-400 flex items-center space-x-1 mb-6">
          <Link to="/" className="hover:text-brand-orange">Home</Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-brand-orange">Blog</Link>
          <span>/</span>
          <span className="text-gray-500 font-semibold truncate max-w-[200px]">{blog.title}</span>
        </div>

        {/* Read Layout Container */}
        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm p-6 sm:p-12 space-y-6">
          {/* Header element details */}
          <div className="space-y-4">
            <span className="text-brand-orange font-black text-xs uppercase tracking-widest bg-orange-50 px-3.5 py-1.5 rounded-full inline-block">
              🏷️ {blog.category}
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-brand-dark tracking-tight leading-tight">
              {blog.title}
            </h1>

            <div className="flex flex-wrap gap-4 items-center text-xs text-gray-400 font-bold border-b border-gray-100 pb-5">
              <span className="flex items-center space-x-1">
                <User size={14} className="text-brand-orange" />
                <span>Chef / QC {blog.author}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Calendar size={14} className="text-brand-orange" />
                <span>Diposting: {new Date(blog.createdAt).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </span>
            </div>
          </div>

          {/* Large image showcase */}
          <div className="h-96 rounded-2xl overflow-hidden bg-gray-100 relative shadow-inner">
            <OptimizedImage src={blog.featuredImage} alt={blog.title} width={800} priority className="w-full h-full object-cover" />
          </div>

          {/* Main content body rendered in pristine typesetting formatting */}
          <div className="text-gray-600 text-sm leading-relaxed space-y-4 whitespace-pre-wrap font-sans">
            {blog.content}
          </div>

          {/* Footer tags list & bookmark shares buttons */}
          <div className="pt-8 mt-8 border-t border-gray-150 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-bold text-gray-400 uppercase">Tags:</span>
              {blog.tags.map((t) => (
                <span key={t} className="bg-gray-50 text-gray-500 text-[10px] uppercase font-bold py-1 px-2.5 rounded-lg border border-gray-100">
                  #{t}
                </span>
              ))}
            </div>

            <div className="flex space-x-3 text-xs font-bold text-gray-500">
              <button className="flex items-center space-x-1 bg-gray-50 hover:bg-orange-50 border border-gray-100 hover:border-brand-orange py-2 px-3.5 rounded-lg hover:text-brand-orange transition-all">
                <Share2 size={13} />
                <span>Bagikan Tips</span>
              </button>
            </div>
          </div>
        </div>

        {/* Suggested Next Article */}
        <div className="mt-8 text-center">
          <Link to="/blog" className="text-xs text-brand-orange font-extrabold hover:underline">
            ← Kembali Ke Daftar Artikel Informasi & Tips Kuliner
          </Link>
        </div>

      </div>
    </div>
  );
}
