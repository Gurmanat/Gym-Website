import React, { useState, useEffect } from 'react';
import { BookOpen, Clock, Tag, Search, X, ArrowRight } from 'lucide-react';
import { BlogPost } from '../../types';
import { getBlogs } from '../../services/firestore';

export const BlogSection: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [activeBlog, setActiveBlog] = useState<BlogPost | null>(null);

  useEffect(() => {
    getBlogs().then(setBlogs).catch(console.error);
  }, []);

  const categories = ['All', 'Workouts', 'Nutrition', 'Recovery'];

  const filtered = blogs.filter((b) => {
    const matchesCat = category === 'All' || b.category === category;
    const matchesQuery = b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.summary.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <section id="blog" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
              <BookOpen className="w-3.5 h-3.5" /> Fitness & Nutrition Science
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              FitHub Articles & <br />
              <span className="bg-gradient-to-r from-amber-400 to-blue-500 bg-clip-text text-transparent">
                Training Knowledge
              </span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 w-full sm:w-48"
              />
            </div>

            {/* Category tabs */}
            <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-medium">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    category === c
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Blog Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <article
              key={post.id}
              onClick={() => setActiveBlog(post)}
              className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden flex flex-col justify-between cursor-pointer group hover:border-slate-700 transition shadow-xl"
            >
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-amber-400 border border-amber-500/30">
                    {post.category}
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span>{post.date}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-400" /> {post.readTime}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition leading-snug">
                    {post.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{post.summary}</p>
                </div>
              </div>

              <div className="p-6 pt-0 border-t border-slate-800/60 mt-4 flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-300">{post.authorName}</span>
                <span className="text-amber-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition">
                  Read Article <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Article Reading Modal */}
        {activeBlog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
            <div className="relative w-full max-w-3xl rounded-3xl bg-slate-900 border border-slate-800 text-slate-100 p-6 md:p-8 shadow-2xl my-8">
              <button
                onClick={() => setActiveBlog(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">
                    {activeBlog.category}
                  </span>
                  <span>{activeBlog.date}</span>
                  <span>•</span>
                  <span>{activeBlog.readTime}</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">{activeBlog.title}</h2>

                <div className="flex items-center gap-3 py-3 border-y border-slate-800 text-xs text-slate-400">
                  <span className="font-bold text-white">{activeBlog.authorName}</span>
                  <span>({activeBlog.authorRole})</span>
                </div>

                <img
                  src={activeBlog.image}
                  alt={activeBlog.title}
                  className="w-full h-64 sm:h-80 object-cover rounded-2xl border border-slate-800"
                />

                <div className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line space-y-4">
                  {activeBlog.content}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
